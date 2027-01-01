// The giant rainbow egg (design chosen 29.12.2026, see QUESTS-PLAN.md chapter 12).
//
// The player places one nest block. It lays a straw nest around itself and shows
// the next ring of the egg as see-through blocks. Right-clicking the nest or its
// straw with shell blocks lets the nest build by itself, one block after the
// other, out of the inventory. Placing by hand works too. When all 242 blocks are
// right, the egg hatches.
//
// Nothing is stored: the nest looks at the world to see what is already built.

const EGG_NS = 'hatch_and_soar:'
const EGG_NEST = EGG_NS + 'egg_nest'
const EGG_NEST_DONE = EGG_NS + 'egg_nest_hatched'
const EGG_STRAW = EGG_NS + 'nest_straw'
const EGG_SHELL = EGG_NS + 'egg_shell_'
const EGG_GHOST = EGG_NS + 'egg_ghost_'
const EGG_COLOR_IDS = ['violet', 'blue', 'light_blue', 'green', 'yellow', 'orange', 'red']
const EGG_COLOR_NAMES = ['Violet', 'Blue', 'Light Blue', 'Green', 'Yellow', 'Orange', 'Red']
const EGG_FIREWORK = [0x8a52cf, 0x3f6fdc, 0x38b6e6, 0x4fc04f, 0xf9d53c, 0xf78f2e, 0xe8453f]
// Largest x*x+z*z per layer, bottom to top, and the colour of each layer.
const EGG_RADII = [2, 9, 13, 17, 18, 18, 18, 18, 18, 10, 10, 5, 2]
const EGG_LAYER_COLOR = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]
const EGG_BLOCKS_PER_TICK = 2
const EggBlockPos = Java.loadClass('net.minecraft.core.BlockPos')

function eggSolid(x, y, z) { return y >= 0 && y < 13 && x * x + z * z <= EGG_RADII[y] }
function eggRing(y) { return y < 3 ? 0 : y < 7 ? 1 : y < 11 ? 2 : 3 }

// All shell cells relative to the block above the nest, in building order.
const EGG_CELLS = (() => {
  let cells = []
  for (let y = 0; y < 13; y++) {
    let layer = []
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
      if (!eggSolid(x, y, z)) continue
      let inside = eggSolid(x + 1, y, z) && eggSolid(x - 1, y, z) && eggSolid(x, y + 1, z) &&
        eggSolid(x, y - 1, z) && eggSolid(x, y, z + 1) && eggSolid(x, y, z - 1)
      if (!inside) layer.push({ x: x, y: y, z: z, color: EGG_LAYER_COLOR[y], ring: eggRing(y), angle: Math.atan2(z, x) })
    }
    layer.sort((a, b) => a.angle - b.angle)
    layer.forEach(c => cells.push(c))
  }
  return cells
})()
const EGG_NEST_CELLS = (() => {
  let cells = []
  for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if ((x || z) && x * x + z * z <= 29) cells.push([x, z])
  return cells
})()

const eggJobs = {}      // nest key -> true while the nest is building or hatching

function eggId(level, x, y, z) { return String(level.getBlock(new EggBlockPos(x, y, z)).id) }
function eggSet(level, x, y, z, id) { level.getBlock(new EggBlockPos(x, y, z)).set(id) }
function eggKey(level, n) { return `${level.dimension}|${n.x}|${n.y}|${n.z}` }
function eggFree(level, x, y, z) {
  if (y < level.getMinBuildHeight() || y >= level.getMaxBuildHeight()) return false
  let state = level.getBlockState(new EggBlockPos(x, y, z))
  return state.isAir() || String(state.block.id).startsWith(EGG_GHOST) || (state.canBeReplaced() && state.getFluidState().isEmpty())
}
function eggSay(player, text) { if (player) player.setStatusMessage(text) }
function eggRun(level, n, command) {
  level.server.runCommandSilent(`execute in ${level.dimension} positioned ${n.x + 0.5} ${n.y + 1} ${n.z + 0.5} run ${command}`)
}

// Nest that a straw or nest block at this place belongs to.
function eggNestFromStraw(level, x, y, z) {
  if (eggId(level, x, y, z) === EGG_NEST) return { x: x, y: y, z: z }
  for (let i = 0; i < EGG_NEST_CELLS.length; i++) {
    let c = EGG_NEST_CELLS[i]
    if (eggId(level, x - c[0], y, z - c[1]) === EGG_NEST) return { x: x - c[0], y: y, z: z - c[1] }
  }
  return null
}
// Nest whose egg has a cell at this place.
function eggNestFromCell(level, x, y, z) {
  for (let i = 0; i < EGG_CELLS.length; i++) {
    let c = EGG_CELLS[i]
    if (eggId(level, x - c.x, y - 1 - c.y, z - c.z) === EGG_NEST) return { x: x - c.x, y: y - 1 - c.y, z: z - c.z, cell: c }
  }
  return null
}

function eggLook(level, n) {
  let r = { ring: -1, have: [0, 0, 0, 0, 0, 0, 0], need: [0, 0, 0, 0, 0, 0, 0], missing: [], blocked: [] }
  EGG_CELLS.forEach(c => {
    let id = eggId(level, n.x + c.x, n.y + 1 + c.y, n.z + c.z)
    r.need[c.color]++
    if (id === EGG_SHELL + EGG_COLOR_IDS[c.color]) { r.have[c.color]++; return }
    if (r.ring < 0) r.ring = c.ring
    r.missing.push(c)
    if (!eggFree(level, n.x + c.x, n.y + 1 + c.y, n.z + c.z)) r.blocked.push(c)
  })
  return r
}

// Lay missing straw and show the guide blocks of the lowest unfinished ring.
function eggRefresh(level, n) {
  EGG_NEST_CELLS.forEach(c => {
    if (eggId(level, n.x + c[0], n.y, n.z + c[1]) !== EGG_STRAW && eggFree(level, n.x + c[0], n.y, n.z + c[1])) eggSet(level, n.x + c[0], n.y, n.z + c[1], EGG_STRAW)
  })
  let r = eggLook(level, n)
  r.missing.forEach(c => {
    let x = n.x + c.x, y = n.y + 1 + c.y, z = n.z + c.z
    let id = eggId(level, x, y, z), want = EGG_GHOST + EGG_COLOR_IDS[c.color]
    if (c.ring === r.ring) { if (id !== want && eggFree(level, x, y, z)) eggSet(level, x, y, z, want) }
    else if (id.startsWith(EGG_GHOST)) eggSet(level, x, y, z, 'minecraft:air')
  })
  if (r.missing.length === 0) eggHatch(level, n)
  return r
}

function eggClear(level, n) {
  EGG_NEST_CELLS.forEach(c => { if (eggId(level, n.x + c[0], n.y, n.z + c[1]) === EGG_STRAW) eggSet(level, n.x + c[0], n.y, n.z + c[1], 'minecraft:air') })
  EGG_CELLS.forEach(c => { if (eggId(level, n.x + c.x, n.y + 1 + c.y, n.z + c.z).startsWith(EGG_GHOST)) eggSet(level, n.x + c.x, n.y + 1 + c.y, n.z + c.z, 'minecraft:air') })
}

function eggMessage(level, n, r, player) {
  if (r.missing.length === 0) return
  let parts = []
  for (let i = 0; i < 7; i++) if (EGG_CELLS.some(c => c.color === i && c.ring === r.ring)) parts.push(`${EGG_COLOR_NAMES[i]} ${r.have[i]}/${r.need[i]}`)
  if (r.blocked.length > 0) {
    r.blocked.slice(0, 40).forEach(c => eggRun(level, n, `particle minecraft:dust{color:[1.0,0.2,0.2],scale:2.0} ~${c.x} ~${c.y + 0.5} ~${c.z} 0.3 0.3 0.3 0 12 force`))
    player.tell(Text.of(`${r.blocked.length} spots of the egg are blocked or have the wrong block. Red dust marks them.`).red())
  }
  eggSay(player, Text.of(`Ring ${r.ring + 1} of 4: ${parts.join(', ')}`).gold())
}

// Take the next fitting shell block out of the inventory. Creative players keep theirs.
function eggTake(player, id) {
  let items = player.inventory
  for (let i = 0; i < items.containerSize; i++) {
    let stack = items.getItem(i)
    if (!stack.isEmpty() && String(stack.id) === id) {
      if (!player.isCreative()) { stack.shrink(1); items.setChanged() }
      return true
    }
  }
  return false
}

// The nest builds: a few blocks per tick, bottom to top, straight from the inventory.
function eggBuild(level, n, player) {
  let key = eggKey(level, n)
  if (eggJobs[key]) return
  eggJobs[key] = true
  let queue = eggLook(level, n).missing.filter(c => eggFree(level, n.x + c.x, n.y + 1 + c.y, n.z + c.z))
  let placed = 0, index = 0, noMore = {}
  function finish() {
    delete eggJobs[key]
    if (eggId(level, n.x, n.y, n.z) !== EGG_NEST) return
    let r = eggRefresh(level, n)
    if (r.missing.length === 0) return
    if (placed === 0) eggSay(player, Text.of(`These shell blocks are not needed any more.`).gold())
    else eggMessage(level, n, r, player)
  }
  function step() {
    let done = 0
    while (index < queue.length && done < EGG_BLOCKS_PER_TICK) {
      let c = queue[index++]
      if (noMore[c.color]) continue
      let x = n.x + c.x, y = n.y + 1 + c.y, z = n.z + c.z, id = EGG_SHELL + EGG_COLOR_IDS[c.color]
      if (!eggFree(level, x, y, z)) continue
      if (!eggTake(player, id)) { noMore[c.color] = true; continue }
      eggSet(level, x, y, z, id)
      done++; placed++
      if (placed % 4 === 1) eggRun(level, n, `playsound minecraft:block.stone.place block @a ~${c.x} ~${c.y} ~${c.z} 0.8 ${(0.8 + c.y * 0.07).toFixed(2)}`)
    }
    let stop = index >= queue.length || !player.isAlive() || String(player.level.dimension) !== String(level.dimension) ||
      player.distanceToSqr(n.x, n.y, n.z) > 4096 || eggId(level, n.x, n.y, n.z) !== EGG_NEST || level.server.playerList.getPlayer(player.uuid) == null
    if (stop) finish()
    else level.server.scheduleInTicks(1, step)
  }
  step()
}

function eggHatch(level, n) {
  let key = eggKey(level, n)
  if (eggJobs[key]) return
  eggJobs[key] = true
  let server = level.server
  // cracks run over the egg for three seconds
  for (let t = 0; t < 6; t++) {
    let k = t
    server.scheduleInTicks(1 + k * 10, () => {
      eggRun(level, n, `playsound minecraft:entity.turtle.egg_crack block @a ~ ~8 ~ 2 ${(0.6 + k * 0.1).toFixed(1)}`)
      eggRun(level, n, `particle minecraft:end_rod ~ ~8 ~ 2.5 3 2.5 0.02 ${20 + k * 15} force`)
    })
  }
  server.scheduleInTicks(64, () => {
    delete eggJobs[key]
    if (eggLook(level, n).missing.length > 0 || eggId(level, n.x, n.y, n.z) !== EGG_NEST) return
    eggSet(level, n.x, n.y, n.z, EGG_NEST_DONE)
    let loose = {}
    EGG_CELLS.forEach(c => {
      let x = n.x + c.x, y = n.y + 1 + c.y, z = n.z + c.z
      let jagged = c.y === 8 && (((c.x * 5 + c.z * 3) % 3) + 3) % 3 === 0
      if (c.y < 9 && !jagged) return
      eggSet(level, x, y, z, 'minecraft:air')
      let id = EGG_SHELL + EGG_COLOR_IDS[c.color]
      loose[id] = (loose[id] || 0) + 1
    })
    // straw floor two blocks below the full rim: the chicken looks out but cannot jump out and fall off the island
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
      if (eggSolid(x, 5, z) && eggFree(level, n.x + x, n.y + 6, n.z + z)) eggSet(level, n.x + x, n.y + 6, n.z + z, EGG_STRAW)
    }
    // the broken tip falls down next to the nest as blocks
    let side = 0
    for (let id in loose) {
      let angle = side++ * 2.1
      level.getBlock(new EggBlockPos(n.x + Math.round(5 * Math.cos(angle)), n.y + 1, n.z + Math.round(5 * Math.sin(angle)))).popItem(Item.of(id, loose[id]))
    }
    eggRun(level, n, `playsound minecraft:entity.generic.explode block @a ~ ~10 ~ 1 1.6`)
    eggRun(level, n, `playsound minecraft:ui.toast.challenge_complete player @a ~ ~10 ~ 2 1`)
    eggRun(level, n, `particle minecraft:cloud ~ ~10 ~ 2.5 1.5 2.5 0.05 120 force`)
    eggRun(level, n, `summon chicken_roost:c_rainbow ~ ~6.1 ~ {PersistenceRequired:1b,Invulnerable:1b,attributes:[{id:"minecraft:generic.scale",base:4.0d}]}`)
    eggRun(level, n, `advancement grant @a[distance=..96] only hatch_and_soar:egg_hatched`)
    eggRun(level, n, `title @a[distance=..96] title {"text":"It hatched!","color":"gold"}`)
    for (let k = 0; k < 14; k++) {
      let i = k
      server.scheduleInTicks(1 + i * 7, () => {
        let a = i * 2.4, color = EGG_FIREWORK[i % 7], fade = EGG_FIREWORK[(i + 2) % 7]
        eggRun(level, n, `summon minecraft:firework_rocket ~${(Math.cos(a) * 8).toFixed(1)} ~6 ~${(Math.sin(a) * 8).toFixed(1)} {LifeTime:${18 + i % 3 * 4},FireworksItem:{id:"minecraft:firework_rocket",count:1,components:{"minecraft:fireworks":{flight_duration:1,explosions:[{shape:"${i % 3 === 0 ? 'star' : 'large_ball'}",colors:[I;${color}],fade_colors:[I;${fade}],has_twinkle:true}]}}}}`)
      })
    }
  })
}

function eggIsShell(id) { return id.startsWith(EGG_SHELL) }

BlockEvents.placed(EGG_NEST, event => {
  let level = event.level, b = event.block, player = event.entity
  let n = { x: b.x, y: b.y, z: b.z }
  level.server.scheduleInTicks(1, () => {
    if (eggId(level, n.x, n.y, n.z) !== EGG_NEST) return
    let r = eggRefresh(level, n)
    if (player && player.isPlayer()) eggMessage(level, n, r, player)
  })
})

// The nest and its straw: shell blocks in the hand start building, everything else shows the progress.
function eggClicked(event) {
  if (String(event.hand) !== 'MAIN_HAND') return
  let player = event.player, level = event.level, b = event.block
  if (player.isCrouching()) return
  let n = eggNestFromStraw(level, b.x, b.y, b.z)
  if (!n) return
  if (eggIsShell(String(event.item.id))) eggBuild(level, n, player)
  else if (event.item.isEmpty()) eggMessage(level, n, eggRefresh(level, n), player)
  else return
  event.cancel()
}
BlockEvents.rightClicked(EGG_NEST, eggClicked)
BlockEvents.rightClicked(EGG_STRAW, eggClicked)

BlockEvents.broken(EGG_NEST, event => {
  let level = event.level, n = { x: event.block.x, y: event.block.y, z: event.block.z }
  level.server.scheduleInTicks(1, () => { if (eggId(level, n.x, n.y, n.z) !== EGG_NEST) eggClear(level, n) })
})

EGG_COLOR_IDS.forEach((color, colorIndex) => {
  // Placed by hand: a wrong colour is refused, a right one updates the guide.
  BlockEvents.placed(EGG_SHELL + color, event => {
    let level = event.level, b = event.block
    let n = eggNestFromCell(level, b.x, b.y, b.z)
    if (!n) return
    if (n.cell.color !== colorIndex) {
      if (event.entity && event.entity.isPlayer()) eggSay(event.entity, Text.of(`This spot needs a ${EGG_COLOR_NAMES[n.cell.color]} Egg Shell.`).red())
      event.cancel()
    }
    level.server.scheduleInTicks(1, () => {
      if (!eggJobs[eggKey(level, n)] && eggId(level, n.x, n.y, n.z) === EGG_NEST) eggRefresh(level, n)
    })
  })
  // Taken out again, or a guide block punched away: show the guide again.
  let again = event => {
    let level = event.level, b = event.block
    let n = eggNestFromCell(level, b.x, b.y, b.z)
    if (n) level.server.scheduleInTicks(2, () => {
      if (!eggJobs[eggKey(level, n)] && eggId(level, n.x, n.y, n.z) === EGG_NEST) eggRefresh(level, n)
    })
  }
  BlockEvents.broken(EGG_SHELL + color, again)
  BlockEvents.broken(EGG_GHOST + color, again)
})

ServerEvents.recipes(event => {
  event.shaped(EGG_NEST, ['HHH', 'HEH', 'HHH'], { H: 'minecraft:hay_block', E: 'minecraft:egg' }).id('hatch_and_soar:egg_nest')
  // The Rainbow Chicken works like every other Roost chicken (format copied from the Roost jar).
  event.custom({
    type: 'chicken_roost:roost_output', food: { tag: 'c:seeds/tier9orup' },
    chicken: { item: 'chicken_roost:c_rainbow' }, time: 100, output: { item: 'minecraft:enchanted_golden_apple' }
  }).id('hatch_and_soar:roost/rainbow')
  event.custom({
    type: 'chicken_roost:basic_breeding', food: { tag: 'c:seeds/tier9orup' },
    'left-chicken': { item: 'chicken_roost:c_rainbow' }, 'right-chicken': { item: 'chicken_roost:c_rainbow' },
    time: 100, output: { item: 'chicken_roost:c_rainbow' }
  }).id('hatch_and_soar:breeding/rainbow')
})
