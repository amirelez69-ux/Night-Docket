// Alternate, independently authored solutions for each of files 002–008.
// Reuse only the public premise, cast and possible motives, never the old proof.
const {archive}=require('./case-archive');
function variant(id,rounds,solution){
  const base=archive.find(c=>c.id===id);let n=0;
  if(!base)throw new Error('Missing case family '+id);
  return {...base,rounds:rounds.map(([title,prompt,pub,rows])=>({title,prompt,public:pub,
    clues:rows.map(([title,body])=>({id:'c'+(++n),title,body}))})),solution};
}
const alternates=[
variant('glass-orchid',[
 ['The display','Who had a legitimate opportunity to handle the sculpture?','An inspection photograph confirms the real Glass Orchid was still present yesterday. The imitation was discovered at the next inspection.',[
  ['Condition photograph','The original has a tiny crescent flaw beneath maker’s mark O-17. The imitation lacks both details.'],
  ['Private viewing register','After the inspection, Iris requested a private viewing to check the weight and finish before making another offer. Vera approved it.'],
  ['Curator statement','Vera left for a board meeting before the private viewing. The meeting minutes record her attendance until the gallery closed.'],
  ['Restoration docket','Felix finished his repairs before the final inspection. The workshop foreman confirms he remained at a separate job site afterward.'],
  ['Caretaker report','Hugo supervised the gallery, but stepped outside during the collector’s authorized close examination. Lena had already completed her valuation.']]],
 ['The collector','Was the substitution about money, reputation, or ownership?','The museum board turns over correspondence concerning offers to purchase the sculpture.',[
  ['Rejected purchase offer','Iris Vale submitted three offers for O-17. Her final letter said she wanted it for her private winter-garden collection, regardless of cost.'],
  ['Replica commission','A decorative glass studio received an order for a full-size facsimile of the Glass Orchid from a customer using collection account IV-12.'],
  ['Collector account','IV-12 is Iris Vale’s registered purchasing account. She personally approved and collected the replica before the exhibition.'],
  ['Insurance file','Lena’s valuation was independently approved, and neither the appraiser nor the curator was a beneficiary of the policy.'],
  ['Employment record','Hugo held a renewed appointment with the museum. There was no pending termination or disciplinary dispute.']]],
 ['The private collection','Compare the museum’s records against the object now in private hands.','Investigators have obtained permission to examine objects delivered to the collector’s estate.',[
  ['Studio delivery receipt','The glass studio confirms the facsimile was delivered to Iris, and its production record matches the imitation recovered from the exhibition.'],
  ['Estate inventory','An inventory signed by Iris lists “Orchid O-17 — private, not for loan,” dated the night of the viewing. The item in the estate vault bears the real crescent flaw and maker’s mark.'],
  ['Collection correspondence','Iris’s letter to her housekeeper insists the Orchid must remain in her own collection and never be displayed or offered for sale.'],
  ['Independent appraisal','Two independent experts confirm the piece in the estate vault is the one photographed by the museum yesterday.'],
  ['Gallery key record','Hugo returned the display keys immediately after closing, and the lock was not opened again before the next inspection.']]]
],{suspect:'iris',motive:'own',evidence:['c8','c12','c13'],explanation:'Iris commissioned the imitation and used her approved private viewing to arrange the exchange. Her estate held the authenticated original and her correspondence establishes that she wanted it permanently for her personal collection.'}),

variant('ticket',[
 ['The false message','Which information did the sender know about the witness?','The court never moved the hearing. The witness boarded a train after receiving a convincing telegram about an alleged relocation.',[
  ['Telegram duplicate','The message addressed the witness by a childhood nickname rather than her formal court name and mentioned her agreed travel plan.'],
  ['Itinerary circulation','Ada, Clive and Ruth received the formal itinerary. The witness separately sent a personal letter with her nickname and plans to her sister Beatrice.'],
  ['Ticket counter report','Sam accepted the telegram as authorization and booked the requested journey. His till record shows no payment for sending a telegram.'],
  ['Hearing confirmation','The court clerk confirmed the hearing date was unchanged and that Ada had distributed the correct instructions.'],
  ['Porter statement','The witness carried her own luggage and told the porter she believed police had moved the hearing for her protection.']]],
 ['The family concern','What prompted someone to get the witness away from Bellweather?','A newspaper front page had announced that the fraud hearing would attract widespread attention.',[
  ['Family correspondence','Beatrice Quinn begged her sister to avoid the hearing, saying she feared the reporters would publicize their family’s private troubles. The witness refused.'],
  ['Travel office invoice','A prepaid return ticket and quiet guesthouse reservation were purchased for the witness under booking BQ-17.'],
  ['Booking record','BQ-17 was purchased by Beatrice Quinn, who requested that the guesthouse not disclose the witness’s location to reporters.'],
  ['Business release','Clive’s disputed invoices were already independently validated by a supplier. The witness’s absence would not change his payment.'],
  ['Legal settlement','Ruth’s client had accepted a settlement and waived further claims. She had nothing to gain from a postponed hearing.']]],
 ['The sender','Find the connection between the false telegram and the travel booking.','The telegraph office retained the original filing slip and sender’s receipt.',[
  ['Telegram receipt','Receipt 771 includes booking BQ-17 and the childhood nickname. It was signed by Beatrice Quinn.'],
  ['Sender copy','The retained sender copy duplicates the fraudulent relocation wording. Beatrice’s signature was authenticated against her booking paperwork.'],
  ['Witness telephone call','The witness confirms the prepaid accommodation was arranged for her by Beatrice and that she traveled solely because of the false telegram.'],
  ['Private note','Beatrice’s undelivered letter explains that she wanted to keep her sister away until the press had lost interest, not interfere with the financial dispute.'],
  ['Station clerk audit','Sam’s service records show he never accessed the telegraph filing system on the day the message was sent.']]]
],{suspect:'beatrice',motive:'protect',evidence:['c8','c12','c14'],explanation:'Beatrice feared the publicity surrounding her sister’s testimony. She purchased a quiet retreat and sent a fraudulent court-relocation telegram to keep the witness away. The signed sender copy and private letter prove the purpose.'}),

variant('silent-screen',[
 ['The premiere','Which reel was substituted and who could have handled it?','The final reel contains unrelated archive footage. The lab confirms the approved print was delivered to the production office before the premiere.',[
  ['Print certificate','The approved final print bears identifier M-5, with the final credit sequence verified by the director.'],
  ['Office visitor book','Leon, Jules and the production secretary were the only visitors to handle materials in the production office after the lab delivery. Celia had already left for the premiere.'],
  ['Theater delivery','Otto received the closed cans from the production office and opened the substituted can in front of his manager.'],
  ['Distribution statement','Rosalind received only a screening schedule. The producer’s print was never held at her archive or distribution office.'],
  ['Substitute footage','The reel in can M-5 was an old rehearsal film, archive number R-31, from the production company’s own records.']]],
 ['The credits','Whose dispute remained unresolved?','The director supplies contracts and the approved screen-credit list from the final print.',[
  ['Composer agreement','Jules Hart’s contract promised a separate title card for the original score. The approved print’s final sequence omits that card.'],
  ['Composer correspondence','Jules requested an immediate correction and declared he would not accept the public screening until his contractual credit was restored.'],
  ['Archive release','Rehearsal film R-31 was released to Jules at his request, ostensibly for revising musical cues. The release bears his signature.'],
  ['Editing payment','Leon received his final fee in full, including the agreed overtime. He had no outstanding payment dispute.'],
  ['Distribution contract','Rosalind’s rights were already secured at a fixed price independent of the premiere date.']]],
 ['The missing print','Connect the substitute reel to the original and the demand.','The production secretary found a storage receipt and a message addressed to the director.',[
  ['Studio storage receipt','A film locker rented to Jules Hart holds the original reel M-5. The lab confirmed the print number and approval stamp.'],
  ['Director’s message','An authenticated handwritten message from Jules says the approved reel would be returned once a corrected credit card was authorized.'],
  ['Rehearsal film record','The rehearsal film recovered from the theater matches the R-31 archive record signed out to Jules.'],
  ['Actress agreement','Celia had signed off on the ending after a private screening and agreed to take part in the premiere.'],
  ['Secretary statement','The production secretary confirms Jules collected two reels from the office and was the only visitor who departed carrying an unregistered film can.']]]
],{suspect:'jules',motive:'credit',evidence:['c6','c11','c12'],explanation:'Jules withheld the approved final reel to force the restoration of his omitted screen credit. The reel in his storage locker, his signed demand and the verified credit omission establish both responsibility and motive.'}),

variant('room614',[
 ['The demand','Did the anonymous sender really enter the hotel room?','The guest received a threat to circulate an embarrassing private photograph unless she withdrew from a public appointment. Her correspondence case was locked.',[
  ['Threat letter','The writer demands that the guest withdraw her candidacy for a civic committee and promise never to stand again. No payment is requested.'],
  ['Photograph reverse','The threatening print carries the same handwritten date and crop as a private print kept by the guest before she checked into the hotel.'],
  ['Hotel safe log','Mae and Morris jointly recorded delivery of the sealed correspondence case. The guest signed that its seal was intact.'],
  ['Visitor ledger','A messenger using an unfamiliar name delivered the anonymous envelope at the desk. The receptionist did not admit the messenger to the room.'],
  ['Studio archive','The photograph was taken years ago by an unrelated photographer. Grady’s studio does not possess the negative.']]],
 ['The appointment','Who stood to gain if the guest withdrew publicly?','The civic committee publishes the nominations and the record of its candidates.',[
  ['Nomination list','The two finalists for the chair are the guest and Estelle Wynn, her former business associate. If one withdraws, the remaining candidate wins unopposed.'],
  ['Old partnership file','The guest and Estelle once shared an office. Each kept copies of several private photographs from their joint publicity files.'],
  ['Letter to a friend','Estelle complained that the guest’s good reputation was winning her the chair and intended to force her to withdraw in disgrace.'],
  ['Columnist appointment','Dorian had been granted a routine interview with both candidates and made no request for private photographs.'],
  ['Hotel employment record','Morris and Mae had no dispute with the guest, nor would the committee appointment affect their employment.']]],
 ['The anonymous sender','Find the source of the damaging photograph and letter.','A courier agency has produced the order record, and investigators obtained an authenticated original print.',[
  ['Courier order','Delivery account EW-8 belongs to Estelle Wynn. The retained instructions, bearing her verified signature, specify the hotel guest and the anonymous envelope.'],
  ['Matched duplicate','Estelle’s private files contain the only other known print with the identical handwritten date and crop, plus a duplicate of the threat letter.'],
  ['Campaign note','A note signed by Estelle asks her campaign aide to announce her rival’s disgrace as soon as the guest withdraws.'],
  ['Cash account','There was no financial demand or bank-transfer instruction in the letter, excluding the theory of a cash payout.'],
  ['Guest statement','The guest confirms Estelle received the duplicate photograph during their business partnership, before either used the hotel.']]]
],{suspect:'estelle',motive:'name',evidence:['c8','c11','c12'],explanation:'Estelle already possessed the duplicate photograph from their partnership. She sent the threat through a courier to ruin her rival’s reputation and force her out of the committee election. The signed delivery instructions and matching duplicate establish the sender.'}),

variant('pier-nine',[
 ['The warehouse','Did the missing silk ever reach Pier Nine?','No one was hurt in the warehouse fire. The declared silk was absent from the remnants, and inspectors are tracing the consignment records.',[
  ['Supplier dispatch','The overseas supplier’s signed dispatch confirms twenty genuine crates of silk were loaded for Bellweather. The invoice matches the original purchase order.'],
  ['Cargo transit slip','The harbor transfer clerk recorded that the silk was awaiting onward transport at Pier Seven, not Pier Nine. Empty display crates were awaiting transfer separately.'],
  ['Warehouse inspection','Agnes counted twenty sealed crates on arrival, attached a note that their contents were unverified, and reported that the transfer manifest was relied upon.'],
  ['True weigh ticket','Vince recorded a weight discrepancy and attached a copy to the incoming ledger before the warehouse received the shipment.'],
  ['Importer correspondence','Flora requested confirmation of the silk’s arrival and had not yet received an authenticated receipt.']]],
 ['The shortage','Who knew that the wrong consignment reached the warehouse?','The shipping company has released correspondence about an unresolved cargo shortage.',[
  ['Transfer discrepancy','A dispatch error left twenty genuine silk crates at an inland freight depot. The shipping agent received notice before the Pier Nine manifest was finalized.'],
  ['Agency notice','Carl Dent was the assigned shipping agent responsible for reconciling both shipments. His contract made the agency liable for outstanding shortage expenses.'],
  ['Misdelivery warning','The depot’s signed notice was addressed to Carl and warned that the goods listed as delivered remained at the depot awaiting correction.'],
  ['Insurance instructions','Flora told her broker to suspend the claim until the authentic shipment location was established; no payment was requested on nonexistent goods.'],
  ['Broker reimbursement','Milton’s commission was fixed and unaffected by either the declared cargo value or the shortage.']]],
 ['The records','Which person falsely certified that the silk was received?','The port authority compares the original freight records against the altered warehouse manifest.',[
  ['Amended manifest','The amended record, signed by Carl Dent after the misdelivery warning, describes the empty crate consignment as the genuine silk and marks the shortage resolved.'],
  ['Depot inventory','Independent inspectors recover all twenty genuine silk crates at the freight depot. The serials match the supplier’s original invoice.'],
  ['Agency memorandum','Carl’s authenticated internal memorandum says he intended to report full delivery to avoid a shortage penalty while the cargo location remained unresolved.'],
  ['Warehouse records','Agnes’s original note and Vince’s original weigh ticket retain the correct discrepancy; neither authorized Carl’s amended record.'],
  ['Customs reconciliation','The genuine silk was declared for duties on the authentic shipment; the inspection found no unauthorized duty exemption.']]]
],{suspect:'carl',motive:'theft',evidence:['c8','c11','c13'],explanation:'Carl knew that the silk was misdelivered, but signed a false manifest to disguise the unresolved shortage and avoid an agency penalty. The depot’s warning, signed manifest and internal memorandum establish responsibility. The genuine cargo is recovered; the cause of the fire and its relation to the false records are not established.'}),

variant('gilded-promise',[
 ['The discrepancy','Which payment vanished while the cash count remained correct?','The signed cash count and bank deposit agree. A separate collected payment listed on the benefit’s auction register never reached the clinic.',[
  ['Auction receipt','Lot A-17, a donated silver tea service, was sold for a bank draft. The completed receipt records the same amount as the missing funds.'],
  ['Cash ledger','Edith and Walter signed the counted banknotes and the bank confirmed that the full cash total reached the clinic.'],
  ['Auction responsibility','Sylvia Lane collected the draft from the buyer and signed the auction handover sheet. No other officer signed for that particular payment.'],
  ['Venue settlement','Reuben received the agreed ballroom rental before the event. He signed the final settlement and waived further payment.'],
  ['Clinic purchase list','Nell’s medical purchases were already paid through a separate approved grant. No benefit payment went to the vendors.']]],
 ['The draft','Was the missing contribution a genuine payment?','The issuing bank verifies that the auction buyer’s draft was paid in full.',[
  ['Payment trace','The draft associated with A-17 was endorsed to account SL-9, rather than the clinic charity account.'],
  ['Account registry','SL-9 belongs solely to Sylvia Lane, the auction coordinator. The charity did not authorize her account to accept auction proceeds.'],
  ['Donor agreement','The donated tea service was an unconditional gift to the clinic. Neither Sylvia nor any other volunteer owned the lot or had a right to its sale proceeds.'],
  ['Treasurer ledger','Walter’s reconciliation flags A-17 as outstanding and asks Sylvia for the missing deposit receipt. His own account did not receive the draft.'],
  ['Benefit announcement','Edith’s advertised figure matches genuine confirmed pledge and auction receipts; it does not include invented payments.']]],
 ['The endorsement','Identify who retained the auction proceeds.','The bank supplies the signed endorsement, and the auction buyer provides the original receipt.',[
  ['Draft endorsement','The bank’s retained copy bears Sylvia Lane’s authenticated signature and an instruction to deposit the full value into her personal account SL-9.'],
  ['Private instruction','A letter written and signed by Sylvia calls the proceeds of A-17 her own payment for organizing the event and instructs that no deposit receipt be issued to the clinic.'],
  ['Buyer confirmation','The buyer confirms handing the draft to Sylvia and specifies the clinic as its intended beneficiary.'],
  ['Charity constitution','Volunteers are not entitled to auction proceeds; no committee vote approved a fee for Sylvia.'],
  ['Bank settlement','The bank confirms the draft was neither cancelled nor refunded. The entire amount remained credited to SL-9.']]]
],{suspect:'sylvia',motive:'auction',evidence:['c7','c11','c12'],explanation:'Sylvia diverted the auction draft to her own account, treating the donated lot’s sale as a personal fee despite the donor’s instructions and charity rules. Her signed endorsement and private instruction establish the deliberate diversion.'}),

variant('clockwork',[
 ['The copied design','Which confidential drawing was duplicated?','The rival patent includes a redundant construction annotation never released in the public demonstration.',[
  ['Drawing comparison','Both drawings show a crossed-out reference Z-14 and a distinctive ornamental arc. Neither is present on the final prototype.'],
  ['Copy distribution','The confidential X-27 master was copied for Alvin, Bernard and Faye. Eve and Harlan viewed only the public prototype.'],
  ['Workshop log','Alvin remained on a supervised prototype assembly assignment until the drawings were transferred to the filing office.'],
  ['Patent filing receipt','Bernard filed the sealed application on time. The office confirms it was not accessible to the public.'],
  ['Showroom brochure','Harlan’s visitor brochure depicts only the finished prototype and contains no experimental construction annotations.']]],
 ['The attribution','Who wanted public credit for the invention?','The inventor’s agreement distinguishes patent ownership from technical illustration credit.',[
  ['Illustration contract','Faye Dalton was contracted to prepare drawings from the inventor’s specifications; she received illustrator credit, not recognition as an inventor.'],
  ['Draft objection','Faye demanded to be listed as co-inventor, claiming her drawing work entitled her to a patent credit. Sterling declined the request in writing.'],
  ['Rival application','The rival’s filing names an unnamed collaborating illustrator whose identity is to be revealed upon acceptance of the patent.'],
  ['Share agreement','Eve was unable to buy additional company shares during the contract period, so a lower valuation could not benefit her through a purchase.'],
  ['Patent office confirmation','Bernard’s filing date and sealed pages were correct. There was no missed deadline or administrative error to conceal.']]],
 ['The copied pages','Link the rival’s filing to a specific recipient and agreement.','An archive assistant has obtained the rival’s correspondence and the identifiable working copies.',[
  ['Working-copy comparison','Faye’s illustration copy alone contains Z-14 and the ornamental arc. Alvin’s and Bernard’s versions contain a different marginal annotation. The rival filing reproduces Faye’s marks exactly.'],
  ['Collaboration agreement','A signed contract names Faye Dalton as the rival’s collaborating co-inventor in exchange for providing the confidential drawings before filing.'],
  ['Delivery acknowledgement','The rival’s clerk confirms Faye delivered the drawing folio referenced in the collaboration agreement. No monetary payment was promised or made.'],
  ['Attribution correspondence','Faye’s draft press announcement celebrates recognition as a co-inventor on the rival patent, the credit she was denied at Sterling.'],
  ['Independent engineer report','The matching crossed-out construction marks serve no mechanical purpose. Their identical placement identifies the illustration copy rather than independent invention.']]]
],{suspect:'faye',motive:'credit',evidence:['c7','c11','c12'],explanation:'Faye leaked her uniquely annotated confidential drawing to the rival in return for being named co-inventor. The matching annotations establish the source and the signed collaboration agreement establishes her motive.'})
];
module.exports={alternates};
