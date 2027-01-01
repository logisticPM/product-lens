import {readFileSync} from 'node:fs'
import {checkout} from './shop.mjs'
export function app(url = new URL('settings.json',import.meta.url)) {
  const {layout,checkout:rule,copy} = JSON.parse(readFileSync(url,'utf8'))
  return {
    page: () => '<!doctype html><meta name="viewport" content="width=device-width"><style>body{margin:0;display:flex;font:16px system-ui}nav{width:min('+layout.width+'px,45vw);background:#e2eae8;min-height:100vh}main{flex:1}p{padding:14px}</style><nav><p>Notebook</p><p>Drafts</p><p>Archive</p></nav><main><p>Field notes</p><p>A wider writing pane leaves space to think.</p></main>',
    total: order => checkout(rule,order),
    prompt: notes => copy.instruction+'\nUse only these facts:\n'+notes
  }
}
