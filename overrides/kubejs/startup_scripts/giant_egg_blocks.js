// Blocks of the giant rainbow egg (chapter "The Giant Egg").
// Textures, models and blockstates: werkzeuge/riesen-ei/assets.py. Behaviour: server_scripts/giant_egg.js.

const EGG_COLORS = [
  ['violet', 'Violet'], ['blue', 'Blue'], ['light_blue', 'Light Blue'], ['green', 'Green'],
  ['yellow', 'Yellow'], ['orange', 'Orange'], ['red', 'Red']
]

StartupEvents.registry('block', event => {
  EGG_COLORS.forEach(entry => {
    event.create('hatch_and_soar:egg_shell_' + entry[0])
      .displayName(entry[1] + ' Egg Shell')
      .stoneSoundType().hardness(0.8).resistance(1200)

    // Building guide: see-through, no collision, a placed block simply replaces it.
    // The name is what Jade shows when the player looks at the spot.
    event.create('hatch_and_soar:egg_ghost_' + entry[0])
      .displayName('Place here: ' + entry[1] + ' Egg Shell')
      .defaultTranslucent().notSolid().noCollision().transparent(true)
      .suffocating(false).viewBlocking(false).redstoneConductor(false).noValidSpawns(true)
      .canBeReplaced(() => true)
      .hardness(0).resistance(0).glassSoundType().noDrops().noItem()
  })

  event.create('hatch_and_soar:egg_nest').displayName('Giant Egg Nest').grassSoundType().hardness(1).resistance(1200)
  event.create('hatch_and_soar:egg_nest_hatched').displayName('Hatched Egg Nest').grassSoundType().hardness(1).resistance(1200).noDrops().noItem()
  event.create('hatch_and_soar:nest_straw').displayName('Nest Straw').grassSoundType().hardness(0.3).resistance(1200).noDrops().noItem()
})
