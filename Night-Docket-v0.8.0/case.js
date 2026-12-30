// Server-only authored variants. Each alternate is a different canonical solution, not a shuffled answer key.
const original = require('./case-original');
const common = {
  id:"broadcast",number:"001",genre:"Radio station theft",question:"Who took the audit envelope?",title:original.title,date:original.date,
  briefing:"At midnight, radio station WBLW went silent. Its owner, Victor Hale, was discovered unconscious in the locked recording booth. A sealed envelope marked AUDIT vanished. Five people had access to the station that evening. Find who took the envelope, why, and the evidence that proves it.",
  suspects:original.suspects,
  motives:[
    {id:"job",label:"Protect a career by concealing forged ratings"},
    {id:"fraud",label:"Conceal diverted station funds"},
    {id:"wages",label:"Force payment of withheld royalties"},
    {id:"revenge",label:"Clear a false accusation against the engineer"},
    {id:"story",label:"Secure an exclusive investigative story"}
  ]
};
const details = {
  mara:{motive:"job",decoy:"oscar",key:"01",decoyKey:"03",location:"presenter's desk",item:"cream-colored script folder with a torn corner",audit:"a set of falsified listener surveys and the renewal contract they secured",lead:"A ratings clerk says the listener totals submitted under the initials M.V. differ from the original survey sheets.",link:"A handwriting examiner matched the altered figures to Mara's signed broadcast schedule. Hale was going to show the auditor the original figures.",recovery:"The envelope was recovered inside the locked compartment of Mara's personal script folder. Its torn corner matched a scrap left on Hale's desk.",proof:"The watchman says the person entering had a cream script folder with a distinctive torn corner; Mara's assistant confirms Mara had it at the time.",explain:"Mara had falsified her ratings to save her show. The original surveys would expose her. Her distinctive folder placed her at the scene, and the missing envelope was recovered inside it."},
  elliot:{motive:"fraud",decoy:"nina",key:"04",decoyKey:"05",location:"accountant's office",item:"black briefcase with a brass clasp",audit:"records tracing diverted sponsor payments to a private account ending 071",lead:"Sponsor payments were diverted to a private account ending 071. Hale had circled the transfers in red.",link:"The bank confirms account 071 belongs to Elliot Finch, not the station.",recovery:"The missing envelope was found in Finch's locked personal briefcase, intact. Two officers witnessed the search.",proof:"The watchman recalls a black briefcase with a brass clasp. A station photographer's contact sheet places Finch carrying that exact case in the booth corridor.",explain:"Finch diverted sponsorship payments into his private account. The bank letter establishes his motive; the distinctive briefcase and recovered envelope establish his involvement."},
  della:{motive:"wages",decoy:"mara",key:"02",decoyKey:"01",location:"dressing room",item:"red velvet music folio with silver initials",audit:"a signed royalty ledger documenting unpaid royalties owed to a vocalist",lead:"The payroll book shows ordinary wages were settled but live performance royalties were being withheld. The audit copy lists the claim under the initials D.C.",link:"Della's signed performance contract and ledger entries match the outstanding royalties. She had threatened to take the audit proof to her union representative.",recovery:"The missing envelope was recovered from inside Della's locked red music folio, together with an unsigned letter demanding royalty payment.",proof:"The watchman saw a red velvet folio with silver initials. A coat attendant confirms Della collected hers just before the corridor entry.",explain:"Della wanted proof to force payment of the withheld royalties. The royalty records explain her motive, and the envelope in her distinctive locked folio proves she took it."},
  oscar:{motive:"revenge",decoy:"elliot",key:"03",decoyKey:"04",location:"engineering workshop",item:"canvas tool roll marked with blue thread",audit:"a signed equipment-sale receipt disproving an accusation against an employee",lead:"A missing transmitter component was about to be reported as stolen. An unsigned draft dismissal notice blames the employee who serviced it.",link:"Oscar's service log identifies him as the accused employee. Hale's sale receipt proves Hale had sold the part himself; Oscar had been demanding a copy to clear his name.",recovery:"Officers recovered the sealed envelope inside Oscar's personal locked tool cabinet, wrapped in his blue-thread canvas tool roll.",proof:"A watchman noticed a canvas tool roll with blue stitching carried into the corridor. Oscar's apprentice confirms he had borrowed it back just beforehand.",explain:"Oscar needed the equipment-sale receipt to disprove the false theft accusation. The recovered envelope and identifying tool roll show who took it; the service log establishes why."},
  nina:{motive:"story",decoy:"della",key:"05",decoyKey:"02",location:"visitor's desk",item:"green press satchel with a broken buckle",audit:"a confidential list of sponsors paying to suppress reports about city contracts",lead:"Hale's audit file included a list of payments to suppress reports about city contracts. A newspaper memorandum offered a front-page exclusive to the first reporter to obtain documentation.",link:"Nina's editor confirms she was assigned that story and was due to wire the exclusive at dawn. Her working notes refer to the missing audit file.",recovery:"The original envelope, still sealed, was recovered from Nina's locked green press satchel; a draft cable announcing her exclusive sat beside it.",proof:"The watchman remembers a green satchel with a broken buckle. The visitor's desk clerk recorded Nina collecting just such a bag before the corridor entry.",explain:"Nina took the document to obtain an exclusive. The editor's confirmation and draft cable establish her motive, and the recovered envelope establishes possession."}
};
const keys={mara:"01",della:"02",oscar:"03",elliot:"04",nina:"05"};
const alibis={
  mara:"An announcer and a live broadcast engineer confirm Mara was in the main studio throughout the corridor entry.",
  della:"A stagehand's signed statement and rehearsal log place Della in a rehearsal room throughout the corridor entry.",
  oscar:"The transmitter maintenance log and an apprentice place Oscar on the roof throughout the corridor entry.",
  elliot:"A bookkeeper's signed receipt and statement place Finch at the cashier's desk throughout the corridor entry.",
  nina:"The doorman and an interview transcript place Nina outside the station throughout the corridor entry."
};
const decoyClear={
  mara:"Mara's renewal was independently approved on original survey figures; the audit file did not affect her contract.",
  della:"Della's performance royalties and ordinary wages were settled before the evening; her signed receipts are attached.",
  oscar:"The equipment inventory and Hale's signed letter confirm Oscar faced no disciplinary action.",
  elliot:"The bank reconciliation confirms all sponsor payments reached the station account; Finch's accounts balanced.",
  nina:"Nina's editor confirms she had already obtained the evidence needed for her planned article, which concerned another subject."
};
const clue=(id,title,body)=>({id,title,body});
function build(id){
  const d=details[id],decoy=d.decoy,culprit=common.suspects.find(s=>s.id===id),other=common.suspects.find(s=>s.id===decoy);
  const excluded=common.suspects.filter(s=>s.id!==id&&s.id!==decoy);
  const rounds=[
    {title:"The scene",prompt:"Who could reach the booth unnoticed?",public:"The booth's outer door locked automatically when it closed. The corridor watchman recorded only one key holder entering the booth corridor during the critical interval.",clues:[
      clue("c1","Smudged access register",`A spilled cup damaged the watchman's entry. The number can be read as either ${d.key} or ${d.decoyKey}. No other numbered key was logged during the critical interval.`),
      clue("c2","Key inventory",common.suspects.map(s=>`${keys[s.id]} — ${s.name}`).join("; ")+"."),
      ...excluded.map((s,i)=>clue("c"+(i+3),s.name.split(" ")[0]+"'s alibi",alibis[s.id]))
    ]},
    {title:"The motive",prompt:"Which secret was Hale about to expose?",public:"Hale had arranged to meet an independent auditor the next morning. The envelope was marked AUDIT.",clues:[
      clue("c6","Auditor's appointment",`Hale told the auditor the missing envelope contained ${d.audit}.`),
      clue("c7","Discrepancy report",d.lead),
      clue("c8","Corroborating records",d.link),
      clue("c9","Independent confirmation",decoyClear[decoy]),
      clue("c10","Corridor statement",`${other.name} was seen near the corridor earlier, but the watchman could not identify the later visitor from their face alone.`)
    ]},
    {title:"The proof",prompt:"What distinguishes a suspicion from proof?",public:"Hale recovered consciousness. He remembers a visitor carrying something but couldn't identify the person. Investigators have recovered new physical and documentary evidence.",clues:[
      clue("c11","Witness identification",d.proof),
      clue("c12","Recovered envelope",d.recovery),
      clue("c13","Second witness",`${other.name}'s whereabouts during the critical interval were independently confirmed. They were not in the booth corridor.`),
      clue("c14","Lock inspection","The booth latch worked normally. The maintenance entrance was sealed throughout the evening."),
      clue("c15","Envelope authentication","Hale identified the recovered envelope by his signature across the seal. It is the original missing AUDIT file, not a copy.")
    ]}
  ];
  return {...common,rounds,solution:{suspect:culprit.id,motive:d.motive,evidence:["c8","c11","c12"],explanation:d.explain}};
}
const {archive}=require("./case-archive");
const {alternates}=require("./case-alternates");
module.exports={cases:[...Object.keys(details).map(build),...archive,...alternates].map(require("./final-round").refine)};
