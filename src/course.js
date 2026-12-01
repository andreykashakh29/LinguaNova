// Встроенный курс LinguaNova: разделы A1 → C1.
// Формат: w — слова "en|ru|эмодзи; ...", p — фразы "en|ru; ...". Курс можно дополнять уроками от ИИ (онлайн).
import A1 from './more/a1.js';
import A2 from './more/a2.js';
import B1 from './more/b1.js';
import B2 from './more/b2.js';
import C1 from './more/c1.js';

const RAW = [
  // ---------------- A1 ----------------
  { id: 'a1-hello', lvl: 'A1', t: 'Приветствие', e: '👋',
    w: 'hello|привет|👋; goodbye|до свидания|🙋; please|пожалуйста|🙏; thank you|спасибо|💐; yes|да|✅; no|нет|❌; sorry|извините|😔; name|имя|🏷️; friend|друг|🤝; nice|приятный|😊',
    p: 'Hello, my name is Andrey.|Привет, меня зовут Андрей.; Nice to meet you.|Приятно познакомиться.; How are you?|Как дела?; I am fine, thank you.|У меня всё хорошо, спасибо.; What is your name?|Как тебя зовут?; See you later.|Увидимся позже.' },
  { id: 'a1-me', lvl: 'A1', t: 'О себе', e: '🧑',
    w: 'man|мужчина|👨; woman|женщина|👩; artist|художник|🎨; city|город|🏙️; country|страна|🗺️; work|работа|💼; live|жить|🏠; old|старый|👴; young|молодой|🧒; from|из|📍',
    p: 'I am an artist.|Я художник.; I live in a big city.|Я живу в большом городе.; Where are you from?|Откуда ты?; I am from Kazakhstan.|Я из Казахстана.; I like my work.|Мне нравится моя работа.; How old are you?|Сколько тебе лет?' },
  { id: 'a1-family', lvl: 'A1', t: 'Семья', e: '👨‍👩‍👧',
    w: 'mother|мама|👩; father|папа|👨; brother|брат|👦; sister|сестра|👧; son|сын|🧒; daughter|дочь|👧; wife|жена|💍; husband|муж|🤵; family|семья|👪; children|дети|🧸',
    p: 'This is my family.|Это моя семья.; I have a brother.|У меня есть брат.; My sister is a doctor.|Моя сестра — врач.; Do you have children?|У тебя есть дети?; We live together.|Мы живём вместе.; I love my family.|Я люблю свою семью.' },
  { id: 'a1-food', lvl: 'A1', t: 'Еда и напитки', e: '🍎',
    w: 'water|вода|💧; coffee|кофе|☕; tea|чай|🍵; bread|хлеб|🍞; apple|яблоко|🍎; milk|молоко|🥛; egg|яйцо|🥚; meat|мясо|🥩; fish|рыба|🐟; cheese|сыр|🧀',
    p: 'I would like a coffee.|Я бы хотел кофе.; Can I have some water?|Можно немного воды?; I don\'t eat meat.|Я не ем мясо.; This is very tasty.|Это очень вкусно.; I am hungry.|Я голоден.; The bill, please.|Счёт, пожалуйста.' },
  { id: 'a1-numbers', lvl: 'A1', t: 'Числа и время', e: '🕒',
    w: 'one|один|1️⃣; two|два|2️⃣; three|три|3️⃣; ten|десять|🔟; hundred|сто|💯; time|время|⏰; day|день|☀️; night|ночь|🌙; today|сегодня|📅; tomorrow|завтра|➡️',
    p: 'What time is it?|Который час?; It is three o\'clock.|Сейчас три часа.; See you tomorrow.|Увидимся завтра.; I work every day.|Я работаю каждый день.; How much is it?|Сколько это стоит?; It costs ten dollars.|Это стоит десять долларов.' },
  { id: 'a1-colors', lvl: 'A1', t: 'Цвета и вещи', e: '🎨',
    w: 'red|красный|🔴; blue|синий|🔵; green|зелёный|🟢; yellow|жёлтый|🟡; black|чёрный|⚫; white|белый|⚪; color|цвет|🌈; pencil|карандаш|✏️; paper|бумага|📄; picture|картина|🖼️',
    p: 'My favourite color is blue.|Мой любимый цвет — синий.; I draw with a pencil.|Я рисую карандашом.; This picture is beautiful.|Эта картина красивая.; The sky is blue.|Небо голубое.; I need white paper.|Мне нужна белая бумага.; What color is it?|Какого это цвета?' },
  { id: 'a1-home', lvl: 'A1', t: 'Дом', e: '🏠',
    w: 'house|дом|🏠; room|комната|🚪; kitchen|кухня|🍳; bed|кровать|🛏️; table|стол|🪑; window|окно|🪟; door|дверь|🚪; chair|стул|🪑; key|ключ|🔑; bathroom|ванная|🛁',
    p: 'My house is small.|Мой дом маленький.; The kitchen is on the left.|Кухня слева.; Close the door, please.|Закрой дверь, пожалуйста.; Where is my key?|Где мой ключ?; I am in my room.|Я в своей комнате.; Open the window.|Открой окно.' },
  { id: 'a1-day', lvl: 'A1', t: 'Мой день', e: '⏰',
    w: 'wake up|просыпаться|⏰; breakfast|завтрак|🥐; lunch|обед|🍲; dinner|ужин|🍽️; sleep|спать|😴; walk|гулять|🚶; read|читать|📖; watch|смотреть|📺; cook|готовить|👨‍🍳; usually|обычно|🔁',
    p: 'I wake up at seven.|Я просыпаюсь в семь.; I usually have breakfast at home.|Обычно я завтракаю дома.; I go for a walk in the evening.|Вечером я иду гулять.; I read before sleep.|Я читаю перед сном.; What do you do on Sunday?|Что ты делаешь в воскресенье?; I cook dinner.|Я готовлю ужин.' },
  { id: 'a1-city', lvl: 'A1', t: 'В городе', e: '🏙️',
    w: 'street|улица|🛣️; shop|магазин|🏪; bank|банк|🏦; park|парк|🌳; bus|автобус|🚌; taxi|такси|🚕; left|налево|⬅️; right|направо|➡️; near|рядом|📍; station|станция|🚉',
    p: 'Where is the bus station?|Где автовокзал?; Turn left.|Поверните налево.; Go straight on.|Идите прямо.; Is it near here?|Это рядом?; I need a taxi.|Мне нужно такси.; The shop is next to the bank.|Магазин рядом с банком.' },
  { id: 'a1-feel', lvl: 'A1', t: 'Чувства', e: '😊',
    w: 'happy|счастливый|😄; sad|грустный|😢; tired|уставший|🥱; angry|злой|😠; afraid|испуганный|😨; good|хороший|👍; bad|плохой|👎; hot|жарко|🥵; cold|холодно|🥶; sick|больной|🤒',
    p: 'I am very happy today.|Я сегодня очень счастлив.; I am tired.|Я устал.; Are you OK?|Ты в порядке?; I feel bad.|Мне плохо.; Don\'t be sad.|Не грусти.; It is cold today.|Сегодня холодно.' },
  // ---------------- A2 ----------------
  { id: 'a2-airport', lvl: 'A2', t: 'Аэропорт', e: '✈️',
    w: 'passport|паспорт|🛂; ticket|билет|🎫; flight|рейс|✈️; gate|выход на посадку|🚪; luggage|багаж|🧳; delay|задержка|⏳; boarding|посадка|🛫; seat|место|💺; check in|регистрироваться|🧾; arrival|прибытие|🛬',
    p: 'Where is the check-in desk?|Где стойка регистрации?; Here is my passport.|Вот мой паспорт.; Is the flight on time?|Рейс по расписанию?; My flight is delayed.|Мой рейс задерживается.; Can I have a window seat?|Можно место у окна?; I lost my luggage.|Я потерял багаж.' },
  { id: 'a2-hotel', lvl: 'A2', t: 'Отель', e: '🏨',
    w: 'reservation|бронь|📋; single room|одноместный номер|🛏️; double room|двухместный номер|🛏️; reception|ресепшн|🛎️; towel|полотенце|🧺; floor|этаж|🏢; lift|лифт|🛗; breakfast included|завтрак включён|🥐; check out|выезжать|🚪; noisy|шумный|🔊',
    p: 'I have a reservation.|У меня есть бронь.; What time is check-out?|Во сколько выезд?; Is breakfast included?|Завтрак включён?; The room is too noisy.|В номере слишком шумно.; Could I have another towel?|Можно ещё одно полотенце?; The Wi-Fi doesn\'t work.|Wi-Fi не работает.' },
  { id: 'a2-cafe', lvl: 'A2', t: 'Кафе и ресторан', e: '🍽️',
    w: 'menu|меню|📜; order|заказывать|📝; waiter|официант|🤵; dessert|десерт|🍰; vegetarian|вегетарианский|🥗; spicy|острый|🌶️; tip|чаевые|💵; table for two|столик на двоих|🍽️; recommend|советовать|👍; delicious|очень вкусный|😋',
    p: 'A table for two, please.|Столик на двоих, пожалуйста.; Can I see the menu?|Можно меню?; What do you recommend?|Что вы посоветуете?; I\'ll have the soup.|Я возьму суп.; Is it spicy?|Это острое?; Can we pay by card?|Можно оплатить картой?' },
  { id: 'a2-shop', lvl: 'A2', t: 'Покупки', e: '🛍️',
    w: 'price|цена|🏷️; cheap|дешёвый|🪙; expensive|дорогой|💎; size|размер|📏; try on|примерять|👕; receipt|чек|🧾; discount|скидка|🔖; cash|наличные|💵; card|карта|💳; return|возвращать|↩️',
    p: 'How much does it cost?|Сколько это стоит?; Can I try it on?|Можно примерить?; Do you have a bigger size?|У вас есть размер побольше?; It is too expensive.|Это слишком дорого.; I would like to return this.|Я бы хотел это вернуть.; Do you take cards?|Вы принимаете карты?' },
  { id: 'a2-doctor', lvl: 'A2', t: 'У врача', e: '🩺',
    w: 'headache|головная боль|🤕; fever|температура|🌡️; cough|кашель|😷; pain|боль|⚡; medicine|лекарство|💊; appointment|запись к врачу|📅; pharmacy|аптека|🏥; allergy|аллергия|🤧; stomach|живот|🫃; prescription|рецепт|📝',
    p: 'I have a headache.|У меня болит голова.; I need to see a doctor.|Мне нужно к врачу.; Where does it hurt?|Где болит?; I have a fever.|У меня температура.; I am allergic to penicillin.|У меня аллергия на пенициллин.; Take this medicine twice a day.|Принимайте это лекарство дважды в день.' },
  { id: 'a2-past', lvl: 'A2', t: 'Прошлые выходные', e: '📆',
    w: 'yesterday|вчера|⬅️; last week|на прошлой неделе|📆; went|ходил|🚶; saw|видел|👀; bought|купил|🛍️; met|встретил|🤝; was|был|🕰️; had|имел|📦; visited|посетил|🏛️; ago|назад|⏪',
    p: 'I went to the cinema yesterday.|Вчера я ходил в кино.; I met my friend last week.|На прошлой неделе я встретил друга.; We visited a museum.|Мы посетили музей.; It was great!|Было здорово!; I bought a new sketchbook.|Я купил новый скетчбук.; What did you do at the weekend?|Что ты делал на выходных?' },
  { id: 'a2-plans', lvl: 'A2', t: 'Планы и путешествия', e: '🧳',
    w: 'trip|поездка|🧳; holiday|отпуск|🏖️; going to|собираться|➡️; book|бронировать|📲; beach|пляж|🏝️; mountains|горы|⛰️; sightseeing|осмотр достопримечательностей|📸; map|карта|🗺️; abroad|за границей|🌍; plan|план|📝',
    p: 'I am going to travel next summer.|Следующим летом я собираюсь путешествовать.; We want to see the mountains.|Мы хотим увидеть горы.; Have you ever been abroad?|Ты когда-нибудь был за границей?; I need to book a hotel.|Мне нужно забронировать отель.; Let\'s go sightseeing.|Пойдём осматривать достопримечательности.; Can you show me on the map?|Можете показать на карте?' },
  { id: 'a2-feelings-psy', lvl: 'A2', t: 'Эмоции (психология)', e: '🧠',
    w: 'stress|стресс|😣; calm|спокойный|😌; worried|обеспокоенный|😟; lonely|одинокий|🫥; confident|уверенный|💪; mood|настроение|🌦️; relax|расслабляться|🧘; support|поддержка|🤗; feel|чувствовать|❤️; nervous|нервный|😬',
    p: 'I feel stressed at work.|Я испытываю стресс на работе.; How do you feel today?|Как ты себя чувствуешь сегодня?; I am a bit worried.|Я немного обеспокоен.; It helps me to relax.|Это помогает мне расслабиться.; Thank you for your support.|Спасибо за поддержку.; My mood is better now.|Сейчас моё настроение лучше.' },
  // ---------------- B1 ----------------
  { id: 'b1-opinion', lvl: 'B1', t: 'Мнение и спор', e: '💬',
    w: 'opinion|мнение|💭; agree|соглашаться|👍; disagree|не соглашаться|👎; reason|причина|🔍; however|однако|↔️; actually|на самом деле|❗; probably|вероятно|🤔; point|точка зрения|📍; convince|убеждать|🗣️; advantage|преимущество|➕',
    p: 'In my opinion, it is a good idea.|По-моему, это хорошая идея.; I completely agree with you.|Я полностью с тобой согласен.; I see your point, but…|Я понимаю твою точку зрения, но…; That\'s not quite true.|Это не совсем так.; What do you think about it?|Что ты об этом думаешь?; The main advantage is the price.|Главное преимущество — цена.' },
  { id: 'b1-experience', lvl: 'B1', t: 'Опыт (Present Perfect)', e: '🌍',
    w: 'ever|когда-либо|❓; never|никогда|🚫; already|уже|✔️; yet|ещё (не)|⏳; just|только что|⚡; since|с (момента)|📍; for|в течение|⌛; experience|опыт|🎒; achieve|достигать|🏆; recently|недавно|🆕',
    p: 'Have you ever been to London?|Ты когда-нибудь был в Лондоне?; I have never tried sushi.|Я никогда не пробовал суши.; I have just finished my drawing.|Я только что закончил рисунок.; I have lived here for five years.|Я живу здесь пять лет.; She hasn\'t called yet.|Она ещё не позвонила.; I have already seen this film.|Я уже видел этот фильм.' },
  { id: 'b1-health', lvl: 'B1', t: 'Здоровье и тело (медицина)', e: '🫀',
    w: 'heart|сердце|🫀; lungs|лёгкие|🫁; blood pressure|давление|🩸; symptom|симптом|📋; diagnosis|диагноз|🧾; treatment|лечение|💉; recover|выздоравливать|🌱; injury|травма|🩹; dizzy|головокружение|💫; breathe|дышать|🌬️',
    p: 'I have had these symptoms for three days.|У меня эти симптомы уже три дня.; My blood pressure is high.|У меня высокое давление.; Take a deep breath.|Сделайте глубокий вдох.; I feel dizzy when I stand up.|У меня кружится голова, когда я встаю.; The treatment will take two weeks.|Лечение займёт две недели.; You will recover soon.|Вы скоро поправитесь.' },
  { id: 'b1-psy', lvl: 'B1', t: 'Психология: мысли и поведение', e: '🧩',
    w: 'behaviour|поведение|🧍; habit|привычка|🔁; memory|память|💾; anxiety|тревога|😰; self-esteem|самооценка|🪞; motivation|мотивация|🔥; attention|внимание|🎯; cope with|справляться с|🛡️; therapy|терапия|🛋️; emotion|эмоция|🎭',
    p: 'Habits shape our behaviour.|Привычки формируют наше поведение.; How do you cope with stress?|Как ты справляешься со стрессом?; Low self-esteem can cause anxiety.|Низкая самооценка может вызывать тревогу.; Motivation comes after action.|Мотивация приходит после действия.; Pay attention to your emotions.|Обращай внимание на свои эмоции.; Therapy helps people understand themselves.|Терапия помогает людям понять себя.' },
  { id: 'b1-art', lvl: 'B1', t: 'Искусство', e: '🖼️',
    w: 'sketch|набросок|✏️; canvas|холст|🖼️; brush|кисть|🖌️; shade|тень|🌗; proportion|пропорция|📐; anatomy|анатомия|🦴; exhibition|выставка|🏛️; style|стиль|🎨; inspire|вдохновлять|✨; masterpiece|шедевр|👑',
    p: 'I usually start with a quick sketch.|Обычно я начинаю с быстрого наброска.; Proportions are very important in anatomy.|В анатомии очень важны пропорции.; This exhibition inspired me.|Эта выставка меня вдохновила.; What style do you paint in?|В каком стиле ты пишешь?; Light and shade create volume.|Свет и тень создают объём.; I study drawing from life.|Я изучаю рисование с натуры.' },
  { id: 'b1-phone', lvl: 'B1', t: 'Звонки и письма', e: '📞',
    w: 'call back|перезвонить|🔄; message|сообщение|💬; available|доступен|🟢; busy|занят|🔴; schedule|расписание|🗓️; confirm|подтверждать|✅; cancel|отменять|❌; attach|прикреплять|📎; reply|отвечать|↩️; urgent|срочный|🚨',
    p: 'Could you call me back later?|Не могли бы вы перезвонить позже?; I\'m afraid he is busy now.|Боюсь, он сейчас занят.; Can I leave a message?|Можно оставить сообщение?; I would like to confirm my appointment.|Я хотел бы подтвердить запись.; Please find the file attached.|Файл во вложении.; Looking forward to your reply.|Жду вашего ответа.' },
  // ---------------- B2 ----------------
  { id: 'b2-conditionals', lvl: 'B2', t: 'Условия и сожаления', e: '🔀',
    w: 'unless|если не|🚧; otherwise|иначе|↪️; regret|сожалеть|😞; wish|желать|🌠; provided that|при условии что|📜; consequence|последствие|🎯; imagine|представлять|💭; suppose|предполагать|🤔; afford|позволить себе|💰; opportunity|возможность|🚪',
    p: 'If I had more time, I would travel more.|Если бы у меня было больше времени, я бы больше путешествовал.; I wish I had learnt English earlier.|Жаль, что я не выучил английский раньше.; Unless you practise, you won\'t improve.|Если не будешь практиковаться, не улучшишь.; If I had known, I would have helped.|Если бы я знал, я бы помог.; Suppose you won the lottery?|А что, если бы ты выиграл в лотерею?; We can go, provided that it doesn\'t rain.|Мы можем пойти, если не будет дождя.' },
  { id: 'b2-work', lvl: 'B2', t: 'Работа и карьера', e: '💼',
    w: 'deadline|срок|⏰; responsibility|ответственность|🎖️; colleague|коллега|👥; promotion|повышение|📈; negotiate|вести переговоры|🤝; skill|навык|🛠️; freelance|фриланс|💻; client|клиент|🧑‍💼; feedback|отзыв|🗨️; achieve goals|достигать целей|🎯',
    p: 'I work freelance as an illustrator.|Я работаю фрилансером-иллюстратором.; We need to meet the deadline.|Нам нужно уложиться в срок.; Could you give me some feedback?|Не могли бы вы дать обратную связь?; Let\'s negotiate the price.|Давайте обсудим цену.; I\'m responsible for the design.|Я отвечаю за дизайн.; She got a promotion last month.|В прошлом месяце её повысили.' },
  { id: 'b2-medicine', lvl: 'B2', t: 'Медицинский английский', e: '⚕️',
    w: 'chronic|хронический|📆; acute|острый|⚠️; side effect|побочный эффект|💊; examination|обследование|🔬; referral|направление|📨; ward|палата|🏥; surgeon|хирург|🧑‍⚕️; recovery|восстановление|🌿; dosage|дозировка|⚖️; patient history|анамнез|📂',
    p: 'Have you had any side effects?|Были ли побочные эффекты?; The pain is acute, not chronic.|Боль острая, а не хроническая.; I will give you a referral to a specialist.|Я дам вам направление к специалисту.; Let me take your patient history.|Давайте я соберу анамнез.; The dosage depends on your weight.|Дозировка зависит от вашего веса.; Recovery usually takes a month.|Восстановление обычно занимает месяц.' },
  // ---------------- C1 ----------------
  { id: 'c1-nuance', lvl: 'C1', t: 'Тонкости речи', e: '🎩',
    w: 'nevertheless|тем не менее|↔️; albeit|хотя и|🪶; to some extent|в некоторой степени|📊; take for granted|принимать как должное|🎁; subtle|тонкий|🪡; ambiguous|двусмысленный|❔; nuance|нюанс|🔍; whereas|тогда как|⚖️; notwithstanding|несмотря на|🧱; inevitably|неизбежно|⏩',
    p: 'To some extent, I agree with the author.|В некоторой степени я согласен с автором.; We often take our health for granted.|Мы часто принимаем здоровье как должное.; The ending is deliberately ambiguous.|Концовка намеренно двусмысленна.; It was a success, albeit a small one.|Это был успех, хоть и небольшой.; Nevertheless, the results were impressive.|Тем не менее результаты впечатляли.; Change is inevitably uncomfortable.|Перемены неизбежно некомфортны.' },
  { id: 'c1-psy', lvl: 'C1', t: 'Психология: научный язык', e: '🔬',
    w: 'cognitive bias|когнитивное искажение|🌀; resilience|устойчивость|🌳; attachment|привязанность|🧷; perception|восприятие|👁️; empirical|эмпирический|📈; hypothesis|гипотеза|💡; correlation|корреляция|🔗; causation|причинность|➡️; consciousness|сознание|🌌; well-being|благополучие|🌞',
    p: 'Correlation does not imply causation.|Корреляция не означает причинность.; Resilience can be developed over time.|Устойчивость можно развить со временем.; Confirmation bias affects our decisions.|Предвзятость подтверждения влияет на наши решения.; The hypothesis was supported by empirical data.|Гипотеза подтвердилась эмпирическими данными.; Early attachment shapes later relationships.|Ранняя привязанность формирует будущие отношения.; Perception is influenced by expectations.|Восприятие зависит от ожиданий.' }
];

function parse(u) {
  const words = u.w.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const [en, ru, em] = s.split('|').map((x) => x.trim()); return { en, ru, em: em || '' }; });
  const phrases = u.p.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const [en, ru] = s.split('|').map((x) => x.trim()); return { en, ru }; });
  return { id: u.id, lvl: u.lvl, t: u.t, e: u.e, words, phrases };
}
const pair = (s) => { const i = s.indexOf('='); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
const extra = (lvl) => ([id, t, e, w, p]) => ({ id, lvl, t, e,
  words: w.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const [en, ru] = pair(s); return { en, ru, em: '' }; }),
  phrases: p.split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const [en, ru] = pair(s); return { en, ru }; }) });
const ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];
const MORE = { A1, A2, B1, B2, C1 };
export const COURSE = ORDER.flatMap((L) => [...RAW.filter((u) => u.lvl === L).map(parse), ...MORE[L].map(extra(L))]);
export const LEVELS = [
  ['A1', 'Начальный', '#5FD3A8'], ['A2', 'Элементарный', '#4FD1FF'], ['B1', 'Средний', '#C084FC'], ['B2', 'Выше среднего', '#FFB84D'], ['C1', 'Продвинутый', '#FF7A8A']
];
