export default { id: 'med15', tr: 'med', e: '👶', t: 'Беременность, дети, женское здоровье', lvl: 'B1', ai: 'a doctor, midwife or paediatrician', me: 'patient or parent', my: 'P', m: `
## Тест на беременность | 🤰 | B1
W pregnant|беременная; pregnancy test|тест на беременность; positive|положительный; missed period|задержка; due date|предполагаемая дата родов; weeks pregnant|срок в неделях; morning sickness|утренняя тошнота; midwife|акушерка; folic acid|фолиевая кислота; trimester|триместр
P I think I'm pregnant.|Кажется, я беременна.; My period is late.|У меня задержка.; The test was positive.|Тест положительный.; When is my due date?|Когда предполагаемые роды?; I have morning sickness.|У меня утренняя тошнота.
D P: I did a test this morning and it was positive. | Утром сделала тест — положительный.
D W: Congratulations! When was your last period? | Поздравляю! Когда были последние месячные?
D P: About seven weeks ago. | Около семи недель назад.
D W: So you're about seven weeks pregnant. Are you taking folic acid? | Значит, срок около семи недель. Принимаете фолиевую кислоту?
D P: Not yet. Should I? | Пока нет. Нужно?
D W: Yes, every day until twelve weeks. It protects the baby's spine. | Да, ежедневно до двенадцати недель. Она защищает позвоночник ребёнка.
R W=Акушерка; ai=a midwife
T Early Pregnancy
X Pregnancy lasts about 40 weeks, counted from the first day of the last period, and is divided into three trimesters. Early signs include a missed period, nausea, tiredness and tender breasts. Folic acid is recommended before conception and in the first twelve weeks to prevent spinal problems in the baby. A midwife looks after most pregnancies.
Q Pregnancy lasts about...|40 weeks|20 weeks|60 weeks|0
Q Folic acid protects...|the baby's spine|the mother's teeth|the eyes|0
Q Who looks after most pregnancies?|a midwife|a dentist|a surgeon|0

## Наблюдение беременности | 🩻 | B1
W antenatal care|дородовое наблюдение; scan|УЗИ; ultrasound|ультразвук; heartbeat|сердцебиение; blood test|анализ крови; screening|скрининг; growth|рост; position|положение; kick|толкаться; check-up|осмотр
P When is my first scan?|Когда первое УЗИ?; Can I hear the heartbeat?|Можно услышать сердцебиение?; The baby is kicking a lot.|Ребёнок сильно толкается.; Is the baby growing well?|Ребёнок хорошо растёт?; Can we find out if it's a boy or a girl?|Можно узнать пол?
D S: There's the baby. And here's the heartbeat. | Вот малыш. А вот сердцебиение.
D P: Oh, it's so fast! Is that normal? | Ой, как быстро! Это нормально?
D S: Perfectly normal — about 150 beats a minute. | Совершенно нормально — около 150 ударов в минуту.
D P: Is everything okay? | Всё в порядке?
D S: Yes, the baby is the right size for twelve weeks. | Да, размер соответствует двенадцати неделям.
D P: Can I have a picture? | Можно снимок?
R S=Узист; ai=an ultrasound sonographer
T Check-Ups During Pregnancy
X Pregnant women have regular antenatal appointments to check blood pressure, urine and the baby's growth. Ultrasound scans usually happen around 12 and 20 weeks. The 20-week scan checks the baby's organs in detail. A baby's heart beats much faster than an adult's. Reduced movements later in pregnancy should always be checked.
Q Scans usually happen around...|12 and 20 weeks|2 and 4 weeks|38 weeks only|0
Q A baby's heart beats about...|150 per minute|60 per minute|20 per minute|0
Q Reduced movements should be...|checked|ignored|normal|0

## Роды | 🏥 | B1
W labour|роды (схватки); contraction|схватка; waters break|отходят воды; push|тужиться; epidural|эпидуральная анестезия; delivery|родоразрешение; caesarean|кесарево сечение; midwife|акушерка; newborn|новорождённый; birth plan|план родов
P My waters have broken.|У меня отошли воды.; The contractions are every five minutes.|Схватки каждые пять минут.; Can I have an epidural?|Можно эпидуральную анестезию?; I want to push.|Мне хочется тужиться.; Is the baby okay?|Ребёнок в порядке?
D P: My contractions are every four minutes and very strong. | Схватки каждые четыре минуты и очень сильные.
D W: Let me examine you. You're six centimetres — good progress. | Осмотрю вас. Шесть сантиметров — хорошая динамика.
D P: I don't think I can do this. Can I have an epidural? | Не думаю, что смогу. Можно эпидуралку?
D W: Of course. I'll call the anaesthetist. | Конечно. Позову анестезиолога.
D P: How long will it take? | Сколько ещё?
D W: Every labour is different, but you're doing really well. | Все роды разные, но вы прекрасно справляетесь.
R W=Акушерка; ai=a midwife in the delivery room
T Giving Birth
X Labour has stages: contractions open the cervix to ten centimetres, then the mother pushes and the baby is born, and finally the placenta comes out. Options for pain relief include breathing techniques, gas and air, and an epidural. A caesarean section is an operation to deliver the baby when vaginal birth is not safe.
Q The cervix opens to about...|10 cm|2 cm|30 cm|0
Q An epidural is for...|pain relief|feeding|cleaning|0
Q A caesarean is...|an operation|a pain tablet|a test|0

## Новорождённый | 🍼 | B1
W newborn|новорождённый; breastfeed|кормить грудью; formula|смесь; nappy|подгузник; burp|отрыгивать; jaundice|желтуха; umbilical cord|пуповина; weight gain|прибавка веса; health visitor|патронажная сестра; sleep safely|безопасный сон
P How often should I feed her?|Как часто её кормить?; He won't latch on.|Он не берёт грудь.; She has yellow skin.|У неё жёлтая кожа.; How many wet nappies is normal?|Сколько мокрых подгузников — норма?; Is he gaining weight?|Он набирает вес?
D M: She cries a lot after feeding. | Она много плачет после кормления.
D D: Do you burp her after each feed? | Вы помогаете ей срыгнуть после каждого кормления?
D M: Sometimes I forget. | Иногда забываю.
D D: Hold her upright on your shoulder and pat her back gently. | Держите вертикально на плече и аккуратно похлопывайте по спинке.
D M: How do I know she's eating enough? | Как понять, что она наедается?
D D: Six or more wet nappies a day and steady weight gain. | Шесть и больше мокрых подгузников в день и стабильная прибавка веса.
R M=Мама; me=M; ai=a health visitor or paediatrician; you=a new parent
T Caring for a Newborn
X Newborn babies feed often, usually every two to three hours. Six or more wet nappies a day shows they are getting enough milk. Mild jaundice is common in the first week but should be checked. For safe sleep, put babies on their back in their own cot, with no pillows or soft toys.
Q Newborns feed about every...|2–3 hours|8 hours|once a day|0
Q Enough milk means...|6+ wet nappies a day|one nappy a day|no nappies|0
Q Babies should sleep...|on their back|on their front|with pillows|0

## Детские болезни | 🤒 | B1
W paediatrician|педиатр; temperature|температура; chickenpox|ветрянка; ear infection|отит; teething|прорезывание зубов; croup|ложный круп; rash|сыпь; glass test|тест стаканом; fluids|жидкость; nursery|детский сад
P My son has a temperature of 39.|У сына температура 39.; She's pulling her ear.|Она тянет себя за ухо.; He's got spots all over.|Он весь в пятнах.; She has a barking cough.|У неё лающий кашель.; When can he go back to nursery?|Когда ему можно в садик?
D M: My daughter has a fever and a rash. | У дочки температура и сыпь.
D D: Did you do the glass test? Press a glass on the rash. | Вы делали тест стаканом? Прижмите стакан к сыпи.
D M: The spots don't fade under the glass. | Пятна не бледнеют под стаканом.
D D: That's a warning sign. Bring her to hospital immediately. | Это тревожный признак. Немедленно везите в больницу.
D M: Is it meningitis? | Это менингит?
D D: It might be. Don't wait — come now. | Возможно. Не ждите — приезжайте сейчас.
R M=Мама; me=M; ai=a paediatrician on the phone; you=a worried parent
T Ill Children
X Most childhood fevers come from viral infections and get better with fluids and rest. Chickenpox causes itchy spots and blisters. Croup causes a barking cough. A rash that does not fade when you press a glass on it, with fever, may be meningitis — an emergency. Also seek help if a child is very drowsy, not drinking or breathing fast.
Q Most childhood fevers come from...|viruses|bacteria always|food|0
Q A rash that doesn't fade under a glass may be...|meningitis|chickenpox|normal|0
Q Croup causes...|a barking cough|spots|ear pain|0

## Прививки и развитие ребёнка | 📈 | B1
W development|развитие; milestone|этап развития; crawl|ползать; walk|ходить; talk|говорить; growth chart|центильная таблица; percentile|центиль; vaccination schedule|календарь прививок; delay|задержка; check|осмотр
P When should he start walking?|Когда он должен пойти?; She isn't talking yet.|Она ещё не говорит.; Is he on the growth chart?|Он в пределах таблицы роста?; Which vaccines are due?|Какие прививки положены?; Is this normal for her age?|Это нормально для её возраста?
D M: My son is fifteen months and not walking yet. Should I worry? | Сыну пятнадцать месяцев, он ещё не ходит. Мне волноваться?
D D: Does he crawl and stand holding furniture? | Он ползает и стоит, держась за мебель?
D M: Yes, he cruises around the sofa. | Да, ходит вдоль дивана.
D D: That's a good sign. Many children walk by eighteen months. | Хороший знак. Многие начинают ходить к восемнадцати месяцам.
D M: And his words? | А слова?
D D: Let's check his hearing and see him again in three months. | Проверим слух и посмотрим через три месяца.
R M=Мама; me=M; ai=a paediatrician; you=a parent
T Milestones
X Children develop at different speeds. Typical milestones are smiling at about six weeks, sitting at six to eight months, walking at around twelve to eighteen months and first words around one year. Growth charts compare a child's height and weight with others of the same age. Regular check-ups and vaccinations protect children's health.
Q Many children walk by...|18 months|6 months|5 years|0
Q Growth charts compare...|height and weight|eye colour|vaccines|0
Q First words come around...|one year|one month|five years|0

## Месячные и боли | 🩸 | B1
W period|месячные; cycle|цикл; heavy|обильные; painful|болезненные; cramps|спазмы; PMS|ПМС; endometriosis|эндометриоз; ovulation|овуляция; contraception|контрацепция; gynaecologist|гинеколог
P My periods are very heavy.|У меня очень обильные месячные.; I have terrible cramps.|У меня ужасные спазмы.; My cycle is 35 days.|Мой цикл — 35 дней.; I miss work because of the pain.|Из-за боли пропускаю работу.; Could it be endometriosis?|Может быть эндометриоз?
D P: My periods are so painful I miss work every month. | Месячные такие болезненные, что я каждый месяц пропускаю работу.
D G: That's not something you should just accept. Does anything help? | С этим не нужно просто мириться. Что-нибудь помогает?
D P: Painkillers help a little. | Обезболивающие немного помогают.
D G: Is there pain during sex or when you go to the toilet? | Есть боль при сексе или в туалете?
D P: Sometimes, yes. | Иногда да.
D G: That can suggest endometriosis. An ultrasound is a good first step. | Это может говорить об эндометриозе. УЗИ — хороший первый шаг.
R G=Гинеколог; ai=a gynaecologist
T Period Problems
X A normal menstrual cycle lasts 21 to 35 days. Some pain is normal, but pain that stops you working, very heavy bleeding or bleeding between periods should be checked. Endometriosis, where tissue like the womb lining grows outside the womb, can cause severe pain and fertility problems and often takes years to diagnose.
Q A normal cycle lasts...|21–35 days|5 days|60 days|0
Q Pain that stops you working should be...|checked|ignored|normal|0
Q Endometriosis can cause...|severe pain|better sleep|hair growth|0

## Контрацепция | 🛡️ | B1
W contraception|контрацепция; the pill|противозачаточные таблетки; condom|презерватив; coil / IUD|спираль; implant|имплант; injection|укол; emergency contraception|экстренная контрацепция; effective|эффективный; side effects|побочные эффекты; missed pill|пропущенная таблетка
P I'd like to talk about contraception.|Хочу поговорить о контрацепции.; I missed a pill.|Я пропустила таблетку.; How effective is the coil?|Насколько эффективна спираль?; Do I need emergency contraception?|Мне нужна экстренная контрацепция?; Does the pill have side effects?|У таблеток есть побочные эффекты?
D P: I forgot to take my pill yesterday. What should I do? | Вчера забыла выпить таблетку. Что делать?
D F: Take it as soon as you remember, even if it means two today. | Выпейте, как только вспомнили, даже если сегодня получится две.
D P: Am I still protected? | Я всё ещё защищена?
D F: With one missed pill, usually yes. Check the leaflet for your brand. | При одной пропущенной — обычно да. Проверьте инструкцию к вашей марке.
D P: Is there something I don't have to remember every day? | Есть что-то, о чём не нужно помнить каждый день?
D F: Yes — the implant or coil last for years. | Да — имплант или спираль действуют годами.
R F=Фармацевт; ai=a pharmacist
T Choosing Contraception
X There are many methods of contraception. Condoms also protect against infections. The pill must be taken every day. Long-acting methods, like the implant and the coil, last for three to ten years and are more than 99% effective because you can't forget them. Emergency contraception works best when taken as soon as possible.
Q Which also protects against infections?|condoms|the pill|the implant|0
Q Long-acting methods last...|3–10 years|1 week|1 day|0
Q Emergency contraception works best...|as soon as possible|after a month|never|0

## Женские обследования | 🎀 | B1
W smear test|мазок (цитология); cervical screening|скрининг шейки матки; mammogram|маммография; breast lump|уплотнение в груди; self-examination|самообследование; HPV|ВПЧ; result|результат; abnormal cells|атипичные клетки; recall|повторный вызов; early stage|ранняя стадия
P I found a lump in my breast.|Я нащупала уплотнение в груди.; When is my next smear test?|Когда следующий мазок?; My result was abnormal.|У меня плохой результат.; What is HPV?|Что такое ВПЧ?; Does a mammogram hurt?|Маммография — это больно?
D P: I found a small lump in my breast last week. | На прошлой неделе нащупала маленькое уплотнение в груди.
D D: Thank you for coming quickly. Most lumps are not cancer, but we always check. | Спасибо, что быстро пришли. Большинство уплотнений — не рак, но мы всегда проверяем.
D P: What will happen? | Что будет?
D D: I'll examine you and refer you to the breast clinic for a scan within two weeks. | Я осмотрю вас и направлю в маммологическую клинику на исследование в течение двух недель.
D P: I'm scared. | Мне страшно.
D D: That's understandable. You've done the right thing. | Это понятно. Вы поступили правильно.
T Women's Screening
X Cervical screening, or a smear test, looks for HPV and abnormal cells that could become cancer, so they can be treated early. Mammograms are X-rays of the breasts that find cancer early. Women should know how their breasts normally look and feel and report any lump, skin change or nipple change quickly.
Q A smear test looks for...|HPV and abnormal cells|broken bones|blood sugar|0
Q A mammogram is...|an X-ray of the breasts|a blood test|a scan of the heart|0
Q Most breast lumps are...|not cancer|always cancer|harmless to ignore|0

## Детская аптечка и безопасность | 🧯 | B1
W childproof|защищённый от детей; swallow|проглотить; poisoning|отравление; button battery|батарейка-таблетка; choking hazard|риск подавиться; car seat|автокресло; stair gate|ворота для лестницы; sunscreen|солнцезащитный крем; drowning|утопление; supervise|присматривать
P My son swallowed a battery!|Сын проглотил батарейку!; She drank some cleaning liquid.|Она выпила моющее средство.; Keep medicines locked away.|Храните лекарства под замком.; Always supervise near water.|Всегда присматривайте у воды.; Is this toy safe for toddlers?|Эта игрушка безопасна для малышей?
D M: My toddler may have swallowed a button battery! | Мой малыш, возможно, проглотил батарейку-таблетку!
D O: Go to A&E immediately. Don't make him vomit. | Немедленно в приёмное. Не вызывайте рвоту.
D M: He seems fine now. | Сейчас он вроде в порядке.
D O: Button batteries can burn inside within hours. It's urgent. | Батарейки за несколько часов могут сжечь изнутри. Это срочно.
D M: Should I give him something to drink? | Дать ему попить?
D O: Follow the hospital's advice. Take the battery packet with you. | Следуйте указаниям больницы. Возьмите упаковку от батарейки.
R M=Мама; me=M; O=Оператор; ai=a medical helpline operator; you=a parent
T Keeping Children Safe
X Many childhood accidents happen at home. Keep medicines, cleaning products and button batteries out of reach — swallowed button batteries can cause serious burns within hours. Use stair gates, correct car seats and always supervise children near water, because drowning can be fast and silent.
Q Button batteries can cause...|internal burns|nothing|vitamins|0
Q Drowning can be...|fast and silent|always loud|slow|0
Q Medicines should be...|out of reach|on the table|in a child's bag|0

## Мужское здоровье | 🧔 | B1
W prostate|простата; PSA test|анализ на ПСА; testicle|яичко; lump|уплотнение; urinate at night|мочиться ночью; weak stream|слабая струя; erectile dysfunction|эректильная дисфункция; screening|скрининг; embarrassed|смущённый; check yourself|проверять себя
P I get up three times at night to urinate.|Встаю ночью три раза помочиться.; My stream is weak.|Струя слабая.; I found a lump on my testicle.|Нашёл уплотнение на яичке.; I'm a bit embarrassed.|Мне немного неловко.; Should I have a PSA test?|Сдать ПСА?
D P: This is a bit embarrassing, but I need to talk about my prostate. | Немного неловко, но мне нужно поговорить о простате.
D D: Don't worry, it's very common. What's happening? | Не переживайте, это очень частое. Что происходит?
D P: I go to the toilet often at night and the stream is weak. | Часто хожу в туалет ночью, и струя слабая.
D D: At your age, the prostate often grows. It's usually not cancer. | В вашем возрасте простата часто увеличивается. Обычно это не рак.
D P: Do I need tests? | Нужны анализы?
D D: A urine test, a PSA blood test and a quick examination. | Анализ мочи, анализ крови на ПСА и быстрый осмотр.
T Men's Health
X Men often wait too long to see a doctor. An enlarged prostate is common after fifty and causes frequent urination at night and a weak stream. It is usually benign, but prostate cancer should be ruled out. Young men should check their testicles regularly — testicular cancer is most common between 15 and 45 and is very treatable.
Q An enlarged prostate is common after...|50|20|10|0
Q Testicular cancer is most common between...|15 and 45|60 and 80|5 and 10|0
Q Men often...|wait too long to see a doctor|go too early|never get ill|0

## Сценка: родитель у педиатра | 🎬 | B1
W worried|обеспокоенный; off food|не ест; drinking|пьёт; wet nappies|мокрые подгузники; drowsy|вялый; floppy|вялый (о малыше); breathing|дыхание; reassure|успокоить; safety net|«страховочная сетка» (когда вернуться); come back if|вернитесь, если
P She's off her food but drinking well.|Она не ест, но хорошо пьёт.; He's had fewer wet nappies.|У него меньше мокрых подгузников.; She's more sleepy than usual.|Она сонливее обычного.; When should I come back?|Когда мне вернуться?; Thank you for reassuring me.|Спасибо, что успокоили.
D M: My baby has had a fever for two days and isn't eating much. | У малыша два дня температура и он мало ест.
D D: Is he drinking? How many wet nappies today? | Он пьёт? Сколько мокрых подгузников сегодня?
D M: He's drinking, and about five nappies. | Пьёт, подгузников около пяти.
D D: His ears are red — it's an ear infection. He's not dehydrated. | Уши красные — это отит. Обезвоживания нет.
D M: When should I come back? | Когда вернуться?
D D: If he becomes floppy, stops drinking, or the fever lasts more than five days. | Если станет вялым, перестанет пить или температура продержится больше пяти дней.
R M=Мама; me=M; ai=a paediatrician; you=a parent
T Safety-Netting
X Good doctors don't only give a diagnosis; they also tell parents exactly when to come back. This is called safety-netting. Common reasons to return are a child who becomes floppy or very drowsy, stops drinking, has fewer wet nappies, breathes fast or has a fever lasting more than five days. Parents' instincts also matter.
Q Safety-netting means...|telling when to come back|a type of bed|an X-ray|0
Q A reason to return is...|the child stops drinking|the child laughs|the child sleeps at night|0
Q Fever lasting more than ... days is a reason to return.|five|one|half|0
`};
