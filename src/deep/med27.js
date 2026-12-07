export default { id: 'med27', tr: 'med', e: '🔪', t: 'Хирургия и операционная', lvl: 'B2', ai: 'a surgeon', me: 'patient', my: 'P', roles: { D: 'Хирург', P: 'Пациент', N: 'Медсестра' }, m: `
## Решение об операции | 🤔 | B1
W surgery|операция; surgeon|хирург; operation|операция; benefit|польза; risk|риск; alternative|альтернатива; recovery|восстановление; waiting list|очередь
P You need an operation.|Вам нужна операция.; There are some risks.|Есть некоторые риски.; Are there alternatives to surgery?|Есть альтернативы операции?; The recovery takes six weeks.|Восстановление занимает шесть недель.; You are on the waiting list.|Вы в очереди на операцию.
D D: I recommend surgery to remove your gallbladder. | Я рекомендую операцию по удалению желчного пузыря.
D P: Is it really necessary? | Это действительно необходимо?
D D: Yes, the stones keep causing pain and infection. | Да, камни продолжают вызывать боль и воспаление.
D P: What are the risks? | Какие риски?
T Deciding on Surgery
X Before surgery the surgeon explains the benefits, the risks and the alternatives. The patient has the right to ask questions, to take time and to say no. Every operation has some risk, such as bleeding, infection or a reaction to the anaesthetic. The surgeon recommends an operation only when the benefits are greater than the risks.
Q Before surgery the surgeon explains...|benefits and risks|the weather|prices only|0
Q The patient has the right to...|say no|run away|sleep|0
Q A risk is...|a possible problem|a certain cure|a gift|0

## Информированное согласие | ✍️ | B2
W consent form|форма согласия; sign|подписывать; explain|объяснять; understand|понимать; withdraw|отозвать; complication|осложнение; witness|свидетель; procedure|процедура
P Please read and sign this form.|Прочитайте и подпишите эту форму.; Do you understand the procedure?|Вы понимаете процедуру?; You can change your mind at any time.|Вы можете передумать в любой момент.; We explained the possible complications.|Мы объяснили возможные осложнения.; Do you have any questions before you sign?|Есть ли вопросы перед подписью?
D D: This form says that I explained the operation to you. | Эта форма говорит, что я объяснил вам операцию.
D P: Can I take it home to read? | Можно мне взять её домой, чтобы прочитать?
D D: Of course. We can also discuss it with your family. | Конечно. Можем также обсудить с вашей семьёй.
D P: Thank you. | Спасибо.
T Informed Consent
X Informed consent means that the patient agrees to a treatment after receiving clear information. The doctor describes the procedure, the risks, the alternatives and what happens if nothing is done. The patient must understand and agree freely. The signature is only a record; the most important part is the conversation.
Q Informed consent requires...|clear information|a secret|silence|0
Q The patient must agree...|freely|by force|by accident|0
Q The most important part is...|the conversation|the pen|the paper size|0

## Подготовка к операции | 📋 | B1
W fast|не есть, голодать; pre-op|предоперационный; shave|брить; gown|халат; jewellery|украшения; anaesthetist|анестезиолог; blood test|анализ крови; empty bladder|опорожнить мочевой пузырь
P Do not eat or drink after midnight.|Не ешьте и не пейте после полуночи.; Remove all jewellery.|Снимите все украшения.; Please put on this gown.|Наденьте, пожалуйста, этот халат.; The anaesthetist will see you before surgery.|Анестезиолог придёт к вам перед операцией.; Tell us about all your medicines.|Расскажите нам обо всех лекарствах.
D N: When did you last eat? | Когда вы в последний раз ели?
D P: Last night at seven. | Вчера в семь вечера.
D N: Good. Any jewellery or false teeth? | Хорошо. Украшения или съёмные зубы есть?
D P: Only my ring. | Только кольцо.
T Before the Operation
X Patients must follow instructions before an operation. They stop eating and drinking for several hours, because food in the stomach can be dangerous during anaesthesia. They remove jewellery, wear a gown and may take a shower with special soap. The nurse checks the name band, allergies and the consent form.
Q Patients stop eating because...|food in the stomach is dangerous|food is expensive|food is red|0
Q They remove...|jewellery|their skin|their name|0
Q The nurse checks...|the consent form|the weather|the radio|0

## Анестезия | 😴 | B2
W general anaesthetic|общий наркоз; local anaesthetic|местная анестезия; spinal|спинальная; sedation|седация; drowsy|сонный; wake up|просыпаться; mask|маска; monitor|монитор
P You will be asleep during the operation.|Вы будете спать во время операции.; You will not feel anything.|Вы ничего не почувствуете.; Count back from ten.|Считайте от десяти назад.; You may feel sick when you wake up.|Вас может тошнить, когда проснётесь.; We will monitor you all the time.|Мы будем наблюдать за вами постоянно.
D D: I am the anaesthetist. Have you had an anaesthetic before? | Я анестезиолог. Вам раньше делали наркоз?
D P: Yes, once, with no problems. | Да, один раз, без проблем.
D D: Any allergies or loose teeth? | Аллергии или шатающиеся зубы?
D P: None. | Нет.
T Types of Anaesthesia
X There are three main types. A local anaesthetic numbs a small area, and the patient stays awake. A spinal or epidural blocks the lower body. A general anaesthetic puts the patient into a deep sleep. The anaesthetist watches breathing, heart rate and blood pressure all the time and wakes the patient at the end.
Q A local anaesthetic numbs...|a small area|the whole world|the sun|0
Q A general anaesthetic gives...|deep sleep|a pill for hair|speech|0
Q The anaesthetist watches...|breathing and heart rate|the clock|the menu|0

## В операционной | 🏥 | B2
W operating theatre|операционная; scalpel|скальпель; scissors|ножницы; forceps|пинцет; suture|шов; sterile|стерильный; gloves|перчатки; instrument|инструмент
P Scalpel, please.|Скальпель, пожалуйста.; Pass me the forceps.|Передайте мне пинцет.; Swab count is correct.|Счёт салфеток верный.; Let us start the procedure.|Начинаем процедуру.; Keep the field sterile.|Сохраняйте поле стерильным.
D D: Time out. Patient name and procedure? | Тайм-аут. Имя пациента и процедура?
D N: John Smith, laparoscopic cholecystectomy. | Джон Смит, лапароскопическая холецистэктомия.
D D: Allergies? | Аллергии?
D N: None known. | Не известны.
T The Theatre Team
X An operation is teamwork. The surgeon, the assistant, the scrub nurse, the anaesthetist and the circulating nurse each have a role. Before the first cut, the team does a "time out": they confirm the patient's name, the planned procedure and the side of the body. Counting instruments and swabs at the end prevents anything from being left inside.
Q A "time out" confirms...|name and procedure|lunch|music|0
Q An operation is...|teamwork|solo work|a game|0
Q At the end the team counts...|instruments and swabs|coins|cars|0

## Аппендицит и срочная операция | 🚑 | B2
W appendicitis|аппендицит; abdominal pain|боль в животе; right lower|правый нижний; rebound tenderness|симптом Щёткина; appendix|аппендикс; keyhole surgery|лапароскопия; peritonitis|перитонит; rupture|разрыв
P The pain started around the navel.|Боль началась вокруг пупка.; Now it is in the right lower abdomen.|Теперь она в правом нижнем отделе живота.; Does it hurt when I press and release?|Больно, когда я надавливаю и отпускаю?; We must operate today.|Нужно оперировать сегодня.; The appendix may burst.|Аппендикс может лопнуть.
D P: I have a terrible pain in my stomach, and I vomited. | У меня ужасная боль в животе, и меня вырвало.
D D: Where exactly does it hurt? | Где именно болит?
D P: Here, on the right, low down. | Вот здесь, справа, внизу.
D D: It looks like appendicitis. We need to operate soon. | Похоже на аппендицит. Нужно скоро оперировать.
T Appendicitis
X Appendicitis is inflammation of the appendix. Typical pain starts near the navel and moves to the right lower abdomen, with nausea, fever and loss of appetite. If the appendix bursts, infection spreads in the abdomen, which is dangerous. The treatment is an operation to remove it, often by keyhole surgery.
Q Pain moves to...|the right lower abdomen|the head|the foot|0
Q A burst appendix is...|dangerous|funny|healthy|0
Q Treatment is usually...|an operation|a song|a holiday|0

## Грыжа и малая хирургия | 🧵 | B2
W hernia|грыжа; bulge|выпячивание; groin|пах; cough|кашель; day surgery|операция в один день; mesh|сетка; lift|поднимать; strain|напрягаться
P I have a bulge in my groin.|У меня выпячивание в паху.; It gets bigger when I cough.|Оно увеличивается, когда я кашляю.; Avoid heavy lifting for four weeks.|Избегайте поднятия тяжестей четыре недели.; You can go home the same day.|Вы сможете уйти домой в тот же день.; A mesh strengthens the wall.|Сетка укрепляет стенку.
D D: Let me examine the bulge. Please cough. | Давайте осмотрим выпячивание. Покашляйте.
D P: It gets bigger, right? | Оно увеличивается, да?
D D: Yes, that is a hernia. Surgery will repair it. | Да, это грыжа. Операция устранит её.
D P: Will I stay in hospital? | Я останусь в больнице?
T Hernia
X A hernia happens when part of the intestine pushes through a weak place in the muscle wall, often in the groin. It forms a soft bulge that grows with coughing or lifting. Hernias do not heal alone. Surgery repairs the wall, often with a mesh, and many patients go home the same day.
Q A hernia is...|a bulge through a weak wall|a kind of rash|a medicine|0
Q It grows when you...|cough or lift|sleep|sing|0
Q Hernias...|do not heal alone|always disappear|are food|0

## Лапароскопия | 🔭 | B2
W laparoscopy|лапароскопия; camera|камера; small cut|небольшой разрез; scar|шрам; gas|газ; screen|экран; recovery|восстановление; keyhole|замочная скважина
P It is keyhole surgery.|Это лапароскопическая операция.; We make three small cuts.|Мы делаем три маленьких разреза.; You will have less pain.|У вас будет меньше боли.; You will recover faster.|Вы восстановитесь быстрее.; The scars will be small.|Шрамы будут маленькими.
D P: Will you make a big cut? | Вы сделаете большой разрез?
D D: No, only three or four small ones. We use a camera. | Нет, только три-четыре маленьких. Мы используем камеру.
D P: Is it better than open surgery? | Это лучше, чем открытая операция?
D D: Usually yes, recovery is faster. | Обычно да, восстановление быстрее.
T Keyhole Surgery
X In laparoscopic surgery the surgeon makes small cuts and inserts a thin camera and special instruments. The abdomen is filled with gas to make space. The surgeon watches a screen and operates through the small holes. Patients have less pain, smaller scars and a shorter stay than after open surgery.
Q Laparoscopy uses...|a camera|a hammer|a ladder|0
Q The abdomen is filled with...|gas|water|sand|0
Q Patients recover...|faster|never|only in winter|0

## После операции | 🛏️ | B1
W painkiller|обезболивающее; wound|рана; drain|дренаж; mobilise|вставать, двигаться; bowel|кишечник; clot|тромб; breathing exercise|дыхательное упражнение; stitches|швы
P How is your pain?|Какая у вас боль?; Try to sit up and walk a little.|Попробуйте сесть и немного походить.; Do the breathing exercises.|Делайте дыхательные упражнения.; The drain will be removed tomorrow.|Дренаж уберут завтра.; Tell us if the pain gets worse.|Скажите, если боль усилится.
D N: How are you feeling after the operation? | Как вы себя чувствуете после операции?
D P: Sore, but OK. | Больно, но терпимо.
D N: On a scale of one to ten, how is the pain? | По шкале от одного до десяти, какая боль?
D P: About four. | Около четырёх.
T Recovery After Surgery
X After an operation the patient wakes in the recovery room, where nurses check vital signs and pain. In the following hours the team gives painkillers, fluids and encourages early movement. Getting out of bed soon prevents blood clots and chest infections. Deep breathing exercises help the lungs.
Q Early movement prevents...|blood clots|haircuts|rain|0
Q Nurses check...|vital signs and pain|only clothes|only food|0
Q Breathing exercises help...|the lungs|the eyes|the shoes|0

## Осложнения | ⚠️ | B2
W complication|осложнение; infection|инфекция; bleeding|кровотечение; fever|температура; redness|покраснение; pus|гной; return to theatre|повторная операция; urgent|срочный
P The wound is red and hot.|Рана красная и горячая.; You have a fever.|У вас температура.; There is pus coming out.|Выделяется гной.; We need to take you back to theatre.|Нужно вернуть вас в операционную.; This is an urgent problem.|Это срочная проблема.
D N: Doctor, Mrs Black has a fever and her wound is red. | Доктор, у миссис Блэк температура и красная рана.
D D: Is there any discharge? | Есть выделения?
D N: Yes, some pus. | Да, немного гноя.
D D: She needs antibiotics and a wound check. | Ей нужны антибиотики и осмотр раны.
T Complications
X All surgery has risks. The most common complications are infection of the wound, bleeding, and blood clots in the legs. Signs are fever, red and painful skin, pus and swelling. Patients should know when to call the hospital. Quick action often prevents serious harm.
Q A wound infection may cause...|redness and pus|a new hat|a nap|0
Q Patients should know...|when to call|nothing|only the date|0
Q Quick action...|prevents harm|causes harm|is forbidden|0

## Реабилитация после операции | 🏃 | B2
W physiotherapy|физиотерапия; exercise|упражнение; gradual|постепенный; return to work|возвращение к работе; lifting|поднятие тяжестей; driving|вождение; stairs|лестница; progress|прогресс
P You can return to work in two weeks.|Вы сможете вернуться к работе через две недели.; Do not drive for a week.|Не водите неделю.; Increase your walks gradually.|Постепенно увеличивайте прогулки.; The physiotherapist will teach you exercises.|Физиотерапевт научит вас упражнениям.; You are making good progress.|Вы хорошо поправляетесь.
D P: When can I go back to normal life? | Когда я могу вернуться к нормальной жизни?
D D: Light activity from the second week, heavy work after six weeks. | Лёгкая активность со второй недели, тяжёлая работа через шесть недель.
D P: And driving? | А вождение?
D D: When you can brake without pain, usually after a week. | Когда сможете тормозить без боли, обычно через неделю.
T Getting Back to Normal
X Recovery is gradual. A physiotherapist teaches safe movements to restore strength. Patients should walk every day and slowly increase activity, but avoid heavy lifting until the surgeon allows it. Good sleep, nutrition and follow-up visits help the wound to heal. Everybody recovers at a different speed.
Q Recovery is...|gradual|instant|forbidden|0
Q Avoid heavy lifting until...|the surgeon allows|you want|Monday|0
Q Everybody recovers...|at a different speed|at the same minute|never|0

## Хирургический словарь | 📚 | B2
W incision|разрез; excision|иссечение; resection|резекция; ectomy|удаление (суффикс); otomy|вскрытие (суффикс); plasty|пластика (суффикс); scopy|осмотр (суффикс); anastomosis|анастомоз
P Appendectomy means removal of the appendix.|Аппендэктомия — это удаление аппендикса.; Gastroscopy means looking into the stomach.|Гастроскопия — осмотр желудка.; The surgeon made an incision.|Хирург сделал разрез.; Part of the bowel was resected.|Часть кишки была резецирована.; Plastic surgery repairs or reshapes tissue.|Пластическая хирургия восстанавливает или изменяет ткани.
D D: We will do a colectomy. | Мы сделаем колэктомию.
D P: What does that mean? | Что это значит?
D D: It means removing part of the colon, the large bowel. | Это значит удаление части толстой кишки.
D P: Thank you for explaining. | Спасибо, что объяснили.
T Surgical Words
X Many surgical words are built from simple parts. The ending -ectomy means removal, so tonsillectomy is removal of the tonsils. The ending -otomy means cutting open, -plasty means repair and -scopy means looking inside. Knowing these parts helps you understand a new word without a dictionary.
Q -ectomy means...|removal|repair|looking|0
Q -scopy means...|looking inside|cutting|sleeping|0
Q Knowing word parts helps...|understand new words|bake|fly|0
`};
