export default { id: 'med22', tr: 'med', e: '🫘', t: 'Почки и мочевая система', lvl: 'B1', ai: 'a kidney specialist', me: 'patient', my: 'P', roles: { D: 'Врач', P: 'Пациент' }, m: `
## Почки и мочевая система | 🫘 | B1
W kidney|почка; bladder|мочевой пузырь; ureter|мочеточник; urethra|уретра; urine|моча; filter|фильтровать; waste|отходы; fluid|жидкость
P The kidneys filter the blood.|Почки фильтруют кровь.; Urine goes to the bladder.|Моча попадает в мочевой пузырь.; How often do you urinate?|Как часто вы мочитесь?; Drink enough fluids.|Пейте достаточно жидкости.; I have pain in my lower back.|У меня боль в пояснице.
D D: Do you have any problems with urination? | У вас есть проблемы с мочеиспусканием?
D P: I go to the toilet more often than before. | Я хожу в туалет чаще, чем раньше.
D D: Any pain or burning? | Боль или жжение есть?
D P: A little burning in the morning. | Немного жжёт по утрам.
T How the Kidneys Work
X We have two kidneys, each about the size of a fist. They filter about 180 litres of blood every day and make urine from waste and extra water. The urine travels through the ureters to the bladder and leaves the body through the urethra.
Q How many kidneys do we have?|two|one|four|0
Q The kidneys filter...|blood|food|air|0
Q Urine is stored in...|the bladder|the heart|the lungs|0

## Цистит и инфекции мочевых путей | 🔥 | B1
W cystitis|цистит; burning|жжение; urgency|императивный позыв; frequent|частый; cloudy urine|мутная моча; antibiotic|антибиотик; infection|инфекция; urine sample|образец мочи
P I feel a burning when I urinate.|Я чувствую жжение при мочеиспускании.; I need to go all the time.|Мне нужно ходить постоянно.; My urine is cloudy.|Моя моча мутная.; Please give a urine sample.|Пожалуйста, сдайте образец мочи.; You have a urinary tract infection.|У вас инфекция мочевых путей.
D D: How long have you had these symptoms? | Как давно у вас эти симптомы?
D P: Two days. It burns and I go every hour. | Два дня. Жжёт и хожу каждый час.
D D: It looks like cystitis. I will prescribe antibiotics. | Похоже на цистит. Я выпишу антибиотики.
D P: Should I drink more water? | Нужно пить больше воды?
T Urinary Infections
X A urinary tract infection is caused by bacteria that enter the urethra and travel to the bladder. It is more common in women. Symptoms are burning, frequent urination and cloudy urine. Most cases are treated with antibiotics and a lot of water.
Q The cause is usually...|bacteria|cold weather|sugar|0
Q A common symptom is...|burning|a rash on the hand|a cough|0
Q Treatment includes...|antibiotics and water|surgery only|no treatment|0

## Камни в почках | 🪨 | B1
W kidney stone|камень в почке; colic|колика; sharp pain|острая боль; pass a stone|отойти камню; ultrasound|УЗИ; blood in urine|кровь в моче; dehydration|обезвоживание; crush|дробить
P The pain comes in waves.|Боль приходит волнами.; I think I have a kidney stone.|Думаю, у меня камень в почке.; There is blood in my urine.|В моей моче кровь.; Most small stones pass on their own.|Большинство маленьких камней отходят сами.; Drink two to three litres a day.|Пейте два-три литра в день.
D P: I have terrible pain in my side. It comes and goes. | У меня ужасная боль в боку. То приходит, то уходит.
D D: Does it go down to your groin? | Отдаёт в пах?
D P: Yes, and I felt sick. | Да, и меня тошнило.
D D: This may be a kidney stone. Let us do an ultrasound. | Возможно, это камень. Сделаем УЗИ.
T Kidney Stones
X Kidney stones form when minerals in the urine stick together. A small stone can pass through the urinary tract with plenty of water. A big stone may block the flow and cause strong pain, called renal colic. Then doctors may break it into pieces with sound waves.
Q Stones form from...|minerals|bread|air|0
Q Strong pain from a stone is called...|colic|rash|cough|0
Q Big stones can be...|broken into pieces|eaten|painted|0

## Анализ мочи | 🧪 | B1
W protein|белок; glucose|глюкоза; sediment|осадок; bacteria|бактерии; red cells|эритроциты; white cells|лейкоциты; dipstick|тест-полоска; midstream|средняя порция
P Collect a midstream sample.|Соберите среднюю порцию мочи.; The dipstick shows protein.|Тест-полоска показывает белок.; There are white cells in the sample.|В образце есть лейкоциты.; There is sugar in your urine.|В вашей моче есть сахар.; We will send it to the laboratory.|Мы отправим это в лабораторию.
D D: Your urine test shows some protein. | Ваш анализ мочи показывает немного белка.
D P: Is that bad? | Это плохо?
D D: It can be a sign of kidney stress. We will repeat the test. | Это может быть признаком нагрузки на почки. Мы повторим анализ.
D P: Do I need to prepare? | Нужно готовиться?
T Urine Tests
X A urine test can tell a lot about the body. Protein may show kidney damage, glucose may show diabetes, and white cells and bacteria show an infection. For a clean result, wash first and collect the middle part of the stream.
Q Glucose in urine may show...|diabetes|a broken leg|a cold|0
Q White cells show...|infection|a good mood|age|0
Q Collect the...|middle part|first drop only|nothing|0

## Хроническая болезнь почек | 📉 | B2
W chronic kidney disease|хроническая болезнь почек; creatinine|креатинин; GFR|скорость клубочковой фильтрации; swelling|отёки; fatigue|усталость; blood pressure|давление; stage|стадия; protein in urine|белок в моче
P Your kidney function is reduced.|Функция ваших почек снижена.; We measure your creatinine and GFR.|Мы измеряем креатинин и СКФ.; Control your blood pressure.|Контролируйте давление.; Reduce salt in your diet.|Сократите соль в рационе.; The disease is at stage three.|Болезнь на третьей стадии.
D D: Your kidneys work at about forty percent. | Ваши почки работают примерно на сорок процентов.
D P: Is that serious? | Это серьёзно?
D D: It is stage three. We can slow it down with treatment and diet. | Это третья стадия. Мы можем замедлить её лечением и диетой.
D P: What should I avoid? | Чего мне избегать?
T Chronic Kidney Disease
X Chronic kidney disease develops slowly, often without symptoms. The main causes are diabetes and high blood pressure. Doctors check creatinine and GFR to see how well the kidneys work. Good control of sugar and pressure, less salt and regular tests slow the damage.
Q CKD develops...|slowly|in one hour|only in children|0
Q Main causes include...|diabetes and high pressure|tea|sport|0
Q GFR shows...|kidney function|height|mood|0

## Диализ | 🩸 | B2
W dialysis|диализ; machine|аппарат; session|сеанс; fistula|фистула; needle|игла; fluid restriction|ограничение жидкости; transplant list|список ожидания на пересадку; blood|кровь
P You will start dialysis next week.|Вы начнёте диализ на следующей неделе.; Each session lasts four hours.|Каждый сеанс длится четыре часа.; Do not drink too much fluid.|Не пейте слишком много жидкости.; The machine cleans your blood.|Аппарат очищает вашу кровь.; You are on the transplant list.|Вы в списке на пересадку.
D D: Your kidneys can no longer clean the blood. You need dialysis. | Ваши почки больше не очищают кровь. Вам нужен диализ.
D P: How often? | Как часто?
D D: Three times a week, four hours each time. | Три раза в неделю по четыре часа.
D P: Can I still work? | Я смогу работать?
T Dialysis
X Dialysis does the work of the kidneys when they stop working. In hemodialysis, blood goes through a machine that filters waste and extra fluid, then returns to the body. Patients usually come to the hospital three times a week. It keeps people alive until a transplant, or for the rest of their lives.
Q Dialysis replaces...|kidney work|lung work|brain work|0
Q Patients usually come...|three times a week|once a year|every hour|0
Q Dialysis may continue until...|a transplant|breakfast|tomorrow|0

## Простата и мужское здоровье | 👨‍⚕️ | B2
W prostate|простата; weak stream|слабая струя; night urination|ночные позывы; PSA test|анализ на ПСА; enlarged|увеличенный; benign|доброкачественный; examination|осмотр; hesitancy|затруднённое начало
P I get up three times a night to urinate.|Я встаю три раза за ночь, чтобы помочиться.; The stream is weak.|Струя слабая.; Your prostate is slightly enlarged.|Ваша простата немного увеличена.; We will do a PSA blood test.|Мы сделаем анализ крови на ПСА.; It is a common age-related problem.|Это частая возрастная проблема.
D P: I have to get up at night to urinate. | Мне приходится вставать ночью, чтобы помочиться.
D D: How many times? | Сколько раз?
D P: Two or three times. The stream is also weak. | Два-три раза. И струя слабая.
D D: It may be an enlarged prostate. Let us check. | Возможно, это увеличенная простата. Давайте проверим.
T The Prostate
X The prostate is a small gland below the bladder in men. With age it often grows and presses on the urethra, so the stream gets weak and the man urinates more often at night. This is usually benign. A PSA blood test and an examination help to exclude cancer.
Q The prostate is...|a gland|a bone|a muscle in the arm|0
Q With age it often...|grows|disappears|sings|0
Q A PSA test helps to...|exclude cancer|measure height|cure cold|0

## Недержание мочи | 💧 | B2
W incontinence|недержание; leak|подтекать; pelvic floor|тазовое дно; exercise|упражнение; cough|кашель; embarrassing|неловкий; pad|прокладка; urgency|позыв
P I leak when I cough or laugh.|Я подтекаю, когда кашляю или смеюсь.; It is an embarrassing problem.|Это неловкая проблема.; Pelvic floor exercises can help.|Упражнения для тазового дна могут помочь.; Many people have this problem.|Эта проблема есть у многих.; We can treat it.|Мы можем это лечить.
D P: I am a little embarrassed. I leak urine sometimes. | Мне немного неловко. Иногда у меня подтекает моча.
D D: Please do not worry. It is very common. | Пожалуйста, не волнуйтесь. Это очень часто.
D P: Does it happen when I cough? | Это бывает, когда я кашляю?
D D: Yes, that is stress incontinence. Exercises help a lot. | Да, это стрессовое недержание. Упражнения сильно помогают.
T Bladder Control
X Many people, especially women after childbirth and older adults, have problems with bladder control. Stress incontinence happens with coughing or laughing. Urgency incontinence means a sudden strong need to go. Pelvic floor exercises, bladder training and sometimes medicine help most people.
Q Incontinence means...|loss of bladder control|a kidney stone|a headache|0
Q What may help?|pelvic floor exercises|more sugar|less sleep|0
Q The problem is...|common and treatable|impossible to treat|a secret illness|0

## Анализ крови на почки | 🩺 | B2
W urea|мочевина; electrolytes|электролиты; potassium|калий; sodium|натрий; blood test|анализ крови; elevated|повышенный; kidney function|функция почек; repeat|повторить
P Your creatinine is slightly high.|Ваш креатинин слегка повышен.; Potassium is within the normal range.|Калий в пределах нормы.; We need to repeat the test.|Нужно повторить анализ.; The results show reduced kidney function.|Результаты показывают сниженную функцию почек.; Please drink water before the test.|Пожалуйста, выпейте воды перед анализом.
D D: Your blood test shows high creatinine. | Ваш анализ крови показывает высокий креатинин.
D P: What does that mean? | Что это значит?
D D: Your kidneys may not be filtering well. | Возможно, ваши почки плохо фильтруют.
D P: What do we do next? | Что делаем дальше?
T Kidney Blood Tests
X Doctors check urea and creatinine, which are waste products, and electrolytes such as sodium and potassium. High creatinine means that the kidneys filter less. Too much potassium can be dangerous for the heart. Often the test is repeated to confirm the result.
Q Creatinine is...|a waste product|a vitamin|a bone|0
Q High potassium can affect...|the heart|the hair|the eyes only|0
Q A test is often...|repeated|ignored|sung|0

## Пересадка почки | 🎁 | B2
W transplant|пересадка; donor|донор; recipient|реципиент; rejection|отторжение; immunosuppressant|иммунодепрессант; match|совпадение; surgery|операция; waiting list|список ожидания
P He is waiting for a kidney transplant.|Он ждёт пересадки почки.; His brother is a donor.|Его брат — донор.; The tissue match is good.|Совместимость тканей хорошая.; You will take medicine for life.|Вы будете принимать лекарства всю жизнь.; Watch for signs of rejection.|Следите за признаками отторжения.
D D: We found a donor. Your sister is a good match. | Мы нашли донора. Ваша сестра хорошо подходит.
D P: That is wonderful news. | Это замечательная новость.
D D: The surgery takes about four hours. | Операция длится около четырёх часов.
D P: Will I stop dialysis? | Я перестану ходить на диализ?
T Kidney Transplant
X A kidney transplant gives a patient a healthy kidney from a donor, who may be living or deceased. Doctors check blood type and tissue match. After the operation the patient takes immunosuppressants for life so that the body does not reject the new organ. Most people feel much better and are free from dialysis.
Q A donor is...|a person who gives an organ|a nurse|a machine|0
Q Immunosuppressants prevent...|rejection|cough|sleep|0
Q After a successful transplant, the patient...|no longer needs dialysis|needs more dialysis|cannot walk|0

## Здоровые почки: профилактика | 🛡️ | B1
W prevent|предотвращать; salt|соль; painkillers|обезболивающие; sugar|сахар; healthy weight|здоровый вес; smoking|курение; hydration|питьё воды; regular check|регулярный осмотр
P Drink water during the day.|Пейте воду в течение дня.; Do not take too many painkillers.|Не принимайте слишком много обезболивающих.; Keep your blood pressure under control.|Держите давление под контролем.; Stop smoking.|Бросьте курить.; Have a kidney check once a year.|Проверяйте почки раз в год.
D P: How can I protect my kidneys? | Как защитить мои почки?
D D: Control blood pressure and sugar, drink water and avoid too much salt. | Контролируйте давление и сахар, пейте воду и избегайте избытка соли.
D P: What about painkillers? | А как насчёт обезболивающих?
D D: Use them rarely and only as directed. | Используйте их редко и только по назначению.
T Protect Your Kidneys
X The best protection for the kidneys is a healthy lifestyle. Control your blood pressure and blood sugar, because they are the main causes of kidney damage. Eat less salt, drink enough water, keep a healthy weight and do not smoke. Avoid long use of strong painkillers. People with risk factors should check their kidneys every year.
Q The main enemies of kidneys are...|high pressure and sugar|water|walking|0
Q Eat less...|salt|fruit|vegetables|0
Q People at risk should...|check kidneys yearly|never go to a doctor|drink only coffee|0

## Анатомия мочевой системы у врача | 📖 | B2
W urology|урология; nephrology|нефрология; catheter|катетер; cystoscopy|цистоскопия; referral|направление; specialist|специалист; obstruction|обструкция; flow|поток
P I will refer you to a urologist.|Я направлю вас к урологу.; A nephrologist treats kidney diseases.|Нефролог лечит болезни почек.; We will insert a catheter.|Мы введём катетер.; A camera shows the inside of the bladder.|Камера показывает внутреннюю часть мочевого пузыря.; There is an obstruction.|Есть обструкция.
D D: I would like to refer you to a urologist. | Я хотел бы направить вас к урологу.
D P: What will he do? | Что он будет делать?
D D: He may look inside your bladder with a small camera. | Он может осмотреть мочевой пузырь маленькой камерой.
D P: Is it painful? | Это больно?
T Urology and Nephrology
X Urology is a surgical specialty that treats the urinary tract in men and women and the male reproductive system. Nephrology deals with kidney diseases, mostly with medicines and dialysis. A urologist may use a cystoscope, a thin tube with a camera, to look inside the bladder.
Q A nephrologist treats...|kidney diseases|skin diseases|teeth|0
Q A cystoscope has...|a camera|a heart|a wheel|0
Q Urology includes...|the urinary tract|the eyes|the ears|0
`};
