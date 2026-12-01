export default { id: 'med16', tr: 'med', e: '🧪', t: 'Анализы и диагностика', lvl: 'B1', ai: 'a doctor explaining test results', me: 'patient', my: 'P', m: `
## Сдача крови | 💉 | B1
W blood test|анализ крови; sample|образец; vein|вена; needle|игла; tourniquet|жгут; fasting|натощак; bruise|синяк; faint|потерять сознание; label|маркировать; tube|пробирка
P Do I need to fast before the test?|Нужно сдавать натощак?; I feel faint when I see blood.|Мне становится дурно при виде крови.; Which arm do you prefer?|Какую руку удобнее?; Make a fist, please.|Сожмите кулак.; Press on the cotton wool.|Прижмите ватку.
D N: Have you eaten anything this morning? | Вы что-нибудь ели утром?
D P: No, just water, like you said. | Нет, только воду, как вы сказали.
D N: Perfect. Roll up your sleeve and make a fist. Small scratch now. | Отлично. Закатайте рукав и сожмите кулак. Сейчас будет небольшой укол.
D P: I don't like needles. | Я не люблю иглы.
D N: Look away and breathe slowly. All done! Press here for a minute. | Отвернитесь и дышите медленно. Всё! Прижмите здесь на минуту.
D P: That wasn't so bad. | Было не так уж плохо.
R N=Медсестра; ai=a phlebotomist (nurse taking blood)
T Giving a Blood Sample
X A nurse takes blood from a vein, usually inside the elbow. A tourniquet makes the vein bigger, and the blood goes into small labelled tubes. Some tests, like glucose and cholesterol, need fasting — no food for 8 to 12 hours, but water is fine. If you feel faint, tell the nurse; you can lie down. Press firmly afterwards to prevent a bruise.
Q Fasting usually means no food for...|8–12 hours|1 hour|2 days|0
Q Why press after the test?|to prevent a bruise|to warm the arm|no reason|0
Q During fasting you can drink...|water|coffee with sugar|juice|0

## Общий анализ крови | 🔴 | B1
W full blood count|общий анализ крови; red blood cells|эритроциты; white blood cells|лейкоциты; platelets|тромбоциты; haemoglobin|гемоглобин; anaemia|анемия; iron deficiency|дефицит железа; infection|инфекция; normal range|норма; slightly low|немного снижен
P My haemoglobin is low.|У меня низкий гемоглобин.; Do I have anaemia?|У меня анемия?; My white cells are high.|Лейкоциты повышены.; Is it within the normal range?|Это в пределах нормы?; What does "platelets" mean?|Что значит «тромбоциты»?
D D: Your haemoglobin is slightly low — you have mild anaemia. | Гемоглобин немного снижен — лёгкая анемия.
D P: Is that why I'm so tired? | Поэтому я так устаю?
D D: Probably. Your iron is low too. | Вероятно. Железо тоже снижено.
D P: Why would my iron be low? | Почему железо может быть низким?
D D: Heavy periods are the most common reason. We'll start iron tablets. | Самая частая причина — обильные месячные. Начнём таблетки железа.
D P: How long until I feel better? | Когда станет лучше?
T Understanding a Blood Count
X A full blood count measures three types of cells. Red blood cells carry oxygen using haemoglobin; low haemoglobin is called anaemia and causes tiredness and breathlessness. White blood cells fight infection and are often high during infections. Platelets help the blood clot. Results are compared with a normal range.
Q Haemoglobin carries...|oxygen|sugar|fat|0
Q White blood cells are often high during...|infections|sleep|holidays|0
Q Platelets help...|blood clot|digest food|see|0

## Биохимия: почки, печень, сахар | 🧫 | B1
W kidney function|функция почек; creatinine|креатинин; eGFR|СКФ; liver enzymes|печёночные ферменты; glucose|глюкоза; cholesterol|холестерин; electrolytes|электролиты; potassium|калий; sodium|натрий; raised|повышенный
P My kidney function is reduced.|Функция почек снижена.; My liver enzymes are raised.|Печёночные ферменты повышены.; What's my cholesterol?|Какой у меня холестерин?; Is my sugar normal?|Сахар в норме?; Should I repeat the test?|Нужно пересдать?
D D: Most of your results are normal. Your potassium is a little high. | Большинство результатов в норме. Калий немного повышен.
D P: Is that dangerous? | Это опасно?
D D: Slightly high is often due to the sample. We'll repeat it. | Небольшое повышение часто из-за забора. Пересдадим.
D P: And my kidneys? | А почки?
D D: Your eGFR is 85 — that's normal for your age. | СКФ 85 — норма для вашего возраста.
D P: Good to hear. | Хорошо.
T Chemistry Tests
X Biochemistry tests check how organs work. Creatinine and eGFR show kidney function; liver enzymes show liver health. Electrolytes like sodium and potassium must stay in a narrow range for the heart and nerves to work properly. Doctors often repeat a test before acting on a single slightly abnormal result.
Q eGFR shows...|kidney function|eye health|bone strength|0
Q Electrolytes include...|sodium and potassium|vitamins A and C|proteins only|0
Q A single slightly abnormal result is often...|repeated|ignored forever|treated with surgery|0

## Анализ мочи | 🧪 | B1
W urine sample|образец мочи; midstream|средняя порция; container|контейнер; dipstick|тест-полоска; protein|белок; blood in urine|кровь в моче; infection|инфекция; pregnancy test|тест на беременность; sterile|стерильный; lab|лаборатория
P Where can I give a urine sample?|Где сдать мочу?; I need to fill this pot?|Нужно наполнить этот контейнер?; There was blood in my urine.|В моче была кровь.; What's a midstream sample?|Что такое средняя порция?; When will the lab results come?|Когда будут результаты из лаборатории?
D N: We need a midstream urine sample. | Нам нужна средняя порция мочи.
D P: What does midstream mean? | Что значит средняя порция?
D N: Start to pass urine into the toilet, then fill the pot, then finish in the toilet. | Начните мочиться в унитаз, затем наполните контейнер, закончите в унитаз.
D P: How much do you need? | Сколько нужно?
D N: Just halfway. Write your name on the label. | Только до половины. Напишите имя на этикетке.
D P: Okay, I'll be back in a minute. | Хорошо, сейчас вернусь.
R N=Медсестра; ai=a practice nurse
T What Urine Tells Us
X A urine test is quick and painless. A dipstick shows signs of infection, blood, protein and sugar in minutes. A midstream sample is less likely to be contaminated by bacteria from the skin. Blood in the urine, even once and without pain, should always be investigated. Protein in urine can be an early sign of kidney damage.
Q A midstream sample is less likely to be...|contaminated|painful|expensive|0
Q Blood in urine should be...|investigated|ignored|normal|0
Q Protein in urine can show...|kidney damage|good health|hunger|0

## Рентген и КТ | ☢️ | B1
W X-ray|рентген; CT scan|КТ; radiation|излучение; radiographer|рентгенолаборант; contrast dye|контрастное вещество; hold still|не двигайтесь; metal|металл; pregnant|беременная; image|изображение; radiologist|радиолог
P Is the radiation dangerous?|Излучение опасно?; Should I remove my jewellery?|Снять украшения?; I might be pregnant.|Возможно, я беременна.; Will I get an injection of dye?|Мне будут вводить контраст?; Who reads the images?|Кто расшифровывает снимки?
D R: Please remove your necklace and any metal. | Снимите цепочку и весь металл.
D P: Okay. Is there any chance you'll need dye? | Хорошо. Может понадобиться контраст?
D R: Yes, for this CT. You may feel warm for a few seconds. | Да, для этой КТ. Несколько секунд может быть тепло.
D P: Is it safe? | Это безопасно?
D R: Very. Do you have any allergies or kidney problems? | Вполне. Есть аллергии или проблемы с почками?
D P: No, none. | Нет, никаких.
R R=Рентгенолаборант; ai=a radiographer
T Imaging with Radiation
X X-rays and CT scans use radiation to make images of the inside of the body. X-rays are good for bones and the chest; CT scans make detailed cross-sections. The radiation dose is small, but always tell staff if you might be pregnant. Contrast dye makes blood vessels and organs clearer. A radiologist is a doctor who interprets the images.
Q X-rays are good for...|bones and the chest|blood sugar|hearing|0
Q Always tell staff if you...|might be pregnant|are hungry|are tired|0
Q Who interprets images?|a radiologist|a pharmacist|a receptionist|0

## МРТ и УЗИ | 🧲 | B1
W MRI|МРТ; magnet|магнит; tunnel|тоннель; noisy|шумный; claustrophobic|страдающий клаустрофобией; pacemaker|кардиостимулятор; ultrasound|УЗИ; gel|гель; probe|датчик; full bladder|полный мочевой пузырь
P I'm claustrophobic.|У меня клаустрофобия.; Is the MRI very noisy?|МРТ очень шумная?; I have a pacemaker.|У меня кардиостимулятор.; Do I need a full bladder?|Нужен полный мочевой пузырь?; The gel is cold!|Гель холодный!
D P: I'm a bit claustrophobic. How long is the MRI? | У меня лёгкая клаустрофобия. Сколько длится МРТ?
D R: About thirty minutes. You'll have headphones with music and a call button. | Около тридцати минут. Будут наушники с музыкой и кнопка вызова.
D P: Can I come out if I panic? | Можно выйти, если запаникую?
D R: Yes, just press the button. Close your eyes before going in. | Да, просто нажмите кнопку. Закройте глаза перед въездом.
D P: Do you have any metal questions? | Вы спросите про металл?
D R: Yes — any implants, pacemaker or metal fragments? | Да — импланты, стимулятор или металлические осколки?
R R=Рентгенолаборант; ai=an MRI radiographer
T Imaging Without Radiation
X MRI uses a strong magnet and radio waves, not radiation, to make detailed images of the brain, spine, joints and soft tissues. It is noisy and takes 20 to 60 minutes inside a tunnel. People with pacemakers or some metal implants may not be able to have it. Ultrasound uses sound waves and gel on the skin; it is safe in pregnancy.
Q MRI uses...|a magnet and radio waves|X-rays|sound only|0
Q Ultrasound is safe in...|pregnancy|nobody|only men|0
Q Who may not have an MRI?|people with some pacemakers|children|tall people|0

## Эндоскопия и биопсия | 🔭 | B1
W endoscopy|эндоскопия; camera|камера; throat spray|спрей для горла; sedation|седация; biopsy|биопсия; tissue|ткань; pathology|патоморфология; benign|доброкачественный; malignant|злокачественный; results in two weeks|результаты через две недели
P Will I be asleep?|Я буду спать?; What is a biopsy?|Что такое биопсия?; Is it benign?|Это доброкачественное?; When will the pathology results come?|Когда будут результаты гистологии?; Can someone take me home?|Кто-то может отвезти меня домой?
D D: During the endoscopy I took two small biopsies. | Во время эндоскопии я взял две небольшие биопсии.
D P: Why? Did you see something bad? | Зачем? Увидели что-то плохое?
D D: There was some inflammation. Biopsies are routine to be sure. | Было небольшое воспаление. Биопсия — обычная процедура для уверенности.
D P: When will I know? | Когда узнаю?
D D: The pathology results take about two weeks. | Результаты гистологии — около двух недель.
D P: Okay. That's a long wait. | Хорошо. Долго ждать.
T Looking Closer
X An endoscopy is a test where a thin flexible camera looks inside the body, for example the stomach or bowel. Patients can have throat spray or sedation. A biopsy is a small piece of tissue taken for examination under a microscope. Pathologists decide if cells are benign (not cancer) or malignant (cancer).
Q A biopsy is examined under...|a microscope|an X-ray|a thermometer|0
Q Benign means...|not cancer|cancer|infection|0
Q After sedation you need...|someone to take you home|to drive yourself|nothing|0

## Норма и отклонения | 📊 | B1
W result|результат; reference range|референсный интервал; borderline|пограничный; abnormal|отклоняющийся от нормы; within normal limits|в пределах нормы; trend|динамика; false positive|ложноположительный; repeat|повторить; significant|значимый; reassuring|обнадёживающий
P Is this result significant?|Этот результат значимый?; It's borderline.|Это пограничное значение.; What's the reference range?|Какой референсный интервал?; Could it be a false positive?|Может быть ложноположительный?; Is it better than last time?|Лучше, чем в прошлый раз?
D P: The app says my vitamin B12 is "low" in red. Is that serious? | Приложение показывает, что мой B12 «низкий», красным. Это серьёзно?
D D: It's just below the range — borderline. | Чуть ниже нормы — пограничный.
D P: So I don't need treatment? | Значит, лечение не нужно?
D D: Let's look at the trend. Last year it was the same, and you have no symptoms. | Посмотрим динамику. В прошлом году было так же, и симптомов нет.
D P: That's reassuring. | Это обнадёживает.
D D: We'll recheck it in six months. | Перепроверим через полгода.
T Reading Your Results
X Laboratory results come with a reference range — the values found in most healthy people. A result slightly outside the range is not always a problem; about 5% of healthy people fall outside it. Doctors look at the whole picture: symptoms, previous results and the trend over time. A false positive is a result that wrongly suggests a disease.
Q A reference range shows...|values in most healthy people|perfect values|disease values|0
Q Doctors look at...|the whole picture and trend|only the colour red|nothing|0
Q A false positive wrongly suggests...|a disease|health|nothing|0

## Генетика и тесты | 🧬 | B1
W gene|ген; DNA|ДНК; inherited|наследственный; genetic test|генетический тест; mutation|мутация; carrier|носитель; family tree|родословная; counsellor|консультант; risk|риск; screening|скрининг
P It runs in my family.|Это у нас в семье.; Should I have a genetic test?|Мне сделать генетический тест?; Am I a carrier?|Я носитель?; Will my children inherit it?|Мои дети унаследуют это?; What does the result mean for me?|Что результат значит для меня?
D P: My mother and aunt had breast cancer young. Should I be tested? | У мамы и тёти рано был рак груди. Мне провериться?
D G: That family history may suggest an inherited gene. Let's draw your family tree. | Такой анамнез может говорить о наследственном гене. Нарисуем родословную.
D P: What if I have the gene? | А если ген есть?
D G: Then we'd offer extra screening and talk about ways to reduce the risk. | Тогда предложим дополнительный скрининг и обсудим, как снизить риск.
D P: It's a lot to think about. | Есть о чём подумать.
D G: Yes. Take your time — you don't have to decide today. | Да. Не спешите — решать сегодня не нужно.
R G=Генетик-консультант; ai=a genetic counsellor
T Genes and Health
X Genes in our DNA are inherited from our parents. Some gene changes, called mutations, increase the risk of diseases like certain cancers or heart conditions. A genetic counsellor helps people decide whether to test and understand what results mean for them and their family. A carrier has one copy of a gene change but usually no disease.
Q Genes are inherited from...|parents|friends|food|0
Q A genetic counsellor helps...|decide and understand testing|perform surgery|sell medicine|0
Q A carrier usually...|has no disease|is very ill|has no genes|0

## Онкология: обследования | 🎗️ | B1
W cancer|рак; tumour|опухоль; stage|стадия; spread|распространение; scan|исследование; oncologist|онколог; chemotherapy|химиотерапия; radiotherapy|лучевая терапия; prognosis|прогноз; multidisciplinary team|мультидисциплинарная команда
P What stage is it?|Какая стадия?; Has it spread?|Есть ли метастазы?; What are the treatment options?|Какие варианты лечения?; What's the prognosis?|Каков прогноз?; Can I bring my wife next time?|Можно в следующий раз взять жену?
D D: The biopsy shows a cancer, but the scans show it hasn't spread. | Биопсия показывает рак, но исследования показывают, что он не распространился.
D P: So it's early? | Значит, ранний?
D D: Yes, stage one. The team recommends surgery first. | Да, первая стадия. Команда рекомендует сначала операцию.
D P: Will I need chemotherapy? | Понадобится химиотерапия?
D D: Probably not, but we'll know after the operation. | Скорее всего, нет, но узнаем после операции.
D P: Can I bring my wife next time? | Можно в следующий раз прийти с женой?
T Diagnosing Cancer
X When cancer is found, doctors need to know its type and stage — how big it is and whether it has spread. Scans like CT, MRI or PET help with staging. A multidisciplinary team of surgeons, oncologists, radiologists and nurses plans the treatment, which may include surgery, chemotherapy, radiotherapy or newer targeted drugs. Early-stage cancers often have a good prognosis.
Q Staging tells...|size and spread|blood type|age|0
Q Who plans treatment?|a multidisciplinary team|the patient alone|a pharmacist|0
Q Early-stage cancers often have...|a good prognosis|no treatment|no hope|0

## Чек-ап | 📋 | B1
W check-up|чек-ап; health screening|диспансеризация; blood pressure|давление; BMI|ИМТ; cholesterol|холестерин; age group|возрастная группа; recommended|рекомендуемый; every three years|раз в три года; lifestyle advice|советы по образу жизни; healthy|здоровый
P I'd like a general check-up.|Хочу пройти общий чек-ап.; Which tests are recommended for my age?|Какие анализы рекомендованы для моего возраста?; How often should I check my blood pressure?|Как часто проверять давление?; Do I need any screening?|Нужен ли мне скрининг?; I feel healthy, but I want to be sure.|Чувствую себя здоровым, но хочу убедиться.
D P: I'm 45 and feel fine, but I'd like a check-up. | Мне 45, я хорошо себя чувствую, но хочу чек-ап.
D D: Good idea. We'll check blood pressure, weight, cholesterol and sugar. | Хорошая идея. Проверим давление, вес, холестерин и сахар.
D P: What about a full body scan? | А полное сканирование тела?
D D: That's not recommended without symptoms — it often finds harmless things that cause worry. | Без симптомов это не рекомендуется — часто находит безвредное, что вызывает тревогу.
D P: I see. Anything else? | Понятно. Что-нибудь ещё?
D D: Bowel screening from fifty, and of course: don't smoke and stay active. | Скрининг кишечника с пятидесяти и, конечно: не курите и будьте активны.
T Smart Screening
X Good screening finds common, treatable problems early: high blood pressure, high cholesterol, diabetes and some cancers. Recommendations depend on age and sex. More tests are not always better — scans without symptoms often find harmless "incidental" findings that lead to anxiety and extra procedures. The basics — not smoking, activity and healthy eating — matter most.
Q Good screening finds...|common treatable problems early|every possible problem|nothing|0
Q Full body scans without symptoms often...|find harmless things|cure diseases|are required|0
Q What matters most?|the basics of a healthy life|many scans|expensive tests|0

## Сценка: обсуждение результатов | 🎬 | B1
W results|результаты; explain|объяснить; mean|означать; next step|следующий шаг; worried|обеспокоенный; reassure|успокоить; follow-up|контроль; printout|распечатка; question|вопрос; plan|план
P What do these results mean?|Что значат эти результаты?; What's the next step?|Какой следующий шаг?; Should I be worried?|Мне стоит волноваться?; Can I have a printout?|Можно распечатку?; Let me check I understand.|Проверю, правильно ли я понял.
D D: Your results are back. Most are normal, but your sugar is high. | Результаты готовы. Большинство в норме, но сахар высокий.
D P: Let me check I understand — do I have diabetes? | Проверю, правильно ли понял — у меня диабет?
D D: Not yet. It's prediabetes — a warning sign. | Пока нет. Это преддиабет — предупреждающий знак.
D P: What's the next step? | Какой следующий шаг?
D D: Lifestyle changes and a repeat test in a year. | Изменение образа жизни и повторный анализ через год.
D P: Can I have a printout to show my wife? | Можно распечатку, чтобы показать жене?
T Talking About Results
X When you get test results, make sure you understand three things: what the result means, whether you need to worry, and what happens next. A useful technique is to repeat the information in your own words: "Let me check I understand…" Ask for a printout or access to your results online to keep a record.
Q What three things should you understand?|meaning, worry level, next step|price, place, time|nothing|0
Q "Let me check I understand" is used to...|repeat in your own words|end the visit|complain|0
Q Why ask for a printout?|to keep a record|to decorate|to sell|0
`};
