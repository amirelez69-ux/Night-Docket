const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {server}=require('../server');
const {cases}=require('../case');
let base;
before(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port;});
after(()=>new Promise(resolve=>server.close(resolve)));
async function api(action,body={}){
 const r=await fetch(base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 return {status:r.status,...await r.json()};
}
const credentials=d=>({code:d.state.code,token:d.token});
const ready=(c,v,yes=true)=>api('ready',{...c,caseId:v.caseId,round:v.round,ready:yes});
const voteAll=async(creds,v)=>{let result;for(const c of creds)result=await ready(c,v);return result;};
function correct(v){return cases.find(c=>c.rounds[0].clues[0].body===v.clues.find(x=>x.id==='c1').body&&c.rounds[1].clues[0].body===v.clues.find(x=>x.id==='c6').body).solution;}
test('static files and three playable audio tracks',async()=>{
 assert.equal(await (await fetch(base+'/health')).text(),'ok');
 assert.match(await (await fetch(base)).text(),/NIGHT DOCKET/);
 for(const p of ['/style.css','/app.js'])assert.equal((await fetch(base+p)).status,200);
 assert.equal((await fetch(base+'/case.js')).status,404);
 assert.equal((await fetch(base+'/case-original.js')).status,404);
 assert.equal((await fetch(base+'/case-archive.js')).status,404);
 assert.equal((await fetch(base+'/case-alternates.js')).status,404);
 const image=await fetch(base+'/assets/detective-office.webp');assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/webp');assert.ok((await image.arrayBuffer()).byteLength>10000);
 for(const slug of ['rain-on-the-blinds','city-without-sleep','closing-time']){
  const r=await fetch(base+'/music/'+slug+'.mp3',{headers:{Range:'bytes=0-99'}});assert.equal(r.status,206);assert.equal(r.headers.get('content-type'),'audio/mpeg');assert.equal((await r.arrayBuffer()).byteLength,100);
 }
});
test('each variant is distinct, structurally valid, and has consistent proof',()=>{
 assert.equal(cases.length,19);
 assert.equal(new Set(cases.map(c=>c.id)).size,8);
 assert.equal(new Set(cases.filter(c=>c.id==='broadcast').map(c=>c.solution.suspect)).size,5);
 for(const id of new Set(cases.map(c=>c.id))){
  const family=cases.filter(c=>c.id===id);assert.equal(family.length,id==='broadcast'?5:2);
  assert.equal(new Set(family.map(c=>c.solution.suspect)).size,family.length);assert.equal(new Set(family.map(c=>c.solution.motive)).size,family.length);
  for(const c of family){assert.deepEqual(c.suspects,family[0].suspects);assert.deepEqual(c.motives,family[0].motives);assert.equal(c.briefing,family[0].briefing);}
 }
 for(const c of cases){
  assert.equal(c.rounds.length,3);assert.ok(c.rounds.every(r=>r.clues.length===5));
  const clues=c.rounds.flatMap(r=>r.clues);
  assert.equal(new Set(clues.map(x=>x.id)).size,15);
  assert.ok(c.suspects.some(s=>s.id===c.solution.suspect));
  assert.ok(c.motives.some(m=>m.id===c.solution.motive));
  assert.ok(c.solution.evidence.every(id=>clues.some(x=>x.id===id)));
  assert.equal(c.suspects.length,5);assert.equal(c.motives.length,5);assert.ok(c.question);assert.equal(new Set(c.suspects.map(s=>s.id)).size,5);assert.equal(new Set(c.motives.map(m=>m.id)).size,5);
  assert.ok(c.solution.evidence.map(id=>clues.find(x=>x.id===id).body).some(body=>body.includes(c.suspects.find(s=>s.id===c.solution.suspect).name.split(' ')[0])||body.includes(c.suspects.find(s=>s.id===c.solution.suspect).name.split(' ').at(-1))));
 }
});
test('six-minute solo rounds, all five alternate case outcomes and scoring',async()=>{
 let d=await api('create',{name:'Solo',solo:true,selection:'broadcast'}), c=credentials(d);
 const seen=new Set();
 for(let play=0;play<5;play++){
  assert.equal(d.state.phase,'round');assert.equal(d.state.clues.length,5);assert.equal(d.state.solution,undefined);
  assert.equal(d.state.roundDuration,360000);assert.ok(d.state.deadline-d.state.serverTime>359000);
  const stale=d.state;
  d=await ready(c,d.state);assert.equal(d.state.round,1);
  assert.equal((await ready(c,stale)).status,400);
  d=await ready(c,d.state);d=await ready(c,d.state);
  assert.equal(d.state.phase,'verdict');assert.equal(d.state.clues.length,15);
  const solution=correct(d.state);
  assert.equal((await api('submit',{...c,suspect:solution.suspect,motive:solution.motive,evidence:['c12']})).status,400);
  d=await api('submit',{...c,suspect:solution.suspect,motive:solution.motive,evidence:['c12','c8']});
  assert.equal(d.state.phase,'results');assert.equal(d.state.scores[0].total,16);
  assert.equal(d.state.solution.suspect,solution.suspect);seen.add(d.state.solution.suspect);
  const oldId=d.state.caseId;d=await api('reset',c);assert.equal(d.state.phase,'lobby');assert.equal(d.state.clues.length,0);assert.notEqual(d.state.caseId,oldId);
  d=await api('start',c);
 }
 assert.equal(seen.size,5);
});
test('five detectives, privacy, vote/undo, stale votes and unanimous round changes',async()=>{
 const host=await api('create',{name:'Host',selection:'broadcast'}),h=credentials(host),creds=[h];
 for(let i=1;i<=4;i++){const d=await api('join',{name:'Detective '+i,code:h.code});assert.equal(d.status,200);creds.push(credentials(d));}
 assert.equal((await api('join',{name:'Sixth',code:h.code})).status,400);
 assert.equal((await api('start',creds[1])).status,400);
 assert.equal((await api('select',{...creds[1],selection:'ticket'})).status,400);
 assert.equal((await api('select',{...h,selection:'not-a-case'})).status,400);
 assert.equal((await api('state',{code:h.code,token:'invalid'})).status,403);
 let d=await api('start',h),v=d.state;
 let views=await Promise.all(creds.map(c=>api('state',c)));
 assert.equal(new Set(views.flatMap(v=>v.state.clues.map(c=>c.id))).size,5);
 for(const x of views){assert.equal(x.state.clues.length,1);assert.equal(x.state.solution,undefined);}
 const first=views[0].state.clues[0].id;
 assert.equal((await api('share',{...creds[1],id:first})).status,400);
 await api('share',{...h,id:first});
 assert.equal((await api('state',creds[1])).state.shared[0].id,first);
 await api('message',{...creds[1],message:'What did you find?'});
 assert.equal((await api('state',h)).state.messages[0].text,'What did you find?');
 assert.equal((await api('advance',h)).status,404);
 d=await ready(h,v);assert.equal(d.state.round,0);assert.equal(d.state.players.filter(p=>p.ready).length,1);
 d=await ready(h,v,false);assert.equal(d.state.players.filter(p=>p.ready).length,0);
 for(let i=0;i<4;i++){d=await ready(creds[i],v);assert.equal(d.state.round,0);}
 d=await ready(creds[4],v);assert.equal(d.state.round,1);assert.ok(d.state.players.every(p=>!p.ready));
 assert.equal((await ready(h,v)).status,400);
 d=await voteAll(creds,d.state);assert.equal(d.state.round,2);
 d=await voteAll(creds,d.state);assert.equal(d.state.phase,'verdict');
 views=await Promise.all(creds.map(c=>api('state',c)));
 for(let i=0;i<5;i++){
   assert.equal(views[i].state.clues.length,3);
   const v=await api('submit',{...creds[i],suspect:'elliot',motive:'fraud',evidence:views[i].state.clues.slice(0,2).map(x=>x.id)});
   assert.equal(v.state.phase,i===4?'results':'verdict');
 }
 const final=await api('state',h);assert.equal(final.state.scores.length,5);assert.ok(final.state.solution.suspect);
});
test('elapsed round deadlines automatically advance without any votes',async()=>{
 const d=await api('create',{name:'Clock Test',solo:true}),c=credentials(d);
 const realNow=Date.now;let simulated=d.state.deadline+1;
 try {
  Date.now=()=>simulated;
  let next=await api('state',c);assert.equal(next.state.round,1);
  simulated=next.state.deadline+1;next=await api('state',c);assert.equal(next.state.round,2);
  simulated=next.state.deadline+1;next=await api('state',c);assert.equal(next.state.phase,'verdict');
  simulated=next.state.deadline+1;next=await api('state',c);assert.equal(next.state.phase,'results');
  assert.equal(next.state.scores[0].total,0);
 }finally{Date.now=realNow;}
});

test('catalog and explicit host selection expose no answer',async()=>{
 const r=await fetch(base+'/api/catalog'),{catalog}=await r.json();
 assert.equal(catalog.length,8);assert.equal(catalog.reduce((n,c)=>n+c.outcomes,0),19);
 assert.ok(catalog.every(c=>!c.solution&&!c.rounds&&!c.suspects));
 const d=await api('create',{name:'Catalog host',selection:'ticket'}),h=credentials(d);
 assert.equal(d.state.case.id,'ticket');
 const guest=await api('join',{name:'Catalog guest',code:h.code}),g=credentials(guest);
 let next=await api('select',{...h,selection:'glass-orchid'});
 assert.equal(next.state.case.id,'glass-orchid');assert.equal(next.state.solution,undefined);
 assert.equal((await api('state',g)).state.case.id,'glass-orchid');
 next=await api('start',h);assert.equal(next.state.case.id,'glass-orchid');
 assert.equal((await api('select',{...h,selection:'ticket'})).status,400);
});

test('all 8 mysteries are playable and surprise mode rotates without repeats',async()=>{
 let d=await api('create',{name:'Surprise detective',solo:true,selection:'random'}),h=credentials(d);
 const seen=new Set();
 for(let n=0;n<8;n++){
  assert.ok(!seen.has(d.state.case.id));seen.add(d.state.case.id);
  assert.ok(!d.state.solution);
  for(let i=0;i<3;i++)d=await ready(h,d.state);
  assert.equal(d.state.clues.length,15);
  const solution=correct(d.state);
  d=await api('submit',{...h,suspect:solution.suspect,motive:solution.motive,evidence:solution.evidence.slice(0,2)});
  assert.equal(d.state.phase,'results');assert.equal(d.state.scores[0].total,16);
  assert.equal(d.state.solution.suspect,solution.suspect);
  d=await api('reset',h);
  d=await api('start',h);
 }
 assert.equal(seen.size,8);
});

test('every archive case alternates real culprits and motives before repeating',async()=>{
 for(const id of [...new Set(cases.map(c=>c.id))].filter(id=>id!=='broadcast')){
  let d=await api('create',{name:'Archive '+id,solo:true,selection:id}),h=credentials(d);
  const seen=new Set();let last;
  for(let play=0;play<3;play++){
   assert.equal(d.state.case.id,id);assert.equal(d.state.solution,undefined);
   for(let i=0;i<3;i++)d=await ready(h,d.state);
   const solution=correct(d.state);assert.notEqual(solution.suspect,last);
   assert.equal(d.state.phase,'verdict');assert.equal(d.state.clues.length,15);
   d=await api('submit',{...h,suspect:solution.suspect,motive:solution.motive,evidence:solution.evidence.slice(0,2)});
   assert.equal(d.state.phase,'results');assert.equal(d.state.scores[0].total,16);
   assert.equal(d.state.solution.suspect,solution.suspect);
   assert.equal(d.state.solution.motive,solution.motive);
   seen.add(d.state.solution.suspect);last=d.state.solution.suspect;
   d=await api('reset',h);d=await api('start',h);
  }
  assert.equal(seen.size,2);
 }
});
test('shared wall protects private leads, synchronizes connections and resets',async()=>{
 const a=await api('create',{name:'Wall A'}),ca=credentials(a);
 const b=await api('join',{code:a.state.code,name:'Wall B'}),cb=credentials(b);
 const v=(await api('start',ca)).state, lead=v.clues[0].id,suspect=v.case.suspects[0].id;
 const pin={caseId:v.caseId,id:lead,suspect,relation:'implicates'};
 assert.equal((await api('pin',{...cb,...pin})).status,400);
 const x=await api('pin',{...ca,...pin});assert.equal(x.status,200);assert.equal(x.state.board.length,1);
 const y=(await api('state',cb)).state;assert.equal(y.board[0].clue,lead);assert.ok(y.shared.some(c=>c.id===lead));
 assert.equal((await api('unpin',{...cb,caseId:v.caseId,key:y.board[0].key})).status,400);
 assert.equal((await api('unpin',{...ca,caseId:v.caseId,key:y.board[0].key})).state.board.length,0);
 await api('pin',{...ca,...pin});let round=v;for(let i=0;i<3;i++)round=(await voteAll([ca,cb],round)).state;
 assert.equal(round.phase,'verdict');assert.equal(round.board.length,1);
 for(const c of [ca,cb]){const st=(await api('state',c)).state;const result=await api('submit',{...c,suspect,motive:st.case.motives[0].id,evidence:st.clues.slice(0,2).map(x=>x.id),reasoning:'My theory'});assert.equal(result.status,200);if(c===cb)assert.ok(result.state.scores.every(x=>x.answer.reasoning==='My theory'));else assert.equal(result.state.scores,undefined);}
 assert.equal((await api('reset',ca)).state.board.length,0);
});
test('toolkit deals unique private cards, interviews require known evidence and solo sharing is blocked',async()=>{
 const a=await api('create',{name:'Solo toolkit',solo:true,selection:'broadcast'}),c=credentials(a),v=a.state;
 assert.equal(v.solo,true);assert.notEqual(v.toolkit.id,'perception');assert.equal(v.interviews.length,5);assert.ok(v.interviews.every(i=>i.statement===null));
 const params={...c,caseId:v.caseId,round:v.round,interview:v.interviews[0].id};
 assert.equal((await api('interview',{...params,evidence:'c15'})).status,400);
 const opened=await api('interview',{...params,evidence:'c1'});assert.equal(opened.status,200);assert.ok(opened.state.clues.some(x=>x.id===params.interview));
 assert.equal((await api('share',{...c,id:'c1'})).status,400);assert.equal((await api('message',{...c,message:'hello'})).status,400);
 const pinned=await api('pin',{...c,caseId:v.caseId,id:params.interview,suspect:v.case.suspects[0].id,relation:'uncertain'});assert.equal(pinned.status,200);assert.equal(pinned.state.shared.length,0);
 const host=await api('create',{name:'Host toolkit'}), creds=[credentials(host)];
 for(let i=0;i<4;i++)creds.push(credentials(await api('join',{code:host.state.code,name:'Toolkit '+i})));
 await api('start',creds[0]);const states=await Promise.all(creds.map(x=>api('state',x)));assert.equal(new Set(states.map(x=>x.state.toolkit.id)).size,5);
 assert.ok(states.every(x=>!x.state.players.some(p=>'toolkit' in p)));
});
test('all authored statements have valid sources; each technique is single use and failed requests do not spend it',async()=>{
 const {interviews}=require('../toolkit');for(const c of cases){const list=interviews(c);assert.equal(list.length,5);assert.equal(list.filter(i=>!i.truth).length,1);for(const i of list.filter(i=>i.source))assert.ok(c.rounds[0].clues.some(x=>x.id===i.source));}
 const seen=new Set();for(let n=0;n<60&&seen.size<7;n++){
 const a=await api('create',{name:'Card test',solo:true,selection:'broadcast'}),c=credentials(a),v=a.state,id=v.toolkit.id;if(seen.has(id))continue;seen.add(id);
 const params={...c,caseId:v.caseId,round:v.round};let args={};
 if(['lie','cross','rapport'].includes(id)){
 const actual=cases.find(x=>x.id==='broadcast'&&x.rounds[0].clues[0].body===v.clues.find(y=>y.id==='c1').body);const i=interviews(actual).find(x=>!x.truth);args.interview=i.id;
 if(id==='lie'){assert.equal((await api('toolkit',{...params,...args})).status,400);await api('interview',{...params,...args,evidence:'c1'});const challenged=await api('confront',{...params,...args,evidence:i.source});assert.equal(challenged.status,200);assert.match(challenged.state.interviews.find(x=>x.id===i.id).followup,/withdraw/);}
 }
 const used=await api('toolkit',{...params,...args});assert.equal(used.status,200);assert.equal(used.state.toolkit.used,true);assert.equal((await api('toolkit',{...params,...args})).status,400);
 }assert.equal(seen.size,7);
});
test('academy assets and one-person multiplayer exclude Perception',async()=>{
 const html=await (await fetch(base)).text();assert.match(html,/guide-open/);assert.match(html,/training-open/);
 for(const {id} of require('../toolkit').cards){const r=await fetch(base+'/assets/card-'+id+'.svg');assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/svg/);}
 for(let i=0;i<16;i++){const a=await api('create',{name:'Single host'});const v=(await api('start',credentials(a))).state;assert.notEqual(v.toolkit.id,'perception');}
});
test('Perception reveals private unknown evidence and cannot be reused',async()=>{
 let found=false;for(let n=0;n<35&&!found;n++){const a=await api('create',{name:'A'}),b=await api('join',{name:'B',code:a.state.code}),ca=credentials(a),cb=credentials(b);await api('start',ca);const va=(await api('state',ca)).state,vb=(await api('state',cb)).state;const pair=va.toolkit.id==='perception'?[ca,va,vb]:vb.toolkit.id==='perception'?[cb,vb,va]:null;if(!pair)continue;found=true;const [c,v,t]=pair;assert.ok(v.toolkit.targets.includes(t.me));const args={...c,caseId:v.caseId,round:v.round,target:t.me};assert.equal((await api('toolkit',{...args,target:v.me})).status,400);const result=await api('toolkit',args);assert.equal(result.status,200);assert.equal(result.state.clues.length,v.clues.length+1);assert.equal(result.state.shared.length,0);assert.equal((await api('toolkit',args)).status,400);}
 assert.ok(found);
});
test('Cross-Examination accepts an unopened witness and rejects invalid targets without spending',async()=>{
 let a;for(let n=0;n<100;n++){a=await api('create',{name:'Cross check',solo:true,selection:'clockwork'});if(a.state.toolkit.id==='cross')break;}
 assert.equal(a.state.toolkit.id,'cross');const v=a.state,params={...credentials(a),caseId:v.caseId,round:v.round};
 assert.equal((await api('toolkit',{...params,interview:'invalid'})).status,400);
 const target=v.interviews[0];const result=await api('toolkit',{...params,interview:target.id});assert.equal(result.status,200);assert.equal(result.state.toolkit.used,true);assert.equal(result.state.interviews.find(i=>i.id===target.id).opened,true);
});
test('All 19 final rounds have revised evidence and retain scoring references',()=>{
 assert.equal(cases.length,19);for(const c of cases){assert.equal(c.rounds[2].clues.length,5);for(const id of c.solution.evidence)assert.ok(c.rounds.flatMap(r=>r.clues).some(x=>x.id===id));assert.ok(c.rounds[2].clues.every(x=>x.body.length>20));}
 const f=cases.find(c=>c.solution.suspect==='faye');assert.doesNotMatch(f.rounds[2].clues[1].body,/Faye Dalton/);assert.match(f.rounds[0].clues[1].body,/Z-14/);
});
