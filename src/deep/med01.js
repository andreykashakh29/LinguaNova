export default { id: 'med01', tr: 'med', e: '🧍', t: 'Тело человека', lvl: 'A1', ai: 'a friendly family doctor', me: 'patient', my: 'P', m: `
## Голова и лицо | 🙂 | A1
W head|голова; face|лицо; eye|глаз; ear|ухо; nose|нос; mouth|рот; tooth|зуб; lip|губа; cheek|щека; forehead|лоб
P My head hurts.|У меня болит голова.; My eye is red.|У меня красный глаз.; I have a toothache.|У меня болит зуб.; My ear hurts.|У меня болит ухо.; My lips are dry.|У меня сухие губы.
D D: Hello! What's the matter? | Здравствуйте! Что случилось?
D P: My left eye is red and it hurts. | Мой левый глаз красный и болит.
D D: Since when? | С какого времени?
D P: Since yesterday morning. | Со вчерашнего утра.
D D: Let me look. Please look up. | Дайте посмотрю. Посмотрите вверх.
D P: Okay. Is it bad? | Хорошо. Это серьёзно?
T The Face
X Your face has two eyes, two ears, one nose and one mouth. We see with our eyes and hear with our ears. We smell with the nose. We eat and speak with the mouth. Inside the mouth there are teeth and a tongue. The forehead is above the eyes. The cheeks are under the eyes.
Q Where is the forehead?|above the eyes|under the nose|in the mouth|0
Q What do we hear with?|the nose|the ears|the teeth|1
Q What is inside the mouth?|cheeks|teeth and a tongue|eyes|1

## Руки и ноги | 🦵 | A1
W arm|рука (вся); hand|кисть руки; finger|палец руки; leg|нога; foot|ступня; toe|палец ноги; knee|колено; elbow|локоть; wrist|запястье; ankle|лодыжка
P I hurt my hand.|Я повредил руку.; My knee hurts when I walk.|Колено болит, когда я хожу.; I can't move my finger.|Я не могу двигать пальцем.; My ankle is swollen.|Лодыжка опухла.; I fell on my arm.|Я упал на руку.
D D: What happened to your foot? | Что случилось с вашей ногой?
D P: I fell on the stairs. | Я упал на лестнице.
D D: Can you stand on it? | Можете на неё встать?
D P: A little, but my ankle hurts. | Немного, но лодыжка болит.
D D: It is swollen. We need an X-ray. | Она опухла. Нужен рентген.
D P: Okay. Is it broken? | Хорошо. Это перелом?
T Hands and Feet
X We have two arms and two legs. At the end of each arm there is a hand with five fingers. At the end of each leg there is a foot with five toes. The knee is in the middle of the leg. The elbow is in the middle of the arm. The wrist connects the hand and the arm.
Q How many fingers are on one hand?|four|five|ten|1
Q Where is the knee?|in the middle of the leg|in the arm|in the foot|0
Q What connects the hand and the arm?|the ankle|the wrist|the toe|1

## Туловище | 🫁 | A1
W body|тело; chest|грудь; stomach|живот; back|спина; shoulder|плечо; neck|шея; hip|бедро (таз); waist|талия; side|бок; belly button|пупок
P My back hurts.|У меня болит спина.; I have a pain in my chest.|У меня боль в груди.; My stomach hurts.|У меня болит живот.; My neck is stiff.|У меня затекла шея.; The pain is on the right side.|Боль справа.
D D: Where is the pain? | Где боль?
D P: Here, in my lower back. | Здесь, в пояснице.
D D: Does it go down your leg? | Отдаёт в ногу?
D P: No, it stays in my back. | Нет, только в спине.
D D: Did you lift something heavy? | Вы поднимали что-то тяжёлое?
D P: Yes, a big box yesterday. | Да, большую коробку вчера.
T The Trunk of the Body
X The middle part of the body is called the trunk. At the top is the neck. Below the neck are the shoulders and the chest. The stomach is in the front, and the back is behind. Many people have back pain because they sit too much or lift heavy things the wrong way.
Q What is the middle part of the body called?|the trunk|the head|the leg|0
Q Why do many people have back pain?|they eat too much|they sit too much|they sleep well|1
Q What is behind the stomach?|the chest|the back|the neck|1

## Внутренние органы | 🫀 | A1
W heart|сердце; lungs|лёгкие; liver|печень; kidney|почка; brain|мозг; blood|кровь; bone|кость; muscle|мышца; organ|орган; skin|кожа
P The heart pumps blood.|Сердце качает кровь.; We breathe with our lungs.|Мы дышим лёгкими.; The brain controls the body.|Мозг управляет телом.; My muscles are sore.|У меня болят мышцы.; Skin is the biggest organ.|Кожа — самый большой орган.
D P: Doctor, what does the liver do? | Доктор, что делает печень?
D D: It cleans the blood and helps digestion. | Очищает кровь и помогает пищеварению.
D P: And the kidneys? | А почки?
D D: They clean the blood too and make urine. | Тоже очищают кровь и вырабатывают мочу.
D P: How many kidneys do we have? | Сколько у нас почек?
D D: Two. One on each side of the back. | Две. По одной с каждой стороны спины.
T Organs Inside Us
X Inside the body there are many organs. The heart pumps blood all day and all night. The lungs bring air into the body. The liver and the kidneys clean the blood. The brain is in the head and controls everything. Bones make the body strong, and muscles help us move.
Q What does the heart do?|pumps blood|cleans the air|makes bones|0
Q Where is the brain?|in the chest|in the head|in the back|1
Q What helps us move?|muscles|kidneys|skin|0

## Как вы себя чувствуете? | 😊 | A1
W feel|чувствовать (себя); well|хорошо (о здоровье); ill|больной; tired|уставший; hot|жарко; cold|холодно; hungry|голодный; thirsty|хочу пить; better|лучше; worse|хуже
P How are you feeling?|Как вы себя чувствуете?; I feel ill.|Я болен / мне плохо.; I feel better today.|Сегодня мне лучше.; I feel worse.|Мне хуже.; I'm very tired.|Я очень устал.
D D: Good morning! How are you feeling today? | Доброе утро! Как вы сегодня?
D P: A little better, thank you. | Немного лучше, спасибо.
D D: Did you sleep well? | Хорошо спали?
D P: Not really. I felt hot at night. | Не очень. Ночью было жарко.
D D: Are you hungry? | Есть хотите?
D P: No, but I'm very thirsty. | Нет, но очень хочу пить.
T Better or Worse?
X Doctors often ask: "How do you feel?" You can say "I feel well" or "I feel ill". If you are getting healthy, say "I feel better". If you are more ill, say "I feel worse". It is important to drink water when you are ill, especially if you feel hot.
Q What do you say if you are getting healthy?|I feel worse|I feel better|I feel hungry|1
Q What is important when you are ill?|to drink water|to run|to eat sweets|0
Q "I feel worse" means...|I am more ill|I am healthy|I am hungry|0

## Где болит? | 📍 | A1
W hurt|болеть; pain|боль; here|здесь; there|там; left|левый; right|правый; top|верх; bottom|низ; front|перед; inside|внутри
P Where does it hurt?|Где болит?; It hurts here.|Болит здесь.; On the left.|Слева.; It hurts inside.|Болит внутри.; Show me, please.|Покажите, пожалуйста.
D D: Where does it hurt? Show me, please. | Где болит? Покажите, пожалуйста.
D P: Here, at the bottom of my stomach. | Здесь, внизу живота.
D D: On the left or on the right? | Слева или справа?
D P: On the right. | Справа.
D D: Does it hurt when I press here? | Больно, когда я нажимаю здесь?
D P: Yes! It hurts a lot. | Да! Очень больно.
T Show the Doctor
X When you visit a doctor in another country, you may not know all the words. That's okay. You can point and say "It hurts here." Use simple words: left, right, top, bottom, front, back. The doctor will understand you and ask more questions.
Q What can you do if you don't know the words?|point and say "It hurts here"|go home|stay quiet|0
Q Which words are useful?|left, right, top, bottom|red, blue, green|one, two, three|0
Q "It hurts a lot" means...|a strong pain|no pain|a little pain|0

## Части тела: сравнение | 📏 | A1
W big|большой; small|маленький; long|длинный; short|короткий; strong|сильный; weak|слабый; thin|худой; heavy|тяжёлый; tall|высокий; healthy|здоровый
P My arm feels weak.|Рука слабая.; I am 180 centimetres tall.|Мой рост 180 см.; I weigh 75 kilos.|Я вешу 75 кг.; I'm healthy.|Я здоров.; This leg is shorter.|Эта нога короче.
D N: How tall are you? | Какой у вас рост?
D P: I'm one metre seventy-five. | Метр семьдесят пять.
D N: And how much do you weigh? | А сколько вы весите?
D P: About seventy kilos. | Около семидесяти килограммов.
D N: Please stand on the scales. | Встаньте на весы, пожалуйста.
D P: Okay. Is my weight normal? | Хорошо. Мой вес нормальный?
R N=Медсестра; ai=a friendly nurse
T Height and Weight
X At the doctor's office, a nurse often measures your height and weight. Height is how tall you are. Weight is how heavy you are. In Europe, people use centimetres and kilograms. In the USA and Britain, people often use feet, inches and pounds. One kilo is about two pounds.
Q Who often measures your height?|a nurse|a pharmacist|a driver|0
Q One kilo is about...|two pounds|ten pounds|one inch|0
Q Weight is...|how heavy you are|how tall you are|how old you are|0

## Пять чувств | 👂 | A1
W see|видеть; hear|слышать; smell|чувствовать запах; taste|вкус / пробовать; touch|осязание / трогать; sense|чувство; blind|слепой; deaf|глухой; glasses|очки; hearing aid|слуховой аппарат
P I can't see well.|Я плохо вижу.; I can't hear you.|Я вас не слышу.; I can't smell anything.|Я не чувствую запахов.; Food has no taste.|У еды нет вкуса.; I wear glasses.|Я ношу очки.
D P: Doctor, I can't smell or taste anything. | Доктор, я не чувствую ни запахов, ни вкуса.
D D: Do you have a cold? | У вас простуда?
D P: Yes, I have a runny nose. | Да, у меня насморк.
D D: That's normal with a cold. | При простуде это нормально.
D P: Will it come back? | Это вернётся?
D D: Yes, in a week or two. | Да, через неделю-две.
T Our Five Senses
X People have five senses: sight, hearing, smell, taste and touch. We see with the eyes, hear with the ears, smell with the nose, taste with the tongue and feel with the skin. Some people are blind or deaf. Glasses help people see, and hearing aids help people hear better.
Q How many senses do we have?|three|five|seven|1
Q What helps people hear better?|glasses|a hearing aid|a scale|1
Q We taste with...|the tongue|the skin|the ears|0

## Цифры и время у врача | 🔢 | A1
W hour|час; day|день; week|неделя; month|месяц; ago|назад; since|с (какого-то времени); every|каждый; once|один раз; twice|дважды; times a day|раз в день
P Since Monday.|С понедельника.; Two days ago.|Два дня назад.; Three times a day.|Три раза в день.; For a week.|В течение недели.; Every morning.|Каждое утро.
D D: When did the pain start? | Когда началась боль?
D P: Three days ago. | Три дня назад.
D D: Is it there all the time? | Она постоянная?
D P: No, twice a day, for about an hour. | Нет, два раза в день, примерно час.
D D: Does it come in the morning or evening? | Утром или вечером?
D P: Every evening after dinner. | Каждый вечер после ужина.
T Time Words
X Doctors need to know when your problem started. Use "ago" for the past: "two days ago". Use "since" with a start point: "since Monday". Use "for" with a period: "for a week". For medicine, we say "once a day", "twice a day" or "three times a day".
Q Which is correct?|two days ago|since two days|for Monday|0
Q How do we say 2 times a day?|once a day|twice a day|every day|1
Q "Since Monday" shows...|a start point|a period|the future|0

## Мой организм: повторение | 🔁 | A1
W body part|часть тела; healthy|здоровый; sick|больной; check|проверять; doctor|врач; nurse|медсестра; patient|пациент; hospital|больница; clinic|клиника; appointment|приём (запись)
P I need a doctor.|Мне нужен врач.; Is there a clinic near here?|Здесь рядом есть клиника?; I have an appointment.|У меня запись.; Please check my heart.|Проверьте моё сердце, пожалуйста.; I'm a patient here.|Я здесь пациент.
D P: Excuse me, is there a clinic near here? | Извините, здесь рядом есть клиника?
D R: Yes, on Green Street. | Да, на Грин-стрит.
D P: Do I need an appointment? | Нужна запись?
D R: Yes, but they can see you today. | Да, но вас могут принять сегодня.
D P: Great. What time? | Отлично. Во сколько?
D R: At three o'clock. | В три часа.
R R=Администратор отеля; ai=a hotel receptionist
T Finding a Doctor
X When you travel, you may need a doctor. Ask at the hotel: "Is there a clinic near here?" A clinic is smaller than a hospital. Usually you need an appointment. In an emergency, go to the hospital. Always take your passport and insurance with you.
Q Which is smaller?|a clinic|a hospital|they are the same|0
Q What should you take to the doctor?|passport and insurance|a camera|a map|0
Q Where do you go in an emergency?|to the hospital|to the hotel|to a shop|0

## Внешность и описание | 🧑 | A1
W hair|волосы; skin colour|цвет кожи; scar|шрам; spot|пятно, прыщ; mole|родинка; bruise|синяк; pale|бледный; red|красный; yellow|жёлтый; blue|синий
P I have a bruise on my leg.|У меня синяк на ноге.; This mole is new.|Эта родинка новая.; You look pale.|Вы бледный.; My skin is red here.|Кожа здесь красная.; I have a scar from an operation.|У меня шрам от операции.
D P: Doctor, can you look at this mole? | Доктор, посмотрите эту родинку?
D D: Of course. Is it new? | Конечно. Она новая?
D P: I think so. It's bigger now. | Думаю, да. Сейчас она больше.
D D: Does it itch or bleed? | Чешется или кровоточит?
D P: No, but the colour is dark. | Нет, но цвет тёмный.
D D: Let's check it with a special lamp. | Проверим специальной лампой.
T Watch Your Skin
X Skin can tell us a lot about health. Pale skin may mean you are tired or ill. Yellow skin can be a sign of liver problems. A bruise is blue or purple after you hit something. If a mole changes its size or colour, show it to a doctor.
Q Yellow skin can be a sign of...|liver problems|good health|a cold|0
Q What colour is a bruise?|blue or purple|yellow|white|0
Q When should you show a mole to a doctor?|if it changes|never|only in summer|0

## Мини-тест: тело | ✅ | A1
W front|перед; behind|за, позади; above|над; below|под; between|между; near|рядом; upper|верхний; lower|нижний; both|оба; part|часть
P The pain is between my shoulders.|Боль между лопатками.; It's below my knee.|Ниже колена.; Both legs hurt.|Болят обе ноги.; In the upper part.|В верхней части.; Near my ear.|Рядом с ухом.
D D: Describe the pain, please. | Опишите боль, пожалуйста.
D P: It's between my shoulders, in the upper back. | Между лопатками, в верхней части спины.
D D: Is it on one side or both sides? | С одной стороны или с обеих?
D P: Both sides. | С обеих.
D D: Do you work at a computer? | Вы работаете за компьютером?
D P: Yes, eight hours a day. | Да, восемь часов в день.
T Words for Places
X To describe where pain is, use place words. "Above" means higher, "below" means lower. "Between" is in the middle of two things. "Upper back" is near the shoulders and "lower back" is near the waist. These small words help the doctor find the problem fast.
Q "Below" means...|lower|higher|in the middle|0
Q Where is the lower back?|near the waist|near the neck|in the head|0
Q "Between" means...|in the middle of two things|on top|outside|0
`};
