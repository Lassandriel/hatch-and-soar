// Chicken family tree in the style of FTB StoneBlock 4, without the World Engine.
// Every chicken of Roost Ultimate 4.2.2 that is active in this pack can be reached
// from the 16 coloured egg chickens and the plain chicken alone.
// Checked by script on 21.12.2026: 121 of 121 active chickens reachable,
// no new parent pair collides with an existing Roost pair or another new pair.
// See QUESTS-PLAN.md, appendix "Hühner-Stammbaum".
// Roost's own recipes stay; this file only adds recipes.
// Recipe format copied from the Roost jar (data/chicken_roost/recipe/basic_breeding).

// [child, parent A, parent B, seed tier]. Seed tier = child tier - 1 (at least 1),
// the same rule FTB StoneBlock 4 uses for new chickens.
const NEW_BREEDING = [
  ['oakwood', 'brown', 'green', 1], // tier 1
  ['stone', 'gray', 'light_gray', 1], // tier 1
  ['feather', 'white', 'vanilla', 1], // tier 1
  ['bone', 'feather', 'white', 1], // tier 1
  ['sand', 'stone', 'yellow', 1], // tier 1
  ['gravel', 'stone', 'gray', 1], // tier 1
  ['flint', 'gravel', 'ink', 1], // tier 1
  ['black', 'ink', 'gray', 1], // tier 1
  ['cobble', 'stone', 'gravel', 1], // tier 1
  ['diorite', 'cobble', 'white', 1], // tier 1
  ['andesite', 'diorite', 'cobble', 1], // tier 1
  ['granit', 'diorite', 'pink', 1], // tier 1
  ['tuff', 'andesite', 'gray', 1], // tier 1
  ['birchwood', 'oakwood', 'white', 1], // tier 1
  ['sprucewood', 'oakwood', 'brown', 1], // tier 1
  ['darkoak', 'oakwood', 'black', 1], // tier 1
  ['junglewood', 'oakwood', 'lime', 1], // tier 1
  ['acaciawood', 'oakwood', 'orange', 1], // tier 1
  ['sugar', 'lime', 'green', 1], // tier 2
  ['apple', 'oakwood', 'red', 1], // tier 2
  ['carrot', 'orange', 'green', 1], // tier 2
  ['beetroot', 'red', 'pink', 1], // tier 2
  ['melon', 'lime', 'pink', 1], // tier 2
  ['sweetberries', 'sprucewood', 'red', 1], // tier 2
  ['glowberries', 'sweetberries', 'yellow', 1], // tier 2
  ['spidereye', 'string', 'red', 2], // tier 3
  ['rotten', 'bone', 'brown', 3], // tier 4
  ['netherrack', 'red', 'cobble', 1], // tier 2
  ['quartz', 'netherrack', 'white', 1], // tier 1
  ['soulsand', 'sand', 'black', 1], // tier 1
  ['soulsoil', 'soulsand', 'gray', 2], // tier 3
  ['basalt', 'netherrack', 'gray', 2], // tier 3
  ['endstone', 'sand', 'white', 4], // tier 5
  ['chorusfruit', 'endstone', 'purple', 4], // tier 5
  ['wool', 'string', 'white', 1], // tier 1
  ['bonemeal', 'bone', 'vanilla', 1], // tier 1
  ['charcoal', 'coal', 'oakwood', 1], // tier 2
  ['paper', 'sugar', 'white', 1], // tier 2
  ['rabbithide', 'leather', 'snow', 2], // tier 3
  ['sponge', 'water', 'yellow', 2], // tier 3
  ['blazepowder', 'blazerod', 'orange', 3], // tier 4
  ['crimstonstem', 'netherwart', 'oakwood', 1], // tier 2
  ['warpedstem', 'netherwart', 'cyan', 1], // tier 2
  ['endereye', 'enderpearl', 'blazepowder', 5], // tier 6
  ['certusquartz', 'quartz', 'light_blue', 5], // tier 6
  ['chickenosto', 'sugar', 'vanilla', 4], // tier 5
  ['biofuel', 'slime', 'sugar', 5], // tier 6
  ['chrome', 'iron', 'light_gray', 4], // tier 5
  ['tungsten', 'steel', 'obsidian', 5], // tier 6
  ['tungstensteel', 'tungsten', 'steel', 6], // tier 7
  ['adamantium', 'tungstensteel', 'netherite', 7], // tier 8
  ['iridium', 'platinum', 'enderium', 7], // tier 8
  ['netherite', 'diamond', 'basalt', 6], // tier 7
]

// Chickens without a self-breeding recipe in Roost 4.2.2: [chicken, seed tier = own tier].
const SELF_BREEDING = [
  ['blue', 1],
  ['chickenosto', 5],
  ['xp', 6],
]

function addBreeding(event, seedTier, left, right, output, id) {
  event.custom({
    type: 'chicken_roost:basic_breeding',
    food: { tag: `c:seeds/tier${seedTier}orup` },
    'left-chicken': { item: `chicken_roost:c_${left}` },
    'right-chicken': { item: `chicken_roost:c_${right}` },
    time: 20,
    output: { item: `chicken_roost:c_${output}` }
  }).id(id)
}

ServerEvents.recipes(event => {
  NEW_BREEDING.forEach(([child, a, b, seedTier]) => {
    addBreeding(event, seedTier, a, b, child, `hatch_and_soar:roost/breeding/${child}`)
  })
  SELF_BREEDING.forEach(([chicken, seedTier]) => {
    addBreeding(event, seedTier, chicken, chicken, chicken, `hatch_and_soar:roost/copying/${chicken}`)
  })
})
