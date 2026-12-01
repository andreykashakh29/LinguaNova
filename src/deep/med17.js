export default { id: 'med17', tr: 'med', e: '🏨', t: 'В больнице', lvl: 'B1', ai: 'a hospital nurse or doctor', me: 'patient', my: 'P', m: `
## Приёмное отделение | 🚨 | B1
W A&E / ER|приёмное отделение; triage|сортировка; waiting time|время ожидания; priority|приоритет; minor injuries|лёгкие травмы; cubicle|бокс; assess|оценить; on call|дежурный; admit|госпитализировать; discharge|выписать
P How long is the wait?|Сколько ждать?; I've been waiting for three hours.|Я жду уже три часа.; Why are they going before me?|Почему они идут раньше меня?; Will I be admitted?|Меня госпитализируют?; Can I go home today?|Можно сегодня домой?
D N: I'm the triage nurse. What brings you in? | Я сортировочная медсестра. Что случилось?
D P: I cut my hand on a knife. It won't stop bleeding. | Порезал руку ножом. Кровь не останавливается.
D N: Let me look. You'll need stitches, but it's not urgent. | Покажите. Понадобятся швы, но это не срочно.
D P: How long will I wait? | Сколько ждать?
D N: About two hours. More urgent patients are seen first. | Около двух часов. Более срочных пациентов принимают первыми.
D P: I understand. Thank you. | Понятно. Спасибо.
R N=Медсестра; ai=a triage nurse in A&E
T How A&E Works
X In the emergency department, patients are not seen in order of arrival. A triage nurse quickly assesses everyone and gives a priority: life-threatening problems first, minor injuries later. That's why waiting times can be long. After assessment, patients are either treated and discharged, or admitted to a hospital ward.
Q Patients are seen...|by priority|by arrival time|alphabetically|0
Q Who assesses patients first?|a triage nurse|a cleaner|the patient|0
Q "Admitted" means...|staying in a ward|going home|leaving|0

## Палата и персонал | 🛏️ | B1
W ward|палата, отделение; bed|кровать; call button|кнопка вызова; nurse|медсестра; consultant|заведующий/старший врач; junior doctor|младший врач; ward round|обход; visiting hours|часы посещения; meals|питание; gown|больничная рубашка
P Where's the call button?|Где кнопка вызова?; When is the ward round?|Когда обход?; What are the visiting hours?|Какие часы посещения?; Can I have another pillow?|Можно ещё подушку?; Who is my consultant?|Кто мой лечащий врач?
D N: Welcome to Ward 7. This is your bed. | Добро пожаловать в отделение 7. Вот ваша кровать.
D P: Thank you. When will I see the doctor? | Спасибо. Когда я увижу врача?
D N: The ward round is at nine tomorrow morning. | Обход завтра в девять утра.
D P: Can my family visit? | Семья может навещать?
D N: Yes, from two to eight. Press this button if you need anything. | Да, с двух до восьми. Нажмите эту кнопку, если что-то понадобится.
D P: Great, thanks. | Отлично, спасибо.
R N=Медсестра; ai=a ward nurse
T Life on a Ward
X A hospital ward has many staff. The consultant is the senior doctor responsible for your care; junior doctors work in their team. Nurses look after you day and night. Every morning there is a ward round, when doctors review each patient. Write your questions down before the ward round so you don't forget them.
Q The senior doctor is the...|consultant|nurse|porter|0
Q When do doctors review patients?|on the ward round|at midnight|never|0
Q A good tip is to...|write questions before the round|sleep during the round|leave the ward|0

## Перед операцией | 🔪 | B1
W operation|операция; surgery|хирургия; consent form|согласие; anaesthetist|анестезиолог; general anaesthetic|общий наркоз; local anaesthetic|местная анестезия; fast|голодать; risks|риски; benefits|польза; theatre|операционная
P What are the risks?|Какие риски?; Will I be asleep?|Я буду спать?; When should I stop eating?|Когда прекратить есть?; How long will the operation take?|Сколько длится операция?; I'm nervous about the anaesthetic.|Я волнуюсь из-за наркоза.
D S: Before you sign the consent form, do you have any questions? | Прежде чем подписать согласие, есть вопросы?
D P: What are the main risks? | Какие основные риски?
D S: Bleeding, infection and a small risk of blood clots. | Кровотечение, инфекция и небольшой риск тромбов.
D P: And the benefits? | А польза?
D S: The pain in your hip should be much better. | Боль в бедре должна значительно уменьшиться.
D P: Okay. I'm ready to sign. | Хорошо. Я готов подписать.
R S=Хирург; ai=a surgeon getting consent
T Informed Consent
X Before an operation, the surgeon explains what will happen, the benefits, the risks and the alternatives. This is informed consent. You have the right to ask questions and to say no. The anaesthetist will also see you. Usually you must not eat for six hours before a general anaesthetic, though clear fluids may be allowed for longer.
Q Informed consent includes...|benefits, risks, alternatives|only the price|nothing|0
Q Can a patient say no?|yes|no|only children|0
Q Before general anaesthetic you usually don't eat for...|6 hours|30 minutes|3 days|0

## Наркоз и пробуждение | 😴 | B1
W anaesthetic|анестезия; cannula|катетер в вену; drip|капельница; oxygen mask|кислородная маска; wake up|проснуться; recovery room|палата пробуждения; groggy|в полусне; sore throat|боль в горле; nausea|тошнота; pain relief|обезболивание
P I feel groggy.|Я как в тумане.; My throat is sore.|Горло болит.; I feel sick.|Меня тошнит.; Can I have some water?|Можно воды?; Is the operation over?|Операция закончилась?
D N: Hello, you're in the recovery room. The operation went well. | Здравствуйте, вы в палате пробуждения. Операция прошла хорошо.
D P: Is it over already? I feel groggy. | Уже всё? Я как в тумане.
D N: That's normal. Any pain? | Это нормально. Боль есть?
D P: A little, and my throat is sore. | Немного, и горло болит.
D N: The throat is from the breathing tube. I'll give you something for the pain. | Горло — от дыхательной трубки. Я дам обезболивающее.
D P: Thank you. When can I eat? | Спасибо. Когда можно есть?
R N=Медсестра; ai=a recovery room nurse
T After Anaesthesia
X Before a general anaesthetic, a cannula is put into a vein for medicines and fluids. After the operation you wake up in the recovery room, where nurses check your breathing, blood pressure and pain. Feeling groggy, sick or having a sore throat from the breathing tube is common and usually passes in a few hours.
Q A cannula is put into...|a vein|the mouth|the ear|0
Q A sore throat after surgery is from...|the breathing tube|the food|the bed|0
Q Where do you wake up?|the recovery room|the car park|at home|0

## Уход и боль после операции | 🩹 | B1
W wound|рана; stitches|швы; dressing|повязка; drain|дренаж; catheter|катетер (мочевой); pain score|оценка боли; morphine|морфин; mobilise|начинать двигаться; deep breathing|глубокое дыхание; blood clot injection|укол от тромбов
P My pain is about seven out of ten.|Боль примерно на семь из десяти.; When will the stitches come out?|Когда снимут швы?; Is the wound infected?|Рана инфицирована?; When can I get out of bed?|Когда можно вставать?; Why do I need these injections?|Зачем мне эти уколы?
D N: Good morning. What's your pain score today? | Доброе утро. Как сегодня боль по шкале?
D P: About five. Better than yesterday. | Около пяти. Лучше, чем вчера.
D N: Great. Today we'll help you get out of bed and walk a little. | Отлично. Сегодня поможем встать и немного пройтись.
D P: Already? Isn't it too early? | Уже? Не рано?
D N: Moving early prevents blood clots and chest infections. | Ранняя активность предотвращает тромбы и инфекции лёгких.
D P: Okay, I'll try. | Хорошо, попробую.
R N=Медсестра; ai=a surgical ward nurse
T Recovering After Surgery
X Modern hospitals encourage patients to get out of bed and walk soon after surgery. Early movement, deep breathing exercises and blood-thinning injections reduce the risk of blood clots and chest infections. Nurses regularly ask about pain using a score from 0 to 10. Signs of wound infection include redness, heat, swelling and discharge.
Q Early movement prevents...|blood clots|good sleep|appetite|0
Q Signs of wound infection include...|redness and discharge|dry skin|cold feeling|0
Q Pain is measured...|from 0 to 10|in kilos|in hours|0

## Реанимация и интенсивная терапия | 🖥️ | B1
W intensive care (ICU)|реанимация; ventilator|аппарат ИВЛ; monitor|монитор; critical|критический; stable|стабильный; sedated|под седацией; relatives|родственники; visiting|посещение; prognosis|прогноз; one-to-one nursing|индивидуальный сестринский пост
P Is he stable?|Он стабилен?; Why is he on a ventilator?|Почему он на ИВЛ?; Can he hear us?|Он нас слышит?; Can we stay with her?|Мы можем остаться с ней?; What are his chances?|Каковы его шансы?
D P: How is my father today? | Как мой отец сегодня?
D D: He's critical but stable overnight. | В критическом, но стабильном состоянии за ночь.
D P: Why is he asleep? | Почему он спит?
D D: We're keeping him sedated so the ventilator can breathe for him. | Мы держим его под седацией, чтобы аппарат дышал за него.
D P: Can he hear us? | Он нас слышит?
D D: Possibly. It's good to talk to him and hold his hand. | Возможно. Хорошо с ним говорить и держать за руку.
T The Intensive Care Unit
X Intensive care units treat the sickest patients. Machines monitor the heart, blood pressure and oxygen all the time, and a ventilator can breathe for patients who cannot breathe well. Each patient often has their own nurse. Doctors talk to relatives regularly. Words like "critical but stable" mean very ill, but not getting worse.
Q A ventilator...|breathes for the patient|measures sugar|feeds the patient|0
Q "Critical but stable" means...|very ill but not worse|healthy|going home|0
Q In ICU each patient often has...|their own nurse|no nurse|ten nurses|0

## Выписка | 🏠 | B1
W discharge|выписка; discharge letter|выписной эпикриз; medication list|список лекарств; follow-up appointment|контрольный приём; district nurse|участковая медсестра; home care|уход на дому; transport|транспорт; recovery|восстановление; return to work|выход на работу; warning signs|тревожные признаки
P When can I go home?|Когда можно домой?; Can I have my discharge letter?|Можно выписку?; Which medicines should I take at home?|Какие лекарства принимать дома?; When is my follow-up?|Когда контрольный приём?; What should I watch out for?|На что обратить внимание?
D D: You're doing well. You can go home tomorrow. | У вас всё хорошо. Завтра можно домой.
D P: Great! What do I need to know? | Отлично! Что мне нужно знать?
D D: Take these tablets for two weeks. A nurse will check the wound in five days. | Принимайте эти таблетки две недели. Через пять дней медсестра проверит рану.
D P: And when can I go back to work? | А когда на работу?
D D: In about four weeks. Come back if you get a fever or the wound becomes red. | Примерно через четыре недели. Возвращайтесь, если будет температура или покраснение раны.
D P: Thank you for everything. | Спасибо за всё.
T Going Home
X Before discharge, make sure you have a discharge letter, a list of medicines and instructions about follow-up appointments. Ask about activities: when you can shower, drive, lift things and return to work. Know the warning signs that mean you should come back, and who to call if you have a problem at home.
Q Before discharge you should have...|a discharge letter and medicine list|a new bed|nothing|0
Q You should ask about...|driving and lifting|hospital food prices|parking only|0
Q Warning signs mean...|you should come back|stay at home anyway|nothing|0

## Права пациента | ⚖️ | B1
W rights|права; consent|согласие; privacy|конфиденциальность; second opinion|второе мнение; medical records|медицинская документация; complaint|жалоба; interpreter|переводчик; refuse treatment|отказаться от лечения; patient advocate|защитник прав пациента; respect|уважение
P Can I get a second opinion?|Можно получить второе мнение?; I'd like to see my medical records.|Хочу посмотреть свою медкарту.; I need an interpreter.|Мне нужен переводчик.; I want to make a complaint.|Хочу подать жалобу.; I don't want this treatment.|Я не хочу этого лечения.
D P: I'm not sure about the operation. Can I get a second opinion? | Я не уверен насчёт операции. Можно второе мнение?
D D: Of course. That's your right. I'll refer you to a colleague. | Конечно. Это ваше право. Направлю к коллеге.
D P: Will that delay things? | Это задержит процесс?
D D: Maybe a couple of weeks, but it's not urgent. | Может, на пару недель, но это не срочно.
D P: Also, can I have an interpreter next time? | И можно в следующий раз переводчика?
D D: Yes, we'll book one for you. | Да, мы его закажем.
T Know Your Rights
X Patients have important rights: to receive clear information, to give or refuse consent, to privacy, to see their medical records and to ask for a second opinion. In many countries, hospitals provide free interpreters. If you are unhappy with your care, you can make a complaint, often with help from a patient advocate.
Q Can you ask for a second opinion?|yes|no|only once in life|0
Q Hospitals often provide free...|interpreters|meals for visitors|parking|0
Q If unhappy you can...|make a complaint|do nothing|shout|0

## Профессии в больнице | 👩‍⚕️ | B1
W surgeon|хирург; anaesthetist|анестезиолог; radiologist|радиолог; pharmacist|фармацевт; physiotherapist|физиотерапевт; occupational therapist|эрготерапевт; social worker|социальный работник; porter|санитар-носильщик; healthcare assistant|младшая медсестра; paramedic|фельдшер скорой
P Who are you, please?|Простите, кто вы?; Are you the doctor?|Вы врач?; The porter will take you to X-ray.|Носильщик отвезёт вас на рентген.; The social worker can help with home care.|Соцработник поможет с уходом на дому.; The pharmacist will explain your tablets.|Фармацевт объяснит про таблетки.
D P: Sorry, are you a doctor or a nurse? | Простите, вы врач или медсестра?
D H: I'm a healthcare assistant. I help with washing, meals and measurements. | Я младшая медсестра. Помогаю с гигиеной, едой и измерениями.
D P: And who was the man with the wheelchair? | А кто был мужчина с креслом-каталкой?
D H: That's the porter. He takes patients to scans. | Это санитар. Он возит пациентов на обследования.
D P: Thanks. It's hard to know who is who. | Спасибо. Сложно понять, кто есть кто.
D H: Look at the colour of our uniforms — it helps! | Смотрите на цвет формы — помогает!
R H=Младшая медсестра; ai=a healthcare assistant
T The Hospital Team
X Many professionals work in a hospital. Surgeons operate, anaesthetists manage anaesthesia and pain, radiologists read scans and pharmacists check medicines. Physiotherapists help you move, occupational therapists help with daily activities, and social workers organise support at home. Staff usually wear name badges and coloured uniforms — it's fine to ask "Who are you?"
Q Who helps with daily activities?|an occupational therapist|a radiologist|a porter|0
Q Who organises support at home?|a social worker|the surgeon|the cleaner|0
Q Is it fine to ask "Who are you?"|yes|no|only doctors can|0

## Посещение пациента | 💐 | B1
W visitor|посетитель; visiting hours|часы посещения; flowers|цветы; get well card|открытка с пожеланием выздоровления; tired|уставший; infection control|инфекционный контроль; hand gel|антисептик; quiet|тихо; bring|приносить; cheer up|подбодрить
P What can I bring her?|Что ей принести?; Are flowers allowed?|Цветы можно?; How long can I stay?|Сколько можно оставаться?; I'll use the hand gel.|Воспользуюсь антисептиком.; You look much better today!|Сегодня вы выглядите намного лучше!
D V: Hi! How are you feeling? I brought you a card and some fruit. | Привет! Как ты? Я принёс открытку и фрукты.
D P: Thank you! I'm better, just tired. | Спасибо! Мне лучше, просто устала.
D V: The nurse said no flowers on this ward. | Медсестра сказала, что в этом отделении цветы нельзя.
D P: That's okay. The food is terrible, so fruit is perfect! | Ничего. Еда ужасная, так что фрукты — то что надо!
D V: I won't stay long so you can rest. | Я ненадолго, чтобы ты отдохнула.
D P: Thanks for coming. It really cheers me up. | Спасибо, что пришёл. Это правда поднимает настроение.
R V=Посетитель; ai=a friend visiting a patient
T Being a Good Visitor
X Visiting a friend in hospital can help their recovery. Check the visiting hours and rules — some wards don't allow flowers because of infection control. Clean your hands when you arrive and leave, and don't visit if you are ill. Keep visits short if the patient is tired, and bring small things like a book, fruit or a phone charger.
Q Why are flowers sometimes not allowed?|infection control|they are too expensive|nurses don't like them|0
Q Don't visit if...|you are ill|you are happy|it is sunny|0
Q Good things to bring:|a book or phone charger|a loud radio|a big party|0

## Сценка: обход с консультантом | 🎬 | B1
W ward round|обход; progress|динамика; improving|улучшается; blood results|анализы крови; plan for today|план на сегодня; mobility|подвижность; appetite|аппетит; questions|вопросы; summary|резюме; tomorrow|завтра
P How am I progressing?|Как моя динамика?; What's the plan for today?|Какой план на сегодня?; Are my blood results better?|Анализы лучше?; When can the drip come out?|Когда уберут капельницу?; I have a few questions.|У меня есть несколько вопросов.
D D: Good morning. I'm Dr Patel, the consultant. How are you feeling? | Доброе утро. Я доктор Пател, заведующая. Как самочувствие?
D P: Better, thank you. I have a few questions. | Лучше, спасибо. У меня есть вопросы.
D D: Of course. Your infection markers are improving. | Конечно. Маркеры инфекции улучшаются.
D P: Can I switch to tablets instead of the drip? | Можно перейти на таблетки вместо капельницы?
D D: Yes, from today. If all goes well, home in two days. | Да, с сегодняшнего дня. Если всё пойдёт хорошо — домой через два дня.
D P: That's great news. | Отличные новости.
T Making the Most of the Ward Round
X The ward round is often short and busy, with several doctors at the bed. Prepare: write two or three key questions, for example about results, the plan for today and when you can go home. If you don't understand something, ask them to explain in simple words. You can also ask a relative to be present.
Q How should you prepare?|write key questions|sleep|leave the ward|0
Q The ward round is often...|short and busy|three hours long|at midnight|0
Q Can a relative be present?|yes, you can ask|never|only on weekends|0
`};
