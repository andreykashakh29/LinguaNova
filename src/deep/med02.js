export default { id: 'med02', tr: 'med', e: '🤒', t: 'Симптомы и болезни: основы', lvl: 'A2', ai: 'a GP (family doctor)', me: 'patient', my: 'P', m: `
## Простуда | 🤧 | A2
W cold|простуда; sneeze|чихать; runny nose|насморк; blocked nose|заложенный нос; sore throat|боль в горле; cough|кашель; tissue|бумажный платок; rest|отдых; warm drink|тёплое питьё; catch a cold|простудиться
P I've caught a cold.|Я простудился.; I keep sneezing.|Я всё время чихаю.; My nose is blocked.|У меня заложен нос.; I have a sore throat.|У меня болит горло.; Do you have tissues?|У вас есть салфетки?
D D: What are your symptoms? | Какие у вас симптомы?
D P: I have a runny nose and a sore throat. | Насморк и болит горло.
D D: Any fever? | Температура есть?
D P: No, I don't think so. | Нет, думаю, нет.
D D: It's just a cold. Rest and drink warm drinks. | Это просто простуда. Отдыхайте и пейте тёплое.
D P: Do I need antibiotics? | Мне нужны антибиотики?
T The Common Cold
X The common cold is caused by a virus. Typical symptoms are a runny nose, sneezing, a sore throat and a mild cough. Antibiotics do not help with viruses. The best treatment is rest, warm drinks and time. Most colds go away in seven to ten days.
Q What causes a cold?|a virus|bacteria|cold weather only|0
Q Do antibiotics help with a cold?|yes, always|no|only at night|1
Q How long does a cold usually last?|7–10 days|one month|one hour|0

## Грипп и температура | 🌡️ | A2
W flu|грипп; fever|жар, температура; temperature|температура; thermometer|градусник; chills|озноб; ache|ломота, ноющая боль; sweat|потеть; shiver|дрожать; high|высокий; degree|градус
P I have a high temperature.|У меня высокая температура.; My temperature is 38.5.|Температура 38,5.; I'm shivering.|Меня знобит.; My whole body aches.|Всё тело ломит.; I was sweating all night.|Я всю ночь потел.
D D: Did you take your temperature? | Вы измеряли температуру?
D P: Yes, it was thirty-nine this morning. | Да, утром было тридцать девять.
D D: Do you have body aches? | Ломота в теле есть?
D P: Yes, everything aches and I have chills. | Да, всё болит и знобит.
D D: It sounds like the flu. Stay in bed. | Похоже на грипп. Соблюдайте постельный режим.
D P: Can I take something for the fever? | Можно что-то от температуры?
T Flu or Cold?
X Flu is stronger than a cold. It starts suddenly with a high fever, chills and body aches. People with flu often feel very weak and must stay in bed. In Britain and Europe, temperature is measured in degrees Celsius. Normal body temperature is about 36.6. In the USA, people use Fahrenheit.
Q How does flu start?|slowly|suddenly|never|1
Q What is normal body temperature?|36.6 °C|39 °C|30 °C|0
Q Which is stronger?|a cold|the flu|they are equal|1

## Желудок и тошнота | 🤢 | A2
W stomach ache|боль в животе; nausea|тошнота; vomit|рвать, рвота; diarrhoea|диарея; constipation|запор; food poisoning|пищевое отравление; appetite|аппетит; bloated|вздутый; cramps|спазмы; dehydrated|обезвоженный
P I feel sick.|Меня тошнит.; I've been vomiting since last night.|Меня рвёт с прошлой ночи.; I have diarrhoea.|У меня диарея.; I've lost my appetite.|У меня пропал аппетит.; I think it's food poisoning.|Думаю, это отравление.
D D: What did you eat yesterday? | Что вы ели вчера?
D P: Seafood at a restaurant. | Морепродукты в ресторане.
D D: When did the vomiting start? | Когда началась рвота?
D P: About two hours later. | Примерно через два часа.
D D: You must drink a lot of water. You're dehydrated. | Нужно много пить. У вас обезвоживание.
D P: Should I eat anything? | Мне есть что-нибудь?
T Food Poisoning When Travelling
X Food poisoning is common when people travel. Symptoms include nausea, vomiting, diarrhoea and stomach cramps. The biggest danger is dehydration — losing too much water. Drink small amounts of water often. Special salts from the pharmacy help. See a doctor if there is blood or a high fever.
Q What is the biggest danger?|dehydration|hunger|tiredness|0
Q How should you drink?|small amounts often|a litre at once|nothing|0
Q When should you see a doctor?|if there is blood or high fever|never|after one sneeze|0

## Головная боль | 🤕 | A2
W headache|головная боль; migraine|мигрень; pressure|давление; light|свет; noise|шум; painkiller|обезболивающее; dizzy|кружится голова; faint|падать в обморок; blurred|размытый; throbbing|пульсирующий
P I have a terrible headache.|У меня ужасно болит голова.; The light hurts my eyes.|Свет режет глаза.; It's a throbbing pain.|Это пульсирующая боль.; I feel dizzy.|У меня кружится голова.; My vision is blurred.|У меня расплывается зрение.
D D: Where exactly is the headache? | Где именно болит голова?
D P: On one side, behind my eye. | С одной стороны, за глазом.
D D: Is it throbbing? | Пульсирует?
D P: Yes, and light and noise make it worse. | Да, и от света и шума хуже.
D D: That sounds like a migraine. | Похоже на мигрень.
D P: What can I do? | Что мне делать?
T Types of Headache
X Most headaches come from stress, tiredness or not drinking enough water. A migraine is different: it is a strong, throbbing pain, often on one side of the head. Light and noise make it worse, and some people feel sick. A sudden, very bad headache is an emergency.
Q What causes most headaches?|stress, tiredness, little water|broken bones|sunburn|0
Q A migraine is often...|on one side|in the foot|without pain|0
Q A sudden very bad headache is...|normal|an emergency|a cold|1

## Кашель и дыхание | 😮‍💨 | A2
W breathe|дышать; breath|дыхание; short of breath|одышка; wheeze|хрипеть, свистящее дыхание; dry cough|сухой кашель; wet cough|влажный кашель; phlegm|мокрота; chest|грудь; inhaler|ингалятор; asthma|астма
P I can't breathe well.|Мне тяжело дышать.; I'm short of breath.|У меня одышка.; I have a dry cough.|У меня сухой кашель.; I'm coughing up phlegm.|Я откашливаю мокроту.; I have asthma.|У меня астма.
D D: Is the cough dry or wet? | Кашель сухой или влажный?
D P: Wet. I cough up yellow phlegm. | Влажный. Откашливаю жёлтую мокроту.
D D: Are you short of breath? | Одышка есть?
D P: Only when I climb stairs. | Только когда поднимаюсь по лестнице.
D D: Let me listen to your chest. Breathe in deeply. | Послушаю грудную клетку. Глубокий вдох.
D P: Okay. Breathe out now? | Хорошо. Теперь выдох?
T Listening to the Lungs
X When you have a cough, the doctor listens to your chest with a stethoscope. You will hear: "Breathe in… and breathe out." A dry cough has no phlegm. A wet cough brings up phlegm. Yellow or green phlegm may mean an infection. People with asthma use an inhaler.
Q What does the doctor use to listen?|a stethoscope|a thermometer|an inhaler|0
Q A dry cough has...|phlegm|no phlegm|blood|1
Q Who uses an inhaler?|people with asthma|people with toothache|everyone|0

## Аллергия | 🌼 | A2
W allergy|аллергия; allergic|аллергический; pollen|пыльца; dust|пыль; itchy|зудящий; rash|сыпь; swelling|отёк; peanuts|арахис; hay fever|сенная лихорадка; react|реагировать
P I'm allergic to peanuts.|У меня аллергия на арахис.; My eyes are itchy.|У меня чешутся глаза.; I have a rash.|У меня сыпь.; I have hay fever.|У меня сенная лихорадка.; Does this contain nuts?|Здесь есть орехи?
D P: Excuse me, does this dish contain nuts? | Извините, в этом блюде есть орехи?
D W: Yes, there are peanuts in the sauce. | Да, в соусе арахис.
D P: I'm allergic. Can I have it without sauce? | У меня аллергия. Можно без соуса?
D W: Of course. I'll tell the chef. | Конечно. Скажу повару.
D P: Thank you. It's very serious for me. | Спасибо. Для меня это очень серьёзно.
D W: No problem. We'll be careful. | Не волнуйтесь. Мы будем осторожны.
R W=Официант; ai=a restaurant waiter; you=a tourist with a food allergy
T Allergies on Holiday
X An allergy is when the body reacts to something harmless, like pollen, dust or certain foods. Symptoms can be itchy eyes, sneezing or a rash. Some food allergies are very dangerous: the throat can swell. If you have an allergy, learn to say "I'm allergic to…" in English and carry your medicine.
Q What is pollen?|from plants|from dust|from milk|0
Q Which symptom is dangerous?|throat swelling|sneezing once|a little itch|0
Q What should allergic travellers carry?|their medicine|a map only|nothing|0

## Боль в спине и мышцах | 🧘 | A2
W backache|боль в спине; strain|растяжение; sprain|растяжение связок; stiff|скованный; cramp|судорога; sore|ноющий; posture|осанка; stretch|растягивать(ся); lift|поднимать; bend|наклоняться
P I've strained my back.|Я потянул спину.; It hurts when I bend.|Больно наклоняться.; My neck is stiff.|У меня шея затекла.; I have a cramp in my leg.|У меня свело ногу.; I sprained my ankle.|Я подвернул лодыжку.
D D: How did you hurt your back? | Как вы повредили спину?
D P: I was lifting a suitcase. | Поднимал чемодан.
D D: Can you bend forward? | Можете наклониться вперёд?
D P: Only a little. It's very stiff. | Только чуть-чуть. Очень скованно.
D D: It's a muscle strain. Gentle stretching will help. | Это растяжение мышцы. Помогут лёгкие упражнения.
D P: How long will it take? | Сколько это займёт?
T Taking Care of Your Back
X Back pain is very common. It often comes from bad posture, sitting for hours or lifting heavy things the wrong way. When you lift, bend your knees, not your back. Short walks and gentle stretching usually help more than lying in bed all day.
Q How should you lift?|bend your knees|bend your back|jump|0
Q What usually helps back pain?|walks and stretching|staying in bed all day|heavy bags|0
Q Back pain often comes from...|bad posture|eating fruit|sleeping well|0

## Порезы, ожоги, укусы | 🩹 | A2
W cut|порез, порезать; burn|ожог, обжечь; bite|укус; sting|ужалить; bleed|кровоточить; plaster|пластырь; bandage|бинт; wound|рана; infection|инфекция; clean|промыть
P I've cut my finger.|Я порезал палец.; It's bleeding a lot.|Сильно идёт кровь.; I burned my hand.|Я обжёг руку.; A bee stung me.|Меня ужалила пчела.; A dog bit me.|Меня укусила собака.
D P: I've cut my hand on some glass. | Я порезал руку стеклом.
D N: Let me see. Is it still bleeding? | Покажите. Кровь ещё идёт?
D P: Yes, a little. | Да, немного.
D N: I'll clean the wound and put on a bandage. | Я промою рану и наложу повязку.
D P: Do I need stitches? | Нужно зашивать?
D N: No, it's not deep. Keep it clean and dry. | Нет, не глубокий. Держите в чистоте и сухости.
R N=Медсестра; ai=a nurse at a first-aid point
T Small Injuries
X For a small cut, wash it with clean water and cover it with a plaster. For a burn, put it under cool running water for twenty minutes — never use ice or butter. A bite from an animal can cause infection, so always see a doctor. Some people are allergic to bee stings.
Q What should you do with a burn?|cool water for 20 minutes|put butter on it|put ice|0
Q Why see a doctor after an animal bite?|risk of infection|it's the law|for a photo|0
Q How do you treat a small cut?|wash and cover with a plaster|leave it dirty|put salt|0

## Зубы и стоматолог | 🦷 | A2
W dentist|стоматолог; toothache|зубная боль; filling|пломба; cavity|кариес, дырка; gum|десна; crown|коронка; extract|удалять; sensitive|чувствительный; numb|онемевший; brush|чистить щёткой
P I have a toothache.|У меня болит зуб.; My filling fell out.|У меня выпала пломба.; My gums are bleeding.|У меня кровоточат дёсны.; My tooth is sensitive to cold.|Зуб реагирует на холодное.; My mouth feels numb.|У меня онемел рот.
D S: Which tooth hurts? | Какой зуб болит?
D P: This one at the back, on the left. | Вот этот сзади слева.
D S: Is it sensitive to hot or cold? | Реагирует на горячее или холодное?
D P: Cold. And it hurts when I chew. | На холодное. И больно жевать.
D S: You have a cavity. I'll give you an injection first. | У вас кариес. Сначала сделаю укол.
D P: Will it hurt? | Будет больно?
R S=Стоматолог; ai=a dentist; you=a patient with toothache
T At the Dentist
X A toothache often means a cavity — a small hole in the tooth. The dentist cleans it and puts in a filling. First, you get an injection so your mouth feels numb. Brush your teeth twice a day and visit the dentist every six months to keep your teeth healthy.
Q What is a cavity?|a hole in a tooth|a type of brush|a medicine|0
Q Why do you get an injection?|so your mouth is numb|to clean teeth|to sleep|0
Q How often should you visit the dentist?|every six months|every ten years|never|0

## Глаза и уши | 👁️ | A2
W vision|зрение; eye drops|глазные капли; contact lenses|контактные линзы; infection|инфекция; earache|боль в ухе; ear drops|ушные капли; ringing|звон; blocked|заложенный; watery|слезящийся; scratch|царапина
P I have something in my eye.|Мне что-то попало в глаз.; My eye is watery.|У меня слезится глаз.; I have an earache.|У меня болит ухо.; My ear feels blocked.|Ухо заложено.; There's a ringing in my ears.|У меня звенит в ушах.
D D: What's wrong with your ear? | Что с ухом?
D P: It feels blocked after the flight. | Заложило после перелёта.
D D: Does it hurt? | Болит?
D P: A little, and I can't hear well. | Немного, и я плохо слышу.
D D: Try yawning or chewing gum. I'll also give you drops. | Попробуйте зевать или жевать жвачку. И дам капли.
D P: Thank you. | Спасибо.
T Ears and Flying
X Many people feel pressure in their ears when a plane lands. The ears may feel blocked and hearing becomes quieter. Swallowing, yawning or chewing gum helps to open the tubes in the ears. If the pain is strong or does not go away, see a doctor — it may be an infection.
Q When do ears often feel blocked?|when a plane lands|when you eat|in the shower|0
Q What helps?|chewing gum|shouting|running|0
Q If the pain doesn't go away...|see a doctor|ignore it|fly again|0

## Кожа: сыпь и солнце | ☀️ | A2
W sunburn|солнечный ожог; sunscreen|солнцезащитный крем; itch|зуд, чесаться; blister|волдырь; spot|прыщ, пятно; dry|сухой; insect bite|укус насекомого; mosquito|комар; cream|крем; heat stroke|тепловой удар
P I've got sunburn.|Я обгорел на солнце.; This bite is very itchy.|Этот укус сильно чешется.; I have a blister on my foot.|У меня мозоль-волдырь на ноге.; Do you have a cream for this?|У вас есть крем от этого?; I think I have heat stroke.|Кажется, у меня тепловой удар.
D P: I fell asleep on the beach. My back is red. | Я уснул на пляже. Спина красная.
D F: Oh, that's bad sunburn. Does it hurt? | О, сильный ожог. Болит?
D P: Yes, and it's very hot. | Да, и очень горячая.
D F: Use this after-sun cream and drink water. | Используйте этот крем после загара и пейте воду.
D P: Can I go to the beach tomorrow? | Можно завтра на пляж?
D F: Better stay in the shade. | Лучше оставайтесь в тени.
R F=Фармацевт; ai=a pharmacist at a seaside resort; you=a tourist
T Sun Safety
X In hot countries, the sun can burn your skin in thirty minutes. Use sunscreen and put it on again after swimming. Wear a hat and stay in the shade at midday. If someone has a headache, feels sick and very hot, it may be heat stroke — move them to a cool place and give water.
Q How fast can the sun burn?|30 minutes|5 hours|never|0
Q When to put sunscreen again?|after swimming|only in the morning|never|0
Q Heat stroke: what do you do?|cool place and water|more sun|hot tea|0

## Когда нужно к врачу | 🚦 | A2
W serious|серьёзный; urgent|срочный; emergency|экстренный случай; worried|обеспокоенный; sudden|внезапный; get worse|ухудшаться; go away|проходить; check-up|осмотр; advice|совет; see a doctor|сходить к врачу
P Is it serious?|Это серьёзно?; It's getting worse.|Становится хуже.; It won't go away.|Не проходит.; I'm worried about it.|Меня это беспокоит.; I need advice.|Мне нужен совет.
D P: I've had a cough for three weeks. Is it serious? | Я кашляю уже три недели. Это серьёзно?
D D: Three weeks is a long time. Is it getting worse? | Три недели — это долго. Становится хуже?
D P: A little. And I lose weight. | Немного. И я худею.
D D: We should do a chest X-ray. | Нужно сделать рентген грудной клетки.
D P: Today? | Сегодня?
D D: Yes, it's better to check now. | Да, лучше проверить сейчас.
T Wait or Go?
X Many small problems go away on their own: a cold, a small bruise, a short headache. But some signs mean you should see a doctor: symptoms that get worse, a cough longer than three weeks, losing weight without a reason, or a high fever for more than three days. Chest pain or trouble breathing is an emergency.
Q Which problem often goes away alone?|a cold|chest pain|trouble breathing|0
Q A cough longer than ... needs a doctor.|three weeks|one day|one hour|0
Q Chest pain is...|an emergency|normal|a cold|0
`};
