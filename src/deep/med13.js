export default { id: 'med13', tr: 'med', e: '🦠', t: 'Инфекции и иммунитет', lvl: 'B1', ai: 'an infectious disease doctor', me: 'patient', my: 'P', m: `
## Микробы | 🔬 | B1
W germ|микроб; microbe|микроорганизм; bacteria|бактерии; virus|вирус; fungus|гриб; parasite|паразит; spread|распространяться; host|хозяин; multiply|размножаться; harmless|безвредный
P Viruses are much smaller than bacteria.|Вирусы гораздо меньше бактерий.; Not all bacteria are harmful.|Не все бактерии вредны.; Germs spread through the air.|Микробы распространяются по воздуху.; Parasites live inside a host.|Паразиты живут внутри хозяина.; Fungi can infect the skin.|Грибы могут поражать кожу.
D P: What's the difference between bacteria and viruses? | В чём разница между бактериями и вирусами?
D D: Bacteria are living cells that can multiply by themselves. | Бактерии — живые клетки, которые размножаются сами.
D P: And viruses? | А вирусы?
D D: Viruses need to enter our cells to multiply. | Вирусам нужно проникнуть в наши клетки, чтобы размножаться.
D P: Is that why antibiotics don't kill viruses? | Поэтому антибиотики не убивают вирусы?
D D: Exactly. Antibiotics work only on bacteria. | Именно. Антибиотики действуют только на бактерии.
T Tiny Living Things
X Microbes are everywhere. Most bacteria are harmless, and many in our gut are helpful. Some bacteria, viruses, fungi and parasites cause disease. Bacteria are single living cells; viruses are much smaller and can only multiply inside the cells of a host. That is why antibiotics, which attack bacteria, do not work against viruses.
Q Most bacteria are...|harmless|deadly|viruses|0
Q Viruses multiply...|inside a host's cells|in the air alone|in antibiotics|0
Q Antibiotics work on...|bacteria|viruses|allergies|0

## Иммунная система | 🛡️ | B1
W immune system|иммунная система; white blood cells|лейкоциты; antibody|антитело; antigen|антиген; fight off|побороть; immunity|иммунитет; inflammation|воспаление; lymph nodes|лимфоузлы; weakened|ослабленный; autoimmune|аутоиммунный
P My immune system is weak.|У меня слабый иммунитет.; The body makes antibodies.|Организм вырабатывает антитела.; My lymph nodes are swollen.|Лимфоузлы увеличены.; Fever helps fight infection.|Температура помогает бороться с инфекцией.; It's an autoimmune disease.|Это аутоиммунное заболевание.
D P: Why do my glands swell when I'm ill? | Почему при болезни увеличиваются лимфоузлы?
D D: Lymph nodes are where white blood cells meet the germs. | В лимфоузлах лейкоциты встречаются с микробами.
D P: So swelling is a good sign? | Значит, отёк — хороший знак?
D D: Usually it means your immune system is working. | Обычно это значит, что иммунитет работает.
D P: When should I worry? | Когда беспокоиться?
D D: If a node is hard, painless and growing for weeks. | Если узел твёрдый, безболезненный и растёт неделями.
T Our Defence System
X The immune system protects us from infections. White blood cells find and destroy germs, and some of them make antibodies that recognise a specific microbe. After an infection or a vaccine, the body remembers the germ — this is immunity. In autoimmune diseases, the immune system mistakenly attacks the body's own tissues.
Q Who makes antibodies?|white blood cells|red blood cells|bones|0
Q Immunity means...|the body remembers the germ|you are always ill|no white cells|0
Q In autoimmune disease the immune system attacks...|the body's own tissues|only viruses|nothing|0

## Вакцинация | 💉 | B1
W vaccine|вакцина; vaccinate|вакцинировать; dose|доза; schedule|график; side effect|побочный эффект; sore arm|болит рука; herd immunity|коллективный иммунитет; measles|корь; tetanus|столбняк; up to date|актуальный (о прививках)
P Are my vaccinations up to date?|Мои прививки актуальны?; I need a tetanus booster.|Мне нужна ревакцинация от столбняка.; My arm is sore after the jab.|Рука болит после укола.; Is it safe during pregnancy?|Безопасно при беременности?; Which vaccines does my child need?|Какие прививки нужны ребёнку?
D N: When was your last tetanus vaccine? | Когда была последняя прививка от столбняка?
D P: I really don't remember. Maybe fifteen years ago. | Честно не помню. Может, пятнадцать лет назад.
D N: Since you cut your hand on a rusty nail, you need a booster. | Раз вы порезали руку ржавым гвоздём, нужна ревакцинация.
D P: Will it hurt? | Будет больно?
D N: Just a small scratch. Your arm may be sore tomorrow. | Небольшой укол. Завтра рука может болеть.
D P: Okay, let's do it. | Хорошо, давайте.
R N=Медсестра; ai=a practice nurse
T How Vaccines Work
X A vaccine teaches the immune system to recognise a germ without causing the disease. Afterwards, the body can fight the real infection quickly. Common side effects are a sore arm, tiredness and a mild fever for a day or two. When many people are vaccinated, the germ cannot spread easily, which also protects babies and sick people — this is herd immunity.
Q A vaccine teaches the immune system to...|recognise a germ|stop working|make bones|0
Q A common side effect is...|a sore arm|losing hair|blindness|0
Q Herd immunity protects...|people who can't be vaccinated|only doctors|nobody|0

## Антибиотики и устойчивость | 💊 | B1
W antibiotic|антибиотик; resistance|резистентность; superbug|супербактерия; course|курс; prescribe|назначать; unnecessary|ненужный; leftover|оставшийся; probiotic|пробиотик; culture|посев; sensitive|чувствительный
P Do I really need antibiotics?|Мне действительно нужны антибиотики?; I have some leftover antibiotics at home.|У меня дома остались антибиотики.; They gave me diarrhoea last time.|В прошлый раз от них была диарея.; What is antibiotic resistance?|Что такое резистентность к антибиотикам?; Can you do a culture?|Можете сделать посев?
D P: Can I have antibiotics for my cold? | Можно антибиотики от простуды?
D D: Colds are viral, so antibiotics won't help. | Простуда вирусная, антибиотики не помогут.
D P: But last time I felt better after them. | Но в прошлый раз мне стало лучше после них.
D D: You probably would have got better anyway. Unnecessary antibiotics create resistant bacteria. | Скорее всего, вам стало бы лучше в любом случае. Лишние антибиотики создают устойчивые бактерии.
D P: What does "resistant" mean? | Что значит «устойчивые»?
D D: Bacteria that antibiotics can no longer kill. It's a big global problem. | Бактерии, которых антибиотики больше не убивают. Это большая мировая проблема.
T Antibiotic Resistance
X Every time antibiotics are used, some bacteria survive and become resistant. Using antibiotics when they are not needed — for colds and flu — speeds this up. Resistant "superbugs" can cause infections that are very hard to treat. Take antibiotics only when prescribed, finish the course as instructed and never share leftovers.
Q Using antibiotics for colds...|speeds up resistance|cures colds|has no effect on bacteria|0
Q Superbugs are...|resistant bacteria|strong vitamins|viruses|0
Q Leftover antibiotics should...|never be shared|be given to friends|be taken later|0

## Инфекции мочевых путей | 🚻 | B1
W UTI|инфекция мочевых путей; cystitis|цистит; bladder|мочевой пузырь; kidney|почка; urine sample|анализ мочи; burning|жжение; pass urine|мочиться; frequently|часто; cloudy|мутный; cranberry|клюква
P It burns when I pass urine.|Жжёт при мочеиспускании.; I need to go to the toilet all the time.|Мне постоянно нужно в туалет.; My urine is cloudy and smells strong.|Моча мутная, с сильным запахом.; I have pain in my lower back and fever.|Боль в пояснице и температура.; Can you test my urine?|Можете сделать анализ мочи?
D D: Can you give a urine sample in this pot? | Можете сдать мочу в этот контейнер?
D P: Of course. It really burns when I go. | Конечно. Очень жжёт, когда хожу в туалет.
D D: The dipstick shows an infection. Any fever or back pain? | Тест-полоска показывает инфекцию. Температура или боль в спине?
D P: No, only the burning. | Нет, только жжение.
D D: It's cystitis. A short course of antibiotics will help. Drink plenty of water. | Это цистит. Поможет короткий курс антибиотиков. Пейте больше воды.
D P: How quickly will it get better? | Как быстро станет лучше?
T Urinary Infections
X A urinary tract infection usually affects the bladder (cystitis), causing burning, frequent urination and cloudy urine. It is much more common in women. A simple urine test confirms it. Fever, back pain and vomiting may mean the infection has reached the kidneys, which is more serious and needs urgent treatment.
Q Cystitis affects...|the bladder|the heart|the lungs|0
Q UTIs are more common in...|women|men|children only|0
Q Fever and back pain may mean...|kidney infection|a cold|nothing|0

## Туберкулёз | 🫁 | B1
W tuberculosis (TB)|туберкулёз; night sweats|ночная потливость; weight loss|потеря веса; coughing up blood|кровохарканье; latent|латентный; active|активный; skin test|кожная проба; chest X-ray|рентген лёгких; six-month treatment|шестимесячное лечение; close contact|тесный контакт
P I've been sweating at night.|Ночами я потею.; I've lost weight without trying.|Худею без причины.; I coughed up some blood.|Я откашлял немного крови.; Was I in contact with TB?|У меня был контакт с туберкулёзом?; How long is the treatment?|Сколько длится лечение?
D D: You've had a cough for six weeks, night sweats and weight loss. | У вас шесть недель кашель, ночная потливость и потеря веса.
D P: Yes. And my roommate was treated for TB last year. | Да. И мой сосед по комнате лечился от туберкулёза в прошлом году.
D D: Then we need to check for TB. A chest X-ray and sputum tests. | Тогда нужно проверить на туберкулёз. Рентген и анализы мокроты.
D P: Is TB curable? | Туберкулёз излечим?
D D: Yes, with several medicines taken for at least six months. | Да, несколькими лекарствами минимум шесть месяцев.
D P: Six months! That's long. | Шесть месяцев! Долго.
T Tuberculosis
X TB is a bacterial infection that usually affects the lungs. Symptoms develop slowly: a cough lasting weeks, night sweats, weight loss and sometimes coughing up blood. Many people carry latent TB without symptoms. Active TB is curable, but treatment needs several antibiotics for at least six months, and stopping early creates resistance.
Q TB usually affects...|the lungs|the skin|the eyes|0
Q Treatment lasts at least...|6 months|6 days|6 years|0
Q Latent TB means...|infection without symptoms|very active disease|a vaccine|0

## ВИЧ и ИППП | 🎗️ | B1
W HIV|ВИЧ; STI|ИППП; sexual health clinic|клиника сексуального здоровья; test|анализ; confidential|конфиденциальный; condom|презерватив; PrEP|доконтактная профилактика; viral load|вирусная нагрузка; undetectable|неопределяемый; treatment|лечение
P I'd like a sexual health check.|Я хотел бы пройти проверку на ИППП.; Is the test confidential?|Анализ конфиденциальный?; When will I get the results?|Когда будут результаты?; Is HIV treatable?|ВИЧ лечится?; Where can I get condoms?|Где взять презервативы?
D P: I'd like to be tested. Is it confidential? | Я хотел бы провериться. Это конфиденциально?
D N: Completely. We don't share results without your permission. | Полностью. Мы не передаём результаты без вашего разрешения.
D P: Which tests will you do? | Какие анализы вы сделаете?
D N: A blood test for HIV and syphilis, and a urine test for others. | Анализ крови на ВИЧ и сифилис и мочи на остальное.
D P: When will I know? | Когда узнаю?
D N: In about a week, by text message. | Примерно через неделю, по СМС.
R N=Медсестра; ai=a nurse at a sexual health clinic
T Sexual Health Today
X Sexually transmitted infections are common and many have no symptoms, so regular testing is important. Tests are quick and confidential. HIV is now a manageable long-term condition: with daily treatment, the virus becomes undetectable in the blood and cannot be passed on. Condoms and PrEP help prevent infection.
Q Why is regular testing important?|many STIs have no symptoms|it's fun|it's the law|0
Q With treatment HIV can become...|undetectable|worse|contagious|0
Q Tests at clinics are...|confidential|public|online only|0

## Гепатиты | 🟡 | B1
W hepatitis A|гепатит A; hepatitis B|гепатит B; hepatitis C|гепатит C; contaminated food|заражённая еда; blood-borne|передающийся через кровь; needle|игла; carrier|носитель; liver damage|поражение печени; cure|излечение; tattoo|татуировка
P I got a tattoo abroad.|Я сделал татуировку за границей.; Should I be tested for hepatitis?|Мне провериться на гепатит?; Is there a vaccine?|Есть вакцина?; Can hepatitis C be cured?|Гепатит C излечим?; How is it spread?|Как он передаётся?
D P: I had a tattoo in a small studio abroad. Could I get hepatitis? | Я сделал тату в маленькой студии за границей. Мог я заразиться гепатитом?
D D: If the needles weren't clean, hepatitis B or C is possible. We'll test you. | Если иглы были нечистые, возможен гепатит B или C. Проверим.
D P: Is hepatitis C dangerous? | Гепатит C опасен?
D D: It can damage the liver over many years, but today it can be cured with tablets. | Он может годами повреждать печень, но сегодня излечим таблетками.
D P: And hepatitis B? | А гепатит B?
D D: There's a vaccine. We'll give it if you're not immune. | Есть вакцина. Сделаем, если нет иммунитета.
T Types of Hepatitis
X Hepatitis means inflammation of the liver. Hepatitis A spreads through contaminated food and water and usually gets better on its own. Hepatitis B and C spread through blood, for example shared needles or unsterile tattoos, and B also sexually. Vaccines exist for A and B. Hepatitis C has no vaccine but can now be cured with tablets.
Q Hepatitis A spreads through...|contaminated food and water|blood only|air|0
Q Which can now be cured with tablets?|hepatitis C|hepatitis A|all types|0
Q Vaccines exist for...|A and B|C only|none|0

## Сепсис | 🚨 | B1
W sepsis|сепсис; blood poisoning|заражение крови; life-threatening|угрожающий жизни; mottled skin|мраморная кожа; confusion|спутанность; rapid breathing|частое дыхание; low blood pressure|низкое давление; IV antibiotics|внутривенные антибиотики; drip|капельница; intensive care|реанимация
P She's confused and breathing fast.|Она в спутанности и часто дышит.; His skin looks blotchy.|Кожа у него пятнистая.; Could it be sepsis?|Может быть сепсис?; He hasn't passed urine all day.|Он не мочился весь день.; She's getting worse very quickly.|Ей очень быстро становится хуже.
D P: My grandmother had a urine infection and now she's confused and very cold. | У бабушки была инфекция мочевых путей, а теперь она в спутанности и очень холодная.
D D: Her blood pressure is low and her heart rate is fast. This could be sepsis. | Давление низкое, пульс частый. Это может быть сепсис.
D P: What is sepsis? | Что такое сепсис?
D D: The body's extreme reaction to an infection. We'll start IV antibiotics and fluids now. | Чрезмерная реакция организма на инфекцию. Сейчас начнём внутривенные антибиотики и жидкость.
D P: Is it serious? | Это серьёзно?
D D: Yes, but every hour of fast treatment helps. | Да, но каждый час быстрого лечения помогает.
T Sepsis: Act Fast
X Sepsis is a life-threatening reaction to an infection, when the body starts to damage its own organs. Warning signs include confusion, very fast breathing, mottled or bluish skin, no urine for a day, shivering and feeling extremely unwell. It is a medical emergency: early IV antibiotics and fluids save lives.
Q Sepsis is a reaction to...|an infection|a broken bone|a vitamin|0
Q Which is a warning sign?|confusion|good appetite|calm breathing|0
Q Treatment includes...|IV antibiotics and fluids|rest at home|sunbathing|0

## Гигиена и профилактика | 🧼 | B1
W hygiene|гигиена; hand washing|мытьё рук; soap|мыло; sanitiser|антисептик; cough into your elbow|кашлять в локоть; disinfect|дезинфицировать; surface|поверхность; isolation|изоляция; outbreak|вспышка; prevent|предотвращать
P Wash your hands for twenty seconds.|Мойте руки двадцать секунд.; Cough into your elbow.|Кашляйте в локоть.; Stay at home when you're ill.|Оставайтесь дома, когда болеете.; Disinfect the surfaces.|Продезинфицируйте поверхности.; There's an outbreak at school.|В школе вспышка.
D P: There's a stomach virus going round my son's school. How can we avoid it? | В школе сына ходит кишечный вирус. Как его избежать?
D D: Hand washing with soap is the most important thing. | Самое важное — мытьё рук с мылом.
D P: Is hand gel enough? | Гель достаточно?
D D: Not for this virus. Soap and water work better. | Не для этого вируса. Мыло и вода работают лучше.
D P: Anything else? | Что-нибудь ещё?
D D: Clean the toilet and door handles, and keep him home for 48 hours after symptoms stop. | Мойте унитаз и дверные ручки и держите его дома 48 часов после прекращения симптомов.
T Simple Prevention
X Washing hands with soap and water for at least twenty seconds is one of the most effective ways to prevent infection. Alcohol gel is useful but does not kill all germs, for example norovirus. Covering coughs, cleaning surfaces, staying home when ill and vaccination all reduce the spread of disease.
Q How long should you wash hands?|at least 20 seconds|2 seconds|5 minutes|0
Q Alcohol gel doesn't kill...|norovirus|any germs|nothing|0
Q Stay home after a stomach virus for...|48 hours after symptoms stop|1 hour|a month|0

## Сценка: лихорадка после поездки | 🎬 | B1
W travel history|история поездок; returned|вернулся; tropical|тропический; malaria test|тест на малярию; mosquito bites|укусы комаров; dengue|денге; blood film|мазок крови; prophylaxis|профилактика; fever pattern|характер лихорадки; urgent|срочный
P I've just come back from Africa.|Я только вернулся из Африки.; I had lots of mosquito bites.|Меня сильно кусали комары.; I didn't take malaria tablets.|Я не принимал таблетки от малярии.; My fever comes and goes.|Температура то поднимается, то спадает.; Do I need a malaria test?|Мне нужен тест на малярию?
D D: Have you travelled anywhere in the last few months? | Вы куда-нибудь ездили за последние месяцы?
D P: Yes, I came back from Nigeria two weeks ago. | Да, вернулся из Нигерии две недели назад.
D D: Did you take malaria prevention tablets? | Принимали таблетки для профилактики малярии?
D P: Only for the first week. I forgot the rest. | Только первую неделю. Потом забыл.
D D: We need an urgent malaria test. Any fever after a tropical trip is malaria until proven otherwise. | Нужен срочный тест на малярию. Любая лихорадка после тропиков — малярия, пока не доказано обратное.
D P: Can it be serious? | Это может быть серьёзно?
T Fever After Travel
X Always tell your doctor about recent travel. A fever after visiting a tropical country can be malaria, dengue, typhoid or another infection. Malaria can appear weeks or even months after returning and can become dangerous quickly. A simple blood test diagnoses it. Taking prevention tablets correctly greatly reduces the risk.
Q Why tell the doctor about travel?|it changes the possible diagnosis|it's polite|for statistics|0
Q Malaria can appear...|weeks or months after returning|only on the plane|never after travel|0
Q How is malaria diagnosed?|a blood test|an X-ray|a hearing test|0
`};
