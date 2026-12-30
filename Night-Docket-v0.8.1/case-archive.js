// Original fictional mysteries. This file is never served to browsers.
// The clue layout is uniform so each of five detectives receives one lead per round.
const s=(id,name,role,detail)=>({id,name,role,detail});
const m=(id,label)=>({id,label});
function make(id,number,title,date,genre,briefing,question,suspects,motives,rounds,solution){
 let n=0;
 return {id,number,title,date,genre,briefing,question,suspects,motives,rounds:rounds.map(([title,prompt,pub,rows])=>({title,prompt,public:pub,clues:rows.map(([title,body])=>({id:'c'+(++n),title,body}))})),solution};
}
const archive=[
make('glass-orchid','002','The Glass Orchid','December 3, 1948 • Bellweather Museum','Museum forgery',
 'The prized Glass Orchid sculpture has been replaced with an imitation on the eve of its international exhibition. The curator insists it was authentic when she inspected it yesterday. Five people had legitimate reasons to enter the gallery. Identify who arranged the substitution and their motive.',
 'Who substituted the Glass Orchid?',
 [s('vera','Vera Marlow','Curator','Personally authenticated the exhibit.'),s('felix','Felix Arden','Restoration artist','Prepared the sculpture for display.'),s('iris','Iris Vale','Collector','Tried unsuccessfully to purchase it.'),s('hugo','Hugo Bell','Night caretaker','Responsible for closing the gallery.'),s('lena','Lena Ross','Insurance appraiser','Recently revised the valuation.')],
 [m('debt','Sell the original to satisfy a private debt'),m('rep','Hide a mistaken authentication'),m('own','Keep the original for a private collection'),m('job','Retaliate over lost employment'),m('claim','Collect an insurance payout')],
 [
  ['The display','When was the authentic object last seen?','The curator confirmed a crescent-shaped flaw at the base of the real sculpture during yesterday’s inspection. This morning the flaw was missing.',[
   ['Inspection photograph','The photograph from the prior inspection shows the crescent-shaped flaw beside maker’s mark O-17. The displayed object now has neither.'],
   ['Gallery work register','Vera and Felix were the only people authorized to handle the object after the inspection. Iris and Lena had visitor passes; Hugo supervised from the doorway.'],
   ['Custodian statement','Hugo was continuously accompanied by a second caretaker during the closing inspection. Neither opened the display case.'],
   ['Visitor ledger','Iris departed before the inspection with one empty handbag; the doorman signed her departure.'],
   ['Appraiser report','Lena submitted her valuation before the authentic object was photographed and did not return to the museum.']]],
  ['The market','Who stood to benefit from a substitution?','A gallery owner received a confidential offer of a rare glass work but asked for proof of authenticity.',[
   ['Debt notice','A creditor demanded payment from a restoration workshop before the end of the week. The amount matched the private offer.'],
   ['Private offer','The seller described a crescent-shaped flaw and mark O-17, details not present in the exhibition brochure.'],
   ['Workshop invoice','Felix Arden is the sole proprietor of the indebted restoration workshop. He personally signed the creditor’s payment agreement.'],
   ['Curatorial review','Two independent experts had certified Vera’s original authentication; there was no disputed attribution to hide.'],
   ['Insurance endorsement','The exhibit was insured by its owner, not by Lena; a claim could not pay the appraiser personally.']]],
  ['The exchange','Connect the imitation to its maker.','A shipping agent has agreed to let investigators examine the parcel associated with the private offer.',[
   ['Mold ledger','A workshop supply entry authorized by Felix lists the same dimensions and ornamental pattern as the imitation. The entry predates the exhibition.'],
   ['Parcel examination','The parcel registered in Felix Arden’s name contains a sculpture bearing the original O-17 mark and crescent-shaped flaw, confirmed by the independent experts.'],
   ['Buyer correspondence','The dealer’s letter promises the full proceeds directly to Felix on delivery, subject to authentication.'],
   ['Display latch','The latch was undamaged. Only an authorized handling session could account for the exchange during the supervised period.'],
   ['Collector’s receipt','Iris had instead purchased a different glass sculpture from a reputable dealer; its receipt predates the substitution.']]]
 ],{suspect:'felix',motive:'debt',evidence:['c8','c12','c13'],explanation:'Felix prepared the reproduction and offered the authentic O-17 sculpture to a dealer to pay his workshop debt. The original in his parcel and the promised proceeds establish the exchange and motive.'}),

make('ticket','003','A Ticket to Nowhere','January 7, 1949 • Union Terminal','Missing witness',
 'A witness scheduled to testify in a municipal fraud hearing has disappeared from Union Terminal. A telegram told her that police had relocated the hearing. No such relocation occurred. Investigators know she left voluntarily under the false instructions. Find who sent the message and why.',
 'Who arranged the witness’s false journey?',
 [s('ada','Ada Mercer','Court stenographer','Prepared the witness itinerary.'),s('clive','Clive Rook','City contractor','Named in the hearing documents.'),s('beatrice','Beatrice Quinn','Witness’s sister','Feared her sister would be harassed.'),s('sam','Sam Keene','Station clerk','Processed the witness’s reservation.'),s('ruth','Ruth Ellery','Defense attorney','Represented a competing contractor.')],
 [m('delay','Delay testimony about fraudulent contracts'),m('protect','Protect a relative from publicity'),m('error','Cover up a scheduling mistake'),m('profit','Profit from a rival’s legal troubles'),m('favor','Collect a favor from the station')],
 [
  ['The false message','Which records contradict the supposed relocation?','The court confirms that the hearing was never moved. A duplicate of the telegram was retained by the station.',[
   ['Telegram copy','The message refers to sealed exhibit K, a document known only to the court staff and the named contractors. It asks the witness to take the westbound train.'],
   ['Court circular','Exhibit K was listed on the copies issued to Ada, Clive and Ruth. The witness’s family and station staff never received the list.'],
   ['Ticket stub','Sam issued the westbound ticket only after the witness showed him the telegram. He had no part in sending it.'],
   ['Sister’s letter','Beatrice urged the witness to attend the hearing and offered to accompany her; the witness had accepted.'],
   ['Station identification','A porter confirms the witness boarded alone, carrying her own luggage, in ordinary good spirits.']]],
  ['Exhibit K','Whose interests depended on the witness being absent?','The judge has unsealed exhibit K, allowing the detectives to compare the parties’ stakes.',[
   ['Contract schedule','Exhibit K lists duplicate invoices submitted under Rook Construction’s license. A witness statement was required to verify delivery records.'],
   ['Business ownership','Clive Rook personally guaranteed the disputed Rook Construction invoices. Payment depended on the hearing not finding them fraudulent.'],
   ['Court log','Ada’s original itinerary matched the unchanged hearing date and was approved by the court clerk.'],
   ['Competing contractor','Ruth’s client had already received a separate settlement; the outcome of this hearing could not change it.'],
   ['Telegram filing slip','The sender paid from commercial account T-88 rather than a personal cash transaction.']]],
  ['The sender','Follow the transaction instead of the rumor.','The telegraph office supplies its billing ledger and an archived sender’s copy.',[
   ['Account directory','T-88 is the exclusive account of Rook Construction. The clerk confirms only Clive could authorize that account after business hours.'],
   ['Sender’s authorization','The archived original includes Clive Rook’s signed account authorization and the same unusual exhibit-K wording as the witness’s telegram.'],
   ['Witness confirmation','The witness telephoned from the indicated town. She confirms the false telegram was her only reason for leaving.'],
   ['Hearing postponement draft','A draft document found in Clive’s correspondence requests postponement on the grounds that the witness would be unavailable.'],
   ['Telegraph clerk statement','The clerk retained the authorized sender’s slip and confirms the archived original was not altered.']]]
 ],{suspect:'clive',motive:'delay',evidence:['c7','c12','c14'],explanation:'Clive arranged the false telegram to delay the testimony that could expose his company’s duplicate invoices. His signed account authorization proves the source, and his postponement draft explains the intended result.'}),

make('silent-screen','004','The Silent Screen','February 10, 1949 • Monarch Picture House','Cinema sabotage',
 'The prestigious premiere of an independent film was cancelled when the only approved final reel was discovered to have been replaced with unrelated footage. The original film is missing, and production agreements are in dispute. Determine who caused the cancellation and why.',
 'Who replaced the final reel?',
 [s('celia','Celia Knox','Lead actress','Was unhappy with the film’s ending.'),s('leon','Leon Mercer','Film editor','Assembled the final print.'),s('otto','Otto Vane','Projectionist','Received the reels at the theater.'),s('rosalind','Rosalind Beck','Distributor','Had negotiated a rival release date.'),s('jules','Jules Hart','Composer','Objected to a change in credits.')],
 [m('rights','Acquire the film’s distribution rights cheaply'),m('ending','Force a different ending'),m('credit','Restore a lost screen credit'),m('pay','Recover an unpaid editing fee'),m('rival','Hurt the theater’s reputation')],
 [
  ['The premiere','Where did the approved reel disappear?','The screening stopped at the end of reel four. The final reel in the delivery can was a discarded newsreel.',[
   ['Lab dispatch','The lab logged a verified final print into sealed can M-5. Leon witnessed the seal and left the lab before dispatch.'],
   ['Delivery receipt','Rosalind and Otto signed the transfer manifest. Celia and Jules had no access to the delivered cans.'],
   ['Projection booth log','Otto opened the can in front of a theater manager, who immediately recognized the unrelated footage.'],
   ['Reel number','The discarded newsreel inside the can carries archive label D-19. It was never part of the independent film.'],
   ['Screening ticket','Celia attended the premiere with the director. The audience was admitted after the cans arrived.']]],
  ['The contract','What was cancellation worth to a suspect?','The producers’ agreement contained a clause about the premiere date, and the film’s creditors were pressing for payment.',[
   ['Rights clause','If the producers failed to deliver the premiere on schedule, their exclusive option expired and a new distributor could buy the release at the lower distress price.'],
   ['Offer letter','Rosalind’s company made a conditional distress-price offer, valid only if the original premiere fell through.'],
   ['Credit page','Jules’s screen credit had been restored in the approved final print; he had signed the corrected credit sheet.'],
   ['Payment voucher','Leon’s final editing fee was paid and acknowledged before the lab sealed the print.'],
   ['Director statement','Celia accepted the director’s final ending in a letter agreeing not to seek further changes.']]],
  ['The missing print','Establish who controlled the substituted footage.','The distributor’s archive is opened for inspection and the delivery paperwork compared with the lab record.',[
   ['Archive ledger','Archive D-19 belonged to Rosalind Beck’s distribution company. Its release to Rosalind was recorded on the delivery date.'],
   ['Recovered film','The authentic final reel was discovered in Rosalind’s private archive vault, bearing the lab’s print number and the director’s approval stamp.'],
   ['Settlement draft','Rosalind had instructed her lawyer to prepare the discounted distribution agreement before the cancellation was announced.'],
   ['Theater witness','The manager confirms Otto received the delivery can already closed and did not have independent access to it before opening.'],
   ['Lab comparison','Matching frame numbers and the approval stamp authenticate the recovered final reel.']]]
 ],{suspect:'rosalind',motive:'rights',evidence:['c7','c11','c12'],explanation:'Rosalind wanted the premiere to fail so she could buy the film rights at a distress price. Her archive supplied the substituted newsreel, and the approved print was recovered in her vault.'}),

make('room614','005','A Shadow in Room 614','March 4, 1949 • Hotel Marquette','Blackmail and impersonation',
 'A guest at the Hotel Marquette reported receiving a blackmail demand containing a private photograph from her locked correspondence case. The hotel register lists an unfamiliar visitor under an assumed name. Determine who sent the demand and what they sought.',
 'Who sent the blackmail demand?',
 [s('mae','Mae Harlow','Hotel receptionist','Handled guest correspondence.'),s('grady','Grady Sloan','Private photographer','Produced society portraits.'),s('estelle','Estelle Wynn','Hotel guest','A former business associate of the victim.'),s('morris','Morris Pike','Bell captain','Delivered luggage and messages.'),s('dorian','Dorian Lake','Society columnist','Had sought an interview with the victim.')],
 [m('cash','Demand money to cover gambling debts'),m('name','Damage a former partner’s reputation'),m('story','Force an exclusive newspaper interview'),m('revenge','Retaliate over a service complaint'),m('secret','Conceal unauthorized access to guest mail')],
 [
  ['The demand','What information was actually private?','The letter demanded payment in exchange for silence. The attached photograph came from a private correspondence case, not the published society pages.',[
   ['Photo comparison','The attached print is from negative roll G-16, identifiable from the studio’s numbering along the edge.'],
   ['Mail register','Mae logged the guest’s sealed correspondence case in the hotel safe. Morris delivered it unopened with the guest’s signature.'],
   ['Visitor entry','A visitor calling himself Mr. Gray left a photography-studio business card, but the name on the card had been scratched away.'],
   ['Column archive','Dorian’s published society photographs came from a different studio; none used roll G-16.'],
   ['Former partnership','Estelle’s business partnership ended amicably according to a signed release and dividend receipt.']]],
  ['The price','What connects the demand to a financial pressure?','The blackmailer specified a precise sum rather than asking for an open-ended settlement.',[
   ['Credit marker','A private gaming club’s unpaid marker for the exact demanded amount was issued to account S-22. It became due this week.'],
   ['Studio directory','Roll prefix G belongs exclusively to Sloan Portrait Studio. Grady personally retained all the original negatives.'],
   ['Account statement','The gaming club confirms account S-22 belongs to Grady Sloan. No other suspect was registered on that account.'],
   ['Hotel complaint file','Morris’s sole complaint was withdrawn and his service record restored; he faced no penalty.'],
   ['Interview agreement','Dorian already had a signed interview agreement with the guest. The story was scheduled regardless of any photograph.']]],
  ['The original','The printing source may identify the sender.','A studio employee volunteers access to the accounting and print records.',[
   ['Studio order book','An unsent duplicate of the demand letter bears the same invoice reference as Grady’s personal printing order for roll G-16.'],
   ['Negative sleeve','The G-16 negative sleeve contains the exact photograph and a handwritten notation in Grady’s verified hand recording the hotel guest’s initials.'],
   ['Studio employee statement','Grady personally ordered the two private prints; the employee saw him place one inside the demand envelope.'],
   ['Guest statement','The guest had commissioned the portrait confidentially from Grady, explaining his original access without any hotel safe breach.'],
   ['Hotel safe inspection','There was no evidence the correspondence case had been opened while in the hotel’s custody.']]]
 ],{suspect:'grady',motive:'cash',evidence:['c8','c11','c13'],explanation:'Grady already held the negative from the confidential portrait session; the apparent hotel breach was a distraction. His unpaid marker matched the demand, and his employee identified him as the person who prepared it.'}),

make('pier-nine','006','The Ashes of Pier Nine','April 18, 1949 • Bellweather Harbor','Cargo fraud',
 'A fire in an empty harbor warehouse destroyed a shipment listed as imported silk. Nobody was injured. Inspectors suspect the silk was never inside the warehouse. Five people were involved in documenting or receiving the shipment. Find who falsified its records and why.',
 'Who falsified the shipment records?',
 [s('agnes','Agnes Voss','Warehouse supervisor','Signed the daily inventory.'),s('carl','Carl Dent','Shipping agent','Booked the incoming cargo.'),s('flora','Flora James','Import merchant','Owned the disputed consignment.'),s('vince','Vince Roan','Harbor weighmaster','Certified the shipment weight.'),s('milton','Milton Shaw','Insurance broker','Filed the insurance paperwork.')],
 [m('claim','Obtain an insurance payout on nonexistent goods'),m('tax','Avoid import duties'),m('theft','Conceal a legitimate cargo shortage'),m('job','Hide a negligent inventory count'),m('commission','Earn an unauthorized brokerage commission')],
 [
  ['The warehouse','Was the merchandise ever present?','The inspection established that the warehouse held packing material, but found no remains consistent with the listed valuable cargo.',[
   ['Packing inventory','The warehouse manifest reported twenty crates of silk. The inspected remains contained only empty packing partitions and crate labels.'],
   ['Weigh station record','The cargo weight was far below the expected weight of twenty crates of silk. Vince recorded the true weight and noted the discrepancy.'],
   ['Ship manifest','Carl booked twenty crates as declared by the importer. The ship’s copy marked their contents unverified.'],
   ['Supervisor note','Agnes attached a discrepancy note before signing the inventory. The note was mailed before the fire.'],
   ['Cargo owner','The consignment belonged solely to Flora James’s import firm; the warehouse and shipping agent held no ownership interest.']]],
  ['The policy','Who could profit if the inventory was accepted?','The insurer supplies its contract while customs provides the declarations and duty receipts.',[
   ['Insurance policy','Only Flora’s import firm was listed as the beneficiary of the insured cargo. The policy had been increased just before delivery.'],
   ['Invoice comparison','The submitted commercial invoice claimed twenty crates of dyed silk, but the supplier’s original invoice records empty display crates.'],
   ['Duty receipt','Customs charged no silk duty because the original declaration described display crates. No unpaid duty was recorded.'],
   ['Broker payment','Milton’s commission was fixed, already paid, and unaffected by the amount of any claim.'],
   ['Inventory correction','Agnes’s discrepancy note was accepted by the warehouse owner; her employment record shows no disciplinary action.']]],
  ['The altered invoice','Compare the signed records and claim.','The insurer permits inspection of the claim and the importer’s authorized correspondence.',[
   ['Signature certification','Flora James personally signed the amended invoice claiming the twenty crates contained silk. The supplier certified it had never sold her silk.'],
   ['Claim authorization','The insurance claim, signed by Flora, requests payment for the full declared value of silk and attaches the amended invoice.'],
   ['Supplier confirmation','The supplier confirms no replacement or additional shipment was sent to Flora’s firm.'],
   ['Delivery seals','The shipping agent and warehouse record the same intact original shipping seals at delivery, excluding a cargo removal in transit.'],
   ['Bank instruction','Flora’s claim directed the entire proposed payment into the import firm’s private account.']]]
 ],{suspect:'flora',motive:'claim',evidence:['c6','c11','c12'],explanation:'Flora falsely declared empty display crates as valuable silk to obtain an insurance payment. The supplier’s certified original invoice, her signed amendment, and the claim show the fraudulent scheme. The investigation does not establish who caused the fire.'}),

make('gilded-promise','007','The Gilded Promise','May 22, 1949 • Regent Ballroom','Charity embezzlement',
 'The Regent Children’s Clinic benefit raised a record total last night, but the bank deposit is substantially lower than the signed pledge receipts. The cash collection was independently counted, and no money is missing from the physical cash box. Find who diverted the missing funds and why.',
 'Who diverted the benefit funds?',
 [s('edith','Edith Crane','Benefit chair','Coordinated the event.'),s('walter','Walter Fox','Treasurer','Prepared the deposit reconciliation.'),s('sylvia','Sylvia Lane','Auction coordinator','Handled valuable donations.'),s('reuben','Reuben Cross','Venue manager','Was owed rental fees.'),s('nell','Nell Bishop','Clinic administrator','Approved medical purchases.')],
 [m('debts','Cover a failing personal business'),m('rent','Recover unpaid ballroom rent'),m('auction','Keep the proceeds of an auction lot'),m('fund','Finance unauthorized clinic purchases'),m('prestige','Inflate the benefit total for publicity')],
 [
  ['The discrepancy','Where did the missing value originate?','The bank and cash count agree on all banknotes. The discrepancy concerns pledged payments that had already been collected.',[
   ['Donor receipt','A donor receipt marked P-311 confirms a large payment by bank draft. Its amount matches the unexplained shortfall.'],
   ['Cash count sheet','Edith and Sylvia jointly signed the cash box count, which matched the money deposited. The signed sheet shows no shortage.'],
   ['Pledge register','P-311 appears under the completed payments section. It was not an unpaid pledge.'],
   ['Venue receipt','Reuben signed a receipt for the full rental payment before the event opened.'],
   ['Auction ledger','Every auction lot’s buyer and proceeds are listed separately; none is associated with P-311.']]],
  ['The accounting','Look for the draft’s true destination.','The issuing bank confirms the draft was paid, so the investigation turns to the settlement records.',[
   ['Draft processing notice','P-311 was endorsed for account F-42, rather than the clinic’s charity account.'],
   ['Personal business notice','A hardware shop facing closure received an emergency loan offer contingent on a substantial private deposit.'],
   ['Account ownership','F-42 is Walter Fox’s personal hardware-shop account. No charity funds were authorized to enter it.'],
   ['Clinic order record','Nell’s clinic purchases were paid from an existing grant; their amounts and vendor invoices agree with the authorized records.'],
   ['Press release','Edith’s original public total was exactly the sum of the genuine pledge receipts. It did not require invented donations.']]],
  ['The endorsement','Prove authorization, not just a bookkeeping error.','The bank provides the signed endorsement and the charity’s mandate.',[
   ['Signed endorsement','The bank’s retained image of P-311 carries Walter Fox’s authenticated signature and explicit instruction to credit F-42.'],
   ['Reconciliation amendment','Walter marked P-311 as “cancelled” in his final reconciliation even though its issuing bank had already paid it.'],
   ['Loan agreement','Walter’s shop lender confirms the emergency deposit required before reopening the shop equaled the amount of P-311.'],
   ['Charity mandate','The mandate permits deposits only into the clinic charity account; no officer authorized personal transfers.'],
   ['Donor confirmation','The donor verifies the draft was intended solely for the clinic and had never been cancelled.']]]
 ],{suspect:'walter',motive:'debts',evidence:['c8','c11','c13'],explanation:'Walter redirected the paid draft to his private hardware business and falsified the reconciliation to disguise it. His endorsement, account ownership and shop’s loan agreement establish the diversion and motive.'}),

make('clockwork','008','The Clockwork Alibi','June 11, 1949 • Sterling Watch Works','Patent theft',
 'Hours before an inventor was due to demonstrate a new watch mechanism, a rival company submitted an almost identical patent application. The inventor’s original notebook is still in the workshop, but its confidential drawings must have been copied. Find who passed the designs to the rival and why.',
 'Who leaked the confidential mechanism drawings?',
 [s('alvin','Alvin Pierce','Inventor’s assistant','Maintained the prototype notebook.'),s('eve','Eve Sterling','Factory heiress','Held shares in the company.'),s('bernard','Bernard Locke','Patent clerk','Filing the inventor’s application.'),s('faye','Faye Dalton','Technical illustrator','Prepared presentation diagrams.'),s('harlan','Harlan Price','Rival salesman','Recently toured the public showroom.')],
 [m('commission','Earn a secret payment from the rival company'),m('shares','Drive down the factory’s value before a purchase'),m('credit','Claim credit for the invention'),m('error','Hide an administrative filing error'),m('publicity','Create controversy to attract buyers')],
 [
  ['The copied design','What proves that this was a leak rather than coincidence?','A distinctive experimental mark appears on both drawings. It corresponds to a discarded design feature that was never included in the showroom prototype.',[
   ['Drawing comparison','Both drawings include an unnecessary crescent notch and the handwritten reference X-27, identifying the confidential early draft.'],
   ['Access register','Only Alvin, Faye and Bernard received copies of the X-27 notebook pages. Eve saw the finished prototype; Harlan saw only the public demonstration.'],
   ['Showroom photographs','The prototype shown to Harlan omitted the notch and contained no X-27 reference.'],
   ['Patent office record','Bernard’s sealed filing packet was accepted on the correct date but was not yet public.'],
   ['Share purchase register','Eve was contractually prohibited from acquiring additional shares until the following year.']]],
  ['The arrangement','Who had an incentive to copy the confidential draft?','A rival company expense record lists a confidential consulting payment, and an independent accountant reviews the entries.',[
   ['Consulting ledger','The rival’s account lists payment voucher C-19 as consideration for “technical reference illustrations.”'],
   ['Illustrator invoice','Faye’s ordinary Sterling illustration invoices were fully paid. No rival company payment appears in her business records.'],
   ['Bank receipt','Voucher C-19 was deposited into an account held by Alvin Pierce. The bank verified the deposit slip.'],
   ['Patent correspondence','Bernard filed the correct papers and received no fee from the competing company. The patent office confirms no administrative error.'],
   ['Attribution agreement','The inventor’s contract expressly credits Alvin’s mechanical assistance, so he already had guaranteed recognition.']]],
  ['The reference pages','Determine which copy was passed to the rival.','Investigators compare archived notebook copies, including small distinguishing marks assigned to each recipient.',[
   ['Copy annotations','Alvin’s X-27 copy alone contains a second pencil correction labeled “17B”; Faye’s and Bernard’s copies lack it. The rival’s application reproduces 17B.'],
   ['Courier acknowledgement','A rival company clerk confirms Alvin Pierce personally delivered an envelope containing the reference illustrations and signed voucher C-19.'],
   ['Payment terms','The voucher described payment contingent on providing confidential technical drawings before the public demonstration.'],
   ['Illustrator archive','Faye’s duplicate pages were retained in a sealed presentation folder and were not the version reproduced in the rival application.'],
   ['Prototype review','An independent engineer confirms the two matching annotations have no mechanical function; independent invention would not reproduce them.']]]
 ],{suspect:'alvin',motive:'commission',evidence:['c8','c11','c12'],explanation:'Alvin shared his uniquely annotated confidential copy in return for the rival company’s secret consulting payment. The copied 17B correction and the courier acknowledgment distinguish the leaked version from the other drafts.'})
];
module.exports={archive};
