import {chromium,webkit,firefox} from 'playwright'
import {existsSync} from 'node:fs'
// Use a temporary profile so playtests never read or change the player's save.
export async function launch(extra = {}) {
  for(const engine of [webkit,firefox]) {
    if(process.env.ISLAND_ENGINE===engine.name())return engine.launch({headless:true,...extra})
  }
  const channel = process.env.BROWSER_CHANNEL || (process.platform === 'win32' && existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined)
  return chromium.launch({channel,headless:true,...extra})
}
