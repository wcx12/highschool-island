import {chromium,webkit,firefox} from 'playwright'
import {existsSync} from 'node:fs'
// A screenshot can synchronously read the GPU buffer in software Chromium.
// Report only this exact driver warning separately. All other warnings and
// errors still fail the tests, including arbitrary messages with similar text.
export function collectReadback(message,report){
  if(message.type()!=='warning'||!/^\[\.WebGL-0x[\da-f]+\]GL Driver Message \(OpenGL, Performance, GL_CLOSE_PATH_NV, High\): GPU stall due to ReadPixels(?: \(this message will no longer repeat\))?$/i.test(message.text()))return false
  report.readbacks++
  return true
}
export function testTime(ms){
  return process.env.ISLAND_SOFTWARE==='yes'?Math.max(60000,ms*8):ms
}
// Use a temporary profile so playtests never read or change the player's save.
export async function launch(extra = {}) {
  for(const engine of [webkit,firefox]) {
    if(process.env.ISLAND_ENGINE===engine.name())return engine.launch({headless:true,...extra})
  }
  const channel = process.env.BROWSER_CHANNEL || (process.platform === 'win32' && existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined)
  const executablePath=process.env.ISLAND_CHROMIUM_PATH
  return chromium.launch({channel,executablePath,headless:true,...extra})
}
