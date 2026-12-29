// Runs the test scripts, three at a time, and prints the output of each.
// Usage: npm test, or npm test -- multi.cjs regress.cjs for some of them.
const {spawn}=require('node:child_process')
const path=require('node:path')
// Longest first, so the short ones fill the gaps.
const all=['multi.cjs','regress.cjs','layers.cjs','colors-test.cjs','catalog-test.cjs','fit-test.cjs','test-textile.cjs','layers-draw.cjs']
const asked=process.argv.slice(2)
const unknown=asked.filter(name=>!all.includes(name))
if(unknown.length)throw new Error('No such test: '+unknown.join(', '))
const queue=asked.length?asked:all.slice()
const results=[]
function start(){
 const script=queue.shift()
 if(!script)return Promise.resolve()
 return new Promise(resolve=>{
  const run=spawn(process.execPath,[path.join(__dirname,script)],{cwd:path.join(__dirname,'..'),timeout:300000})
  let text=''
  run.stdout.on('data',data=>text+=data)
  run.stderr.on('data',data=>text+=data)
  run.on('close',(code,signal)=>{
   results.push([script,code===0?'PASS':'FAIL ('+(signal||'exit '+code)+')'])
   console.log('\n=== '+script+'\n'+text.trimEnd())
   resolve()
  })
 }).then(start)
}
Promise.all([start(),start(),start()]).then(()=>{
 console.log('\n=== Summary')
 for(const [script,result] of results)console.log(result.padEnd(14),script)
 if(results.some(([,result])=>result!=='PASS'))process.exitCode=1
})
