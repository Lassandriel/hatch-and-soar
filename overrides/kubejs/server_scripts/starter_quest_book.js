// Every player starts with the FTB Quests book (decision 21.12.2026).
//
// Given once per player and world, on the first login. A lost book can be
// crafted again.

const QUEST_BOOK = 'ftbquests:book'
const BOOK_KEY = 'hatch_and_soar_quest_book_given'

PlayerEvents.loggedIn(event => {
  const player = event.player
  if (player.persistentData.getBoolean(BOOK_KEY)) return
  player.give(QUEST_BOOK)
  player.persistentData.putBoolean(BOOK_KEY, true)
})
