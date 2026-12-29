module.exports = {
  title: "The Last Broadcast",
  date: "November 14, 1948 • Bellweather City",
  briefing: "At midnight, radio station WBLW went silent. Its owner, Victor Hale, was discovered unconscious in the locked recording booth. A sealed envelope containing proof of a financial crime vanished. Five people had access to the station that evening. Find who took the envelope, why, and the evidence that proves it.",
  suspects: [
    {id:"mara",name:"Mara Voss",role:"Late-night presenter",detail:"Her show was threatened with cancellation."},
    {id:"elliot",name:"Elliot Finch",role:"Station accountant",detail:"He managed the station's private accounts."},
    {id:"della",name:"Della Crane",role:"Jazz vocalist",detail:"Hale owed her several weeks of wages."},
    {id:"oscar",name:"Oscar Reed",role:"Sound engineer",detail:"He maintained the booth and its locks."},
    {id:"nina",name:"Nina Hart",role:"Investigative reporter",detail:"She was chasing a story about the station."}
  ],
  motives: [
    {id:"job",label:"Save a threatened career"},
    {id:"fraud",label:"Conceal diverted station funds"},
    {id:"wages",label:"Recover unpaid wages"},
    {id:"revenge",label:"Retaliate against Hale"},
    {id:"story",label:"Obtain an exclusive story"}
  ],
  rounds: [
    {title:"The scene",prompt:"Who could reach the booth unnoticed?",public:"The booth's outer door was locked automatically when it closed. No forced entry was found.",clues:[
      {id:"c1",title:"Access register",body:"The corridor watchman's signed register logged brass key 04 at 11:56 p.m. No other key holder entered the booth corridor between 11:45 p.m. and midnight."},
      {id:"c2",title:"Key inventory",body:"Brass key 04 was assigned to Elliot Finch. The other four suspects each had a different numbered key."},
      {id:"c3",title:"Broadcast archive",body:"Mara Voss was live on air from 11:45 to midnight; the technician confirms the feed was not prerecorded."},
      {id:"c4",title:"Stage receipt",body:"Della Crane was collecting her pay in the lobby at 11:56. The cashier signed her receipt."},
      {id:"c5",title:"Visitor statement",body:"Nina Hart was interviewing a guest outside the station at 11:56. The doorman confirms it."}
    ]},
    {title:"The motive",prompt:"Which secret was Hale about to expose?",public:"Hale had arranged to meet an independent auditor the next morning. The envelope was marked AUDIT.",clues:[
      {id:"c6",title:"Account ledger",body:"Money from sponsor payments had been diverted to a private account ending 071. Hale circled these transfers in red."},
      {id:"c7",title:"Bank correspondence",body:"The bank confirms account 071 belongs to Elliot Finch, not the station."},
      {id:"c8",title:"Contract memorandum",body:"Mara's show had actually been renewed that afternoon. She had received the signed copy."},
      {id:"c9",title:"Payroll voucher",body:"Della's overdue wages were settled in full before midnight."},
      {id:"c10",title:"Repair work order",body:"Oscar Reed was repairing the transmitter on the roof throughout the final fifteen minutes, with a second employee present."}
    ]},
    {title:"The proof",prompt:"What closes the gap between suspicion and certainty?",public:"Hale recovered consciousness. He remembers someone entering but could not identify the person. The envelope still matters.",clues:[
      {id:"c11",title:"Lobby photograph",body:"A station photographer's contact sheet and written notes place Finch at the lobby clock at 11:54 p.m., holding key 04 as he entered the booth corridor alone."},
      {id:"c12",title:"Recovered envelope",body:"The missing AUDIT envelope was found in Finch's locked personal briefcase, intact. His receipt documents a search witnessed by two officers."},
      {id:"c13",title:"Audit appointment",body:"Hale's appointment notes specify that the missing envelope contained the records identifying the owner of account 071."},
      {id:"c14",title:"Reported interview",body:"Nina's planned story concerned illegal broadcasting equipment, not station finances."},
      {id:"c15",title:"Lock inspection",body:"The booth latch operated normally. The emergency maintenance entrance remained sealed throughout the evening."}
    ]}
  ],
  solution:{suspect:"elliot",motive:"fraud",evidence:["c11","c12","c7"],explanation:"Finch alone was linked to the recorded key entry, the missing envelope was found in his briefcase, and bank correspondence tied him to the diverted money. He stole the audit records to conceal his own fraud."}
};
