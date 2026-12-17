/* Overview text for every insight card: the insight summary and the suggested action.
   Written from each insight's title and signals. Never include competitor prices. */
export const OVERVIEW: Record<string, { summary: string; action: string }> = {
  "olympus-backorder": {
    summary: "Olympus can't deliver biopsy forceps or snares in Italy, Spain and France after an IT outage hit its ordering system. Its customer notice gives mid-January as the recovery date, but buyers in Turin say they have no firm restock date. Accounts are already rationing stock, splitting orders and asking for alternatives, and one Madrid hospital has moved its snare order to another supplier.",
    action: "Contact affected accounts this week, starting with Lombardy, Rome, Madrid and Valencia, which have asked about our range. Offer samples and confirm our stock levels and delivery times for forceps and snares. Aim to win supply agreements that continue after Olympus recovers in January.",
  },
  "cook-eol": {
    summary: "Cook Medical is withdrawing its biliary stent range in Denmark, and its end-of-life notice confirms this. Distributors are selling remaining stock while it lasts, and a regional tender for biliary stents opens before March. Two accounts have already asked when we can quote, and a Copenhagen unit is reviewing its supplier.",
    action: "Make a list of Danish accounts that use Cook biliary stents and decide which to approach first. Prepare a quote for the two accounts that asked, and get ready to bid in the regional tender before March. Send product information to the Copenhagen unit while it reviews its supplier.",
  },
  "fujifilm-tender": {
    summary: "Fujifilm won the Catalonia regional tender for endoscopy towers in 14 hospitals, its largest award in Spain this year. Installation is planned for February. Accounts expect accessory contracts to follow the towers, and buyers in Girona and Tarragona are already reviewing accessory suppliers.",
    action: "Contact the 14 hospitals before they choose accessory suppliers, starting with Girona and Tarragona. Confirm which of our accessories work with Fujifilm towers and share that list with the Spanish field team. Plan visits before the February installation.",
  },
  "boston-cholangio": {
    summary: "Boston Scientific is offering free trials of its single-use cholangioscope to hospitals in Germany and the Netherlands. Units in Munich and Utrecht have been approached, and a Hamburg physician has already started a trial. The trial runs until the end of January, so accounts may decide whether to switch in February.",
    action: "Ask field teams in Germany and the Netherlands which accounts have been offered the trial. Visit those accounts before the end of January to remind them of our cholangioscopy offer. Note any account that switches in February.",
  },
  "ambu-duodeno": {
    summary: "Ambu has launched its single-use duodenoscope in France, backed by a press release, a live product page and an evaluation request form. A Lyon unit was invited to a demo, and a Paris hospital plans an evaluation in January. Trade press lists the first reference sites.",
    action: "Track which French accounts request an Ambu evaluation, starting with the reference sites named in the trade press. Brief the French field team on how our duodenoscope offer compares. Visit the Paris hospital before its January evaluation.",
  },
  "microtech-evt": {
    summary: "Micro-Tech showed a new EVT system at ESGE and is positioning it directly against Endo-SPONGE. It has published a European product page, is recruiting EVT specialists, and is offering demos and workshops in Germany and the Netherlands from January. A Spanish distributor lists the system as coming soon.",
    action: "Brief field teams in Germany, the Netherlands and Spain on how Endo-SPONGE compares with the new system. Reply to the German buyer who asked for a comparison. Find out which accounts have been invited to Micro-Tech workshops and plan visits before they take place.",
  },
  "microtech-clips": {
    summary: "Micro-Tech is offering its full low-cost clip range in UK tenders. Two hospitals in the North report it in their current tenders, and Micro-Tech is listed as a bidder in a regional clip framework. Clip tenders open this quarter, so accounts may switch supplier soon.",
    action: "Check which UK accounts have clip tenders open this quarter and are exposed to the Micro-Tech bid. Share that list with UK North and South field teams. Prepare a value message on clip performance that does not rely on matching price.",
  },
  "olympus-duodenoscope": {
    summary: "Users of an Olympus duodenoscope in the Netherlands report image drop-out during ERCP. Two hospitals have seen it, one scope has been sent for repair, and a physician links the problem to a recent software update. All reports come from the field, with no online confirmation yet.",
    action: "Watch for more reports before acting. Reply to the buyer who asked whether our duodenoscope has the same issue with a factual answer. Do not discuss Olympus product quality with customers.",
  },
  "pentax-service": {
    summary: "Pentax Medical is promising 48-hour scope repairs to UK hospitals. Biomedical engineers in Leeds and Bristol received the offer, and one buyer has asked whether we can match it. Only field reports so far.",
    action: "Note any UK accounts that mention the repair promise before spring service renewals. Confirm our current repair times with the service team so the field can answer accurately. No direct response is needed yet.",
  },
  "steris-510k": {
    summary: "STERIS has filed a 510(k) with the FDA for a new snare range, and its investor update mentions a wider endoscopy accessory range. The STERIS website says the snares are not available in Europe. Trade press expects a European launch in 2027 at the earliest.",
    action: "No action is needed in EMEA yet. Keep watching the FDA review and the STERIS conference session next year. Review again if a CE mark or European launch date appears.",
  },
  "olympus-ercp-bundle": {
    summary: "Olympus is bundling ERCP accessories, including guidewires and baskets, into scope service contract renewals in Germany and Austria. Buyers in Cologne, Frankfurt and Vienna have received the offer. Accounts that accept may be locked into Olympus accessories for the length of the service contract.",
    action: "Find out when service contracts renew at key German and Austrian accounts. Visit them before renewal to present our ERCP accessories as a separate option. Support the Stuttgart buyer who is comparing the bundle with separate contracts.",
  },
  "fujifilm-ai-polyp": {
    summary: "Fujifilm has rolled out an AI polyp detection upgrade for installed processors in Italy and France. A Milan unit already has it installed, and the upgrade has come up in physician questions and product demos. Customers are starting to compare AI features across suppliers.",
    action: "Prepare a short answer for the field on our polyp detection features and roadmap. Share it with the Italian and French teams. Reply to the Lille physician who asked.",
  },
  "microtech-distributor-es": {
    summary: "Micro-Tech has signed a new distributor in Spain, which will carry its clips and snares from January. A Seville buyer reported the change, and the distributor's website lists the new range. This could widen Micro-Tech's reach to Spanish accounts it does not serve today.",
    action: "Ask the Spanish field team to report any visits from the new distributor. Review which of our clip and snare accounts the distributor already serves. Look again in February once the range is on sale.",
  },
  "steris-reprocessing": {
    summary: "STERIS has cut delivery times for endoscope reprocessors in the UK and the Netherlands from about 12 weeks to 4. Hospitals in Sheffield, Rotterdam and Glasgow have been quoted the shorter time, and the STERIS UK website promotes stock availability. Faster delivery may help STERIS in reprocessing tenders.",
    action: "No action is needed yet. Confirm our own reprocessor delivery times so the field can answer if asked. Watch upcoming reprocessing tenders in both markets.",
  },
  "cook-dk-distributor": {
    summary: "Cook Medical is moving its Nordic orders to a new distributor from January. An Aarhus buyer and a Gothenburg hospital have been told about the change. Only two field reports so far.",
    action: "Watch for delivery problems or missed orders during the handover in Denmark and Sweden. If accounts report supply gaps, contact them with our availability. No direct action is needed yet.",
  },
  "boston-guidewire-launch": {
    summary: "Boston Scientific has launched a new ERCP guidewire in the UK, with a press release, samples to a Manchester unit and a workshop at a UK meeting. A London buyer has asked how ours compares. This was shared in the 2 Dec digest, and nothing has changed since.",
    action: "No new action is needed. Make sure the UK field team has the comparison it shared after the 2 Dec digest. Reply to the London buyer if that hasn't happened yet.",
  },
  "olympus-loan": {
    summary: "Olympus has offered free loan stock to two Milan accounts. A Naples procurement office confirmed the offer, and a buyer shared the shortlist with our rep. The offer may be linked to a regional tender award, so accounts could commit to Olympus soon.",
    action: "Contact the two Milan accounts this week to understand the offer and its terms. Ask the Naples buyer whether the shortlist is final. Agree a response with the Italian sales manager before the accounts commit.",
  },
  "microtech-workshop": {
    summary: "Micro-Tech ran a hands-on clip workshop for Milan endoscopists. Milan endoscopists attended, and Micro-Tech invited Turin nurses by email. Training like this often comes before a product trial or a tender bid.",
    action: "Raise it at the next visit with the Milan accounts whose staff attended. Offer our own clip training or product demo. Watch for a Micro-Tech clip trial in Lombardy or Piedmont.",
  },
  "cook-stent-eol": {
    summary: "Cook Medical's biliary stent range is reaching end of life in Italy. Distributors list it as delayed with no date, a Turin buyer says Cook gave no restock date, and hospitals in Florence and Naples are splitting orders or asking about alternatives.",
    action: "Contact Italian accounts that use Cook biliary stents, starting with Naples and Florence. Confirm our stock and delivery times. Prepare quotes for accounts that need a new supplier.",
  },
  "olympus-snare-delay": {
    summary: "Olympus has a backorder on a duodenoscope accessory range in Italy. Distributors show the range as delayed with no date, and Rome buyers say Olympus gave no restock date. A Turin hospital is splitting orders, and a Florence unit has asked about our range.",
    action: "Raise it at the next visit with Rome, Turin and Florence accounts. Offer samples of our accessory range to the Florence unit. Confirm we have stock for any extra orders.",
  },
  "microtech-tender": {
    summary: "Micro-Tech has bid on clips in a Lombardy regional tender. A procurement office confirmed the offer, and the tender portal has published the award notice. Only two field reports so far.",
    action: "Check the award notice for the winning supplier and the hospitals covered. Raise it with Lombardy accounts at the next visit. Note when the contract ends so we can prepare for the next tender.",
  },
  "olympus-ration": {
    summary: "Olympus is rationing biopsy forceps to its key accounts in Italy. Buyers say Olympus gave no restock date, and a Turin unit has asked about our range. This matches the wider Olympus forceps backorder across Europe.",
    action: "Raise it at the next visit with accounts outside the Olympus key account list, which are likely to be short first. Offer forceps samples to the Turin unit. Link this to the Olympus backorder insight when briefing the field.",
  },
  "olympus-preview": {
    summary: "Olympus previewed a single-use duodenoscope at a Rome congress, and a press release announced the launch. A Bologna unit received samples this week. Only one other field report so far.",
    action: "No action is needed yet. Keep watching for trials or tenders that include the new scope. Brief the single-use scopes team if more Italian accounts receive samples.",
  },
  "microtech-clip": {
    summary: "Micro-Tech has launched a new rotatable clip in Italy and Spain, announced in a press release. Its reps have run demos in Seville and sent samples to Valencia, and a Turin physician has asked how ours compares.",
    action: "No action is needed yet. Give the Turin physician a short comparison of our rotatable clip. Watch for the clip appearing in tenders.",
  },
  "cook-veneto": {
    summary: "Cook Medical has won a Veneto tender for dilation balloons, and the award notice is published. A Bologna procurement office confirmed the offer. Only field reports and the portal notice so far.",
    action: "No action is needed yet. Note the contract length so we can prepare for the next Veneto tender. Check whether neighbouring regions run similar tenders.",
  },
  "steris-turin": {
    summary: "STERIS ran a reprocessing training day in Turin. Two Turin endoscopists attended, and an event page lists the session and the speakers.",
    action: "No action is needed yet. Note which Turin accounts sent staff. Offer our own reprocessing training if accounts ask for it.",
  },
  "fujifilm-service": {
    summary: "Fujifilm has offered extended service contracts to Madrid hospitals. A procurement office confirmed the offer, and a Valencia buyer shared the shortlist with our rep. Longer service contracts can make it harder for accounts to change supplier.",
    action: "Raise it at the next visit with Madrid accounts whose service contracts come up for renewal. Ask the Valencia buyer whether the offer is spreading beyond Madrid. Agree a response with the Spanish sales manager.",
  },
  "microtech-madrid": {
    summary: "Micro-Tech ran clip training for nurses in Madrid. Two Madrid endoscopists attended, and Micro-Tech reps invited Barcelona nurses by email.",
    action: "No action is needed yet. Note which accounts sent staff. Offer our own clip training if accounts ask, and watch for a similar session in Barcelona.",
  },
  "olympus-dropout": {
    summary: "Users of an Olympus duodenoscope report image drop-out in Italy and the Netherlands. An Amsterdam unit logged a complaint with the supplier, and a Florence physician asked about our image quality. Field reports only so far.",
    action: "Raise it at the next visit only if the account brings it up. Answer questions about our image quality factually. Do not discuss Olympus product quality with customers.",
  },
  "boston-stent": {
    summary: "Boston Scientific has launched a biliary stent in France, announced in a press release. Its reps have run demos in Paris and sent samples to Marseille, and a Marseille physician has asked how ours compares.",
    action: "Raise it at the next visit with Paris and Marseille accounts. Give the Marseille physician a short comparison with our biliary stent range. Watch for the stent appearing in French tenders.",
  },
  "cook-biliary-it": {
    summary: "Cook Medical is ending a biliary stent range in Italy. Distributors list the range as delayed with no date, a Padua buyer says Cook gave no restock date, and a Bologna hospital is splitting orders. A Milan unit has asked about our alternative range.",
    action: "Contact affected accounts this week, starting with Milan, Bologna and Padua. Confirm our stock and delivery times for biliary stents. Prepare quotes for accounts that need a new supplier.",
  },
  "boston-ercp-it": {
    summary: "Boston Scientific has cut prices on ERCP guidewires in Milan. A procurement office confirmed the offer, a buyer shared the shortlist with our rep, and the award notice is published.",
    action: "Raise it at the next visit with Milan accounts that buy ERCP guidewires. Prepare a value message on guidewire performance that does not rely on matching price. Watch whether the offer spreads to other cities.",
  },
  "olympus-balloon-it": {
    summary: "Olympus has launched a stone extraction balloon in Italy, announced in a press release. Its reps have run demos in Naples and sent samples to Milan, and a Rome physician has asked how ours compares.",
    action: "Raise it at the next visit with Naples, Milan and Rome accounts. Give the Rome physician a short comparison with our stone extraction range. Watch for the balloon appearing in tenders.",
  },
  "cook-sphinct-it": {
    summary: "Cook Medical is short of sphincterotomes in Lazio. A Padua buyer says Cook gave no restock date, and a Milan unit has asked about our range. Field reports only so far.",
    action: "Raise it at the next visit with Lazio accounts that use Cook sphincterotomes. Offer samples to the Milan unit. Confirm we have stock for any extra orders.",
  },
  "boston-cholangio-it": {
    summary: "Boston Scientific ran a hands-on cholangioscopy course in Bologna. Two Genoa endoscopists attended, and Boston Scientific reps invited Florence nurses by email. An event page lists the session and the speakers.",
    action: "No action is needed yet. Note which accounts sent staff. Offer our own cholangioscopy training if accounts ask for it.",
  },
  "microtech-biliary-it": {
    summary: "Micro-Tech has bid on biliary stents in a Tuscany tender. A Milan procurement office confirmed the offer, and the award notice is published.",
    action: "No action is needed yet. Check the award notice for the winning supplier. Note when the contract ends so we can prepare for the next Tuscany tender.",
  },
  "olympus-eus-it": {
    summary: "Olympus has offered EUS needle bundles to Naples hospitals. A Naples procurement office confirmed the offer, and the award notice is published.",
    action: "No action is needed yet. Note which Naples accounts accept the bundle. Watch whether the offer spreads to other cities.",
  },
  "boston-stent-it": {
    summary: "Boston Scientific has extended its pancreatic stent range in Italy, announced in a press release. Its reps have run demos in Turin and sent samples to Padua, and a Padua physician has asked how ours compares.",
    action: "No action is needed yet. Give the Padua physician a short comparison with our pancreatic stent range. Watch for the new stents appearing in tenders.",
  },
  "cook-guidewire-it": {
    summary: "Cook Medical trained Rome nurses on a new guidewire. Two Naples endoscopists attended, and an event page lists the session and the speakers.",
    action: "No action is needed yet. Note which accounts sent staff. Watch for the new guidewire appearing in trials or tenders.",
  },
  "steris-reprocess-it": {
    summary: "STERIS has launched a faster reprocessing cycle in Italy, announced in a press release. Its reps have run demos in Milan and sent samples to Bologna, and a Genoa physician has asked how ours compares.",
    action: "Raise it at the next visit with Milan, Bologna and Genoa accounts. Give the Genoa physician a short comparison of reprocessing times. Watch for the new cycle appearing in reprocessing tenders.",
  },
  "steris-tender-it": {
    summary: "STERIS has won a Piedmont washer-disinfector tender, and the award notice is published. A Turin procurement office confirmed the offer, and a Florence buyer shared the shortlist with our rep.",
    action: "No action is needed yet. Note the contract length so we can prepare for the next Piedmont tender. Check whether Tuscany runs a similar tender.",
  },
  "olympus-ip-it": {
    summary: "Olympus ran an infection control webinar for Italian nurses. Two Milan endoscopists attended, and Olympus reps invited Florence nurses by email.",
    action: "No action is needed yet. Note which accounts sent staff. Offer our own infection control training if accounts ask for it.",
  },
  "steris-supply-it": {
    summary: "STERIS is short of detergent cartridges in Italy. A distributor lists the range as delayed with no date, and a Turin buyer says STERIS gave no restock date.",
    action: "No action is needed yet. Watch for accounts asking about alternatives. Confirm our own stock if they do.",
  },
  "ambu-duodeno-it": {
    summary: "Ambu has offered single-use duodenoscope trials in Milan. A Turin procurement office confirmed the offer, a Bologna buyer shared the shortlist with our rep, and the award notice is published.",
    action: "Raise it at the next visit with Milan accounts that may run a trial. Brief the Italian field team on how our duodenoscope offer compares. Note which accounts take up the trial.",
  },
  "boston-exalt-it": {
    summary: "Boston Scientific has cut the price of a single-use duodenoscope in Italy. A Genoa procurement office confirmed the offer, and the award notice is published.",
    action: "No action is needed yet. Watch whether more Italian accounts receive the offer. Prepare a value message for the field that does not rely on matching price.",
  },
};
