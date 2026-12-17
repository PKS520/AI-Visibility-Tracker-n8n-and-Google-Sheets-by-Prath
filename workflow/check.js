// runs the workflow's own code steps with stand in Sheet, Search Console and Gemini data
const fs=require('fs'),assert=require('assert');
const w=JSON.parse(fs.readFileSync(process.argv[2]||__dirname+'/ai-visibility-tracker.json'));
const run=(data,input)=>{const out={...data};const x=(n,inp)=>out[n]=new Function('$','$input',w.nodes.find(z=>z.name===n).parameters.jsCode)(k=>({all:()=>out[k].map(i=>i.json||i).map(json=>({json})),first:()=>({json:(out[k][0].json||out[k][0])})}),{all:()=>inp.map(json=>({json})),first:()=>({json:inp[0]})}).map(i=>i.json);return {x,out}};
const biz=Object.entries({brand_name:'Acme Gardens',website:'https://www.acme.co.uk',email_to:'a@example.com',search_console_site:'sc-domain:acme.co.uk',max_questions:'3'}).map(([setting,value])=>({setting,value}));
const {x,out}=run({'Read Business':biz,'Read Competitors':[{name:'Rival Ltd'}],'Read Questions':[{question:'typed one',approved:'yes',source:'typed'},{question:'held back',approved:'no'}],'Read Results':[{week:'2000-01-01',question:'typed one',status:'Appears'}]});
const sc={rows:[{keys:['short query'],impressions:999},{keys:['who can cut my big hedge'],impressions:50},{keys:['best garden firm near me please'],impressions:90}]};
const [plan]=x('Plan Checks',[sc]);
assert.deepStrictEqual(plan.added.map(a=>a.impressions),[90,50]);assert.strictEqual(plan.checks.length,9);assert(plan.checks[0].body.tools);
const reply=(t,src)=>({candidates:[{content:{parts:[{text:t}]},groundingMetadata:{groundingChunks:src.map(title=>({web:{title}}))}}]});
const replies=plan.checks.map(c=>c.question==='typed one'?reply('Try Rival Ltd.',['yell.com']):c.question.startsWith('best')?reply('Acme Gardens is good.',['acme.co.uk']):{error:'429'});
const r=x('Score Answers',replies);
assert.deepStrictEqual(r.map(a=>[a.status,a.change,a.website_cited]),[['Not seen','Lost','no'],['Appears','New','yes'],['Not checked','','no']]);
assert.strictEqual(r[0].competitors,'Rival Ltd');
const [mail]=x('Write Summary',r);assert(mail.subject.includes('1 lost'));assert(mail.text.includes('yell.com'));
const off=run({'Read Business':biz,'Read Competitors':[],'Read Questions':[{question:'q',approved:'yes'}],'Read Results':[]}).x('Plan Checks',[{error:'403'}])[0];
assert(!off.connected&&off.checks.length===3);
console.log('all checks passed');console.log(mail.text);
