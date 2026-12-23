/* FairResume smart rules: shared by app.html and the free tools. Plain rules, no AI, nothing leaves the browser. */
(function(root){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const words=s=>(String(s).trim().match(/\S+/g)||[]);
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&');
const listAnd=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];

/* ---------- verbs ---------- */
const REG='achieve address adjust administer advise analyze answer apply approve arrange assemble assess assign assist attend audit automate balance bake boost brief budget calculate call care check clean clear close coach collect communicate compile complete conduct configure confirm connect contact contribute coordinate copy correct counsel cover create deliver demonstrate deploy design develop diagnose direct dispatch document double draft earn edit educate email enforce engage enter ensure establish evaluate examine execute expand explain facilitate file fill finish fix follow format generate greet guide handle host identify implement improve increase inform inspect inspire install instruct interview inventory investigate issue label launch learn listen load log maintain manage market measure mentor merge migrate minimize moderate monitor motivate move negotiate notify observe offer onboard open operate order organize oversee pack package paint participate partner perform pick place plant post prepare present prevent price process produce promote protect provide publish purchase reach receive recommend reconcile record recruit redesign reduce register remove renovate repair replace reply report represent research resolve respond restock restructure review save schedule screen secure select serve service sort start stock streamline strengthen supervise supply support surpass switch tailor test track train translate treat triage troubleshoot tutor type unload update upgrade use utilize verify visit volunteer wash watch weld welcome work'.split(' ');
const DBL='chat chop control debug drop equip map mop plan prep program refer scan ship shop stop submit swap tag transfer trim wrap'.split(' ');
const IRR='build:built:building,buy:bought:buying,cut:cut:cutting,deal:dealt:dealing,do:did:doing,draw:drew:drawing,drive:drove:driving,feed:fed:feeding,find:found:finding,get:got:getting,give:gave:giving,grow:grew:growing,help:helped:helping,hold:held:holding,keep:kept:keeping,lead:led:leading,make:made:making,meet:met:meeting,oversee:oversaw:overseeing,pay:paid:paying,put:put:putting,read:read:reading,rebuild:rebuilt:rebuilding,run:ran:running,sell:sold:selling,send:sent:sending,set:set:setting,speak:spoke:speaking,take:took:taking,teach:taught:teaching,win:won:winning,write:wrote:writing,cook:cooked:cooking,sew:sewed:sewing,troubleshoot:troubleshot:troubleshooting'.split(',').map(x=>x.split(':'));
const V={},FORM={};
const add=(b,p,g)=>{V[b]={base:b,past:p,ger:g}};
REG.forEach(b=>add(b,/e$/.test(b)?b+'d':/[^aeiou]y$/.test(b)?b.slice(0,-1)+'ied':b+'ed',/ee$/.test(b)?b+'ing':/e$/.test(b)?b.slice(0,-1)+'ing':b+'ing'));
DBL.forEach(b=>add(b,b+b.slice(-1)+'ed',b+b.slice(-1)+'ing'));
IRR.forEach(x=>add(x[0],x[1],x[2]));
Object.values(V).forEach(v=>{FORM[v.ger]={v,k:'ger'};FORM[v.past]=FORM[v.past]||{v,k:'past'};});
Object.values(V).forEach(v=>{FORM[v.base]={v,k:v.base===v.past?'past':'base'}});
// words that are often nouns: only treat them as verbs when the next word shows it
const NOUNY=new Set('address answer audit balance budget call care check contact design document draft email file fill format guide host inventory issue label lead log market measure offer order pack package paint place plant post present price process purchase record register report research review schedule screen service stock supply support switch test track transfer type use visit watch work program map plan shop drop control tag open clear direct mentor partner coach'.split(' '));
const DET=/^(a|an|the|all|any|each|every|new|our|my|their|his|her|its|daily|weekly|monthly|incoming|outgoing|customer|customers|client|clients|patients|guests|staff|shelves|phones|with|to|on|\d.*)$/i;
const PEOPLE=/\b(customers?|clients?|teams?|patients?|students?|guests?|staff|managers?|coworkers?|colleagues|vendors?|suppliers?|engineers?|designers?|developers?|people|members?|parents|kids|children|teachers?|doctors?|nurses?|departments?|partners?|sales|leadership|residents|families)\b/i;
const THINGS=/^(software|systems?|tools?|materials?|manuals?|supplies|equipment|machines?|products)$/i;
const know=w=>FORM[(w||'').toLowerCase()];

function swapVerbs(text,form,kinds){ // "phones and greeting visitors" -> "phones and greeted visitors"
  return text.replace(/(,\s*(?:and\s+)?|\s+and\s+)([a-z]+)(?=\s+([a-z0-9$]+))/gi,(m,j,w,n)=>{
    const f=know(w); if(!f||!kinds.includes(f.k)||THINGS.test(n)) return m;
    if(f.k==='base'&&NOUNY.has(w.toLowerCase())&&!DET.test(n)) return m;
    return j+f.v[form];
  });
}
const OPEN=[ // [pattern, past, present, mode]
  [/^(?:my |the )?(?:main |daily )?(?:job|duties|duty|responsibilities|role|tasks?)(?: (?:was|were|is|are|included?|includes|involved?|involves))(?: to)?\s*:?\s+/i,'Handled','Handle'],
  [/^(?:was |am |were |been )?(?:mainly |also |solely )?responsible for\s+/i,'Managed','Manage'],
  [/^(?:was |am |were )?in charge of\s+/i,'Managed','Manage'],
  [/^(?:was |am |were )?(?:tasked with|assigned to|involved in)\s+/i,'Handled','Handle'],
  [/^(?:was |am |were )?(?:a )?(?:part|member) of\s+/i,'Contributed to','Contribute to'],
  [/^(?:helped|help|assisted|assist)(?: out)? (?:with|in)\s+/i,'Supported','Support','helpwith'],
  [/^(?:helped|help|assisted|assist)(?: to)?\s+/i,'Assisted','Assist','help'],
  [/^work(?:ed|ing)? on\s+/i,'Contributed to','Contribute to'],
  [/^work(?:ed|ing)? as\s+/i,'Served as','Serve as'],
  [/^work(?:ed|ing)? (?:closely )?with\s+/i,'Used','Use','with'],
  [/^(?:dealt|deal|dealing) with\s+/i,'Handled','Handle'],
  [/^(?:took|take|taking) care of\s+/i,'Managed','Manage','care'],
  [/^(?:made|make|making) sure(?: that)?\s+/i,'Ensured','Ensure'],
  [/^(?:talked|talk|talking) (?:to|with)\s+/i,'Communicated with','Communicate with'],
  [/^(?:had|have) to\s+/i,'Handled','Handle'],
  [/^(?:did|do|doing)\s+/i,'Completed','Complete','noun'],
  [/^(?:made|make|making)\s+/i,'Created','Create','noun'],
];
const stripMark=s=>s.replace(/^\s*(?:[-–—•*▪◦‣●○·]|\d+[.)])\s*/,'').trim();
function tidy(s){
  return s.replace(/\b(?:really|very|basically|actually|just|simply|kind of|sort of)\s+/gi,'')
    .replace(/\bon a (daily|weekly|monthly) basis\b/gi,'$1').replace(/\bin order to\b/gi,'to')
    .replace(/\bas well as\b/gi,'and').replace(/\butilized\b/gi,'used').replace(/\butilizing\b/gi,'using')
    .replace(/\ba lot of\b/gi,'many').replace(/,?\s*(?:and\s+)?etc\.?$/i,'').replace(/\b(?:my|our)\s+(own\s+)?/gi,'the ')
    .replace(/\bthe the\b/gi,'the').replace(/\s+/g,' ').replace(/[.;,\s]+$/,'').trim();
}
function rewrite(line,present){
  const F=present?'base':'past';
  let s=stripMark(String(line)); if(!s) return '';
  s=s.replace(/^(?:i|we)(?:'ve|'m| have| am| was| were)?\s+(?:also\s+)?(?=\S)/i,'');
  for(const [re,past,pres,mode] of OPEN){
    if(!re.test(s)) continue;
    let rest=s.replace(re,''); const w=words(rest)[0]||'', f=know(w.replace(/[^a-z]/gi,'')), after=rest.slice(w.length), nxt=words(after)[0]||'';
    const verbish=f&&(f.k==='ger'&&!THINGS.test(nxt)||f.k!=='ger'&&!/^(?:the|a|an)$/i.test(w)&&nxt&&(!NOUNY.has(f.v.base)||DET.test(nxt)));
    if(mode==='help'){ if(verbish) s=(present?'Help ':'Helped ')+f.v.base+swapVerbs(after,'base',['ger','base']); else s=(present?pres:past)+' '+rest; }
    else if(mode==='helpwith'){ if(verbish&&f.k==='ger'&&nxt) s=(present?'Help ':'Helped ')+f.v.base+swapVerbs(after,'base',['ger']); else s=(present?pres:past)+' '+rest; }
    else if(mode==='with'){ s=(/^(?:\w+\s+)?(?:customers?|clients?|guests?|patients?|shoppers|residents|students?|kids|children)\b/i.test(rest)?(present?'Assist':'Assisted'):PEOPLE.test(words(rest).slice(0,4).join(' '))?(present?'Partner with':'Partnered with'):(present?pres:past))+' '+rest; }
    else if(mode==='care'){ s=(PEOPLE.test(rest)?(present?'Care for':'Cared for'):(present?pres:past))+' '+rest; }
    else if(verbish&&mode!=='noun') s=f.v[F]+swapVerbs(after,F,[f.k]);
    else s=(/^Handle/.test(pres)&&/\bhandling\b/i.test(rest)?(present?'Manage':'Managed'):(present?pres:past))+' '+rest;
    return cap(tidy(s));
  }
  const w=words(s)[0], f=know(w), after=s.slice(w.length), nxt=words(after)[0]||'';
  if(f&&nxt&&!THINGS.test(nxt)&&(f.k==='ger'||f.k==='base'&&(!NOUNY.has(f.v.base)||DET.test(nxt)))) s=f.v[F]+swapVerbs(after,F,[f.k]);
  return cap(tidy(s));
}
// add the person's own number and result to a line
function withDetails(line,amount,result){
  let s=line; amount=(amount||'').trim().replace(/[.\s]+$/,''); result=(result||'').trim().replace(/[.\s]+$/,'');
  if(amount) s+=` (${amount.replace(/^\(|\)$/g,'')})`;
  if(result){ const w=words(result)[0], f=know(w); s+=', '+(f?f.v.ger+result.slice(w.length):/^(?:which|so|and|leading|resulting)\b/i.test(result)?result[0].toLowerCase()+result.slice(1):'resulting in '+(/^[A-Z][a-z]/.test(result)?result[0].toLowerCase()+result.slice(1):result)); }
  return s;
}
const WEAK=/^(?:was |am |were )?(?:responsible for|in charge of|tasked with|assigned to|involved in|part of|a part of|a member of|helped|help|assisted|worked (?:on|with|as)|dealt with|took care of|made|did|got|had to|duties|my job|my duties|i )\b/i;
function coach(line,present){
  const l=line.trim(); if(!l) return null;
  const bare=stripMark(l), low=bare.toLowerCase(), tips=[]; let fix=null; if(!bare) return null;
  const weak=low.match(WEAK), better=rewrite(bare,present), first=know(low.split(/\s+/)[0].replace(/[^a-z]/g,''));
  if(weak){ if(better.toLowerCase()!==low.replace(/[.\s]+$/,'')) fix=better; tips.push(`Starts weak ("${esc(weak[0].trim())}").`+(fix?` Try: <b>${esc(fix)}</b>`:' Say what you did yourself.')); }
  else if(!(first&&first.k!=='ger')&&!/^[a-z-]+ed\b/.test(low)){ tips.push('Start with an action word (Led, Built, Cut, Grew, Trained...).'); if(first&&better.toLowerCase()!==low){fix=better;tips[0]+=` Try: <b>${esc(fix)}</b>`} }
  if(!/\d/.test(l)) tips.push('Add a number if you can (how many, how much, how fast, %).');
  const n=words(bare).length;
  if(n<6) tips.push('A bit short. Say what you did and the result.');
  if(n>32) tips.push('Long. Try to keep it to one line or two.');
  if(/\b(i|my|me)\b/i.test(bare)) tips.push('Leave out "I", "my" and "me".');
  return {line:l,tips,fix,weak:!!weak,action:!weak&&!!(first&&first.k!=='ger'||/^[a-z-]+ed\b/.test(low)),number:/\d/.test(l),count:n};
}

/* ---------- job post keywords ---------- */
// "=" means match capital letters exactly (Excel the app, not "excel at")
const HARD='=Excel|Microsoft Office|Microsoft Teams|=Word|=PowerPoint|=Outlook|Google Workspace|Google Sheets|Google Analytics|Google Ads|Zendesk|Freshdesk|Intercom|Salesforce|HubSpot|=Slack|Jira|Confluence|Asana|Trello|=Notion|QuickBooks|=Xero|SAP|Oracle|NetSuite|Workday|ADP|Shopify|WordPress|Figma|=Sketch|Photoshop|Illustrator|InDesign|Canva|AutoCAD|SolidWorks|Revit|Tableau|Power BI|Looker|SQL|Python|JavaScript|TypeScript|=React|Angular|Vue|Node.js|HTML|CSS|Java|C++|C#|.NET|PHP|Ruby|Kotlin|=Swift|AWS|Azure|Google Cloud|Docker|Kubernetes|Terraform|Linux|Git|REST APIs|CI/CD|machine learning|data analysis|data entry|data visualization|reporting|dashboards|statistics|forecasting|budgeting|bookkeeping|accounts payable|accounts receivable|payroll|invoicing|billing|bank reconciliation|general ledger|financial analysis|financial reporting|auditing|tax preparation|GAAP|CRM|ERP|POS|point of sale|cash handling|customer service|customer support|customer success|customer experience|live chat|help desk|ticketing system|technical support|troubleshooting|escalations|SLA|CSAT|NPS|knowledge base|inbound calls|outbound calls|cold calling|lead generation|sales|upselling|account management|business development|negotiation|pipeline management|quota|retail|merchandising|inventory management|inventory|stocking|supply chain|logistics|shipping|receiving|procurement|purchasing|warehouse|forklift|order picking|RF scanner|dispatch|route planning|quality control|quality assurance|lean manufacturing|Six Sigma|Kaizen|5S|machine operation|preventive maintenance|blueprint reading|welding|HVAC|electrical|plumbing|carpentry|power tools|OSHA|safety procedures|food safety|food preparation|barista|bartending|housekeeping|event planning|catering|front desk|reservations|scheduling|calendar management|travel arrangements|filing|typing|administrative support|office management|record keeping|project management|program management|product management|Agile|Scrum|stakeholder management|process improvement|change management|risk management|compliance|vendor management|contract management|recruiting|onboarding|employee relations|performance management|benefits administration|training|coaching|mentoring|curriculum development|lesson planning|classroom management|special education|tutoring|child care|patient care|vital signs|medication administration|phlebotomy|EMR|EHR|=Epic|Cerner|medical billing|medical coding|ICD-10|CPT|HIPAA|medical terminology|charting|infection control|case management|SEO|SEM|content marketing|content creation|copywriting|editing|proofreading|social media|email marketing|Mailchimp|digital marketing|marketing campaigns|A/B testing|brand management|public relations|market research|graphic design|UX design|UI design|user research|wireframing|prototyping|video editing|photography|unit testing|test automation|debugging|network administration|Active Directory|cybersecurity|information security|cloud computing|data modeling|ETL|legal research|contracts|paralegal|bilingual|Spanish|French|Mandarin'.split('|');
const SOFT='communication|written communication|verbal communication|teamwork|collaboration|leadership|problem solving|problem-solving|critical thinking|attention to detail|detail-oriented|detail oriented|time management|organization|organizational skills|organized|multitasking|multitask|prioritize|flexibility|adaptability|adaptable|self-motivated|self-starter|initiative|dependable|reliable|punctual|interpersonal skills|active listening|empathy|patience|conflict resolution|decision making|decision-making|creativity|positive attitude|work independently|fast-paced|customer-focused|professionalism|accountability|presentation skills'.split('|');
const CERT="high school diploma|GED|associate degree|associate's degree|bachelor's degree|bachelor's|master's degree|MBA|PhD|driver's license|CDL|CPA|PMP|SHRM|CPR|BLS|ACLS|first aid|RN|LPN|CNA|EMT|registered nurse|food handler|ServSafe|CompTIA|Security+|CCNA|teaching credential|teaching license|real estate license|security clearance|forklift certification|OSHA 10|OSHA 30".split('|');
const SAME={'problem-solving':'problem solving','detail oriented':'detail-oriented','decision-making':'decision making',"associate's degree":'associate degree','multitask':'multitasking','adaptable':'adaptability'};
const STOP=new Set('a an the and or but if of to in on at by for with from as is are was were be been being this that these those it its you your we our us they their them he she his her i me my will would can could should may might must shall do does did have has had not no yes all any each every some such than then there here when where who whom which what why how about above after again against also am among because before below between both during few further into just more most much new nor off once only other out over own same so too under until up very via while within without able across per etc including include includes role roles team teams work works working job jobs position candidate candidates company looking seeking join ideal successful strong excellent great good well using use used uses years year experience experienced ability skills skill knowledge understanding required requirements requirement preferred plus bonus responsibilities responsibility duties qualifications must-have nice-to-have day days time full part full-time part-time based level related relevant similar others environment opportunity opportunities benefits salary pay paid hour hours apply application applicants equal employer employment employees employee help helping make making ensure provide providing support supporting like need needs want wants best high daily weekly monthly week weeks month months minimum least one two three four five proven demonstrated familiarity familiar proficiency proficient comfortable willing willingness closely across different multiple various many people person business services service products product customer customers client clients staff office location locations remote hybrid onsite site shift shifts weekend weekends morning evening night please resume cover letter today career careers love passionate passion every world us description summary overview title report reports get take keep answer give find day-to-day right first next along through around quickly questions issues things way lot really applicant hiring hire start perform performing assist assisting other-duties assigned handle handling maintain maintaining develop developing manage managing create creating follow following complete completing track tracking review reviewing meet meeting meetings lead leading drive driving build building run running learn learning grow growing processes process standards state federal local law status color religion gender sex race age disability veteran orientation identity national origin'.split(/\s+/));
const rx=(t,flags)=>new RegExp('(^|[^A-Za-z0-9])'+reEsc(t).replace(/['’]/g,"['’]").replace(/ /g,'[\\s-]+')+(/[a-z]$/i.test(t)&&!/s$/i.test(t)?'s?':'')+'(?![A-Za-z0-9+#])',flags);
const count=(text,t)=>{const cs=t[0]==='=';return (text.match(rx(cs?t.slice(1):t,cs?'g':'gi'))||[]).length};
const hasTerm=(text,t)=>rx(t,'i').test(text);
const PERKS=/\b(401\(?k\)?|dental|vision|health insurance|medical insurance|life insurance|paid time off|pto|paid holidays|sick leave|tuition|gym|wellness|bonus(?:es)?|benefits)\b/gi;
const LEGAL=/equal opportunity|sexual orientation|gender identity|protected veteran|reasonable accommodation|without regard to/i;
const ROLE=/\b(manager|specialist|assistant|associate|representative|rep|engineer|developer|designer|analyst|coordinator|director|supervisor|lead|cashier|barista|server|cook|chef|driver|nurse|teacher|tutor|clerk|technician|mechanic|electrician|accountant|bookkeeper|consultant|agent|administrator|admin|receptionist|intern|writer|editor|operator|worker|aide|officer|recruiter|planner|buyer|host|hostess|bartender|stocker|picker|packer|sales|marketer|strategist|scientist|therapist|caregiver|nanny|janitor|housekeeper|guard|instructor|trainer|trainee|apprentice|volunteer|founder|owner|president|vp|producer|photographer|paralegal|attorney|pharmacist|welder|carpenter|plumber|installer|crew member|team member)\b/i;
function guessCompany(post){
  const re=/\b(?:About|Join|At)\s+([A-Z][\w&'’.-]*(?:\s+[A-Z][\w&'’.-]*){0,2})/g; let m;
  while((m=re.exec(post))){const c=m[1].replace(/[.'’]+s?$/,'').trim(); if(!/^(Us|The|This|You|Our|Your|Job|Role|A|An|We|Least|Position|It)\b/i.test(c)) return c} return '';
}
function guessTitle(post){
  let m=post.match(/(?:job title|position|title)\s*:\s*([^\n]{3,60})/i); if(m) return m[1].trim();
  const f=(post.split('\n').map(x=>x.trim()).filter(Boolean)[0]||'').replace(/\s*[|(–—].*$|\s+-\s+.*$/,'');
  if(words(f).length<=7&&ROLE.test(f)&&!/[.!?]$/.test(f)&&!/\b(we|our|are|is|hiring|seeking|looking)\b/i.test(f)) return f;
  m=post.match(/(?:seeking|hiring|looking for)\s+(?:an?|our next)\s+([^.,;\n]{3,60}?)(?=\s+(?:to|who|with|that|for|at|in|on)\b|[.,;\n]|$)/i);
  if(m&&ROLE.test(m[1])) return m[1].replace(/^(?:(?:friendly|reliable|experienced|motivated|dedicated|skilled|full-time|part-time|great|talented|passionate)\s+)+/i,'').trim();
  return '';
}
function keywords(post){
  const text=post.split('\n').filter(l=>!LEGAL.test(l)&&(l.match(PERKS)||[]).length<2).join('\n').replace(/\bExcels? (?=at\b|in (?:a|an|the|fast)\b)/g,'');
  const found=new Map(), put=(t,n,type)=>{const k=t.toLowerCase();if(found.has(k))found.get(k).count=Math.max(found.get(k).count,n);else found.set(k,{term:t,count:n,type})};
  [[CERT,'cert'],[HARD,'hard'],[SOFT,'soft']].forEach(([L,type])=>L.forEach(t=>{const n=count(text,t);if(n){const c=t.replace(/^=/,'');put(SAME[c]||c,n,type)}}));
  // drop a short term when it only shows up inside a longer one ("inventory" in "inventory management")
  [...found.values()].forEach(a=>{const inside=[...found.values()].filter(b=>b!==a&&b.term.length>a.term.length&&hasTerm(b.term,a.term)).reduce((s,b)=>s+b.count,0);if(inside&&inside>=a.count)found.delete(a.term.toLowerCase())});
  // words and phrases this post repeats
  const co=(guessCompany(post)+' '+guessTitle(post)).toLowerCase().split(/\s+/), c={};
  const good=w=>w&&w.length>2&&!STOP.has(w)&&!co.includes(w);
  text.toLowerCase().split(/[^a-z0-9+#.\-\/ ]+|\.\s|\.$/m).forEach(seg=>{
    const t=(seg.match(/[a-z][a-z0-9+#.\-]*[a-z0-9+#]/g)||[]);
    t.forEach((w,i)=>{if(good(w)){c[w]=(c[w]||0)+1;if(good(t[i+1])){const p=w+' '+t[i+1];c[p]=(c[p]||0)+1}}});
  });
  const all=()=>[...found.values()].map(x=>x.term.toLowerCase());
  const extra=Object.entries(c).filter(([k,n])=>n>=2).sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length);
  const phrases=extra.filter(([k])=>k.includes(' ')), singles=extra.filter(([k])=>!k.includes(' '));
  let n=0; [...phrases,...singles].forEach(([k,v])=>{ if(n>=10) return; const stem=k.replace(/(ing|ed|s)$/,'');
    if(all().some(t=>t.includes(stem)||k.includes(t))) return; put(k,v,'repeat'); n++; });
  const rank={hard:3,cert:2.5,soft:1,repeat:.5};
  return [...found.values()].sort((a,b)=>(b.count+rank[b.type])-(a.count+rank[a.type]));
}

/* ---------- read a pasted resume ---------- */
const HEADS=[['summary',/^(?:professional |career |executive |personal )?(?:summary|profile|objective|statement)$|^about(?: me)?$/i],['jobs',/^(?:professional |work |relevant |employment |job )?(?:experience|history|employment)(?: history)?$|^employment$|^work$/i],['edus',/^education(?: (?:and|&) (?:training|certifications?))?$|^academic background$/i],['skills',/^(?:technical |key |core |professional |relevant |additional )?(?:skills|competencies|strengths)(?: (?:and|&) .{2,20})?$|^areas of expertise$|^technologies$/i],['other',/^(?:certifications?|licenses?|certifications? (?:and|&) licenses?|licenses? (?:and|&) certifications?|projects?|personal projects|awards?|honors?|awards? (?:and|&) honors?|volunteer(?:ing)?(?: experience| work)?|languages?|interests|hobbies|publications|references|activities|leadership|training|courses|coursework)$/i]];
const MON='(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const D1='(?:'+MON+'\\s+|\\d{1,2}\\/|(?:spring|summer|fall|winter)\\s+)?(?:19|20)\\d{2}';
const DATES=new RegExp('\\(?('+D1+'\\s*(?:-|–|—|to)\\s*(?:'+D1+'|present|current|now)|'+D1+')\\)?','i');
const EMAIL=/[\w.+-]+@[\w-]+\.[\w.-]*\w/, PHONE=/(?:\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/, LINK=/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com\/[\w\/-]+|github\.com\/[\w-]+|[\w-]+\.(?:com|net|org|io|dev|me|co)(?:\/[\w\/-]*)?)/i;
const PLACE=/\b[A-Z][A-Za-z.'’]+(?: [A-Z][A-Za-z.'’]+){0,2}, ?[A-Z]{2}\b/;
const MARK=/^\s*(?:[-–—•*▪◦‣●○·]\s+|[•▪◦‣●○·])/;
const SCHOOL=/\b(university|college|school|institute|academy|polytechnic|high)\b/i, DEGREE=/\b(b\.?a\.?|b\.?s\.?c?\.?|m\.?a\.?|m\.?s\.?|a\.?a\.?s?\.?|mba|ph\.?d\.?|bachelor'?s?|associate'?s?|master'?s?|diploma|ged|degree|certificate|major|minor|program)(?=\W|$)/i;
function split(h){let p=h.split(/\s*[|·•]\s*|\t+|\s{2,}|\s+[–—-]\s+|\s+at\s+(?=[A-Z])/).map(x=>x.replace(/^[\s,–—-]+|[\s,–—-]+$/g,'')).filter(Boolean);if(p.length===1&&/,/.test(p[0])&&!PLACE.test(p[0].split(',').slice(-2).join(','))){const i=p[0].indexOf(',');p=[p[0].slice(0,i).trim(),p[0].slice(i+1).trim()].filter(Boolean)}else if(p.length===1&&p[0].split(',').length>2){const i=p[0].indexOf(',');p=[p[0].slice(0,i).trim(),p[0].slice(i+1).trim()]}return p}
function readDate(s){const m=s.match(DATES);return m?{d:m[1].trim(),rest:(s.slice(0,m.index)+'  '+s.slice(m.index+m[0].length)).trim()}:{d:'',rest:s}}
function parseResume(text){
  const lines=text.replace(/\r/g,'').replace(/\u00a0/g,' ').split('\n'), sec={top:[],summary:[],jobs:[],edus:[],skills:[],other:[]}, seen=[], leftover=[]; let cur='top';
  for(const raw of lines){
    const l=raw.trim(), h=l.replace(/[:：]\s*$/,'').trim();
    const hit=h&&words(h).length<=5&&HEADS.find(([k,re])=>re.test(h));
    if(hit){cur=hit[0];seen.push(cur);if(cur==='other')leftover.push(h);continue}
    const inl=l.match(/^(summary|objective|profile|(?:technical )?skills)\s*:\s*(.+)$/i);
    if(inl){cur=/skill/i.test(inl[1])?'skills':'summary';seen.push(cur);sec[cur].push(inl[2]);continue}
    sec[cur].push(raw);
  }
  const R={name:'',title:'',email:'',phone:'',location:'',link:'',summary:'',skills:'',jobs:[],edus:[]};
  const top=sec.top.map(x=>x.trim()).filter(Boolean), head=top.slice(0,8).join('\n');
  R.email=(text.match(EMAIL)||[''])[0]; R.phone=(head.match(PHONE)||text.match(PHONE)||[''])[0].trim();
  R.location=(head.match(PLACE)||[''])[0]; R.link=(head.replace(new RegExp(EMAIL.source,'g'),' ').match(LINK)||[''])[0];
  const plain=top.map(l=>l.split(/\s*[|·•]\s*/)).map(p=>p.filter(x=>!EMAIL.test(x)&&!PHONE.test(x)&&!LINK.test(x)&&!PLACE.test(x)).join(' | ')).filter(Boolean);
  if(plain[0]&&words(plain[0]).length<=5&&!/\d/.test(plain[0])) {R.name=plain.shift().split(' | ')[0]; if(R.name===R.name.toUpperCase()) R.name=R.name.toLowerCase().replace(/(^|[\s'’-])[a-z]/g,m=>m.toUpperCase());}
  if(plain[0]&&words(plain[0]).length<=8&&!/[.!?]$/.test(plain[0])) R.title=plain.shift();
  R.summary=[...plain,...sec.summary.map(x=>stripMark(x))].filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
  R.skills=[...new Map(sec.skills.map(l=>stripMark(l).replace(/^[A-Z][\w &\/]{2,28}:\s*/,'')).join(',').split(/[,;|•·▪]/).map(s=>s.trim().replace(/\.$/,'')).filter(s=>s&&words(s).length<=6).map(s=>[s.toLowerCase(),s])).values()].join(', ');
  // jobs
  const jobs=[]; let hdr=[], job=null;
  const flush=()=>{ if(!hdr.length) return; let d='',parts=[]; hdr.forEach(h=>{const r=readDate(h);if(r.d&&!d)d=r.d;if(r.rest)parts.push(...split(r.rest))}); let place=''; parts=parts.filter(p=>{if(PLACE.test(p)&&p.replace(PLACE,'').replace(/[\s,]/g,'')===''){place=p;return false}return true});
    let role=parts[0]||'',co=parts[1]||''; if(co&&ROLE.test(co)&&!ROLE.test(role))[role,co]=[co,role]; co=[co,...parts.slice(2),place].filter(Boolean).join(', ');
    job={role,company:co,dates:d,b:[]};jobs.push(job);hdr=[]};
  for(const raw of sec.jobs){ const l=raw.trim(); if(!l) continue; const n=words(l).length, w=know(words(l)[0].toLowerCase());
    if(MARK.test(raw)){flush();if(!job){job={role:'',company:'',dates:'',b:[]};jobs.push(job)}job.b.push(stripMark(l));continue}
    const dated=DATES.test(l)&&(n<=14);
    const hdrDated=hdr.some(h=>DATES.test(h));
    if(!hdr.length&&job&&job.b.length&&/^[a-z(]/.test(l)){job.b[job.b.length-1]+=' '+l;continue}
    const sentence=!dated&&(n>=6||/\.$/.test(l)||(n>=3&&w&&w.k!=='ger'&&!ROLE.test(l)));
    if(sentence&&(hdrDated||hdr.length>=2||(!hdr.length&&job))){flush();job.b.push(l);continue}
    if(dated&&hdrDated) flush();
    hdr.push(raw.trim());
  }
  flush(); R.jobs=jobs.map(j=>({role:j.role,company:j.company,dates:j.dates,bullets:j.b.join('\n')}));
  // education
  let e=null; for(const raw of sec.edus){ const l=stripMark(raw); if(!l) continue; const r=readDate(l);
    let parts=split(r.rest); if(!parts.length&&r.d){if(e&&!e.dates)e.dates=r.d;continue}
    parts.forEach((p,i)=>{ const isS=SCHOOL.test(p)&&!/high school diploma/i.test(p), isD=!isS&&DEGREE.test(p); if(PLACE.test(p)&&!isS&&!isD) return; if(/^gpa/i.test(p)) return;
      const k=isS?'school':isD?'degree':e&&!e.degree?'degree':'school'; if(!e||(e[k]&&(isS||isD))){e={school:'',degree:'',dates:''};R.edus.push(e)} if(!e[k])e[k]=p; else e[k]+=', '+p; });
    if(r.d&&e&&!e.dates)e.dates=r.d; }
  return {resume:R,sections:[...new Set(seen)],leftover,bullets:jobs.flatMap(j=>j.b)};
}

/* ---------- carry a result into the app ---------- */
const IMPORT='fairresume_import';
function openInApp(payload){
  try{localStorage.setItem(IMPORT,JSON.stringify(payload));}catch(e){alert('Your browser is blocking saving on this device (private mode?). Copy your result, then paste it into FairResume.');return}
  location.href='app.html?import=1';
}
async function copyText(btn,text){
  const old=btn.dataset.label||(btn.dataset.label=btn.textContent); let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch(e){const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}
  btn.textContent=ok?'Copied ✓':'Select and copy it';setTimeout(()=>btn.textContent=old,1800);
}
const api={esc,cap,words,listAnd,know,rewrite,withDetails,coach,stripMark,keywords,hasTerm,guessTitle,guessCompany,parseResume,openInApp,copyText,IMPORT,THINGS};
root.FR=api; if(typeof module!=='undefined') module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
