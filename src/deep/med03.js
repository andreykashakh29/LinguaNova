export default { id: 'med03', tr: 'med', e: '💊', t: 'Аптека и лекарства', lvl: 'A2', ai: 'a helpful pharmacist', me: 'customer', my: 'P', roles: { D: 'Фармацевт', P: 'Покупатель' }, m: `
## Что купить в аптеке | 🏪 | A2
W pharmacy|аптека; chemist's|аптека (брит.); medicine|лекарство; tablet|таблетка; pill|пилюля; capsule|капсула; syrup|сироп; drops|капли; cream|мазь, крем; box|упаковка
P I need something for a headache.|Мне нужно что-то от головной боли.; Do you have this in tablets?|Это есть в таблетках?; How much is it?|Сколько стоит?; Can I have a small box?|Можно маленькую упаковку?; Is there anything stronger?|Есть что-нибудь сильнее?
D D: Hello, can I help you? | Здравствуйте, чем помочь?
D P: Yes, I need something for a sore throat. | Да, мне нужно что-то от боли в горле.
D D: Tablets or a spray? | Таблетки или спрей?
D P: A spray, please. | Спрей, пожалуйста.
D D: This one is good. Use it three times a day. | Вот этот хороший. Три раза в день.
D P: Great. How much is it? | Отлично. Сколько стоит?
T Pharmacy Abroad
X In Britain, a pharmacy is often called a chemist's. In the USA, people say drugstore. Pharmacists can give advice about small health problems. Some medicines you can buy freely, but others need a prescription from a doctor. Always say if you have allergies or take other medicines.
Q What do Americans call a pharmacy?|a drugstore|a chemist's|a clinic|0
Q What do some medicines need?|a prescription|a passport|a photo|0
Q What should you always tell the pharmacist?|allergies and other medicines|your address|your job|0

## Рецепт | 📄 | A2
W prescription|рецепт; prescribe|выписывать; over the counter|без рецепта; dose|доза; refill|повторная выдача; generic|аналог (дженерик); brand|бренд; label|этикетка; instructions|инструкция; expire|истекать (срок)
P Do I need a prescription for this?|Мне нужен рецепт?; Can I buy it over the counter?|Это продаётся без рецепта?; Is there a cheaper generic?|Есть дешёвый аналог?; What's the dose?|Какая доза?; Please read the label.|Прочитайте этикетку.
D P: Can I buy antibiotics here? | Можно купить здесь антибиотики?
D D: Only with a prescription, sorry. | Только по рецепту, извините.
D P: I have one from my doctor at home. | У меня есть рецепт от моего врача дома.
D D: I'm afraid it must be from a local doctor. | Боюсь, нужен рецепт местного врача.
D P: I see. Where is the nearest clinic? | Понятно. Где ближайшая клиника?
D D: Just across the street. | Прямо через дорогу.
T Prescription Medicines
X Strong medicines like antibiotics usually need a prescription. A prescription from your home country may not work abroad. Over-the-counter medicines, like simple painkillers, can be bought without one. A generic medicine has the same active ingredient as a brand but is cheaper.
Q Which usually needs a prescription?|antibiotics|plasters|tissues|0
Q A generic medicine is...|cheaper, same ingredient|stronger|illegal|0
Q Does a foreign prescription always work?|yes|not always|never needed|1

## Как принимать лекарство | ⏰ | A2
W take|принимать; before meals|до еды; after meals|после еды; with water|с водой; on an empty stomach|натощак; swallow|глотать; chew|жевать; dissolve|растворять; daily|ежедневно; course|курс
P Take one tablet twice a day.|По одной таблетке два раза в день.; Take it after meals.|Принимать после еды.; Swallow it whole.|Глотать целиком.; Dissolve it in water.|Растворить в воде.; Finish the whole course.|Пропейте весь курс.
D P: How should I take these? | Как это принимать?
D D: One capsule three times a day, after meals. | По одной капсуле три раза в день после еды.
D P: Can I chew them? | Можно жевать?
D D: No, swallow them whole with water. | Нет, глотайте целиком с водой.
D P: And for how long? | И как долго?
D D: Seven days. Finish the whole course. | Семь дней. Пропейте весь курс.
T Reading Instructions
X Medicine instructions use simple phrases. "Take two tablets every four hours" means you wait four hours between doses. "Do not exceed the stated dose" means do not take more. "On an empty stomach" means one hour before eating. Always finish a course of antibiotics, even if you feel better.
Q "Do not exceed the dose" means...|don't take more|take more|take less|0
Q "On an empty stomach" means...|before eating|after eating|with food|0
Q When should you stop antibiotics?|after the full course|when you feel better|after one day|1

## Обезболивающие | 💊 | A2
W painkiller|обезболивающее; paracetamol|парацетамол; ibuprofen|ибупрофен; aspirin|аспирин; strength|дозировка; mg (milligram)|мг; maximum|максимум; side effect|побочный эффект; stomach upset|расстройство желудка; relieve|облегчать
P What do you have for pain?|Что у вас от боли?; Paracetamol or ibuprofen?|Парацетамол или ибупрофен?; What's the maximum per day?|Какой максимум в день?; Does it have side effects?|Есть побочные эффекты?; It relieves pain and fever.|Снимает боль и жар.
D P: I need a painkiller for my back. | Мне нужно обезболивающее для спины.
D D: Ibuprofen is good for muscle pain. Do you have stomach problems? | Ибупрофен хорош при мышечной боли. Проблемы с желудком есть?
D P: Sometimes, yes. | Иногда да.
D D: Then take it with food, or try paracetamol. | Тогда принимайте с едой или возьмите парацетамол.
D P: What's the maximum dose? | Какая максимальная доза?
D D: For paracetamol, four grams a day. | Для парацетамола — четыре грамма в сутки.
T Choosing a Painkiller
X Paracetamol helps with pain and fever and is gentle on the stomach, but too much can damage the liver. Ibuprofen also reduces inflammation, so it is good for muscle and joint pain, but it can upset the stomach. Never take more than the maximum dose written on the box.
Q Which is good for inflammation?|ibuprofen|paracetamol|neither|0
Q Too much paracetamol can damage...|the liver|the knee|the hair|0
Q Ibuprofen can upset...|the stomach|the eyes|the ears|0

## Побочные эффекты | ⚠️ | A2
W side effect|побочный эффект; drowsy|сонный; drowsiness|сонливость; nausea|тошнота; rash|сыпь; dry mouth|сухость во рту; stop taking|прекратить приём; warning|предупреждение; avoid|избегать; alcohol|алкоголь
P This medicine makes me drowsy.|От этого лекарства клонит в сон.; Can I drink alcohol with it?|Можно с алкоголем?; I got a rash after taking it.|После приёма появилась сыпь.; Should I stop taking it?|Мне прекратить приём?; Can I drive?|Мне можно водить?
D P: I started these tablets and now I have a rash. | Я начал эти таблетки, и теперь у меня сыпь.
D D: That may be an allergic reaction. Stop taking them. | Возможно, это аллергия. Прекратите приём.
D P: Is it dangerous? | Это опасно?
D D: Is your face or throat swelling? | Лицо или горло отекает?
D P: No, only the rash on my arms. | Нет, только сыпь на руках.
D D: Okay. Call your doctor today for another medicine. | Хорошо. Позвоните врачу сегодня насчёт другого лекарства.
T Warnings on the Box
X Every medicine can have side effects. Common ones are drowsiness, nausea and dry mouth. "May cause drowsiness" means you should not drive. "Avoid alcohol" means do not drink alcohol with this medicine. A rash, swelling or trouble breathing may be an allergy — stop the medicine and get help.
Q "May cause drowsiness" means...|don't drive|drive faster|eat more|0
Q What could a rash mean?|an allergy|good health|hunger|0
Q "Avoid alcohol" means...|don't drink alcohol|drink a little|drink water|0

## Витамины и добавки | 🍊 | A2
W vitamin|витамин; supplement|добавка; iron|железо; calcium|кальций; vitamin D|витамин D; deficiency|дефицит; immune system|иммунитет; energy|энергия; natural|натуральный; herbal|травяной
P I'd like some vitamin D.|Мне витамин D, пожалуйста.; Is this good for the immune system?|Это полезно для иммунитета?; I feel tired all the time.|Я всё время уставший.; Is it natural?|Это натуральное?; Can I take it with my medicine?|Можно с моим лекарством?
D P: I'm always tired. Can vitamins help? | Я всё время устаю. Витамины помогут?
D D: Maybe. Have you checked your iron level? | Возможно. Вы проверяли уровень железа?
D P: No, never. | Нет, никогда.
D D: A blood test is a good idea first. | Сначала лучше сдать анализ крови.
D P: And vitamin D? | А витамин D?
D D: In winter many people need it. | Зимой он нужен многим.
T Do We Need Supplements?
X Most people get enough vitamins from good food. But some people have a deficiency: for example, low iron causes tiredness, and in northern countries many people lack vitamin D in winter. Herbal products are "natural", but they can still interact with medicines, so ask a pharmacist.
Q Low iron can cause...|tiredness|good sleep|strong hair|0
Q When do many people lack vitamin D?|in winter|in summer|never|0
Q Can herbal products interact with medicines?|yes|no|only at night|0

## Лекарства для детей | 🧸 | A2
W child|ребёнок; baby|младенец; children's|детский; weight|вес; measuring spoon|мерная ложка; sachet|пакетик; suppository|свеча; flavour|вкус; age|возраст; under|младше
P It's for my child.|Это для моего ребёнка.; She is four years old.|Ей четыре года.; He weighs fifteen kilos.|Он весит 15 кг.; Do you have a syrup?|Есть сироп?; Use the measuring spoon.|Используйте мерную ложку.
D P: My son has a fever. What can I give him? | У сына температура. Что ему дать?
D D: How old is he and how much does he weigh? | Сколько ему лет и сколько он весит?
D P: He's three and weighs about fourteen kilos. | Ему три, весит около четырнадцати кило.
D D: This children's syrup is suitable. The dose is on the label. | Подойдёт этот детский сироп. Доза на этикетке.
D P: Can I use a normal spoon? | Можно обычной ложкой?
D D: No, use the measuring spoon in the box. | Нет, мерной ложкой из упаковки.
T Medicine for Children
X Children are not small adults. Their dose depends on their age and weight, and some adult medicines, like aspirin, are not safe for children. Always use the measuring spoon or syringe from the box, not a kitchen spoon. If you are not sure, ask the pharmacist or doctor.
Q A child's dose depends on...|age and weight|eye colour|height only|0
Q Which is not safe for children?|aspirin|water|children's syrup|0
Q What should you use to measure?|the spoon from the box|a kitchen spoon|a cup|0

## Аптечка путешественника | 🧳 | A2
W first-aid kit|аптечка; antiseptic|антисептик; scissors|ножницы; tweezers|пинцет; motion sickness|укачивание; travel|путешествовать; insect repellent|средство от насекомых; rehydration salts|регидратационные соли; pack|упаковать; essential|необходимый
P I get motion sickness.|Меня укачивает.; Do you have insect repellent?|Есть средство от комаров?; I need rehydration salts.|Мне нужны соли для регидратации.; What should I pack?|Что взять с собой?; I need a small first-aid kit.|Мне нужна маленькая аптечка.
D P: I'm going on a boat trip. I always feel sick on boats. | Я еду на морскую прогулку. На лодках меня всегда тошнит.
D D: Take one of these tablets an hour before. | Примите одну таблетку за час до.
D P: Will it make me sleepy? | От неё будет клонить в сон?
D D: A little, yes. | Немного, да.
D P: And do you have something for mosquitoes? | А что-нибудь от комаров?
D D: Yes, this spray works well. | Да, этот спрей хорошо работает.
T A Travel First-Aid Kit
X A good travel kit includes plasters, antiseptic, painkillers, medicine for diarrhoea, rehydration salts and insect repellent. If you get motion sickness, bring tablets for it. Take your own regular medicines in your hand luggage, with the original box and a copy of your prescription.
Q Where should you carry regular medicines?|in hand luggage|in checked bag only|at home|0
Q Motion sickness tablets: when?|an hour before|after the trip|never|0
Q What's in a good kit?|plasters and antiseptic|a laptop|shoes|0

## Хранение и срок годности | 📦 | A2
W store|хранить; fridge|холодильник; room temperature|комнатная температура; expiry date|срок годности; out of reach|в недоступном месте; dispose of|утилизировать; sealed|запечатанный; opened|вскрытый; damp|сырость; sunlight|солнечный свет
P Store in a cool, dry place.|Хранить в прохладном сухом месте.; Keep out of reach of children.|Хранить в недоступном для детей месте.; Check the expiry date.|Проверьте срок годности.; Keep it in the fridge.|Храните в холодильнике.; It has expired.|Срок годности истёк.
D P: Should I keep this in the fridge? | Это хранить в холодильнике?
D D: Yes, after you open it. | Да, после вскрытия.
D P: How long can I use it after opening? | Сколько можно использовать после вскрытия?
D D: Four weeks. Write the date on the box. | Четыре недели. Напишите дату на коробке.
D P: Good idea. And old medicines? | Хорошая идея. А старые лекарства?
D D: Bring them back here. We dispose of them safely. | Приносите сюда. Мы их безопасно утилизируем.
T Keep Medicines Safe
X Most medicines should be stored at room temperature, away from sunlight and damp. That's why a bathroom is not a good place. Some, like insulin and some eye drops, need the fridge. Always keep medicines out of reach of children and never use them after the expiry date.
Q Why is a bathroom bad for medicines?|it's damp|it's dark|it's small|0
Q Which often needs a fridge?|insulin|tablets for headache|plasters|0
Q After the expiry date...|don't use it|use double|use only at night|0

## Покупаем средства гигиены | 🧴 | A2
W toothpaste|зубная паста; shampoo|шампунь; razor|бритва; sanitary pads|прокладки; nappies|подгузники; soap|мыло; hand gel|антисептик для рук; lip balm|бальзам для губ; moisturiser|увлажняющий крем; deodorant|дезодорант
P Where can I find toothpaste?|Где зубная паста?; Do you sell nappies?|У вас есть подгузники?; I need something for dry skin.|Мне нужно что-то для сухой кожи.; Which aisle?|Какой ряд?; Do you have a smaller size?|Есть размер поменьше?
D P: Excuse me, where's the toothpaste? | Извините, где зубная паста?
D D: Aisle three, next to the shampoo. | Третий ряд, рядом с шампунем.
D P: And something for very dry lips? | И что-нибудь для очень сухих губ?
D D: Try this lip balm. It's very good. | Попробуйте этот бальзам. Очень хороший.
D P: Thanks. Can I pay by card? | Спасибо. Можно картой?
D D: Of course. | Конечно.
T More Than Medicine
X Pharmacies in many countries sell much more than medicine. You can buy soap, shampoo, toothpaste, baby products and creams. Big pharmacies have aisles with signs. If you can't find something, ask "Where can I find…?" Staff are usually happy to help.
Q What else do pharmacies sell?|soap and shampoo|cars|furniture|0
Q How to ask for help?|Where can I find…?|Give me…!|Nothing|0
Q What are aisles?|rows in a shop|types of pill|doctors|0

## Объяснить проблему фармацевту | 🗣️ | A2
W symptom|симптом; how long|как долго; already|уже; tried|пробовал; work|действовать, помогать; recommend|рекомендовать; suitable|подходящий; pregnant|беременная; breastfeeding|кормящая; condition|заболевание
P I've already tried paracetamol.|Я уже пробовал парацетамол.; It didn't work.|Не помогло.; What do you recommend?|Что посоветуете?; Is it suitable during pregnancy?|Можно при беременности?; I have high blood pressure.|У меня высокое давление.
D D: What are your symptoms? | Какие симптомы?
D P: A blocked nose and headache for two days. | Заложен нос и болит голова два дня.
D D: Have you tried anything? | Что-нибудь пробовали?
D P: Paracetamol, but it didn't really work. | Парацетамол, но особо не помогло.
D D: Do you have high blood pressure? | Высокое давление есть?
D P: Yes, I do. Is that a problem? | Да. Это проблема?
T The Pharmacist Asks Questions
X A good pharmacist asks questions before giving medicine: Who is it for? What are the symptoms? How long? Have you tried anything? Do you have other conditions or take other medicines? For example, some nose sprays and decongestants are not suitable for people with high blood pressure.
Q Why does the pharmacist ask questions?|to choose safe medicine|to be friendly only|to sell more|0
Q Some decongestants are not for people with...|high blood pressure|blue eyes|long hair|0
Q Which is a good answer?|"I've already tried paracetamol."|"No questions!"|"Just give me something."|0

## В аптеке: итоговая сценка | 🎬 | A2
W counter|прилавок; queue|очередь; receipt|чек; pay|платить; change|сдача; insurance|страховка; discount|скидка; pack size|размер упаковки; in stock|в наличии; order|заказать
P Is it in stock?|Это есть в наличии?; Can you order it?|Можете заказать?; Can I have a receipt?|Можно чек?; Does insurance cover this?|Страховка это покрывает?; When will it arrive?|Когда привезут?
D P: Do you have this medicine? Here's the name. | У вас есть это лекарство? Вот название.
D D: Sorry, it's not in stock. I can order it. | Извините, нет в наличии. Могу заказать.
D P: When will it arrive? | Когда привезут?
D D: Tomorrow afternoon. | Завтра после обеда.
D P: Okay. Can I have a receipt for my insurance? | Хорошо. Можно чек для страховки?
D D: Of course, here you are. | Конечно, держите.
T A Smooth Visit
X Before you go to a pharmacy abroad, write down the name of your medicine and its active ingredient — brand names change from country to country. Keep the receipt if you have travel insurance, because you may get your money back. If something is not in stock, ask them to order it.
Q Why write the active ingredient?|brand names change|it's shorter|for fun|0
Q Why keep the receipt?|for insurance|for a souvenir|no reason|0
Q If it's not in stock...|ask them to order it|leave the country|shout|0
`};
