const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {cases} = require('./case');
const {cards,interviews}=require('./toolkit');
const rooms = new Map();
const ROUND_MS = 360000, VERDICT_MS = 120000;
const token = () => crypto.randomBytes(24).toString('hex');
const clean = (v,max=30) => typeof v==='string'?v.trim().slice(0,max):'';
const fail = (msg,status=400) => Object.assign(new Error(msg),{status});
const shuffle = a => {a=[...a];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const allClues=r=>[...r.case.rounds.flatMap(x=>x.clues),...(r.interviewClues||[])];
const knows=(r,p,id)=>p.clues.includes(id)||r.shared.has(id);
const released=r=>r.case.rounds.slice(0,r.round+1).flatMap(x=>x.clues);
const catalog=[...new Map(cases.map(c=>[c.id,{id:c.id,number:c.number,title:c.title,genre:c.genre}])).values()].map(c=>({...c,outcomes:cases.filter(x=>x.id===c.id).length}));
function newCase(r,selection=r.selection||'random'){
  if(selection!=='random'&&!catalog.some(c=>c.id===selection))throw fail('Unknown case file.');
  let family=selection;
  if(family==='random'){
    const unread=catalog.filter(c=>!r.played.has(c.id));
    const pool=unread.length?unread:catalog.filter(c=>c.id!==r.lastFamily);
    family=shuffle(pool.length?pool:catalog)[0].id;
  }
  const variants=cases.filter(c=>c.id===family), history=r.variants.get(family)||new Set();
  let pool=variants.filter(c=>!history.has(c));
  if(!pool.length)pool=variants.filter(c=>c!==r.lastVariant.get(family));
  r.board=new Map();r.interviewClues=[];r.case=shuffle(pool.length?pool:variants)[0];r.selection=selection;r.caseId=crypto.randomUUID();
}
function beginCase(r){
  if(r.selection==='random'&&r.played.size===catalog.length)r.played.clear();
  r.played.add(r.case.id);r.lastFamily=r.case.id;
  const variants=cases.filter(c=>c.id===r.case.id);
  let history=r.variants.get(r.case.id);
  if(!history||history.size===variants.length){history=new Set();r.variants.set(r.case.id,history);}
  history.add(r.case);r.lastVariant.set(r.case.id,r.case);
  const deck=shuffle(cards.filter(c=>c.id!=="perception"||r.players.size>1));
  [...r.players.values()].forEach((p,i)=>{p.card=deck[i];p.used=false;p.cardResult="";p.interviewed=[];p.confronted={};});
  startRound(r,0);
}
function startRound(r,index){
  r.phase='round';r.round=index;r.deadline=Date.now()+ROUND_MS;r.ready.clear();
  const people=[...r.players.values()];
  shuffle(r.case.rounds[index].clues).forEach((c,i)=>people[i%people.length].clues.push(c.id));
}
function advance(r){
  if(r.phase==='round'){
    if(r.round+1<r.case.rounds.length)startRound(r,r.round+1);
    else {r.ready.clear();r.phase='verdict';r.deadline=Date.now()+VERDICT_MS;r.verdictStart=Date.now();}
  } else if(r.phase==='verdict'){r.phase='results';r.deadline=null;}
}
function tick(r){while(r.deadline && Date.now()>=r.deadline)advance(r);}
function score(r,p){
  const a=p.answer;if(!a)return {total:0,correctSuspect:false,correctMotive:false,evidence:0,speed:0};
  const correctSuspect=a.suspect===r.case.solution.suspect,correctMotive=a.motive===r.case.solution.motive;
  const evidence=a.evidence.filter(id=>r.case.solution.evidence.includes(id)).length;
  const speed=correctSuspect&&correctMotive?Math.max(0,Math.ceil((VERDICT_MS-(a.at-r.verdictStart))/30000)):0;
  return {correctSuspect,correctMotive,evidence,speed,total:5*correctSuspect+3*correctMotive+2*evidence+speed};
}
function view(r,p){
  tick(r);
  const results=r.phase==='results';
  return {solo:r.solo,toolkit:p.card?{...p.card,used:p.used,result:p.cardResult,targets:[...r.players.values()].filter(x=>x!==p&&released(r).some(c=>x.clues.includes(c.id)&&!knows(r,p,c.id))).map(x=>x.id),unknown:released(r).filter(c=>!knows(r,p,c.id)).length}:null,interviews:r.phase==="lobby"?[]:interviews(r.case).map(i=>({id:i.id,suspect:i.suspect,statement:p.interviewed.includes(i.id)?i.statement:null,opened:p.interviewed.includes(i.id),followup:p.confronted?.[i.id]||null})),code:r.code,caseId:r.caseId,phase:r.phase,round:r.round,roundDuration:ROUND_MS,deadline:r.deadline,serverTime:Date.now(),host:r.host===p.id,me:p.id,name:p.name,
    players:[...r.players.values()].map(x=>({id:x.id,name:x.name,host:x.id===r.host,submitted:!!x.answer,ready:r.ready.has(x.id)})),
    selection:r.selection,catalog,played:[...r.played],case:{id:r.case.id,number:r.case.number,genre:r.case.genre,question:r.case.question,title:r.case.title,date:r.case.date,briefing:r.case.briefing,suspects:r.case.suspects,motives:r.case.motives,roundCount:r.case.rounds.length},
    rounds:r.case.rounds.slice(0,r.round+1).map(({title,prompt,public:pub})=>({title,prompt,public:pub})),
    clues:allClues(r).filter(c=>p.clues.includes(c.id)),shared:allClues(r).filter(c=>r.shared.has(c.id)).map(c=>({...c,by:r.shared.get(c.id)})),
    messages:r.messages.slice(-100),answer:p.answer,board:[...r.board.values()],
    ...(results?{solution:{...r.case.solution,evidenceDetails:allClues(r).filter(c=>r.case.solution.evidence.includes(c.id))},scores:[...r.players.values()].map(x=>({name:x.name,answer:x.answer,...score(r,x)})).sort((a,b)=>b.total-a.total)}:{})
  };
}
function addPlayer(r,name){
  if(!name)throw fail('Enter a detective name.');
  if(r.players.size>=5)throw fail('This room is full.');
  if([...r.players.values()].some(p=>p.name.toLowerCase()===name.toLowerCase()))throw fail('That name is already taken.');
  const p={id:crypto.randomUUID(),name,token:token(),clues:[],answer:null};
  r.players.set(p.id,p);return p;
}
function auth(body){const r=rooms.get(clean(body.code,8).toUpperCase());if(!r)throw fail('Room not found. It may have expired.',404);const p=[...r.players.values()].find(x=>x.token===body.token);if(!p)throw fail('Your detective pass is invalid.',403);r.touched=Date.now();tick(r);return [r,p];}
function handle(action,b){
  if(action==='create'){
    if(rooms.size>=300)throw fail('Server is busy. Try again later.',503);
    let code;do{code=crypto.randomBytes(3).toString('hex').toUpperCase();}while(rooms.has(code));
    const r={code,solo:b.solo===true,phase:'lobby',round:-1,deadline:null,players:new Map(),messages:[],shared:new Map(),ready:new Set(),played:new Set(),variants:new Map(),lastVariant:new Map(),touched:Date.now()};
    const p=addPlayer(r,clean(b.name));r.host=p.id;newCase(r,b.selection??'random');rooms.set(code,r);if(b.solo===true)beginCase(r);return {token:p.token,state:view(r,p)};
  }
  if(action==='join'){
    const r=rooms.get(clean(b.code,8).toUpperCase());if(!r)throw fail('Room not found.',404);
    if(r.solo||r.phase!=='lobby')throw fail('This investigation has already started.');
    const p=addPlayer(r,clean(b.name));r.touched=Date.now();return {token:p.token,state:view(r,p)};
  }
  const [r,p]=auth(b);
  if(action==='state')return {state:view(r,p)};
  if(action==='start'){if(r.host!==p.id||r.phase!=='lobby')throw fail('Only the host can start a new case.');beginCase(r);}
  else if(action==='select'){if(r.phase!=='lobby'||r.host!==p.id)throw fail('Only the host can select a case in the lobby.');if(typeof b.selection!=='string')throw fail('Choose a case file.');newCase(r,b.selection);}
  else if(action==='ready'){
    if(r.phase!=='round'||b.round!==r.round||b.caseId!==r.caseId)throw fail('This round has already changed.');
    if(b.ready===true)r.ready.add(p.id);else if(b.ready===false)r.ready.delete(p.id);else throw fail('Choose ready or not ready.');
    if(r.ready.size===r.players.size)advance(r);
  }
  else if(action==='interview'||action==='toolkit'||action==='confront'){
    if(r.phase!=='round'||b.caseId!==r.caseId||b.round!==r.round)throw fail('Investigation round has changed.');
    const list=interviews(r.case), i=list.find(x=>x.id===b.interview), unknown=released(r).filter(c=>!knows(r,p,c.id));
    function openInterview(){
      if(!i||p.interviewed.includes(i.id))throw fail('Choose an unopened interview.');
      const suspect=r.case.suspects.find(s=>s.id===i.suspect);
      const lead={id:i.id,title:'Interview: '+suspect.name,body:'“'+i.statement+'” — recorded statement; not independently verified.'};
      if(!r.interviewClues.some(c=>c.id===i.id))r.interviewClues.push(lead);
      p.clues.push(i.id);p.interviewed.push(i.id);
    }
    if(action==='confront'){
      if(!i||!p.interviewed.includes(i.id)||!knows(r,p,b.evidence)||!released(r).some(c=>c.id===b.evidence))throw fail('Choose an interviewed witness and known document.');
      if(i.source!==b.evidence)throw fail('The witness offers no further comment on that document.');
      p.confronted[i.id]=i.truth?'I stand by my statement.':'I withdraw that statement. The record is more reliable than my recollection.';
    }else if(action==='interview'){
      if(!released(r).some(c=>c.id===b.evidence)||!knows(r,p,b.evidence))throw fail('Present a known document first.');
      openInterview();
    }else{
      if(!p.card||p.used)throw fail('Your technique has already been used.');
      let pool=unknown, result='';
      switch(p.card.id){
        case 'lie': if(!i||!p.interviewed.includes(i.id))throw fail('Interview the witness first.');result=i.truth?'Statement assessed as truthful.':'Statement assessed as deceptive. This does not establish guilt.';break;
        case 'rapport':openInterview();result='Statement recorded without presenting a document.';break;
        case 'cross':if(!i)throw fail('Choose a witness.');if(!p.interviewed.includes(i.id))openInterview();pool=unknown.filter(c=>c.id===i.source);if(!i.source)result='No independent source is attached to this statement. Review: '+i.statement;if(knows(r,p,i.source)){const source=released(r).find(c=>c.id===i.source);if(source)result='Compare the statement with '+source.title+': '+source.body;}break;
        case 'perception':{const target=r.players.get(b.target);if(r.solo||!target||target===p)throw fail('Choose another detective.');pool=unknown.filter(c=>target.clues.includes(c.id));break;}
        case 'informant':pool=unknown.filter(c=>r.case.rounds[r.round].clues.includes(c));break;
        case 'forensic':case 'reconstruction':{const rounds=r.case.rounds.slice(0,r.round+1);if(p.card.id==='forensic')rounds.reverse();pool=rounds.map(x=>unknown.filter(c=>x.clues.includes(c))).find(x=>x.length)||[];break;}
      }
      if(!result&&!pool.length&&['intuition','informant','forensic','reconstruction'].includes(p.card.id)){const next=r.case.rounds[r.round+1];const lead=(next||r.case.rounds[r.round]).clues[({intuition:0,informant:1,forensic:3,reconstruction:2})[p.card.id]];result=(next?'Early report: ':'Review report: ')+lead.title+'. '+lead.body;}
      if(!result){if(!pool.length)throw fail('No eligible unknown lead. Your card has not been spent.');const lead=shuffle(pool)[0];p.clues.push(lead.id);result='Privately recovered: '+lead.title;}
      p.used=true;p.cardResult=result;
    }
  }
  else if(action==='share'){
    if(r.solo||!['round','verdict'].includes(r.phase)||!p.clues.includes(b.id))throw fail('You cannot share that clue.');
    r.shared.set(b.id,p.name);
   } else if(action==='pin'){
    if(!['round','verdict'].includes(r.phase)||b.caseId!==r.caseId)throw fail('The evidence wall is closed.');
    if(!r.shared.has(b.id)&&!p.clues.includes(b.id))throw fail('Unknown lead.');
    if(!r.case.suspects.some(s=>s.id===b.suspect)||!['implicates','clears','uncertain'].includes(b.relation))throw fail('Choose a suspect and connection.');
    if(!r.solo&&!r.shared.has(b.id))r.shared.set(b.id,p.name);
    const key=p.id+':'+b.id+':'+b.suspect;
    r.board.set(key,{key,clue:b.id,suspect:b.suspect,relation:b.relation,by:p.name,owner:p.id});
  } else if(action==='unpin'){
    if(!['round','verdict'].includes(r.phase)||b.caseId!==r.caseId||r.board.get(b.key)?.owner!==p.id)throw fail('You can only remove your own connections.');
    r.board.delete(b.key);
  } else if(action==='message'){
    if(r.solo||!['round','verdict'].includes(r.phase))throw fail('Discussion is not open.');
    const msg=clean(b.message,400);if(!msg)throw fail('Write a message first.');
    if(p.lastMessage&&Date.now()-p.lastMessage<650)throw fail('Give the other detectives a moment.');
    p.lastMessage=Date.now();r.messages.push({id:crypto.randomUUID(),name:p.name,text:msg});if(r.messages.length>100)r.messages.shift();
  } else if(action==='submit'){
    if(r.phase!=='verdict'||p.answer)throw fail('Verdict submission is closed.');
    const evidence=Array.isArray(b.evidence)?[...new Set(b.evidence)]:[];
    if(!r.case.suspects.some(s=>s.id===b.suspect)||!r.case.motives.some(m=>m.id===b.motive)||evidence.length!==2||evidence.some(id=>!p.clues.includes(id)&&!r.shared.has(id)))throw fail('Choose a suspect, motive and two known clues.');
    p.answer={suspect:b.suspect,motive:b.motive,evidence,reasoning:clean(b.reasoning,600),at:Date.now()};
    if([...r.players.values()].every(x=>x.answer))advance(r);
  } else if(action==='reset'){
    if(r.host!==p.id||r.phase!=='results')throw fail('Only the host can reopen the lobby.');
    newCase(r);r.phase='lobby';r.round=-1;r.deadline=null;r.ready.clear();r.shared.clear();r.messages=[];for(const x of r.players.values()){x.clues=[];x.answer=null;x.card=null;x.interviewed=[];}
  } else throw fail('Unknown action.',404);
  return {state:view(r,p)};
}
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/health'){res.end('ok');return;}
    if(url.pathname==='/api/catalog'&&req.method==='GET'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({catalog}));return;}
    if(url.pathname.startsWith('/api/')&&req.method==='POST'){
      let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>12000)throw fail('Request too large.',413);}
      let body;try{body=JSON.parse(raw||'{}');}catch{throw fail('Invalid request.');}
      if(!body||typeof body!=='object')throw fail('Invalid request.');
      const data=handle(url.pathname.slice(5),body);res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data));return;
    }
    const files={'/':'index.html','/style.css':'style.css','/app.js':'app.js','/assets/detective-office.webp':'assets/detective-office.webp'};
    if(/^\/music\/(rain-on-the-blinds|the-brass-key|city-without-sleep|closing-time)\.mp3$/.test(url.pathname)&&req.method==='GET'){
      const audio=path.join(__dirname,'public',url.pathname.slice(1));if(!fs.existsSync(audio))throw fail('Track unavailable.',404);
      const size=fs.statSync(audio).size;res.setHeader('Content-Type','audio/mpeg');res.setHeader('Accept-Ranges','bytes');res.setHeader('Cache-Control','public, max-age=3600');
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
      if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),size-1):size-1;if(start>=size||end<start){res.statusCode=416;res.setHeader('Content-Range','bytes */'+size);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);res.setHeader('Content-Length',end-start+1);fs.createReadStream(audio,{start,end}).pipe(res);return;}
      res.setHeader('Content-Length',size);fs.createReadStream(audio).pipe(res);return;
    }
    const file=files[url.pathname]||(/^\/assets\/card-(lie|perception|intuition|informant|cross|rapport|forensic|reconstruction)\.svg$/.test(url.pathname)?url.pathname.slice(1):null);if(!file||req.method!=='GET')throw fail('Not found.',404);
    res.setHeader('Content-Type',MIME[path.extname(file)]);res.end(fs.readFileSync(path.join(__dirname,'public',file)));
  }catch(e){res.statusCode=e.status||500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:e.status?e.message:'Unexpected server error.'}));if(!e.status)console.error(e);}
});
setInterval(()=>{for(const [code,r] of rooms){if(Date.now()-r.touched>6*3600000)rooms.delete(code);else tick(r);}},1000).unref();
if(require.main===module)server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Night Docket is listening.'));
module.exports={server};
