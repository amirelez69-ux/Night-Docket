'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let pass=null,state=null,signature='',clockOffset=0,polling=false,busy=false,toastTimer,epoch=0;
let draft={suspect:'',motive:'',evidence:[],message:'',notes:'',reasoning:''};
const noteKey=()=>state?'night-docket-notes:'+state.caseId+':'+state.me:null;
function restoreNotes(){try{draft.notes=localStorage.getItem(noteKey())||'';}catch{draft.notes='';}}
function saveNotes(value){draft.notes=value;try{localStorage.setItem(noteKey(),value);}catch{}}
try{pass=JSON.parse(localStorage.getItem('night-docket-pass'));}catch{}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),4500);}
async function api(action,body={}){const response=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...pass,...body})});const data=await response.json();if(!response.ok)throw Object.assign(new Error(data.error||'Request failed.'),{status:response.status});return data;}
let catalogCache=[];
function caseOptions(catalog,selection='random',played=[]){
  return '<option value="random" '+(selection==='random'?'selected':'')+'>Surprise me (unplayed first)</option>'+catalog.map(c=>'<option value="'+esc(c.id)+'" '+(selection===c.id?'selected':'')+'>'+esc(c.number+' — '+c.title)+(c.outcomes>1?' ('+c.outcomes+' outcomes)':'')+(played.includes(c.id)?' · played':'')+'</option>').join('');
}
async function loadCatalog(){
  try{const response=await fetch('/api/catalog');if(!response.ok)throw Error();catalogCache=(await response.json()).catalog;const select=$('#intro-case');if(select){select.innerHTML=caseOptions(catalogCache,select.value);}}catch{}
}
function showIntro(){
  state=null;signature='';$('#leave').classList.add('hidden');app.replaceChildren($('#intro').content.cloneNode(true));
  const code=new URLSearchParams(location.search).get('room');if(code)$('#code').value=code;
  $('#intro-case').innerHTML=caseOptions(catalogCache);if(!catalogCache.length)loadCatalog();
  $('#solo').onclick=()=>enter('create',{solo:true,selection:$('#intro-case').value});
  $('#create').onclick=()=>enter('create',{selection:$('#intro-case').value});
  $('#join-form').onsubmit=e=>{e.preventDefault();enter('join',{code:$('#code').value.trim().toUpperCase()});};
}
async function enter(action,extra={}){
  if(busy)return;const name=$('#name').value.trim();if(!name){toast('Enter your detective name.');$('#name').focus();return;}
  busy=true;try{const data=await api(action,{name,...extra});pass={code:data.state.code,token:data.token};localStorage.setItem('night-docket-pass',JSON.stringify(pass));epoch++;accept(data.state);}catch(e){toast(e.message);}finally{busy=false;}
}
function leave(){epoch++;pass=null;state=null;signature='';draft={suspect:'',motive:'',evidence:[],message:'',notes:'',reasoning:''};localStorage.removeItem('night-docket-pass');showIntro();}
$('#leave').onclick=()=>{if(confirm('Leave this investigation? Your saved detective pass will be removed from this browser.'))leave();};
async function act(action,data={}){
  if(busy||!pass)return;busy=true;const started=++epoch;
  try{const result=await api(action,data);if(epoch!==started)return;if(action==='message')draft.message='';if(action==='reset')draft={suspect:'',motive:'',evidence:[],message:'',notes:'',reasoning:''};accept(result.state,true);}
  catch(e){toast(e.message);}finally{busy=false;}
}
async function poll(){
  if(!pass||polling||busy)return;polling=true;const started=epoch;
  try{const result=await api('state');if(epoch===started&&!busy)accept(result.state);}
  catch(e){if(epoch===started){if(e.status===403||e.status===404){leave();toast(e.message);}else if($('#connection'))$('#connection').textContent='Reconnecting to station…';}}
  finally{polling=false;}
}
function accept(next,force=false){
  clockOffset=next.serverTime-Date.now();const sig=JSON.stringify({...next,serverTime:0});
  if(sig===signature&&!force){updateClock();if($('#connection'))$('#connection').textContent='';return;}
  const oldCase=state?.caseId;
  state=next;signature=sig;if(oldCase!==next.caseId){draft={suspect:'',motive:'',evidence:[],message:'',notes:'',reasoning:''};restoreNotes();}render();
}
const roster=()=>'<div class="roster">'+state.players.map(p=>'<div class="person"><span>'+esc(p.name)+(p.id===state.me?' (you)':'')+'</span><small>'+ (p.submitted?'VERDICT FILED':p.ready?'READY ✓':p.host?'HOST':'DETECTIVE')+'</small></div>').join('')+'</div>';
const caseHeader=()=>'<div class="game-head"><div><p class="eyebrow">CASE FILE '+esc(state.case.number)+' / '+esc(state.case.genre)+'</p><h2>'+esc(state.case.title)+'</h2><div class="date">'+esc(state.case.date)+'</div></div><div style="text-align:right"><div class="room-code">'+esc(state.code)+'</div><div class="clock" id="clock"></div><div class="connection" id="connection" aria-live="polite"></div></div></div>';
const suspectList=()=>'<div class="suspects">'+state.case.suspects.map(s=>'<article class="suspect"><b>'+esc(s.name)+'</b><small>'+esc(s.role)+'</small><p>'+esc(s.detail)+'</p></article>').join('')+'</div>';
function lobby(){if(state.solo)return caseHeader()+'<section class="paper"><h2>Open another investigation</h2><label for="case-picker">Case archive</label><select id="case-picker">'+caseOptions(state.catalog,state.selection,state.played)+'</select><p>'+esc(state.case.briefing)+'</p><button class="primary" data-act="start">Start investigation</button></section>';return caseHeader()+'<div class="lobby stack"><section class="paper"><div class="stamp">CASE PENDING</div><h2>Assemble your detectives</h2><p>Share this room code with friends. Up to five players can investigate together; the host can start at any time.</p><div class="room-code">'+esc(state.code)+'</div><div class="actions"><button class="secondary" id="copy">Copy invitation</button></div><div class="case-picker"><h3>Case archive</h3>'+(state.host?'<label for="case-picker">Select a file</label><select id="case-picker">'+caseOptions(state.catalog,state.selection,state.played)+'</select>':'')+'<div class="selected-case"><b>'+esc(state.case.number)+' / '+esc(state.case.title)+'</b><p>'+esc(state.case.genre)+'</p><p>'+esc(state.case.briefing)+'</p></div><p class="small">Surprise me prioritizes mysteries not yet played in this room.</p></div><h3 style="margin-top:24px">Detectives ('+state.players.length+'/5)</h3>'+roster()+'<div class="actions">'+(state.host?'<button class="primary" data-act="start">Start investigation →</button>':'<span>Waiting for the host to start the case…</span>')+'</div></section><section class="panel"><h3>How to investigate</h3><ol class="rule-list"><li>Three six-minute rounds reveal different leads. All detectives must vote ready to move on early.</li><li>Share your clues or question your friends in voice chat or the case discussion.</li><li>Choose a suspect, motive, and two pieces of evidence before the verdict timer runs out.</li><li>Correct deductions earn the most points. A fast, correct suspect and motive earn a bonus.</li></ol></section></div>';}
const known=()=>[...new Map([...state.clues,...state.shared].map(c=>[c.id,c])).values()];
function evidenceCard(c,isPrivate){
  const shared=state.shared.find(x=>x.id===c.id);
  return '<article class="clue"><div class="label">'+(shared?'Shared by '+esc(shared.by):'Private lead')+'</div><h4>'+esc(c.title)+'</h4><p>'+esc(c.body)+'</p>'+(isPrivate&&!shared&&!state.solo?'<button class="secondary" data-share="'+esc(c.id)+'">Share with room</button>':'')+'</article>';
}
function evidence(){
  return '<section class="paper"><div class="evidence-header"><h3>Your evidence</h3>'+(state.players.length>1&&state.clues.some(c=>!state.shared.some(x=>x.id===c.id))?'<button id="share-all" class="secondary">Share all</button>':'')+'</div><p class="small">'+(state.solo?'Your private case file.':'Private leads remain yours until you share them.')+'</p><div class="evidence-list">'+state.clues.map(c=>evidenceCard(c,true)).join('')+'</div>'+(state.solo?'':'<h3 style="margin-top:25px">Shared evidence</h3><div class="evidence-list">'+(state.shared.length?state.shared.map(c=>evidenceCard(c,false)).join(''):'<p>No leads have been shared yet.</p>')+'</div>')+'</section>';
}
function board(){
  const leads=known();
  return '<section class="panel evidence-wall"><div class="stamp">DEDUCTION DESK</div><h3>Evidence wall</h3><p>Connect a lead to a suspect. '+(state.solo?'Your connections are private theories, not confirmed facts.':'Pinning shares the clue with everyone; connections are theories, not confirmed facts.')+'</p><form id="pin-form"><label for="pin-clue">Evidence</label><select id="pin-clue" required><option value="">Choose a lead</option>'+leads.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select><label for="pin-suspect">Suspect</label><select id="pin-suspect" required><option value="">Choose a suspect</option>'+state.case.suspects.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select><label for="pin-relation">Connection</label><select id="pin-relation"><option value="implicates">Points toward</option><option value="clears">Supports alibi</option><option value="uncertain">Needs investigation</option></select><button class="primary" '+(!leads.length?'disabled':'')+'>Pin connection</button></form><div class="wall-grid">'+state.case.suspects.map(s=>'<article class="wall-suspect"><h4>'+esc(s.name)+'</h4>'+((state.board||[]).filter(p=>p.suspect===s.id).map(p=>{const c=leads.find(x=>x.id===p.clue);return '<div class="wall-pin '+esc(p.relation)+'"><strong>'+esc(c?.title)+'</strong><small>'+esc(({implicates:'Points toward',clears:'Supports alibi',uncertain:'Needs investigation'})[p.relation])+' · '+esc(p.by)+'</small><p>'+esc(c?.body)+'</p>'+(p.owner===state.me?'<button class="secondary" data-unpin="'+esc(p.key)+'">Remove link</button>':'')+'</div>';}).join('')||'<small>No connections yet</small>')+'</article>').join('')+'</div></section>';
}
function briefing(){return '<aside class="case-file paper"><div class="stamp">CASE BRIEFING</div><p class="brief">'+esc(state.case.briefing)+'</p><h3>Suspect dossier</h3>'+suspectList()+'</aside>';}
function notebook(){return '<section class="notebook panel"><div class="notebook-title"><h3>Detective notes</h3><span>PRIVATE</span></div><label class="sr-only" for="notes">Private detective notes</label><textarea id="notes" maxlength="12000" placeholder="Suspects, alibis, contradictions…">'+esc(draft.notes)+'</textarea><p class="note-caption">Saved on this device · carries across rounds</p></section>';}
function readyPanel(){const me=state.players.find(p=>p.id===state.me),count=state.players.filter(p=>p.ready).length;return '<div class="ready-panel"><div><strong>'+count+' / '+state.players.length+' detectives ready</strong><p>Everyone must agree to advance early. Otherwise the clock decides.</p></div><button id="ready" class="primary '+(me.ready?'voted':'')+'">'+(me.ready?'✓ Ready — undo':state.round===state.case.roundCount-1?'Ready for verdict':'Ready for next round')+'</button></div>';}
function sidebar(){
  return '<aside class="stack side-tools">'+notebook()+'<section class="panel"><h3>Detectives</h3>'+roster()+'</section>'+(state.solo?'':'<section class="panel"><h3>Case discussion</h3><p class="muted" style="font-size:13px">Ask another detective a question or compare your leads.</p><div class="chat" id="chat-log">'+(state.messages.length?state.messages.map(m=>'<div class="msg"><b>'+esc(m.name)+'</b>'+esc(m.text)+'</div>').join(''):'<p class="muted">No messages yet.</p>')+'</div><form class="chat-form" id="chat-form"><input id="message" maxlength="400" placeholder="Ask a question…" aria-label="Case discussion message" value="'+esc(draft.message)+'"><button>Send</button></form></section>')+'<section class="panel scoring-panel"><div class="scoring-heading"><h3>Scoring</h3><span class="score-max"><strong>16</strong><small>MAX PTS</small></span></div><dl class="score-rules"><div><dt>Correct suspect</dt><dd>+5</dd></div><div><dt>Correct motive</dt><dd>+3</dd></div><div><dt>Key evidence <small>2 points each · up to 2</small></dt><dd>+4</dd></div><div><dt>Speed bonus <small>Correct suspect &amp; motive</small></dt><dd>0–4</dd></div></dl></section></aside>';
}
function toolkit(){
 const card=state.toolkit;if(!card)return '';
 const list=state.interviews||[], options=(items)=>items.map(i=>'<option value="'+esc(i.id)+'">'+esc(state.case.suspects.find(s=>s.id===i.suspect).name)+'</option>').join('');
 const leads=known().filter(c=>/^c\d+$/.test(c.id));
 const pick='<option value="">Choose witness</option>';
 const cardPick=card.id==='perception'?'<select id="tool-target"><option value="">Choose detective</option>'+state.players.filter(p=>card.targets.includes(p.id)).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select>':['lie','cross','rapport'].includes(card.id)?'<select id="tool-interview">'+pick+options(list.filter(i=>card.id==='cross'?true:card.id==='rapport'?!i.opened:i.opened))+'</select>':'';
 return '<section class="panel toolkit"><div class="stamp">DETECTIVE’S TOOLKIT</div><button class="card-inspect" id="inspect-card" aria-label="Inspect ability card"><img src="/assets/card-'+esc(card.id)+'.svg" alt="'+esc(card.name)+' illustrated card">'+(card.used?'<span>EXPENDED</span>':'')+'</button><h3>'+esc(card.name)+'</h3><p>'+esc(card.description)+'</p>'+(state.solo&&['intuition','informant','forensic','reconstruction'].includes(card.id)?'<p class="small">Solo: preview a document from the next round.</p>':'')+(card.used?'<p class="tool-result">'+esc(card.result)+'</p>':cardPick+(card.id==='lie'&&!list.some(i=>i.opened)?'<p>Record a witness statement below before using this card.</p>':card.id==='rapport'&&!list.some(i=>!i.opened)?'<p>All witnesses are already recorded.</p>':card.id==='perception'&&!card.targets.length?'<p>No detective currently holds an unknown unshared lead. Try again after the next round.</p>':'')+'<button id="use-tool" class="primary">Use once per case</button>')+'<hr><h3>Witness interviews</h3><p>Present a document to record a statement. Compare it with the case file; a contradiction is not proof of guilt.</p>'+list.filter(i=>i.opened).map(i=>'<p><b>'+esc(state.case.suspects.find(s=>s.id===i.suspect).name)+':</b> '+esc(i.statement)+(i.followup?'<br><em>'+esc(i.followup)+'</em>':'')+'</p>').join('')+(list.some(i=>!i.opened)?'<form id="interview-form"><label>Witness</label><select id="interview-person" required>'+pick+options(list.filter(i=>!i.opened))+'</select><label>Present evidence</label><select id="interview-evidence" required><option value="">Choose document</option>'+leads.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select><button class="secondary">Record statement</button></form>':'<p class="small">All available statements recorded.</p>')+(list.some(i=>i.opened)?'<form id="confront-form"><label>Challenge a statement</label><select id="confront-person" required>'+pick+options(list.filter(i=>i.opened))+'</select><select id="confront-evidence" required><option value="">Choose document</option>'+leads.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select><button class="secondary">Point out contradiction</button></form>':'')+'</section>';
}
function roundPage(){
  const round=state.rounds[state.round];
  return caseHeader()+'<div class="round-nav">'+state.rounds.map((r,i)=>'<span class="'+(i===state.round?'active':'')+'">'+(i+1)+' / '+esc(r.title)+'</span>').join('')+Array.from({length:state.case.roundCount-state.rounds.length},(_,i)=>'<span>Round '+(state.rounds.length+i+1)+'</span>').join('')+'</div><div class="game-grid investigation-grid">'+briefing()+'<div class="stack"><section class="paper"><div class="stamp">ROUND '+(state.round+1)+'</div><h2>'+esc(round.title)+'</h2><p class="brief">'+esc(round.public)+'</p><p><b>Question:</b> '+esc(round.prompt)+'</p>'+(state.round>0?'<details class="round-history"><summary>Previous scene reports</summary>'+state.rounds.slice(0,-1).map(r=>'<p><b>'+esc(r.title)+':</b> '+esc(r.public)+'</p>').join('')+'</details>':'') +readyPanel()+'</section>'+toolkit()+board()+evidence()+'</div>'+sidebar()+'</div>';
}
function verdict(){
  const s=state.case.suspects,m=state.case.motives;
  const form=state.answer?'<div class="waiting"><h3>Verdict filed.</h3><p>Waiting for the other detectives or the deadline. Your answer is locked.</p></div>':'<form id="verdict-form"><label for="suspect">'+esc(state.case.question||'Who is responsible?')+'</label><select required id="suspect"><option value="">Choose a suspect</option>'+s.map(x=>'<option value="'+esc(x.id)+'" '+(draft.suspect===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><label for="motive">Why?</label><select required id="motive"><option value="">Choose a motive</option>'+m.map(x=>'<option value="'+esc(x.id)+'" '+(draft.motive===x.id?'selected':'')+'>'+esc(x.label)+'</option>').join('')+'</select><label>Which two pieces of evidence prove it?</label>'+known().map(c=>'<label class="check"><input type="checkbox" name="evidence" value="'+esc(c.id)+'" '+(draft.evidence.includes(c.id)?'checked':'')+'><span><b>'+esc(c.title)+'</b><br>'+esc(c.body)+'</span></label>').join('')+'<label for="reasoning">Your reasoning (optional, unscored)</label><textarea id="reasoning" maxlength="600" placeholder="Explain how the evidence fits together…">'+esc(draft.reasoning)+'</textarea><div class="actions"><button class="primary">File final verdict →</button></div></form>';
  return caseHeader()+'<div class="game-grid investigation-grid">'+briefing()+'<div class="stack"><section class="paper"><div class="stamp">FINAL VERDICT</div><h2>Make your accusation</h2><p>File your best deduction. You cannot revise it afterward.</p>'+form+'</section>'+board()+evidence()+'</div>'+sidebar()+'</div>';
}
function results(){
  const sol=state.solution,s=state.case.suspects.find(x=>x.id===sol.suspect),m=state.case.motives.find(x=>x.id===sol.motive);
  return caseHeader()+'<div class="game-grid"><div class="stack"><section class="paper"><div class="stamp">CASE CLOSED</div><h2>'+esc(s.name)+'</h2><p class="brief">'+esc(m.label)+'</p><p>'+esc(sol.explanation)+'</p><h3>Key evidence</h3><div class="evidence-list">'+sol.evidenceDetails.map(c=>'<article class="clue"><h4>'+esc(c.title)+'</h4><p>'+esc(c.body)+'</p></article>').join('')+'</div></section><section class="panel"><h3>Final standings</h3>'+state.scores.map((x,i)=>'<div class="score"><div><b>'+ (i===0?'★ ':'')+esc(x.name)+'</b><p>'+(x.answer?'Suspect '+(x.correctSuspect?'✓':'✗')+' / Motive '+(x.correctMotive?'✓':'✗')+' / Evidence '+x.evidence+'/2 / Speed +'+x.speed:'No verdict filed')+'</p>'+(x.answer?.reasoning?'<p class="verdict-reason">'+esc(x.answer.reasoning)+'</p>':'')+'</div><strong>'+x.total+'</strong></div>').join('')+'</section></div><aside class="panel"><h3>Investigation complete</h3><p>Reopen the lobby to select another case. Surprise me prioritizes files not yet played in this room.</p>'+(state.host?'<button class="dark-button" data-act="reset">'+(state.solo?'Investigate again':'Reopen lobby')+'</button>':'<p class="muted">The host can reopen the lobby.</p>')+'</aside></div>';
}
function render(){
  const focus=document.activeElement?.id;const focusEl=focus?document.getElementById(focus):null;const selection=['message','notes','reasoning'].includes(focus)?[focusEl.selectionStart,focusEl.selectionEnd]:null;const noteScroll=$('#notes')?.scrollTop||0;
  const toolValues=['tool-target','tool-interview','interview-person','interview-evidence','confront-person','confront-evidence'].map(id=>[id,document.getElementById(id)?.value]);
  const pinValues=['pin-clue','pin-suspect','pin-relation'].map(id=>document.getElementById(id)?.value);
  const chat=$('#chat-log'),atBottom=!chat||chat.scrollHeight-chat.scrollTop-chat.clientHeight<45,scroll=chat?.scrollTop||0;
  $('#leave').classList.remove('hidden');
  const folds=new Map([...app.querySelectorAll('details[data-dossier]')].map(d=>[d.dataset.dossier,d.open]));
  app.innerHTML=state.phase==='lobby'?lobby():state.phase==='round'?roundPage():state.phase==='verdict'?verdict():results();
  if(['round','verdict'].includes(state.phase)){
    const groups=[['.case-file','Case briefing & suspects'],['.toolkit','Toolkit & interviews'],['.evidence-wall','Evidence wall'],['.evidence-header','Evidence documents'],['.notebook','Private notes'],['.scoring-panel','Scoring'],['#chat-log','Case discussion'],['.side-tools .roster','Detectives']];
    for(const [selector,title] of groups){const hit=app.querySelector(selector);if(!hit)continue;const panel=hit.closest('section,aside');if(!panel||panel.parentElement?.matches('details[data-dossier]'))continue;const d=document.createElement('details');d.className='dossier-fold';d.dataset.dossier=title;d.open=folds.get(title)??(!matchMedia('(max-width: 720px)').matches||title==='Evidence documents');const summary=document.createElement('summary');summary.textContent=title;panel.before(d);d.append(summary,panel);}
  }
  app.querySelectorAll('[data-act]').forEach(btn=>btn.onclick=()=>act(btn.dataset.act));
  if($('#case-picker'))$('#case-picker').onchange=e=>act('select',{selection:e.target.value});
  if($('#ready'))$('#ready').onclick=()=>act('ready',{caseId:state.caseId,round:state.round,ready:!state.players.find(p=>p.id===state.me).ready});
  if($('#notes')){$('#notes').oninput=e=>saveNotes(e.target.value);$('#notes').scrollTop=noteScroll;}
  app.querySelectorAll('[data-share]').forEach(btn=>btn.onclick=()=>act('share',{id:btn.dataset.share}));
  if($('#share-all'))$('#share-all').onclick=async()=>{for(const c of state.clues.filter(c=>!state.shared.some(x=>x.id===c.id)))await act('share',{id:c.id});};
  if($('#copy'))$('#copy').onclick=async()=>{const url=new URL(location.origin);url.searchParams.set('room',state.code);try{await navigator.clipboard.writeText(url.href);toast('Invitation copied.');}catch{toast('Room code: '+state.code);}};
  if($('#chat-form')){
    $('#message').oninput=e=>draft.message=e.target.value;
    $('#chat-form').onsubmit=e=>{e.preventDefault();if(draft.message.trim())act('message',{message:draft.message});};
    $('#chat-log').scrollTop=atBottom?$('#chat-log').scrollHeight:scroll;
  }
  for(const [id,value] of toolValues){const el=document.getElementById(id);if(el&&[...el.options].some(o=>o.value===value))el.value=value;}
  if($('#inspect-card'))$('#inspect-card').onclick=()=>inspectCard();
  updateActions();
  if($('#use-tool'))$('#use-tool').onclick=()=>act('toolkit',{caseId:state.caseId,round:state.round,target:$('#tool-target')?.value,interview:$('#tool-interview')?.value});
  if($('#interview-form'))$('#interview-form').onsubmit=e=>{e.preventDefault();act('interview',{caseId:state.caseId,round:state.round,interview:$('#interview-person').value,evidence:$('#interview-evidence').value});};
  if($('#confront-form'))$('#confront-form').onsubmit=e=>{e.preventDefault();act('confront',{caseId:state.caseId,round:state.round,interview:$('#confront-person').value,evidence:$('#confront-evidence').value});};
  if($('#pin-form')){
    ['pin-clue','pin-suspect','pin-relation'].forEach((id,i)=>{if(pinValues[i]!==undefined&&[...document.getElementById(id).options].some(o=>o.value===pinValues[i]))document.getElementById(id).value=pinValues[i];});
    $('#pin-form').onsubmit=e=>{e.preventDefault();act('pin',{caseId:state.caseId,id:$('#pin-clue').value,suspect:$('#pin-suspect').value,relation:$('#pin-relation').value});};
    app.querySelectorAll('[data-unpin]').forEach(b=>b.onclick=()=>act('unpin',{caseId:state.caseId,key:b.dataset.unpin}));
  }
  if($('#verdict-form')){
    $('#reasoning').oninput=e=>draft.reasoning=e.target.value;
    $('#suspect').onchange=e=>draft.suspect=e.target.value;$('#motive').onchange=e=>draft.motive=e.target.value;
    app.querySelectorAll('[name=evidence]').forEach(box=>box.onchange=()=>{const checked=[...app.querySelectorAll('[name=evidence]:checked')];if(checked.length>2){box.checked=false;toast('Choose exactly two clues.');return;}draft.evidence=checked.map(x=>x.value);});
    $('#verdict-form').onsubmit=e=>{e.preventDefault();if(draft.evidence.length!==2){toast('Choose two pieces of evidence.');return;}if(confirm('File this verdict? It cannot be changed.'))act('submit',{suspect:draft.suspect,motive:draft.motive,evidence:draft.evidence,reasoning:draft.reasoning});};
  }
  if(focus&&document.getElementById(focus)){const el=document.getElementById(focus);el.focus({preventScroll:true});if(selection&&selection[0]!=null)el.setSelectionRange(...selection);}
  updateClock();
}
function updateClock(){const el=$('#clock');if(!el||!state)return;if(!state.deadline){el.textContent='';return;}const sec=Math.max(0,Math.ceil((state.deadline-Date.now()-clockOffset)/1000));el.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
showIntro();if(pass)poll();setInterval(poll,1500);setInterval(updateClock,200);

// The jukebox lives outside the changing game view, so rounds never interrupt the audio.
const tracks=['rain-on-the-blinds','city-without-sleep','closing-time'];
const music=$('#music'),selector=$('#track'),playButton=$('#music-play'),volume=$('#music-volume');
let currentTrack=0;
try{const saved=JSON.parse(localStorage.getItem('night-docket-music'));if(saved){currentTrack=Number.isInteger(saved.track)&&tracks[saved.track]?saved.track:0;if(typeof saved.volume==='number'&&saved.volume>=0&&saved.volume<=1)volume.value=saved.volume;}}catch{}
function musicPrefs(){try{localStorage.setItem('night-docket-music',JSON.stringify({track:currentTrack,volume:Number(volume.value)}));}catch{}}
function setTrack(index,play=false){currentTrack=(index+tracks.length)%tracks.length;selector.value=currentTrack;music.src='/music/'+tracks[currentTrack]+'.mp3';musicPrefs();if(play)music.play().catch(()=>toast('Music could not play. Press Play to try again.'));}
function updateMusic(){const active=!music.paused;playButton.textContent=active?'Ⅱ':'▶';playButton.title=active?'Pause music':'Play music';playButton.setAttribute('aria-label',playButton.title);$('.jukebox').classList.toggle('playing',active);}
music.volume=Number(volume.value);setTrack(currentTrack);
playButton.onclick=()=>{if(music.paused)music.play().catch(()=>toast('Music unavailable.'));else music.pause();};
$('#music-prev').onclick=()=>setTrack(currentTrack-1,!music.paused);
$('#music-next').onclick=()=>setTrack(currentTrack+1,!music.paused);
selector.onchange=()=>setTrack(Number(selector.value),!music.paused);
volume.oninput=()=>{music.volume=Number(volume.value);musicPrefs();};
music.addEventListener('play',updateMusic);music.addEventListener('pause',updateMusic);music.addEventListener('ended',()=>setTrack(currentTrack+1,true));

const academy=$('#academy'), academyContent=$('#academy-content');
function openAcademy(html){academyContent.innerHTML=html;if(!academy.open)academy.showModal();}
$('#academy-close').onclick=()=>academy.close();
$('#guide-open').onclick=()=>openAcademy(`<h2>Detective field manual</h2><p>Find the culprit, motive and two key documents. Play alone or host a room for up to five detectives.</p><h3>1. Investigate</h3><p>Three rounds, six minutes each. Read the briefing, suspect dossiers and new evidence. Everyone can vote ready to advance early. Solo: your vote advances immediately.</p><h3>2. Compare leads</h3><p>Private evidence is yours until shared. In multiplayer, use Share with room or discussion. Pinning a clue shares it automatically. Your notebook is private and saved on this device.</p><h3>3. Build a theory</h3><p>On the evidence wall, select a clue, suspect and relationship. Connections are your theories, not confirmed facts. Remove your own pins to revise them.</p><h3>4. Interview witnesses</h3><p>Select an unopened witness and a known document, then Record statement. Statements become evidence. To challenge one, select the interviewed witness and a document that contradicts their account. Not every document will work; a lie is not proof of guilt.</p><h3>5. Use your toolkit</h3><p>One random card per detective, once per case. Click the illustrated card to inspect it. Failed attempts do not spend it.</p><dl><dt>Lie Detector</dt><dd>Assess one recorded statement for deception.</dd><dt>Perception</dt><dd>Choose another detective with an unknown unshared lead. Multiplayer only.</dd><dt>Intuition</dt><dd>Recover a random unknown released lead.</dd><dt>Informant</dt><dd>Recover a lead from the current round.</dd><dt>Cross-Examination</dt><dd>Choose any witness; record their statement if needed and review or obtain its source.</dd><dt>Rapport</dt><dd>Record an unopened witness without a document.</dd><dt>Forensic Analysis</dt><dd>Recover a lead from the latest available round.</dd><dt>Reconstruction</dt><dd>Recover a lead from the earliest available round.</dd></dl><p>Information cards can preview a later report if no eligible lead remains, or review a current report in the final round. Perception requires an eligible detective; interview cards require a suitable witness.</p><h3>6. File your verdict</h3><p>Two minutes to choose suspect, motive and exactly two known clues. Optional reasoning is revealed afterward. Suspect +5, motive +3, each key clue +2, speed bonus up to +4 if suspect and motive are correct. Maximum 16.</p><p>Closing this guide does not pause a live investigation.</p>`);
function inspectCard(){const c=state.toolkit;openAcademy('<h2>'+esc(c.name)+'</h2><img class="large-card" src="/assets/card-'+esc(c.id)+'.svg" alt="'+esc(c.name)+'"><p>'+esc(c.description)+'</p><p>'+ (c.used?'EXPENDED — '+esc(c.result):'Single use per investigation.')+'</p>');}
function updateActions(){
 for(const id of ['interview-form','confront-form']){const f=document.getElementById(id);if(!f)continue;const sync=()=>{f.querySelector('button').disabled=![...f.querySelectorAll('select')].every(x=>x.value);};f.onchange=sync;sync();}
 const b=$('#use-tool');if(b){const select=$('#tool-target')||$('#tool-interview');const sync=()=>{b.disabled=!!select&&!select.value;b.title=b.disabled?'Choose an eligible target first.':'';};if(select)select.onchange=sync;sync();}
}
const lessons=[['Read the case','A pocket watch vanished from a locked office. Clerk Ada says she never entered. Porter Ben says he was delivering mail.','Inspect the entry log','The entry log records Ada entering at 8:10.'],['Collect evidence','The log places Ada inside. A receipt shows she owed money.','Collect the receipt','Two leads collected.'],['Interview','Ada says: “I never entered the office.”','Record statement','Her statement is now in your file.'],['Challenge','Which document contradicts Ada?','Present entry log','Ada withdraws her statement. A lie alone does not prove theft.'],['Toolkit','Your training Lie Detector can assess the recorded statement.','Use Lie Detector','Deceptive statement. Card expended.'],['Evidence wall','Connect the entry log to Ada as a lead pointing toward her.','Pin connection','Connection recorded as a theory.'],['Verdict','Choose Ada, debt, entry log and receipt.','File verdict','Correct! In a real case you must weigh all evidence.']];
let lesson=0;function training(){const l=lessons[lesson];openAcademy('<p class="small">TRAINING FILE / '+(lesson+1)+' OF '+lessons.length+'</p><h2>The Missing Pocket Watch</h2><h3>'+l[0]+'</h3><p>'+l[1]+'</p><button class="primary" id="lesson-action">'+l[2]+'</button><p id="lesson-result" aria-live="polite"></p><button class="secondary" id="lesson-next" disabled>'+ (lesson===lessons.length-1?'Finish':'Next lesson')+'</button>');$('#lesson-action').onclick=()=>{$('#lesson-result').textContent=l[3];$('#lesson-action').disabled=true;$('#lesson-next').disabled=false;};$('#lesson-next').onclick=()=>{if(++lesson===lessons.length)academy.close();else training();};}
$('#training-open').onclick=()=>{lesson=0;training();};

// Mobile navigation stays outside the live investigation render.
const navToggle=$('#nav-toggle'),navActions=$('#nav-actions');
function setNav(open){navActions.classList.toggle('is-open',open);navToggle.setAttribute('aria-expanded',String(open));navToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');}
navToggle.addEventListener('click',()=>setNav(navToggle.getAttribute('aria-expanded')!=='true'));
navActions.addEventListener('click',e=>{if(e.target.closest('button'))setNav(false);});
document.addEventListener('click',e=>{if(!e.target.closest('.nav-wrap'))setNav(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navToggle.getAttribute('aria-expanded')==='true'){setNav(false);navToggle.focus();}});
window.matchMedia('(max-width:850px)').addEventListener('change',()=>setNav(false));
