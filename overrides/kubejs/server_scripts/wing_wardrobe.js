// Wing wardrobe in the FTB Team Bases lobby (decision 21.12.2026).
//
// The lobby structure (single_layer_islands:lobby, built by
// werkzeuge/lobby_structures.py) has five buttons, each on its own pedestal
// block. Pressing a button puts the matching white starting wings in the
// Curios back slot and removes any other starting wings from the inventory,
// from backpacks and other containers carried there, and from the ground if
// this player dropped them, so a player only ever owns one of them. All other wings come from quests
// and the shop.
//
// Players may switch as often as they like until they have been on an island
// once (their own team base or a friend's). From then on the buttons only
// show a message. Going back to the lobby later is normal and allowed.

const LOBBY = 'ftbteambases:lobby'
const LOCK_KEY = 'hatch_and_soar_wing_choice_locked'

// Pedestal block under the button -> [wings item, display name].
// Keep in sync with WARDROBE in werkzeuge/lobby_structures.py.
const WARDROBE = {
  'minecraft:white_wool': ['icarus:white_feathered_wings', 'Feathered Wings'],
  'minecraft:white_concrete': ['icarus:white_light_wings', 'Light Wings'],
  'minecraft:white_terracotta': ['icarus:white_dragon_wings', 'Dragon Wings'],
  'minecraft:smooth_quartz': ['icarus:white_mechanical_feathered_wings', 'Mechanical Feathered Wings'],
  'minecraft:calcite': ['icarus:white_mechanical_leather_wings', 'Mechanical Leather Wings']
}

// "ftbteambases:lobby" from either a ResourceLocation or a ResourceKey.
function dimensionId(level) {
  const text = String(level.dimension)
  const match = text.match(/([a-z0-9_.-]+:[a-z0-9_.\/-]+)\]?$/)
  return match ? match[1] : text
}

const ITEM_HANDLER = Java.loadClass('net.neoforged.neoforge.capabilities.Capabilities$ItemHandler').ITEM

function isStartingWing(stack) {
  const id = String(stack.id)
  for (const pedestal in WARDROBE) if (WARDROBE[pedestal][0] === id) return true
  return false
}

// Starting wings inside backpacks, shulker boxes and the like. "clear" only
// sees the inventory itself. Goes a few levels deep (backpack in a backpack).
function clearContainer(stack, depth) {
  if (stack.empty || depth > 4) return
  const handler = stack.getCapability(ITEM_HANDLER)
  if (!handler) return
  for (let slot = 0; slot < handler.getSlots(); slot++) {
    let inside = handler.getStackInSlot(slot)
    if (inside.empty) continue
    if (isStartingWing(inside)) handler.extractItem(slot, inside.count, false)
    else clearContainer(inside, depth + 1)
  }
}

// Starting wings this player threw on the lobby floor.
function clearDropped(player) {
  const box = player.boundingBox.inflate(64)
  player.level.getEntities(player, box).forEach(entity => {
    if (String(entity.type) !== 'minecraft:item' || !isStartingWing(entity.item)) return
    if (entity.owner && String(entity.owner.uuid) === String(player.uuid)) entity.discard()
  })
}

BlockEvents.rightClicked(event => {
  if (String(event.hand) !== 'MAIN_HAND') return
  if (!String(event.block.id).endsWith('_button')) return
  if (dimensionId(event.level) !== LOBBY) return
  const choice = WARDROBE[String(event.block.down.id)]
  if (!choice) return

  const player = event.player
  if (player.persistentData.getBoolean(LOCK_KEY)) {
    player.tell(Text.of('You already chose your wings. Unlock more through quests and the shop.').gold())
    return
  }
  const name = player.username
  for (const pedestal in WARDROBE) {
    event.server.runCommandSilent(`clear ${name} ${WARDROBE[pedestal][0]}`)
  }
  // A problem with a container of some mod must never stop the wardrobe itself.
  try {
    player.inventory.allItems.forEach(stack => clearContainer(stack, 0))
    clearDropped(player)
  } catch (error) {
    console.warn(`Wing wardrobe could not search containers: ${error}`)
  }
  event.server.runCommandSilent(`curios replace back 0 ${name} with ${choice[0]}`)
  player.tell(Text.of(`You now wear ${choice[1]}. You can change them until you visit an island.`).gold())
})

// Lock the choice once the player has been in any team base world: those are
// FTB Team Bases dimensions other than the lobby. The overworld does not
// count, because new players pass through it before being sent to the lobby.
PlayerEvents.tick(event => {
  const player = event.player
  if (player.tickCount % 20 !== 0) return
  if (player.persistentData.getBoolean(LOCK_KEY)) return
  const dim = dimensionId(player.level)
  if (dim.startsWith('ftbteambases:') && dim !== LOBBY) {
    player.persistentData.putBoolean(LOCK_KEY, true)
  }
})
