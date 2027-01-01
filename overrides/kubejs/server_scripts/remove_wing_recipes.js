// Wings cannot be crafted in this pack. They are only given by quests
// (chapter "Wings") and sold in the quest book shop (chapter "Island Market").
// Decision 21.12.2026.
//
// Measured in the jars (Icarus 4.8.1, Icarus: Re-Winged 1.1.3): both mods only
// add wing recipes, 168 in total (Icarus: 8 shaped + 80 recolouring recipes,
// Re-Winged: 74 shaped). Removing every recipe of both mods therefore removes
// exactly the wing recipes, including recolouring.
ServerEvents.recipes(event => {
  event.remove({ mod: 'icarus' })
  event.remove({ mod: 'icarusrewinged' })

  // There is no elytra in this pack (decision 21.12.2026).
  // Vanilla has no crafting recipe for it; this catches any mod that adds one.
  event.remove({ output: 'minecraft:elytra' })
})
