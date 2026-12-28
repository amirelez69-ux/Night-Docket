const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {server}=require('../server');
let base;
before(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port;});
after(()=>new Promise(resolve=>server.close(resolve)));
async function api(action,body={}){
 const r=await fetch(base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 return {status:r.status,...await r.json()};
}
const credentials=d=>({code:d.state.code,token:d.token});
test('static pages and health work',async()=>{
 assert.equal(await (await fetch(base+'/health')).text(),'ok');
 const page=await (await fetch(base)).text();assert.match(page,/NIGHT DOCKET/);
 for(const p of ['/style.css','/app.js'])assert.equal((await fetch(base+p)).status,200);
 assert.equal((await fetch(base+'/case.js')).status,404);
});
test('complete solo case and scoring',async()=>{
 let d=await api('create',{name:'Solo',solo:true}), c=credentials(d);
 assert.equal(d.state.phase,'round');assert.equal(d.state.clues.length,5);assert.equal(d.state.solution,undefined);
 for(let i=0;i<3;i++)d=await api('advance',c);
 assert.equal(d.state.phase,'verdict');assert.equal(d.state.clues.length,15);
 assert.equal((await api('submit',{...c,suspect:'elliot',motive:'fraud',evidence:['c12']})).status,400);
 d=await api('submit',{...c,suspect:'elliot',motive:'fraud',evidence:['c12','c7']});
 assert.equal(d.state.phase,'results');assert.equal(d.state.scores[0].total,16);assert.equal(d.state.solution.suspect,'elliot');
 d=await api('reset',c);assert.equal(d.state.phase,'lobby');assert.equal(d.state.clues.length,0);
});
test('five independent detectives, privacy, share, host controls, verdicts',async()=>{
 const host=await api('create',{name:'Host'}), h=credentials(host), creds=[h];
 for(let i=1;i<=4;i++){const d=await api('join',{name:'Detective '+i,code:h.code});assert.equal(d.status,200);creds.push(credentials(d));}
 assert.equal((await api('join',{name:'Sixth',code:h.code})).status,400);
 assert.equal((await api('start',creds[1])).status,400);
 assert.equal((await api('state',{code:h.code,token:'invalid'})).status,403);
 await api('start',h);
 let views=await Promise.all(creds.map(c=>api('state',c)));
 assert.equal(new Set(views.flatMap(v=>v.state.clues.map(c=>c.id))).size,5);
 for(const v of views){assert.equal(v.state.clues.length,1);assert.equal(v.state.solution,undefined);}
 const first=views[0].state.clues[0].id;
 assert.equal((await api('share',{...creds[1],id:first})).status,400);
 await api('share',{...h,id:first});
 assert.equal((await api('state',creds[1])).state.shared[0].id,first);
 await api('message',{...creds[1],message:'What did you find?'});
 assert.equal((await api('state',h)).state.messages[0].text,'What did you find?');
 for(let i=0;i<3;i++)await api('advance',h);
 views=await Promise.all(creds.map(c=>api('state',c)));
 assert.equal(views[4].state.clues.length,3);
 for(let i=0;i<5;i++){
   const v=await api('submit',{...creds[i],suspect:'elliot',motive:'fraud',evidence:views[i].state.clues.slice(0,2).map(x=>x.id)});
   assert.equal(v.state.phase,i===4?'results':'verdict');
 }
 const final=await api('state',h);assert.equal(final.state.scores.length,5);assert.equal(final.state.solution.suspect,'elliot');
});
