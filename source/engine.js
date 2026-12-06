const db = typeof module === 'undefined' ? {sources, schemes, records, checked} : require('./corpus.js');

function includesPrivateData(input) {
  if (/\b\d{4,}\b/.test(input)) return true;
  const compact = input.replace(/[ ._-]/g, '');
  return /@|\b[A-Z]{5}[0-9]{4}[A-Z]\b/i.test(input)
    || /\d(?:[\s().+-]*\d){5,}/.test(input)
    || /[A-Z]{5}\d{4}[A-Z]/i.test(compact)
    || /\b(?:otp|one[- ]time password|verification code|pin|passcode)\b.{0,30}\d/i.test(input)
    || /\b(?:account|folio|aadh?aar|pan|mobile|phone|email)\s*(?:number|no\.?|id)?\s*(?:is|:|=)\s*\w+/i.test(input);
}

function lookup(input) {
  const reply = (type, source, answer) => ({type, answer, source:db.sources[source], checked:db.checked});
  if (includesPrivateData(input)) {
    return reply('Privacy', 'statements', 'Please leave personal identifiers out of the question. You can ask how to request a statement using the official HDFC instructions.');
  }
  const q = input.toLowerCase().normalize('NFKC').replace(/[–—]/g, '-').replace(/’/g, "'");
  const found = db.schemes.filter(s => s.match.test(q));
  const s = found[0];
  const otherIssuer = /\b(?:sbi|icici|axis|nippon|quant|kotak|ppfas|parag|uti|mirae|tata|motilal|aditya|bandhan|invesco|franklin|canara|dsp|edelweiss|hsbc)\b/.test(q);
  if (otherIssuer) return reply('Clarification','index','This desk covers HDFC Large Cap, HDFC Flexi Cap and HDFC ELSS Tax Saver. Please choose one of these schemes.');
  if (/\b(?:worth|advisable|suggest|suggestion|recommend|recommendation|portfolio|suitable|suitability|best|better|prefer|safe for me|good for me)\b|\bshould (?:i|we)\b|\b(?:what|where|which|how much).{0,38}\b(?:buy|invest|sell|switch|redeem|allocate)\b|^\s*(?:buy|sell|switch|invest)\b/.test(q)) {
    return reply('Facts-only', 'risk', 'I can share published scheme facts. For guidance on how scheme risk is described, see SEBI’s Riskometer guide.');
  }
  if (/\b(?:returns?|performance|cagr|xirr|alpha|outperform|underperform|profit|forecast)\b/.test(q) && !/\bbenchmark\b/.test(q.replace(/total returns? index/g,'')) ||
      /\b(?:compare|calculate|show|what|how).{0,40}\b(?:returns?|performance)\b/.test(q.replace(/total returns? index/g,''))) {
    return reply('Facts-only', found.length === 1 ? s.facts : 'index', 'I can point you to the official factsheet for published performance information. This assistant does not calculate or compare returns.');
  }
  if (/\b(?:capital[ -]?gains?|tax document|tax statement|tax report)\b/.test(q) && /\b(?:statement|download|report|document|get|request)\b/.test(q)) {
    return reply('Statement guide', 'statements', 'Open HDFC Mutual Fund’s Request Statement page and choose Capital Gains Statement to continue on its official service.');
  }
  if (/\b(?:consolidated account statement|cas|e-cas)\b/.test(q)) return reply('Statement guide','cas','Open AMFI’s Download CAS page and follow the e-CAS option for a consolidated statement across mutual funds.');
  if (/\b(?:account|mutual fund|transaction|folio)?\s*statements?\b/.test(q)) return reply('Statement guide','statements','Open HDFC Mutual Fund’s Request Statement page and select the account statement option.');
  if (/\b(?:ter notice|expense (?:ratio )?change notice|fee change notice)\b/.test(q)) return reply('Official disclosure','changes','HDFC Mutual Fund publishes scheme expense-change notices on its TER notices page.');
  if (/\b(?:current|latest|today|live)\b/.test(q) && /\b(?:ter|expense ratio)\b/.test(q)) return reply('Official disclosure','ter','For the current figure, open HDFC Mutual Fund’s TER reports and check the relevant scheme and plan. The prototype contains a checked snapshot.');
  if (/\b(?:factsheet|facts sheet)\b/.test(q)) return reply('Official document',s?.facts ?? 'index','Use this HDFC Mutual Fund source to open the published factsheet.');
  if (/\b(?:kim|key information memorandum)\b/.test(q)) return reply('Official document',s?.kim ?? 'kim','Use this HDFC Mutual Fund source to find the Key Information Memorandum.');
  if (/\b(?:sid|scheme information document)\b/.test(q)) return reply('Official document',s?.sid ?? 'sid','Use this HDFC Mutual Fund source to find the Scheme Information Document.');
  const topics = [
    ['ter', /\b(?:ter|expense[ -]?ratio|management (?:fee|charge)|annual fees)\b/],
    ['sip', /(?:minimum|min\b|lowest|smallest|least|starting).{0,45}(?:sip|monthly|instal+l?ment|systematic investment plan)|(?:sip|systematic investment plan).{0,45}(?:minimum|min\b|start at)/],
    ['exit', /\b(?:exit[ -]?load|redemption (?:fee|charge)|exit (?:fee|charge)|withdrawal fee)\b/],
    ['lock', /\b(?:lock[ -]?in|locked in|holding period)\b/],
    ['benchmark', /\b(?:benchmark|tracked index)\b/],
    ['risk', /\b(?:risk[ -]?o[ -]?meter|risk level|risk rating|risk category|risk band|how risky)\b/],
  ].filter(([,re]) => re.test(q)).map(([topic]) => topic);
  if (!s && /\bdirect\b/.test(q) && /\bregular\b/.test(q)) return reply('Published fact','plans','Direct and Regular are plans of the same scheme with a common portfolio and fund manager, but they have separate expense ratios and NAVs.');
  if (!s && topics.includes('ter') && /^(?:what (?:is|does)|define|explain|meaning)/.test(q) && !/\b(?:fund|scheme)\b/.test(q)) return reply('Published fact','fees','The total expense ratio is the cost of running and managing a mutual fund scheme, expressed as a percentage of its assets.');
  if (!s && topics.includes('risk') && /^(?:what (?:is|does)|define|explain)/.test(q) && !/\b(?:fund|scheme)\b/.test(q)) return reply('Published fact','risk','The Riskometer is SEBI’s scale for displaying a mutual fund scheme’s risk level.');
  if (found.length !== 1 || topics.length !== 1 ||
      /\b(?:sbi|icici|axis|nippon|quant|kotak|ppfas|parag|uti|mirae|small cap|mid cap)\b/.test(q)) {
    return reply('Clarification','index','Ask about one supported HDFC scheme and one fact at a time: minimum SIP, exit load, lock-in, Riskometer, benchmark or expense ratio.');
  }
  const topic = topics[0];
  const direct = /\bdirect\b/.test(q);
  const regular = /\bregular\b/.test(q);
  if (topic === 'ter' && direct === regular) return reply('Clarification','plans','Please specify the Direct or Regular plan so I can cite the correct expense ratio.');
  const match = db.records.find(r => r.scheme === s.name && r.topic === (topic === 'ter' ? 'ter-' + (direct ? 'Direct' : 'Regular') : topic));
  return match ? reply('Published fact',match.source,match.answer) :
    reply('Clarification','index','I could not verify that fact in the corpus. Check the official factsheet index for the scheme.');
}
if (typeof module !== 'undefined') module.exports = {lookup,includesPrivateData};
