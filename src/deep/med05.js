export default { id: 'med05', tr: 'med', e: '✈️', t: 'Здоровье в путешествии', lvl: 'A2', ai: 'a doctor who helps tourists', me: 'tourist', my: 'P', m: `
## Медицинская страховка | 🛡️ | A2
W travel insurance|туристическая страховка; policy|полис; cover|покрывать; claim|заявление на выплату; emergency number|номер экстренной связи; reimburse|возмещать; excluded|не покрывается; pre-existing condition|хроническое заболевание; assistance|помощь; policy number|номер полиса
P I have travel insurance.|У меня есть туристическая страховка.; Here is my policy number.|Вот номер моего полиса.; Does my insurance cover this?|Страховка это покрывает?; I need to make a claim.|Мне нужно подать заявление.; Can you call my insurance company?|Можете позвонить в мою страховую?
D P: Hello, I'm calling about my travel insurance. | Здравствуйте, я звоню по поводу туристической страховки.
D A: Of course. What's your policy number? | Конечно. Какой номер полиса?
D P: It's 4-7-2-9-1-5. I hurt my knee skiing. | 4-7-2-9-1-5. Я повредил колено на лыжах.
D A: I'm sorry. Are you at a hospital now? | Сочувствую. Вы сейчас в больнице?
D P: Not yet. Where should I go? | Пока нет. Куда мне ехать?
D A: I'll send you the address of our partner clinic. | Я пришлю адрес нашей клиники-партнёра.
R A=Оператор страховой; ai=an insurance assistance operator
T Before You Travel
X Always buy travel insurance before your trip. Read your policy: some activities, like skiing or diving, may be excluded. Save the emergency assistance number in your phone. In many cases you must call the insurance company before you go to a hospital, and keep all receipts for your claim.
Q When should you buy insurance?|before the trip|after you get ill|never|0
Q What may be excluded?|skiing or diving|walking|eating|0
Q What should you keep?|all receipts|only photos|nothing|0

## Экстренный звонок | ☎️ | A2
W emergency|экстренная ситуация; ambulance|скорая помощь; call|звонить; 112 / 911|номер экстренной службы; address|адрес; conscious|в сознании; breathing|дышит; hurry|спешить; located|находиться; operator|диспетчер
P I need an ambulance!|Нужна скорая!; Someone has collapsed.|Человек упал без сознания.; He's not breathing.|Он не дышит.; We are at the Grand Hotel.|Мы в отеле «Гранд».; Please hurry!|Пожалуйста, быстрее!
D O: Emergency. Which service do you need? | Экстренная служба. Какая служба нужна?
D P: Ambulance, please! A man has fallen in the street. | Скорую! Мужчина упал на улице.
D O: Is he conscious? Is he breathing? | Он в сознании? Дышит?
D P: He's breathing, but he doesn't answer. | Дышит, но не отвечает.
D O: What's the address? | Какой адрес?
D P: Main Street, next to the train station. | Мейн-стрит, рядом с вокзалом.
R O=Диспетчер; ai=an emergency operator; you=a witness
T Emergency Numbers
X In the European Union the emergency number is 112. In the USA and Canada it is 911, and in the UK you can call 999 or 112. The operator will ask: which service, what happened, where you are, and if the person is conscious and breathing. Speak slowly and don't hang up first.
Q The EU emergency number is...|112|911|555|0
Q What will the operator ask?|where you are|your favourite food|your salary|0
Q Should you hang up first?|no|yes|it doesn't matter|0

## Акклиматизация и смена часовых поясов | 🌍 | A2
W jet lag|джетлаг; time zone|часовой пояс; altitude|высота; altitude sickness|горная болезнь; climate|климат; humid|влажный; adjust|приспособиться; sleepless|бессонный; daylight|дневной свет; hydrate|пить достаточно воды
P I have jet lag.|У меня джетлаг.; I can't sleep at night.|Не могу спать ночью.; I feel sick at high altitude.|На высоте мне плохо.; It's very humid here.|Здесь очень влажно.; How long to adjust?|Сколько привыкать?
D P: I arrived yesterday from Asia and I can't sleep. | Я вчера прилетел из Азии и не могу спать.
D D: That's jet lag. Try to stay awake until the evening. | Это джетлаг. Постарайтесь не спать до вечера.
D P: I'm so tired in the afternoon. | Днём я так устаю.
D D: Go outside in daylight. It helps your body clock. | Выходите на дневной свет. Это помогает внутренним часам.
D P: Can I take sleeping pills? | Можно снотворное?
D D: Only for one or two nights, if needed. | Только на одну-две ночи, если нужно.
T Your Body Clock
X When you fly across many time zones, your body clock is confused — this is jet lag. You feel sleepy in the day and awake at night. Daylight, meals at local times and drinking water help. In the mountains, above 2,500 metres, some people get altitude sickness with headaches and nausea; go up slowly.
Q What helps jet lag?|daylight and local meal times|sleeping all day|coffee at night|0
Q Altitude sickness can start above...|2,500 metres|100 metres|50 metres|0
Q In the mountains you should go up...|slowly|very fast|at night|0

## Безопасная еда и вода | 🚰 | A2
W tap water|водопроводная вода; bottled water|бутилированная вода; safe|безопасный; raw|сырой; undercooked|недоваренный; peel|чистить (фрукты); ice cubes|кубики льда; street food|уличная еда; hygiene|гигиена; wash hands|мыть руки
P Is the tap water safe to drink?|Воду из-под крана можно пить?; No ice, please.|Без льда, пожалуйста.; Is this meat well cooked?|Это мясо хорошо прожарено?; I'll have bottled water.|Мне бутилированную воду.; Where can I wash my hands?|Где можно помыть руки?
D P: Is the tap water safe here? | Здесь можно пить воду из-под крана?
D W: It's better to drink bottled water. | Лучше пить бутилированную.
D P: And the ice in drinks? | А лёд в напитках?
D W: Our ice is made from filtered water. | Наш лёд из фильтрованной воды.
D P: Great. And is the chicken well cooked? | Отлично. А курица хорошо прожарена?
D W: Yes, of course. | Да, конечно.
R W=Официант; ai=a waiter in a hot country; you=a careful tourist
T Boil It, Cook It, Peel It
X Travellers' diarrhoea often comes from water and food. A simple rule is: "Boil it, cook it, peel it, or forget it." Drink bottled or boiled water, eat food that is hot and well cooked, and peel fruit yourself. Wash your hands before eating or use hand gel.
Q The simple rule is...|boil it, cook it, peel it, or forget it|eat everything|drink from rivers|0
Q Which food is safer?|hot and well cooked|raw salad from the street|old rice|0
Q Before eating you should...|wash your hands|sleep|run|0

## Прививки перед поездкой | 💉 | A2
W vaccine|вакцина; vaccination|вакцинация; jab / shot|укол, прививка; booster|ревакцинация; certificate|сертификат; yellow fever|жёлтая лихорадка; hepatitis|гепатит; malaria|малярия; tablets|таблетки; recommended|рекомендованный
P Do I need any vaccinations?|Мне нужны прививки?; I'm going to Thailand.|Я еду в Таиланд.; When should I have the jab?|Когда сделать укол?; Do I need malaria tablets?|Нужны таблетки от малярии?; Here's my vaccination certificate.|Вот мой сертификат о прививках.
D P: I'm travelling to Africa next month. Do I need any vaccines? | В следующем месяце еду в Африку. Нужны прививки?
D D: Which country exactly? | В какую именно страну?
D P: Kenya. | В Кению.
D D: You'll need yellow fever and maybe hepatitis A. | Нужна жёлтая лихорадка и, возможно, гепатит A.
D P: And malaria? | А малярия?
D D: I'll prescribe tablets. Start them before you go. | Я выпишу таблетки. Начните до поездки.
T Planning Ahead
X Some countries require a yellow fever certificate at the border. Other vaccines, like hepatitis A or typhoid, are recommended. See a travel doctor six to eight weeks before your trip, because some vaccines need time. For malaria there is no common vaccine, so people take tablets and avoid mosquito bites.
Q When should you see a travel doctor?|6–8 weeks before|the day before|after the trip|0
Q What may be required at the border?|yellow fever certificate|a dentist report|a blood test|0
Q How do people protect against malaria?|tablets and avoiding mosquitoes|eating garlic|a hat|0

## Утерянные лекарства | 🔍 | A2
W lost|потерял; luggage|багаж; regular medication|постоянное лекарство; replacement|замена; active ingredient|действующее вещество; equivalent|аналог; strength|дозировка; letter|письмо; condition|заболевание; supply|запас
P I've lost my medication.|Я потерял лекарства.; My luggage didn't arrive.|Мой багаж не прилетел.; I take this every day.|Я принимаю это каждый день.; Is there an equivalent here?|Здесь есть аналог?; I have a letter from my doctor.|У меня есть письмо от врача.
D P: My suitcase is lost and my blood pressure tablets were inside. | Мой чемодан потерялся, а там были таблетки от давления.
D D: Do you know the name of the medicine? | Знаете название лекарства?
D P: Yes, here's a photo of the box. | Да, вот фото упаковки.
D D: Good. We have an equivalent with the same ingredient. | Хорошо. Есть аналог с тем же действующим веществом.
D P: Is the strength the same? | Дозировка такая же?
D D: Yes, five milligrams. I'll write a prescription. | Да, пять миллиграммов. Я выпишу рецепт.
T Protect Your Medicines
X Never put all your regular medicines in checked luggage. Carry them in your hand luggage with extra for a few days. Take a photo of the boxes and write down the active ingredients and doses. A short letter from your doctor in English is very useful at borders and pharmacies.
Q Where should you carry medicines?|hand luggage|checked luggage only|in a friend's bag|0
Q What is useful to photograph?|the boxes|the airport|your ticket|0
Q A letter from your doctor should be in...|English|any language|no letter|0

## Укачивание и перелёт | 🛫 | A2
W flight|перелёт; seat|место; legroom|место для ног; blood clot|тромб; stretch|размяться; compression socks|компрессионные гольфы; ear pressure|давление в ушах; turbulence|турбулентность; airsick|укачало в самолёте; aisle seat|место у прохода
P I feel airsick.|Меня укачало в самолёте.; Can I have an aisle seat?|Можно место у прохода?; My ears hurt.|У меня болят уши.; Can I walk around?|Можно походить?; Do you have a sick bag?|Есть пакет?
D P: Excuse me, I feel sick. Do you have a sick bag? | Извините, меня тошнит. Есть пакет?
D F: Yes, it's in the seat pocket. Would you like some water? | Да, в кармане кресла. Хотите воды?
D P: Yes, please. | Да, пожалуйста.
D F: Look at the horizon and breathe slowly. | Смотрите на горизонт и дышите медленно.
D P: Thank you. Can I change to an aisle seat? | Спасибо. Можно пересесть к проходу?
D F: I'll check. | Я уточню.
R F=Бортпроводник; ai=a flight attendant; you=an airsick passenger
T Healthy Flying
X On long flights, sitting still for hours can cause blood clots in the legs. Get up and walk every hour or two, stretch your legs and drink water. People with a high risk wear compression socks. If you get motion sickness, choose a seat over the wings, where there is less movement.
Q What can long sitting cause?|blood clots|sunburn|toothache|0
Q Where is there less movement?|over the wings|at the back|in the toilet|0
Q How often should you walk?|every hour or two|never|once a day|0

## Травма на отдыхе | ⛷️ | A2
W injury|травма; fall|падать; twist|подвернуть; broken|сломанный; fracture|перелом; X-ray|рентген; cast|гипс; crutches|костыли; sling|повязка-косынка; swelling|отёк
P I fell and twisted my ankle.|Я упал и подвернул лодыжку.; Is it broken?|Это перелом?; Do I need an X-ray?|Мне нужен рентген?; How long do I need the cast?|Сколько ходить в гипсе?; Can I fly home?|Мне можно лететь домой?
D D: The X-ray shows a small fracture in your wrist. | Рентген показывает небольшой перелом запястья.
D P: Oh no. What now? | О нет. Что теперь?
D D: You'll need a cast for four to six weeks. | Нужен гипс на четыре-шесть недель.
D P: Can I fly home next week? | Можно лететь домой на следующей неделе?
D D: Yes, but ask the airline first. | Да, но сначала спросите авиакомпанию.
D P: Can I have a copy of the X-ray? | Можно копию снимка?
T Holiday Injuries
X Many holiday injuries happen during sports: skiing, cycling, diving and even swimming. A sprain affects the ligaments and a fracture is a broken bone — only an X-ray can tell which one. A cast keeps the bone still while it heals. Before flying with a cast, check the airline rules.
Q What can tell if a bone is broken?|an X-ray|a thermometer|a cream|0
Q A fracture is...|a broken bone|a bruise|a cut|0
Q Before flying with a cast...|check airline rules|take it off|do nothing|0

## Насекомые и животные | 🦟 | A2
W mosquito|комар; tick|клещ; jellyfish|медуза; snake|змея; stray dog|бродячая собака; repellent|репеллент; net|сетка; rabies|бешенство; venom|яд; remove|удалить
P I was bitten by a mosquito.|Меня укусил комар.; There's a tick on my leg.|У меня на ноге клещ.; A jellyfish stung me.|Меня ужалила медуза.; A stray dog bit me.|Меня укусила бродячая собака.; Do I need a rabies shot?|Мне нужна прививка от бешенства?
D P: A stray dog bit my hand yesterday. | Вчера бродячая собака укусила меня за руку.
D D: Did it break the skin? | Кожа повреждена?
D P: Yes, there's a small wound. | Да, есть небольшая ранка.
D D: You need a rabies vaccine today. It's very important. | Вам сегодня нужна прививка от бешенства. Это очень важно.
D P: Is it just one injection? | Это один укол?
D D: No, a course of several injections. | Нет, курс из нескольких уколов.
T Bites and Stings
X Use repellent and sleep under a net in places with many mosquitoes. In forests, check your body for ticks and remove them carefully with tweezers. Never touch stray animals: any bite from a dog, cat or monkey can carry rabies, which is deadly without quick treatment.
Q What should you do in forests?|check your body for ticks|lie on the grass|feed animals|0
Q Rabies without treatment is...|deadly|harmless|a cold|0
Q How do you remove a tick?|with tweezers|with fire|with your teeth|0

## Здоровье в жару и холод | 🌡️ | A2
W heatwave|жара; dehydration|обезвоживание; shade|тень; frostbite|обморожение; hypothermia|переохлаждение; layers|слои одежды; gloves|перчатки; numb|онемевший; shiver|дрожать; warm up|согреться
P It's too hot for me.|Мне слишком жарко.; I need some shade.|Мне нужна тень.; My fingers are numb.|Пальцы онемели.; I can't stop shivering.|Не могу перестать дрожать.; I need to warm up.|Мне нужно согреться.
D P: My friend is shivering and confused after the hike. | Мой друг дрожит и путается после похода.
D D: He may have hypothermia. Get him inside and take off wet clothes. | Возможно, переохлаждение. Заведите внутрь и снимите мокрую одежду.
D P: Should I give him hot tea? | Дать ему горячий чай?
D D: Warm drinks are good, but no alcohol. | Тёплое питьё — хорошо, но без алкоголя.
D P: Should I call an ambulance? | Вызвать скорую?
D D: If he gets sleepy or stops shivering, yes, immediately. | Если станет сонным или перестанет дрожать — да, сразу.
T Too Hot, Too Cold
X In a heatwave, drink water often, stay in the shade and avoid sport at midday. In the cold, wear several layers, a hat and gloves. Frostbite usually affects fingers, toes, ears and nose. Hypothermia is when the whole body gets too cold; signs are shivering, confusion and sleepiness.
Q In a heatwave avoid...|sport at midday|water|shade|0
Q Frostbite affects...|fingers, toes, ears, nose|the heart|the stomach|0
Q Signs of hypothermia include...|confusion and sleepiness|a high fever|sunburn|0

## Советы врача туристу | 💬 | A2
W prevent|предотвращать; precaution|мера предосторожности; carry|носить с собой; local|местный; contact|контакт; embassy|посольство; card|карточка; blood type|группа крови; chronic|хронический; ID bracelet|медицинский браслет
P What precautions should I take?|Какие меры предосторожности?; I have a chronic condition.|У меня хроническое заболевание.; My blood type is A positive.|Моя группа крови — вторая положительная.; Where is the embassy?|Где посольство?; I wear a medical bracelet.|Я ношу медицинский браслет.
D P: I have diabetes. What precautions should I take on holiday? | У меня диабет. Какие меры предосторожности в отпуске?
D D: Carry your insulin in hand luggage and bring extra. | Возите инсулин в ручной клади и берите с запасом.
D P: And if I feel bad? | А если станет плохо?
D D: Always have some sugar with you. | Всегда имейте при себе сахар.
D P: Should I tell my travel friends? | Рассказать попутчикам?
D D: Yes, and wear a medical ID bracelet. | Да, и носите медицинский браслет.
T Prepared Travellers
X If you have a chronic condition like diabetes, asthma or epilepsy, prepare well: bring enough medicine, a doctor's letter and a card in English with your condition, medicines, allergies and blood type. Tell your travel companions what to do in an emergency.
Q What should a card in English show?|condition, medicines, allergies, blood type|your favourite films|hotel price|0
Q Who should know what to do?|your travel companions|nobody|the taxi driver only|0
Q People with diabetes should carry...|some sugar|coffee only|nothing|0

## Сценка: врач в отеле | 🏨 | A2
W hotel doctor|врач при отеле; room|номер; visit|визит; call out fee|плата за вызов; feel unwell|плохо себя чувствовать; since we arrived|с момента приезда; rest|отдыхать; local pharmacy|местная аптека; recommend|рекомендовать; check again|проверить снова
P Can you call a doctor to my room?|Можете вызвать врача в номер?; I've felt unwell since we arrived.|Мне плохо с момента приезда.; How much is the visit?|Сколько стоит визит?; Can you recommend a pharmacy?|Посоветуете аптеку?; Will you check again tomorrow?|Проверите завтра снова?
D R: Reception, how can I help? | Ресепшен, чем могу помочь?
D P: My wife is ill. Can you call a doctor to our room? | Моя жена заболела. Можете вызвать врача в номер?
D R: Of course. The hotel doctor can come in thirty minutes. | Конечно. Врач отеля может прийти через тридцать минут.
D P: How much does it cost? | Сколько это стоит?
D R: The visit is eighty euros. | Визит — восемьдесят евро.
D P: That's fine. Room 312, please. | Хорошо. Номер 312.
R R=Ресепшен; ai=a hotel receptionist; you=a guest whose wife is ill
T Help at the Hotel
X Many big hotels have a doctor they can call to your room. There is usually a call-out fee, which travel insurance often covers. Reception staff can also tell you the nearest pharmacy and the nearest hospital. Keep the hotel's address on a card to show a taxi driver.
Q Who can call a doctor to your room?|hotel reception|the cleaner|the bar|0
Q The call-out fee is often covered by...|travel insurance|the hotel|nobody|0
Q Why keep the hotel address on a card?|to show a taxi driver|to collect cards|for fun|0
`};
