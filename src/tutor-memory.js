// Local, opt-in teaching profile: aggregate counters only, no raw chats.
export const SCENARIOS = [
  [
    "free",
    "Свободная тема",
    "Повседневное общение",
    "free conversation about everyday interests"
  ],
  [
    "meet",
    "Знакомство",
    "Повседневное общение",
    "introductions and small talk"
  ],
  [
    "airport",
    "Аэропорт",
    "Путешествия",
    "airport check-in, boarding and missed connections"
  ],
  [
    "hotel",
    "Отель",
    "Путешествия",
    "hotel check-in, requests and booking problems"
  ],
  [
    "cafe",
    "Кафе",
    "Повседневное общение",
    "ordering food, paying and dietary preferences"
  ],
  [
    "shop",
    "Магазин",
    "Повседневное общение",
    "shopping, sizes, returns and prices"
  ],
  [
    "doctor",
    "У врача",
    "Медицина",
    "role-play explaining symptoms and booking a medical appointment; no diagnosis"
  ],
  [
    "psych",
    "Психология",
    "Психология",
    "discuss emotions and psychology terminology in an educational role-play"
  ],
  [
    "city",
    "Город и дорога",
    "Путешествия",
    "ask for directions and use transportation"
  ],
  [
    "train",
    "Вокзал",
    "Путешествия",
    "buy a train ticket and check a timetable"
  ],
  [
    "customs",
    "Таможня",
    "Путешествия",
    "answer routine questions at border control"
  ],
  [
    "car",
    "Аренда автомобиля",
    "Путешествия",
    "rent a car and ask about insurance"
  ],
  [
    "luggage",
    "Потерянный багаж",
    "Путешествия",
    "report lost luggage politely"
  ],
  [
    "museum",
    "Музей",
    "Путешествия",
    "ask about museum exhibits and opening hours"
  ],
  [
    "taxi",
    "Такси",
    "Путешествия",
    "give directions to a taxi driver"
  ],
  [
    "phone",
    "Телефонный звонок",
    "Повседневное общение",
    "make an appointment over the phone"
  ],
  [
    "delivery",
    "Доставка",
    "Повседневное общение",
    "arrange a delivery and resolve a problem"
  ],
  [
    "friend",
    "Встреча с другом",
    "Повседневное общение",
    "plan a meeting and suggest an activity"
  ],
  [
    "hobbies",
    "Увлечения",
    "Повседневное общение",
    "describe hobbies and weekend plans"
  ],
  [
    "music",
    "Музыка",
    "Театр и звук",
    "discuss songs, genres and music production"
  ],
  [
    "stage",
    "Репетиция спектакля",
    "Театр и звук",
    "coordinate a rehearsal with a stage manager"
  ],
  [
    "soundcheck",
    "Саундчек",
    "Театр и звук",
    "soundcheck with actors and technicians, asking for levels and microphone checks"
  ],
  [
    "mixer",
    "Звуковой пульт",
    "Театр и звук",
    "explain mixer routing, gains and monitor levels in everyday English"
  ],
  [
    "cue",
    "Звуковые команды",
    "Театр и звук",
    "practise stage cues and call standby and go"
  ],
  [
    "interview",
    "Собеседование",
    "Работа",
    "answer common job interview questions"
  ],
  [
    "meeting",
    "Рабочая встреча",
    "Работа",
    "discuss plans, deadlines and feedback"
  ],
  [
    "email",
    "Рабочая переписка",
    "Работа",
    "draft brief polite professional messages"
  ],
  [
    "presentation",
    "Презентация",
    "Работа",
    "introduce and explain a project"
  ],
  [
    "pharmacy",
    "Аптека",
    "Медицина",
    "practise asking about available products without medical advice"
  ],
  [
    "hospital",
    "Регистратура",
    "Медицина",
    "register for an appointment and ask for directions"
  ],
  [
    "emotions",
    "Эмоции и чувства",
    "Психология",
    "describe emotions and practise emotional vocabulary"
  ],
  [
    "research",
    "Психологический эксперимент",
    "Психология",
    "describe study design, hypothesis and result"
  ],
  [
    "memory",
    "Память и внимание",
    "Психология",
    "discuss memory, attention and learning in accessible language"
  ],
  [
    "study",
    "Учёба английского",
    "Обучение",
    "explain learning goals, habits and difficulties"
  ],
  [
    "story",
    "Рассказ о прошлом",
    "Обучение",
    "describe a past event using appropriate past tenses"
  ],
  [
    "future",
    "Планы на будущее",
    "Обучение",
    "discuss future plans and intentions"
  ]
];
const known = new Set(SCENARIOS.map(s=>s[0]));
const CATS = new Set(['articles','tenses','verb-forms','prepositions','word-order','plural','pronouns','be','modals','vocabulary','spelling','listening']);
export function searchScenarios(query='', group='all') {
  const terms=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);
  return SCENARIOS.filter(s=>(group==='all'||s[2]===group)&&terms.every(t=>s.join(' ').toLowerCase().includes(t)));
}
export function recordTutor(store,topic,cat) {
  if(!store.get('tutorMemory',false)||!known.has(topic))return;
  const old=store.get('tutorStats',{}), data={turns:Math.max(0,Number(old.turns)||0)+1, topics:{...old.topics}, cats:{...old.cats}};
  data.topics[topic]=(Number(data.topics[topic])||0)+1;
  if(CATS.has(cat))data.cats[cat]=(Number(data.cats[cat])||0)+1;
  store.set('tutorStats',data);
}
export function tutorFocus(store){
  const data=store.get('tutorStats',{}), cats=Object.entries(data.cats||{}).filter(([c,n])=>CATS.has(c)&&Number(n)>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const topics=Object.entries(data.topics||{}).filter(([id,n])=>known.has(id)&&Number(n)>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return {turns:Number(data.turns)||0,cats,topics};
}
export function tutorInstruction(store) {
  const style=store.get('tutorStyle','balanced');
  const rule=style==='strict'?'Be a direct, precise teacher. Explain the most useful correction and ask the student to repeat it.':style==='gentle'?'Prioritize confidence; correct only errors that impede meaning.':'Balance natural conversation and a useful brief correction.';
  const focus=store.get('tutorMemory',false)?tutorFocus(store).cats.map(([c])=>c):[];
  return rule+(focus.length?' Recent recurring error categories: '+focus.join(', ')+'. Occasionally practise one in a natural question. Do not invent errors.':'');
}
