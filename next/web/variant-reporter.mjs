import {mkdirSync,writeFileSync} from 'node:fs'
import {relative,sep} from 'node:path'

// Keep only source locations, titles and test outcomes. Never export request data.
export default class VariantReporter {
 onBegin(config,suite){this.suite=suite}
 onEnd(){
  const tests=this.suite.allTests().map(test=>({
   file:relative('tests',test.location.file).split(sep).join('/'),
   line:test.location.line,
   title:test.title,
   outcome:test.outcome(),
   results:test.results.map(r=>r.status)
  }))
  mkdirSync('evidence/f2',{recursive:true})
  writeFileSync('evidence/f2/executed.json',JSON.stringify(tests,null,2))
 }
}
