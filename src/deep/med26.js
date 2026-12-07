export default { id: 'med26', tr: 'med', e: '👩‍⚕️', t: 'Сестринское дело', lvl: 'B1', ai: 'a ward nurse', me: 'patient', my: 'P', roles: { N: 'Медсестра', P: 'Пациент', D: 'Врач' }, m: `
## Смена и обход | 🕖 | B1
W nurse|медсестра; ward|палата, отделение; shift|смена; handover|передача смены; round|обход; chart|карта пациента; bed|койка; call button|кнопка вызова
P I am your nurse today.|Сегодня я ваша медсестра.; Press the call button if you need me.|Нажмите кнопку вызова, если я нужна.; The doctor will see you on the round.|Врач осмотрит вас на обходе.; How did you sleep?|Как вы спали?; I will check on you in an hour.|Я загляну к вам через час.
D N: Good morning, I am Anna, your nurse today. | Доброе утро, я Анна, ваша медсестра сегодня.
D P: Good morning. | Доброе утро.
D N: If you need anything, press this button. | Если вам что-то понадобится, нажмите эту кнопку.
D P: Thank you. | Спасибо.
T A Nurse's Shift
X A nurse's shift starts with a handover, when the night nurse tells the day nurse about each patient. Then the nurse checks the patients, gives medicines, measures vital signs and writes notes in the chart. During the day the doctor does a round, and the nurse helps and explains the plan to the patient.
Q A shift starts with...|a handover|a party|a film|0
Q Nurses write...|notes in the chart|songs|menus|0
Q The call button is used to...|ask for help|open a window|play music|0

## Измерение показателей | 🩺 | B1
W vital signs|жизненные показатели; temperature|температура; pulse|пульс; blood pressure|артериальное давление; oxygen level|уровень кислорода; cuff|манжета; thermometer|термометр; breathing rate|частота дыхания
P I am going to check your blood pressure.|Я измерю вам давление.; Please roll up your sleeve.|Пожалуйста, закатайте рукав.; Your temperature is normal.|Ваша температура нормальная.; Stay still for a moment.|Не двигайтесь минуту.; Your oxygen level is ninety-six.|Уровень кислорода девяносто шесть.
D N: I will take your blood pressure now. | Сейчас я измерю ваше давление.
D P: Is it high? | Оно высокое?
D N: It is one hundred and forty over ninety. A bit high. | Сто сорок на девяносто. Немного высокое.
D P: Should I worry? | Мне беспокоиться?
T Vital Signs
X Vital signs show the basic condition of the body: temperature, pulse, blood pressure, breathing rate and oxygen level. Nurses measure them regularly and record the numbers. A change in the numbers is often the first warning of a problem, so a nurse should tell the doctor quickly.
Q Vital signs show...|basic body condition|the price|the mood of the nurse|0
Q Nurses measure them...|regularly|never|only at night|0
Q A change may be...|a warning|a gift|a joke|0

## Лекарства и уколы | 💉 | B1
W medication|лекарство; injection|укол; drip|капельница; tablet|таблетка; dose|доза; allergy|аллергия; name band|браслет с именем; check|проверять
P Please tell me your name and date of birth.|Назовите, пожалуйста, имя и дату рождения.; Are you allergic to any medicine?|У вас есть аллергия на лекарства?; This is for your pain.|Это от боли.; You will feel a small scratch.|Вы почувствуете лёгкий укол.; Take this tablet with water.|Примите эту таблетку с водой.
D N: Before I give the medicine, can you tell me your name? | Перед тем как дать лекарство, назовите ваше имя.
D P: John Smith, born in 1960. | Джон Смит, родился в 1960.
D N: Thank you. Any allergies? | Спасибо. Аллергии есть?
D P: Penicillin. | Пенициллин.
T Giving Medicine Safely
X Nurses follow the rule of the five rights: the right patient, the right drug, the right dose, the right route and the right time. They check the patient's name band and ask about allergies. If something is not clear, they ask a colleague or doctor. These steps prevent mistakes.
Q The right patient means...|checking identity|guessing|choosing the nearest bed|0
Q Nurses ask about...|allergies|holidays|music|0
Q If unsure, nurses...|ask a colleague|continue anyway|leave|0

## Забор крови и анализы | 🩸 | B1
W blood sample|образец крови; vein|вена; needle|игла; tourniquet|жгут; fasting|натощак; bruise|синяк; label|этикетка; lab|лаборатория
P I need to take some blood.|Мне нужно взять кровь.; Make a fist, please.|Сожмите кулак, пожалуйста.; You will feel a sharp pinch.|Вы почувствуете резкий укол.; Press on this cotton for a few minutes.|Прижмите эту вату на несколько минут.; The sample goes to the lab.|Образец идёт в лабораторию.
D N: Have you had anything to eat this morning? | Вы что-нибудь ели этим утром?
D P: No, I am fasting. | Нет, я голодаю.
D N: Good. Please give me your left arm. | Хорошо. Дайте, пожалуйста, левую руку.
D P: I do not like needles. | Я не люблю иглы.
T Taking Blood
X To take blood a nurse puts a tourniquet on the arm and finds a vein. She cleans the skin, inserts a needle and fills one or several tubes. Each tube is labelled with the patient's name. Afterwards she presses a piece of cotton on the place to stop bleeding. Some people feel dizzy, so they should sit.
Q A tourniquet...|makes the vein easier to see|cleans the skin|is a drug|0
Q Each tube is...|labelled|painted|eaten|0
Q After the test, press on...|the place|the head|the door|0

## Перевязки и раны | 🩹 | B1
W dressing|повязка; wound|рана; stitches|швы; sterile|стерильный; clean|очищать; swelling|отёк; discharge|выделения; healing|заживление
P I will change your dressing.|Я поменяю вам повязку.; The wound is healing well.|Рана хорошо заживает.; Keep it clean and dry.|Держите её чистой и сухой.; Stitches come out in ten days.|Швы снимут через десять дней.; Tell us if you see redness or discharge.|Сообщите, если увидите покраснение или выделения.
D N: I am going to look at your wound. | Я посмотрю вашу рану.
D P: Does it look bad? | Она выглядит плохо?
D N: No, it is clean and dry. | Нет, она чистая и сухая.
D P: When will the stitches come out? | Когда снимут швы?
T Wound Care
X Nurses clean wounds with sterile water or saline and cover them with a sterile dressing. They wash their hands and wear gloves to avoid infection. Signs of infection are redness, heat, swelling, pus and fever. The nurse explains to the patient how to protect the wound at home.
Q A dressing covers...|a wound|a door|a book|0
Q Nurses wear...|gloves|hats only|boots only|0
Q Signs of infection include...|redness and pus|a good mood|a long nap|0

## Гигиена и уход за пациентом | 🛁 | B1
W wash|мыть; bed bath|мытьё в постели; turn|поворачивать; pressure sore|пролежень; comfortable|удобный; mouth care|уход за полостью рта; towel|полотенце; privacy|приватность
P I will help you to wash.|Я помогу вам помыться.; I will pull the curtain for privacy.|Я задёрну занавеску для приватности.; Let me turn you onto your side.|Давайте я поверну вас на бок.; Are you comfortable?|Вам удобно?; We turn patients every two hours.|Мы поворачиваем пациентов каждые два часа.
D N: Would you like a wash this morning? | Хотите помыться этим утром?
D P: Yes, please, but I cannot stand. | Да, пожалуйста, но я не могу стоять.
D N: No problem, I will do a bed bath. | Не проблема, я сделаю мытьё в постели.
D P: Thank you, you are very kind. | Спасибо, вы очень добры.
T Basic Nursing Care
X Nurses help patients with washing, dressing, eating and moving. For patients in bed, they turn them every two hours to prevent pressure sores, which are painful wounds from lying in one position. They protect privacy and dignity: they close the curtain, explain each step and ask for permission.
Q Pressure sores come from...|lying in one position|running|singing|0
Q Nurses turn patients...|every two hours|every year|never|0
Q Nurses protect...|privacy and dignity|only the bed|only the floor|0

## Питание и вода в палате | 🍽️ | B1
W meal|приём пищи; diet|диета; tray|поднос; fluid chart|лист баланса жидкости; swallow|глотать; fasting|голод перед процедурой; thirsty|хотеть пить; soft food|мягкая пища
P Your lunch is here.|Ваш обед принесли.; Can you feed yourself?|Вы можете есть сами?; You are nil by mouth before surgery.|Перед операцией вам ничего нельзя есть и пить.; Try to drink more.|Постарайтесь пить больше.; Do you have trouble swallowing?|У вас трудности с глотанием?
D N: How was your lunch? | Как вам обед?
D P: I could not finish it. | Я не смог доесть.
D N: Do you feel nauseous? | Вас тошнит?
D P: A little. | Немного.
T Food and Fluids
X Good nutrition helps recovery, so nurses watch what patients eat and drink. They write down the amount in a fluid chart and help patients who cannot feed themselves. Some patients need special diets, such as low-salt or diabetic meals. Before an operation, a patient may be told not to eat or drink for several hours.
Q Nutrition helps...|recovery|noise|speed only|0
Q A fluid chart records...|how much the patient drinks|the weather|the doctor's name|0
Q Before surgery a patient may...|not eat or drink|run|dance|0

## Выписка и инструкции | 🚪 | B1
W discharge|выписка; instructions|инструкции; follow-up|повторный приём; appointment|запись; prescription|рецепт; rest|отдых; warning signs|тревожные признаки; leaflet|памятка
P You can go home today.|Сегодня вы можете идти домой.; Here is your discharge letter.|Вот ваша выписка.; Take these tablets twice a day.|Принимайте эти таблетки дважды в день.; Come back if the pain gets worse.|Приходите снова, если боль усилится.; Your follow-up is in two weeks.|Ваш повторный приём через две недели.
D N: The doctor says you can go home. | Врач говорит, что вы можете идти домой.
D P: That is great. What should I do at home? | Отлично. Что мне делать дома?
D N: Rest, take your medicine and come back for a check in two weeks. | Отдыхайте, принимайте лекарства и приходите на осмотр через две недели.
D P: And if I feel worse? | А если мне станет хуже?
T Going Home
X Before discharge the nurse explains how to take medicines, how to care for wounds and which signs mean danger. She gives written instructions and the date of the follow-up. The patient should repeat the main points to show understanding, and ask questions. Good discharge teaching reduces return to hospital.
Q Before discharge the nurse explains...|medicines and warning signs|prices only|jokes|0
Q The patient should...|ask questions|stay silent|run|0
Q Good teaching reduces...|return to hospital|sleep|walks|0

## Работа с врачом: доклад | 🗣️ | B2
W SBAR|SBAR (структура доклада); situation|ситуация; background|анамнез; assessment|оценка; recommendation|рекомендация; escalate|эскалировать; urgent|срочно; report|докладывать
P I am calling about Mr Brown in bed six.|Я звоню по поводу мистера Брауна, койка шесть.; His blood pressure has dropped.|Его давление упало.; I am concerned about his breathing.|Меня беспокоит его дыхание.; I need you to come and review him.|Мне нужно, чтобы вы пришли и осмотрели его.; Should I give oxygen?|Давать кислород?
D N: Doctor, I am calling about Mr Brown in bed six. His oxygen level is eighty-eight. | Доктор, я звоню по поводу мистера Брауна, койка шесть. Кислород восемьдесят восемь.
D D: What are his other signs? | Какие у него другие показатели?
D N: Pulse one hundred and ten, he is short of breath. | Пульс сто десять, одышка.
D D: Start oxygen and I will come now. | Начните кислород, я сейчас приду.
T Speaking to Doctors: SBAR
X SBAR is a simple structure for clear reports: Situation (what is happening), Background (the patient's history), Assessment (what you think is the problem) and Recommendation (what you need). Using the same pattern helps busy people to understand quickly and reduces mistakes, especially in an emergency.
Q SBAR starts with...|Situation|Recommendation|Goodbye|0
Q The last letter, R, means...|Recommendation|Rain|Red|0
Q SBAR helps to...|communicate clearly|run faster|paint|0

## Тревожный пациент | 😟 | B2
W anxious|тревожный; reassure|успокаивать; explain|объяснять; calm|спокойный; fear|страх; listen|слушать; breathe|дышать; stay with|быть рядом
P I understand that you are worried.|Я понимаю, что вы волнуетесь.; I will stay with you.|Я побуду с вами.; Take a slow deep breath.|Сделайте медленный глубокий вдох.; Let me explain what will happen.|Позвольте мне объяснить, что будет происходить.; You are in safe hands.|Вы в надёжных руках.
D P: I am scared about the operation. | Я боюсь операции.
D N: That is completely normal. What worries you most? | Это совершенно нормально. Что тревожит больше всего?
D P: That I will not wake up. | Что я не проснусь.
D N: The anaesthetist will watch you all the time. You will be safe. | Анестезиолог будет наблюдать за вами всё время. Вы будете в безопасности.
T Calming Patients
X Illness and hospitals make many people afraid. A good nurse listens, uses a calm voice and explains each step in simple words. Lack of information makes fear stronger. She uses open questions, shows empathy ("I understand this is hard") and stays near the patient during frightening moments.
Q Fear grows when...|there is no information|there is a clear plan|there is a friend|0
Q A good nurse...|listens|ignores|shouts|0
Q Empathy phrases include...|I understand this is hard|go away|be quiet|0

## Безопасность и инфекции | 🧼 | B2
W hand hygiene|гигиена рук; gloves|перчатки; mask|маска; isolation|изоляция; disinfect|дезинфицировать; sharps bin|контейнер для острых предметов; protective equipment|средства защиты; spread|распространять
P Please use the hand gel.|Пожалуйста, воспользуйтесь антисептиком.; Wash your hands before and after contact.|Мойте руки до и после контакта.; You need to stay in a single room.|Вам нужно находиться в отдельной палате.; Visitors must wear a mask.|Посетители должны носить маску.; Put needles in the sharps bin.|Иглы кладите в контейнер для острых предметов.
D N: Please use the gel when you enter the room. | Пожалуйста, используйте антисептик, когда входите в палату.
D P: Why is the patient alone in the room? | Почему пациент один в палате?
D N: He has an infection that can spread. | У него инфекция, которая может передаваться.
D P: Do I need a mask? | Мне нужна маска?
T Preventing Infection
X Hospitals use strict rules to stop the spread of germs. The most important is hand hygiene: wash hands or use gel before and after each patient. Staff wear gloves, masks and gowns when needed. Patients with a contagious illness may stay in isolation. Used needles go straight into a special bin.
Q The most important rule is...|hand hygiene|loud music|shorter hair|0
Q Isolation is for...|contagious patients|visitors|doctors|0
Q Used needles go...|into a special bin|on the floor|into a bag|0

## Ночная смена и экстренная ситуация | 🌙 | B2
W night shift|ночная смена; deteriorate|ухудшаться; rapid response|реагирование; crash cart|реанимационная тележка; alarm|сигнал тревоги; chest pain|боль в груди; collapse|упасть; call for help|звать на помощь
P The patient has collapsed.|Пациент упал.; Call the rapid response team!|Вызывайте реанимационную бригаду!; Bring the crash cart.|Несите реанимационную тележку.; He is not responding.|Он не реагирует.; I will start chest compressions.|Я начну непрямой массаж сердца.
D N: Help! Mr Green is unresponsive! | На помощь! Мистер Грин не реагирует!
D N: He is not breathing. Start compressions. | Он не дышит. Начинайте компрессии.
D D: Who is the team leader? | Кто руководитель бригады?
D N: I am. Pulse is absent. | Я. Пульса нет.
T Emergency on the Ward
X When a patient suddenly deteriorates, the nurse must act fast. She calls for help, checks airway, breathing and circulation, and starts CPR if needed. Hospitals have a rapid response team and a crash cart with equipment. Clear short commands and a named leader keep the team organised in a crisis.
Q In an emergency the nurse first...|calls for help|leaves|sleeps|0
Q The crash cart holds...|emergency equipment|food|toys|0
Q A named leader keeps...|the team organised|silence|noise|0
`};
