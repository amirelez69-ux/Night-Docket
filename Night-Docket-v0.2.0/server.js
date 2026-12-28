const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {cases} = require('./case');
const rooms = new Map();
const ROUND_MS = 360000, VERDICT_MS = 120000;
const token = () => crypto.randomBytes(24).toString('hex');
const clean = (v,max=30) => typeof v==='string'?v.trim().slice(0,max):'';
const fail = (msg,status=400) => Object.assign(new Error(msg),{status});
const shuffle = a => {a=[...a];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const allClues=r=>r.case.rounds.flatMap(x=>x.clues);
function newCase(r){
  if(!r.deck?.length){r.deck=shuffle(cases);if(r.deck.length>1&&r.deck[0]===r.case)[r.deck[0],r.deck[1]]=[r.deck[1],r.deck[0]];}
  r.case=r.deck.shift();r.caseId=crypto.randomUUID();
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
  return {code:r.code,caseId:r.caseId,phase:r.phase,round:r.round,roundDuration:ROUND_MS,deadline:r.deadline,serverTime:Date.now(),host:r.host===p.id,me:p.id,name:p.name,
    players:[...r.players.values()].map(x=>({id:x.id,name:x.name,host:x.id===r.host,submitted:!!x.answer,ready:r.ready.has(x.id)})),
    case:{title:r.case.title,date:r.case.date,briefing:r.case.briefing,suspects:r.case.suspects,motives:r.case.motives,roundCount:r.case.rounds.length},
    rounds:r.case.rounds.slice(0,r.round+1).map(({title,prompt,public:pub})=>({title,prompt,public:pub})),
    clues:allClues(r).filter(c=>p.clues.includes(c.id)),shared:allClues(r).filter(c=>r.shared.has(c.id)).map(c=>({...c,by:r.shared.get(c.id)})),
    messages:r.messages.slice(-100),answer:p.answer,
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
    const r={code,phase:'lobby',round:-1,deadline:null,players:new Map(),messages:[],shared:new Map(),ready:new Set(),touched:Date.now()};
    const p=addPlayer(r,clean(b.name));r.host=p.id;newCase(r);rooms.set(code,r);if(b.solo===true)startRound(r,0);return {token:p.token,state:view(r,p)};
  }
  if(action==='join'){
    const r=rooms.get(clean(b.code,8).toUpperCase());if(!r)throw fail('Room not found.',404);
    if(r.phase!=='lobby')throw fail('This investigation has already started.');
    const p=addPlayer(r,clean(b.name));r.touched=Date.now();return {token:p.token,state:view(r,p)};
  }
  const [r,p]=auth(b);
  if(action==='state')return {state:view(r,p)};
  if(action==='start'){if(r.host!==p.id||r.phase!=='lobby')throw fail('Only the host can start a new case.');startRound(r,0);}
  else if(action==='ready'){
    if(r.phase!=='round'||b.round!==r.round||b.caseId!==r.caseId)throw fail('This round has already changed.');
    if(b.ready===true)r.ready.add(p.id);else if(b.ready===false)r.ready.delete(p.id);else throw fail('Choose ready or not ready.');
    if(r.ready.size===r.players.size)advance(r);
  }
  else if(action==='share'){
    if(!['round','verdict'].includes(r.phase)||!p.clues.includes(b.id))throw fail('You cannot share that clue.');
    r.shared.set(b.id,p.name);
  } else if(action==='message'){
    if(!['round','verdict'].includes(r.phase))throw fail('Discussion is not open.');
    const msg=clean(b.message,400);if(!msg)throw fail('Write a message first.');
    if(p.lastMessage&&Date.now()-p.lastMessage<650)throw fail('Give the other detectives a moment.');
    p.lastMessage=Date.now();r.messages.push({id:crypto.randomUUID(),name:p.name,text:msg});if(r.messages.length>100)r.messages.shift();
  } else if(action==='submit'){
    if(r.phase!=='verdict'||p.answer)throw fail('Verdict submission is closed.');
    const evidence=Array.isArray(b.evidence)?[...new Set(b.evidence)]:[];
    if(!r.case.suspects.some(s=>s.id===b.suspect)||!r.case.motives.some(m=>m.id===b.motive)||evidence.length!==2||evidence.some(id=>!p.clues.includes(id)&&!r.shared.has(id)))throw fail('Choose a suspect, motive and two known clues.');
    p.answer={suspect:b.suspect,motive:b.motive,evidence,at:Date.now()};
    if([...r.players.values()].every(x=>x.answer))advance(r);
  } else if(action==='reset'){
    if(r.host!==p.id||r.phase!=='results')throw fail('Only the host can reopen the lobby.');
    newCase(r);r.phase='lobby';r.round=-1;r.deadline=null;r.ready.clear();r.shared.clear();r.messages=[];for(const x of r.players.values()){x.clues=[];x.answer=null;}
  } else throw fail('Unknown action.',404);
  return {state:view(r,p)};
}
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/health'){res.end('ok');return;}
    if(url.pathname.startsWith('/api/')&&req.method==='POST'){
      let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>12000)throw fail('Request too large.',413);}
      let body;try{body=JSON.parse(raw||'{}');}catch{throw fail('Invalid request.');}
      if(!body||typeof body!=='object')throw fail('Invalid request.');
      const data=handle(url.pathname.slice(5),body);res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data));return;
    }
    const files={'/':'index.html','/style.css':'style.css','/app.js':'app.js'};
    if(/^\/music\/(rain-on-the-blinds|the-brass-key|city-without-sleep|closing-time)\.mp3$/.test(url.pathname)&&req.method==='GET'){
      const audio=path.join(__dirname,'public',url.pathname.slice(1));if(!fs.existsSync(audio))throw fail('Track unavailable.',404);
      const size=fs.statSync(audio).size;res.setHeader('Content-Type','audio/mpeg');res.setHeader('Accept-Ranges','bytes');res.setHeader('Cache-Control','public, max-age=3600');
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
      if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),size-1):size-1;if(start>=size||end<start){res.statusCode=416;res.setHeader('Content-Range','bytes */'+size);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);res.setHeader('Content-Length',end-start+1);fs.createReadStream(audio,{start,end}).pipe(res);return;}
      res.setHeader('Content-Length',size);fs.createReadStream(audio).pipe(res);return;
    }
    const file=files[url.pathname];if(!file||req.method!=='GET')throw fail('Not found.',404);
    res.setHeader('Content-Type',MIME[path.extname(file)]);res.end(fs.readFileSync(path.join(__dirname,'public',file)));
  }catch(e){res.statusCode=e.status||500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:e.status?e.message:'Unexpected server error.'}));if(!e.status)console.error(e);}
});
setInterval(()=>{for(const [code,r] of rooms){if(Date.now()-r.touched>6*3600000)rooms.delete(code);else tick(r);}},1000).unref();
if(require.main===module)server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Night Docket is listening.'));
module.exports={server};
