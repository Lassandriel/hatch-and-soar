// Pause menu: "Report a Bug" opens the issue page of this pack, after Minecraft's own "open this link?" question.
// The FTB pause menu has no bug button, so "Mods" makes room for ours. If the original pause menu is used
// instead, its "Report Bugs" button (Mojang's bug tracker) is replaced.
// The title screen has the same button in config/fancymenu/customization.
const BUG_URL = 'https://github.com/Lassandriel/hatch-and-soar/issues/new?template=bug_report.yml'
const $BugButton = Java.loadClass('net.minecraft.client.gui.components.Button')
const $BugLink = Java.loadClass('net.minecraft.client.gui.screens.ConfirmLinkScreen')
const $BugText = Java.loadClass('net.minecraft.network.chat.Component')

function addBugButton(event) {
  let screen = event.getScreen()
  let name = String(screen).split('@')[0] // class name; scripts may not call getClass()
  let ftb = name === 'dev.ftb.mods.pmapi.menu.PauseMenuScreen'
  if (!ftb && name !== 'net.minecraft.client.gui.screens.PauseScreen') return
  let key = ftb ? 'ftbpmapi.generic.mods' : 'menu.reportBugs'
  let old = null
  event.getListenersList().forEach(w => {
    try { if (String(w.getMessage().getContents().getKey()) === key) old = w } catch (e) {} // not every widget has a translated text
  })
  if (!old) return
  let x = old.getX(), width = old.getWidth()
  if (ftb) {
    let half = (width - 8) / 2
    old.setWidth(half)
    x += half + 8
    width = half
  } else {
    old.visible = false
  }
  event.addListener($BugButton.builder($BugText.literal('Report a Bug'), b => $BugLink.confirmLinkNow(screen, BUG_URL))
    .bounds(x, old.getY(), width, 20).build())
}

// An uncaught error in here crashes the game while it starts, a missing button does not
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
  try { addBugButton(event) } catch (e) { console.error('report_bug.js: ' + e) }
})
