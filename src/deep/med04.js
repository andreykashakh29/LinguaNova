export default { id: 'med04', tr: 'med', e: '🏥', t: 'У врача и в поликлинике', lvl: 'A2', ai: 'a doctor at a clinic', me: 'patient', my: 'P', m: `
## Записаться на приём | 📞 | A2
W appointment|запись, приём; book|записаться; available|свободный; slot|окошко (время); cancel|отменить; reschedule|перенести; urgent|срочно; reception|регистратура; surgery|кабинет врача (брит.); waiting list|лист ожидания
P I'd like to make an appointment.|Я хотел бы записаться.; Is there anything available today?|Есть что-нибудь сегодня?; I need to cancel my appointment.|Мне нужно отменить запись.; Can I reschedule?|Можно перенести?; It's quite urgent.|Это довольно срочно.
D R: Good morning, Riverside Clinic. | Доброе утро, клиника «Риверсайд».
D P: Hello, I'd like to book an appointment with a doctor. | Здравствуйте, хочу записаться к врачу.
D R: Is it urgent? | Это срочно?
D P: Not very, but I'd like to come this week. | Не очень, но хотелось бы на этой неделе.
D R: We have Thursday at ten thirty. | Есть четверг, десять тридцать.
D P: Perfect, I'll take it. | Отлично, беру.
R R=Регистратор; ai=a clinic receptionist on the phone
T Booking by Phone
X Calling a clinic in English can be stressful. Prepare a few phrases before you call: your name, date of birth and the reason for the appointment. The receptionist may offer a time — you can say "That's fine" or "Do you have anything earlier?" Write down the date and time.
Q What should you prepare?|name, date of birth, reason|a song|your salary|0
Q How do you ask for an earlier time?|Do you have anything earlier?|Later please!|No time!|0
Q Who answers the phone?|the receptionist|the surgeon|the patient|0

## В регистратуре | 🧾 | A2
W register|зарегистрироваться; form|бланк; fill in|заполнить; date of birth|дата рождения; address|адрес; insurance card|страховой полис; ID|удостоверение личности; sign|подписать; waiting room|зал ожидания; name is called|вызовут по имени
P I have an appointment at ten.|У меня запись на десять.; Do I need to fill in a form?|Нужно заполнить бланк?; Here's my insurance card.|Вот мой полис.; Where do I sign?|Где подписать?; How long is the wait?|Сколько ждать?
D R: Good morning. Do you have an appointment? | Доброе утро. Вы записаны?
D P: Yes, at ten o'clock. My name is Petrov. | Да, на десять. Моя фамилия Петров.
D R: Can you spell that, please? | Продиктуйте по буквам, пожалуйста.
D P: P-E-T-R-O-V. | П-Е-Т-Р-О-В.
D R: Thank you. Please fill in this form and take a seat. | Спасибо. Заполните бланк и присаживайтесь.
D P: How long will I wait? | Сколько ждать?
R R=Регистратор; ai=a clinic receptionist
T Forms and Spelling
X At the reception you will often need to spell your name. Practise the English alphabet! You may get a form asking for your date of birth, address, phone number, allergies and current medicines. When it's your turn, a nurse or doctor will call your name in the waiting room.
Q What should you practise?|the English alphabet|cooking|driving|0
Q What does the form ask about?|allergies and medicines|favourite films|your car|0
Q Who calls your name?|a nurse or doctor|another patient|nobody|0

## Жалобы: начало приёма | 🩺 | A2
W complaint|жалоба; problem|проблема; matter|дело, проблема; bother|беспокоить; start|начинаться; since|с тех пор как; constant|постоянный; come and go|то появляться, то проходить; describe|описать; exactly|точно
P What brings you here today?|Что привело вас сегодня?; I've been having pains in my side.|У меня боли в боку.; It comes and goes.|Боль то есть, то нет.; It's constant.|Она постоянная.; It started last week.|Началось на прошлой неделе.
D D: Hello, have a seat. What brings you here today? | Здравствуйте, садитесь. Что вас привело?
D P: I've been having stomach pains. | У меня боли в животе.
D D: When did they start? | Когда они начались?
D P: About a week ago. | Примерно неделю назад.
D D: Is the pain constant, or does it come and go? | Боль постоянная или то появляется, то проходит?
D P: It comes and goes, mostly after eating. | То появляется, то проходит, в основном после еды.
T The First Question
X Most doctors start with an open question: "What brings you here today?" or "How can I help?" Answer with your main problem in one sentence. Then the doctor will ask more: when it started, where it is, what makes it better or worse. Using "I've been having…" sounds natural.
Q How do doctors often start?|What brings you here today?|Pay now.|Lie down.|0
Q Which sounds natural?|I've been having pains|I am having pains since|I have pains from week|0
Q How to answer the first question?|main problem in one sentence|a long story about family|stay silent|0

## Вопросы врача | ❓ | A2
W better|лучше; worse|хуже; trigger|вызывать; relieve|облегчать; scale|шкала; out of ten|из десяти; spread|распространяться; similar|похожий; before|раньше; family history|наследственность
P What makes it worse?|Что усиливает боль?; Lying down makes it better.|Лёжа становится лучше.; About seven out of ten.|Где-то семь из десяти.; It spreads to my arm.|Отдаёт в руку.; I've never had this before.|У меня такого раньше не было.
D D: On a scale of one to ten, how bad is the pain? | По шкале от одного до десяти, насколько сильная боль?
D P: About six. | Около шести.
D D: What makes it better? | Что облегчает?
D P: Resting and lying on my side. | Отдых и лежать на боку.
D D: Have you had anything like this before? | Было ли что-то подобное раньше?
D P: No, never. | Нет, никогда.
T The Pain Scale
X Doctors often use a pain scale from 0 to 10. Zero is no pain and ten is the worst pain you can imagine. They also ask what triggers the pain, what relieves it and if it spreads to other places. Pain that spreads to the left arm can be a sign of heart problems.
Q What does 0 mean on the scale?|no pain|the worst pain|medium pain|0
Q Pain spreading to the left arm can mean...|heart problems|a cold|good health|0
Q "Relieve" means...|make better|make worse|start|0

## Осмотр | 👨‍⚕️ | A2
W examine|осматривать; lie down|лечь; sit up|сесть; take off|снять; roll up your sleeve|закатать рукав; open your mouth|открыть рот; say "ah"|скажите «а»; press|надавить; tender|болезненный при нажатии; relax|расслабиться
P Please lie down on the couch.|Ложитесь на кушетку.; Take off your shirt, please.|Снимите рубашку.; Roll up your sleeve.|Закатайте рукав.; Open your mouth and say "ah".|Откройте рот и скажите «а».; Does this hurt?|Здесь больно?
D D: I'd like to examine you. Please lie down. | Я хочу вас осмотреть. Ложитесь.
D P: Okay. Should I take off my shirt? | Хорошо. Рубашку снять?
D D: Yes, please. Now relax. I'll press gently. | Да. Теперь расслабьтесь. Я аккуратно надавлю.
D P: Ow! That's tender. | Ой! Там больно.
D D: Sorry. And here? | Простите. А здесь?
D P: No, that's fine. | Нет, нормально.
T Instructions During an Exam
X During an examination the doctor gives short instructions: "Lie down", "Sit up", "Breathe in", "Take off your top", "Look at the light". You don't have to say much — just follow and tell the doctor if something hurts. "Tender" means it hurts when someone presses there.
Q "Tender" means...|it hurts when pressed|it feels soft|it is red|0
Q What should you do during an exam?|follow instructions and say if it hurts|talk on the phone|leave|0
Q "Sit up" means...|move from lying to sitting|stand up|lie down|0

## Давление и пульс | 💓 | A2
W blood pressure|давление; pulse|пульс; heart rate|частота сердцебиения; cuff|манжета; normal|нормальный; high|высокий; low|низкий; measure|измерять; arm|рука; beat|удар
P Can you check my blood pressure?|Измерьте мне давление.; Is it normal?|Это нормально?; My blood pressure is usually low.|Давление у меня обычно низкое.; My heart is beating fast.|Сердце быстро бьётся.; Relax your arm.|Расслабьте руку.
D N: I'll take your blood pressure. Give me your arm. | Я измерю давление. Дайте руку.
D P: Here you are. | Вот.
D N: It's a hundred and forty over ninety. A little high. | Сто сорок на девяносто. Немного высокое.
D P: Is that bad? | Это плохо?
D N: Maybe you were nervous. We'll check again later. | Возможно, вы волновались. Проверим позже.
D P: Okay. And my pulse? | Хорошо. А пульс?
R N=Медсестра; ai=a nurse measuring vital signs
T Numbers of the Heart
X Blood pressure has two numbers, for example 120 over 80. The first is the pressure when the heart beats, the second when it rests. Normal adult pressure is around 120/80. A normal resting pulse is between 60 and 100 beats per minute. Stress can make both numbers higher.
Q What is normal blood pressure?|around 120/80|200/150|50/20|0
Q A normal resting pulse is...|60–100 beats per minute|10 per minute|200 per minute|0
Q What can make the numbers higher?|stress|sleep|calm music|0

## Диагноз | 🔎 | A2
W diagnosis|диагноз; infection|инфекция; inflammation|воспаление; virus|вирус; bacteria|бактерии; nothing serious|ничего серьёзного; condition|состояние, болезнь; test|анализ, исследование; result|результат; sure|уверен
P What is it?|Что это?; Is it an infection?|Это инфекция?; Is it serious?|Это серьёзно?; Are you sure?|Вы уверены?; What does that mean?|Что это значит?
D D: I think you have an ear infection. | Думаю, у вас инфекция уха.
D P: Is it serious? | Это серьёзно?
D D: No, it's common. Antibiotics will help. | Нет, это частое. Помогут антибиотики.
D P: Is it a virus or bacteria? | Это вирус или бактерии?
D D: Bacteria, I think. | Думаю, бактерии.
D P: What does "inflammation" mean? | Что значит «воспаление»?
T Asking About the Diagnosis
X When the doctor tells you a diagnosis, you have the right to understand it. Don't be shy — ask: "What does that mean?", "Is it serious?", "Can you write it down for me?" Medical words often end in -itis, which means inflammation: tonsillitis, bronchitis, gastritis.
Q What does -itis mean?|inflammation|a bone|a medicine|0
Q Which is a good question?|Can you write it down for me?|Why are you here?|Where is my car?|0
Q Bronchitis is inflammation of...|the bronchi (airways)|the stomach|the skin|0

## Лечение и советы | 📝 | A2
W treatment|лечение; advice|совет; rest|отдых; avoid|избегать; plenty of|много; fluids|жидкость; diet|диета; exercise|физнагрузка; recover|выздороветь; follow-up|повторный приём
P What's the treatment?|Какое лечение?; How long until I recover?|Когда я поправлюсь?; Should I stay at home?|Мне сидеть дома?; Can I exercise?|Можно заниматься спортом?; Do I need to come back?|Мне нужно прийти снова?
D D: You need rest and plenty of fluids. | Вам нужен отдых и много жидкости.
D P: Can I go to work? | Можно на работу?
D D: Better stay at home for two or three days. | Лучше два-три дня побыть дома.
D P: Do I need to come back? | Нужно прийти снова?
D D: Only if you don't feel better in a week. | Только если через неделю не станет лучше.
D P: Thank you, doctor. | Спасибо, доктор.
T After the Diagnosis
X The doctor will explain the treatment: medicines, rest, diet or exercise. Listen for key verbs: "avoid" (don't do), "keep" (continue), "take" (medicine), "come back" (return). If you don't understand, ask the doctor to repeat or speak more slowly.
Q "Avoid" means...|don't do|do more|start|0
Q "Plenty of fluids" means...|drink a lot|eat a lot|sleep a lot|0
Q If you don't understand...|ask to repeat|nod and leave|pretend|0

## Справка и больничный | 📃 | A2
W sick note|больничный лист; certificate|справка; medical report|медицинское заключение; off work|не работать; employer|работодатель; days off|выходные дни; fit for work|трудоспособен; copy|копия; signed|подписанный; stamp|печать
P I need a sick note for work.|Мне нужен больничный для работы.; Can I have a medical certificate?|Можно справку?; How many days off?|Сколько дней отдыхать?; Can I have a copy of my report?|Можно копию заключения?; Does it need a stamp?|Нужна печать?
D P: Doctor, can I have a sick note for my employer? | Доктор, можно больничный для работодателя?
D D: Of course. How many days do you need? | Конечно. Сколько дней нужно?
D P: What do you think? | Как вы думаете?
D D: Three days should be enough. | Трёх дней должно хватить.
D P: Thank you. And a copy of my results? | Спасибо. И копию результатов?
D D: The nurse will print it for you. | Медсестра вам распечатает.
T Papers You May Need
X In many countries, if you are ill for more than a few days, your employer needs a sick note from a doctor. Travellers may need a medical report for their insurance company. Always ask for copies of test results and reports — they are useful for your doctor at home.
Q Who needs a sick note?|your employer|your neighbour|the shop|0
Q Why keep copies of results?|for your doctor at home|to sell them|no reason|0
Q Travellers may need a report for...|insurance|a visa only|a restaurant|0

## Направление к специалисту | ➡️ | A2
W refer|направить; referral|направление; specialist|специалист; cardiologist|кардиолог; dermatologist|дерматолог; neurologist|невролог; gynaecologist|гинеколог; ENT|ЛОР; physiotherapist|физиотерапевт; waiting time|время ожидания
P Do I need to see a specialist?|Мне нужно к специалисту?; Can you refer me?|Можете дать направление?; How long is the waiting time?|Сколько ждать приёма?; Is it a skin specialist?|Это кожный специалист?; Where is the cardiology department?|Где кардиологическое отделение?
D D: I'd like to refer you to a dermatologist. | Хочу направить вас к дерматологу.
D P: A skin specialist? | К кожному специалисту?
D D: Yes, to check that mole. | Да, проверить ту родинку.
D P: How long will I wait? | Сколько ждать?
D D: About two weeks. They'll call you. | Около двух недель. Вам позвонят.
D P: Okay, thank you. | Хорошо, спасибо.
T Who Is Who?
X A GP, or family doctor, treats common problems and refers you to specialists. A cardiologist treats the heart, a dermatologist the skin, a neurologist the brain and nerves, and an ENT doctor the ear, nose and throat. A physiotherapist helps you move better after an injury.
Q Who treats the heart?|a cardiologist|a dermatologist|an ENT doctor|0
Q ENT means...|ear, nose and throat|eyes, nose, teeth|every new treatment|0
Q Who sends you to a specialist?|a GP|the receptionist|the pharmacist|0

## Понимать врача | 👂 | A2
W repeat|повторить; slowly|медленно; write down|записать; mean|означать; understand|понимать; explain|объяснить; translator|переводчик; simple words|простые слова; spell|сказать по буквам; check|уточнить
P Could you repeat that, please?|Повторите, пожалуйста.; Could you speak more slowly?|Говорите медленнее, пожалуйста.; Could you write it down?|Запишите, пожалуйста.; Sorry, what does that mean?|Простите, что это значит?; Is there a translator?|Есть переводчик?
D D: You need to take it prophylactically. | Вам нужно принимать это профилактически.
D P: Sorry, could you explain that in simple words? | Простите, объясните простыми словами?
D D: Of course. Take it to prevent the problem. | Конечно. Принимайте, чтобы предотвратить проблему.
D P: Every day? | Каждый день?
D D: Yes, every morning. I'll write it down. | Да, каждое утро. Я запишу.
D P: Thank you, that's very helpful. | Спасибо, это очень помогает.
T It's OK Not to Understand
X Even native speakers don't understand all medical words. Good doctors are happy to explain. Use polite phrases: "Could you…?" Ask for the information on paper. In big hospitals you can often ask for a translator or use a translation app on your phone.
Q Do native speakers understand all medical words?|no|yes, always|only children|0
Q Which is polite?|Could you write it down?|Write it!|Again!|0
Q In big hospitals you can ask for...|a translator|a hotel|a taxi driver|0

## Итог: весь визит к врачу | 🎬 | A2
W visit|визит; first|сначала; then|затем; after that|после этого; finally|наконец; check in|отметиться; consultation|консультация; pay|оплатить; fee|плата; goodbye|до свидания
P First, I check in at reception.|Сначала отмечаюсь в регистратуре.; Then the doctor examines me.|Затем врач меня осматривает.; Finally, I pay the fee.|Наконец, я оплачиваю.; How much is the consultation?|Сколько стоит консультация?; Thank you for your help.|Спасибо за помощь.
D P: How much is the consultation? | Сколько стоит консультация?
D R: Sixty euros. Do you have travel insurance? | Шестьдесят евро. У вас есть страховка?
D P: Yes, but I need to pay first, I think. | Да, но, кажется, мне нужно сначала заплатить.
D R: Right. Here's your receipt and the report. | Верно. Вот чек и заключение.
D P: Great, thank you for your help. | Отлично, спасибо за помощь.
D R: Get well soon! | Выздоравливайте!
R R=Регистратор; ai=a clinic receptionist at the end of a visit
T A Visit Step by Step
X A typical visit has clear steps. First, you check in at reception. Then you wait until your name is called. The doctor asks questions, examines you and explains the diagnosis and treatment. After that you may get a prescription. Finally, you pay or show your insurance and get a receipt.
Q What happens first?|check in at reception|pay|get a prescription|0
Q What do people say when you leave ill?|Get well soon!|Good luck!|Happy birthday!|0
Q What do you get after paying?|a receipt|a ticket|a map|0
`};
