// There is no elytra in this pack (decision 21.12.2026): hide it from JEI.
// The elytra in End ship item frames is not removed by this script, see
// PLAN.md, list "Questbuch: Platzhalter und offene Punkte".
RecipeViewerEvents.removeEntries('item', event => {
  event.remove('minecraft:elytra')
})
