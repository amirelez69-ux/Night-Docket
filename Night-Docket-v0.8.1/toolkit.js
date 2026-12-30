const cards=[
 ['lie','Lie Detector','Check one interviewed statement for deception. A lie is not proof of guilt.'],
 ['perception','Perception','Privately obtain one random unshared lead held by another detective.'],
 ['intuition','Intuition','Receive one random released lead you do not know.'],
 ['informant','Informant','Receive one unknown lead from the current round.'],
 ['cross','Cross-Examination','Choose any witness. Record their statement if needed and review or obtain its source document.'],
 ['rapport','Rapport','Interview one witness without first presenting evidence.'],
 ['forensic','Forensic Analysis','Receive an unknown released lead from the latest available round.'],
 ['reconstruction','Reconstruction','Receive an unknown released lead from the earliest available round.']
].map(([id,name,description])=>({id,name,description}));
// Each statement is checked against an existing authored record, never against guilt.
const rows={
 'broadcast:mara':[['elliot','c3','I was at the cashier’s desk during the corridor entry.',true],['della','c4','I was rehearsing alone; no one saw me.',false]],
 'broadcast:elliot':[['mara','c3','I was in the main studio.',true],['oscar','c5','Nobody was with me on the roof.',false]],
 'broadcast:della':[['elliot','c3','I was at the cashier’s desk.',true],['nina','c5','I was inside the station during the corridor entry.',false]],
 'broadcast:oscar':[['mara','c3','I was in the main studio.',true],['della','c4','Nobody saw me rehearsing.',false]],
 'broadcast:nina':[['elliot','c4','I was at the cashier’s desk.',true],['oscar','c5','I was alone on the roof.',false]],
 'glass-orchid:felix':[['hugo','c3','A second caretaker accompanied me.',true],['iris','c4','I left after the inspection.',false]],
 'glass-orchid:iris':[['vera','c3','I attended the board meeting.',true],['felix','c4','I stayed at the museum after the inspection.',false]],
 'ticket:clive':[['sam','c3','I issued the ticket after seeing the telegram.',true],['beatrice','c4','I never offered to accompany my sister.',false]],
 'ticket:beatrice':[['sam','c3','I booked the journey after seeing the telegram.',true],['ada','c4','I distributed a changed hearing date.',false]],
 'silent-screen:rosalind':[['otto','c3','The manager watched me open the can.',true],['celia','c5','I did not attend the premiere.',false]],
 'silent-screen:jules':[['otto','c3','My manager watched me open the can.',true],['rosalind','c4','The print was held at my archive.',false]],
 'room614:grady':[['morris','c2','I delivered the correspondence case unopened.',true],['estelle','c5','There was no signed release ending our partnership.',false]],
 'room614:estelle':[['mae','c3','The guest signed for the intact seal.',true],['grady','c5','My studio possesses that negative.',false]],
 'pier-nine:flora':[['vince','c2','I recorded the true weight.',true],['carl','c3','The ship’s copy verified the contents.',false]],
 'pier-nine:carl':[['agnes','c3','I noted that the contents were unverified.',true],['vince','c4','I never attached a weight discrepancy to the ledger.',false]],
 'gilded-promise:walter':[['edith','c2','Sylvia and I signed the cash count.',true],['reuben','c4','I was not paid before the event opened.',false]],
 'gilded-promise:sylvia':[['edith','c2','The full cash total reached the clinic.',true],['reuben','c4','I never signed a final settlement.',false]],
 'clockwork:alvin':[['bernard','c4','My sealed packet was accepted on the correct date.',true],['harlan','c3','The showroom prototype displayed the X-27 reference.',false]],
 'clockwork:faye':[['bernard','c4','I filed the sealed application on time.',true],['harlan','c5','My brochure included experimental construction annotations.',false]]
};
function interviews(c){const authored=rows[c.id+':'+c.solution.suspect]||[];return c.suspects.map(s=>{const row=authored.find(x=>x[0]===s.id);return {id:'i-'+s.id,suspect:s.id,source:row?.[1]||null,statement:row?.[2]||('My position is '+s.role+'. '+s.detail),truth:row?.[3]??true};});}
module.exports={cards,interviews};
