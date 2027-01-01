// Locked items (decisions 21.12.2026, QUESTS-PLAN.md questions 12 and 13).
// Their recipes are removed here; client_scripts/hide_locked_items.js hides them in JEI.
// Recipe ids read from the jars (Excessive Utilities 1.13.0, Mekanism 10.7.20,
// Industrial Foregoing 3.6.40). Each recipe is removed by output and by id, because
// mod-specific recipe types (shaped_unstable, snow_globe, qed, mek_data) may not
// expose their output to KubeJS.

// [item, recipe ids that make it]
const LOCKED = [
  // Flying without wings: wings are the only way to fly in this pack (question 13)
  ['excessive_utilities:angel_ring', [
    'excessive_utilities:unstable/angel_ring_invisible', 'excessive_utilities:unstable/angel_ring_bat',
    'excessive_utilities:unstable/angel_ring_feather', 'excessive_utilities:unstable/angel_ring_gold',
    'excessive_utilities:unstable/angel_ring_butterfly', 'excessive_utilities:unstable/angel_ring_demon',
    'excessive_utilities:angel_ring_conversion_invisible', 'excessive_utilities:angel_ring_conversion_feather',
    'excessive_utilities:angel_ring_conversion_gold', 'excessive_utilities:angel_ring_conversion_demon',
    'excessive_utilities:angel_ring_conversion_butterfly', 'excessive_utilities:angel_ring_conversion_bat']],
  ['mekanism:jetpack', ['mekanism:jetpack']],
  ['mekanism:jetpack_armored', ['mekanism:jetpack_armored']],
  // Ores from nothing: ores only come from chickens and machines (question 12)
  ['industrialforegoing:laser_drill', ['industrialforegoing:laser_drill']],
  ['industrialforegoing:ore_laser_base', ['industrialforegoing:ore_laser_base']],
  ['industrialforegoing:fluid_laser_base', ['industrialforegoing:fluid_laser_base']],
  ['mekanism:digital_miner', ['mekanism:digital_miner']],
  ['excessive_utilities:depths_portal', ['excessive_utilities:unstable/depths_portal']],
  ['excessive_utilities:quantum_quarry', ['excessive_utilities:snow_globe/quantum_quarry']],
  ['excessive_utilities:quantum_quarry_actuator', ['excessive_utilities:quantum_quarry_actuator']],
  // Confirmed 21.12.2026: ender quarry with all upgrades, MekaSuit flight module
  ['excessive_utilities:ender_quarry', ['excessive_utilities:ender_quarry']],
  ['excessive_utilities:ender_quarry_upgrade_base', ['excessive_utilities:qed/ender_quarry_upgrade_base']],
  ['excessive_utilities:ender_quarry_fortune_upgrade', ['excessive_utilities:ender_quarry_fortune_upgrade']],
  ['excessive_utilities:ender_quarry_fortune_two_upgrade', ['excessive_utilities:ender_quarry_fortune_two_upgrade']],
  ['excessive_utilities:ender_quarry_fortune_three_upgrade', ['excessive_utilities:ender_quarry_fortune_three_upgrade']],
  ['excessive_utilities:ender_quarry_silk_touch_upgrade', ['excessive_utilities:ender_quarry_silk_touch_upgrade']],
  ['excessive_utilities:ender_quarry_speed_upgrade', ['excessive_utilities:ender_quarry_speed_upgrade']],
  ['excessive_utilities:ender_quarry_speed_two_upgrade', ['excessive_utilities:ender_quarry_speed_two_upgrade']],
  ['excessive_utilities:ender_quarry_speed_three_upgrade', ['excessive_utilities:ender_quarry_speed_three_upgrade']],
  ['excessive_utilities:ender_quarry_world_hole_upgrade', ['excessive_utilities:ender_quarry_world_hole_upgrade']],
  ['excessive_utilities:depth_first_search_upgrade', ['excessive_utilities:depth_first_search_upgrade']],
  ['mekanism:module_gravitational_modulating_unit', ['mekanism:module_gravitational_modulating_unit']],
  // Second round (test 22.12.2026): the other ways to fly without wings
  ['mekanism:module_jetpack_unit', ['mekanism:module_jetpack_unit']],
  ['mekanism:module_elytra_unit', ['mekanism:module_elytra_unit']],
  ['mekanism:hdpe_elytra', ['mekanism:hdpe_elytra']],
  ['oritech:jetpack', ['oritech:crafting/basicjetpack', 'oritech:crafting/basicjetpackalt']],
  ['oritech:exo_jetpack', ['oritech:crafting/exojetpack']],
  ['oritech:jetpack_elytra', ['oritech:crafting/boostedelytra']],
  ['oritech:jetpack_exo_elytra', ['oritech:crafting/exoboostedelytra', 'oritech:crafting/exoboostedelytraalt']],
  ['excessive_utilities:ring_of_the_flying_squid', ['excessive_utilities:ring_of_the_flying_squid']],
  // Quarry addon: decision 22.12.2026
  ['oritech:quarry_addon', ['oritech:crafting/addon/quarry']],
]

// Recipes without a locked item as output: the Oritech augment for creative
// flight, and the particle collision that makes an elytra.
const LOCKED_RECIPES = ['oritech:augment/flight', 'oritech:particle/elytra']

ServerEvents.recipes(event => {
  for (const [item, ids] of LOCKED) {
    event.remove({ output: item })
    for (const id of ids) event.remove({ id: id })
  }
  for (const id of LOCKED_RECIPES) event.remove({ id: id })
})
