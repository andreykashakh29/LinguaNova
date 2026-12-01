export default { id: 'med06', tr: 'med', e: '🚑', t: 'Первая помощь и неотложка', lvl: 'B1', ai: 'a first-aid instructor or paramedic', me: 'helper at the scene', my: 'P', roles: { D: 'Инструктор', P: 'Вы' }, m: `
## Оценка ситуации | 👀 | B1
W scene|место происшествия; danger|опасность; safe|безопасный; casualty|пострадавший; responsive|реагирующий; unresponsive|не реагирующий; shout for help|звать на помощь; check|проверить; approach|подходить; bystander|очевидец
P Is it safe to approach?|Безопасно подходить?; Can you hear me?|Вы меня слышите?; Open your eyes!|Откройте глаза!; Help! Somebody call an ambulance!|Помогите! Вызовите скорую!; He's unresponsive.|Он не реагирует.
D D: What's the first thing you do at an accident? | Что вы делаете первым делом на месте аварии?
D P: Run to the casualty? | Бегу к пострадавшему?
D D: No. First, check for danger — traffic, fire, electricity. | Нет. Сначала проверьте опасность — машины, огонь, электричество.
D P: And then? | А потом?
D D: Then check if the person responds. Speak loudly and tap their shoulders. | Затем проверьте реакцию. Громко скажите и похлопайте по плечам.
D P: And if they don't respond, I shout for help. | А если не реагирует — зову на помощь.
T DR ABC
X First aiders remember the letters DR ABC. D is Danger: make sure the scene is safe for you. R is Response: talk to the person and gently tap them. A is Airway, B is Breathing and C is Circulation. You can't help anyone if you become a casualty yourself, so danger always comes first.
Q What does D stand for?|Danger|Doctor|Drink|0
Q How do you check response?|talk and tap shoulders|pour water|shake hard|0
Q Why does danger come first?|you must not become a casualty|it's alphabetical|no reason|0

## Дыхательные пути и дыхание | 🫁 | B1
W airway|дыхательные пути; tilt|запрокинуть; chin|подбородок; head back|голову назад; look, listen, feel|смотреть, слушать, чувствовать; chest rise|подъём груди; normal breathing|нормальное дыхание; gasping|судорожные вздохи; seconds|секунд; recovery position|восстановительное положение
P Tilt the head back.|Запрокиньте голову.; Lift the chin.|Поднимите подбородок.; Is he breathing normally?|Он нормально дышит?; Look for chest movement.|Смотрите на движение груди.; Put her in the recovery position.|Положите её в восстановительное положение.
D D: The person doesn't respond. What next? | Человек не реагирует. Что дальше?
D P: Open the airway — tilt the head and lift the chin. | Открыть дыхательные пути — запрокинуть голову и поднять подбородок.
D D: Good. Then check breathing for ten seconds. | Хорошо. Затем проверьте дыхание десять секунд.
D P: What if he's only gasping? | А если он только судорожно хватает воздух?
D D: Gasping is not normal breathing. Start CPR. | Это не нормальное дыхание. Начинайте реанимацию.
D P: And if he's breathing normally? | А если дышит нормально?
T The Recovery Position
X If an unresponsive person is breathing normally, put them on their side in the recovery position. This keeps the airway open and stops them choking if they vomit. Keep checking their breathing until help arrives. Gasping or very slow breathing is not normal and needs CPR.
Q Why use the recovery position?|keeps the airway open|keeps them warm only|so they sleep|0
Q How long do you check breathing?|10 seconds|1 minute|2 seconds|0
Q Gasping means...|start CPR|all is fine|wait|0

## Сердечно-лёгочная реанимация | ❤️‍🩹 | B1
W CPR|СЛР (реанимация); chest compression|компрессия грудной клетки; rescue breath|искусственный вдох; push hard|давить сильно; centre of the chest|центр грудной клетки; depth|глубина; rate|частота; cardiac arrest|остановка сердца; defibrillator|дефибриллятор; take turns|сменять друг друга
P Push hard and fast.|Давите сильно и быстро.; Thirty compressions, two breaths.|Тридцать компрессий, два вдоха.; Don't stop until help arrives.|Не прекращайте до приезда помощи.; Can you take over?|Можете меня сменить?; Is there a defibrillator here?|Здесь есть дефибриллятор?
D D: Put the heel of your hand in the centre of the chest. | Положите основание ладони на центр грудной клетки.
D P: Like this? | Так?
D D: Yes. Now push down five to six centimetres. | Да. Теперь давите на пять-шесть сантиметров.
D P: How fast? | Как быстро?
D D: About two compressions per second. Think of the song "Stayin' Alive". | Около двух нажатий в секунду. Вспомните песню «Stayin' Alive».
D P: I'm getting tired. | Я устаю.
T Hands-Only CPR
X In cardiac arrest, the heart stops pumping blood. CPR keeps blood moving to the brain. Push hard and fast in the centre of the chest, 100 to 120 times a minute. If you are trained, give two rescue breaths after every 30 compressions. If not, hands-only CPR is still very helpful. Swap with another person every two minutes.
Q How fast should compressions be?|100–120 per minute|20 per minute|300 per minute|0
Q Why swap every two minutes?|you get tired|it's the law|to rest the patient|0
Q Can untrained people help?|yes, hands-only CPR|no, never|only doctors|0

## Дефибриллятор (AED) | ⚡ | B1
W AED|автоматический дефибриллятор; pad|электрод; shock|разряд; stand clear|отойти; analyse|анализировать; rhythm|ритм; voice prompt|голосовая подсказка; bare chest|обнажённая грудь; switch on|включить; follow|следовать
P Switch on the AED.|Включите дефибриллятор.; Attach the pads.|Наклейте электроды.; Stand clear!|Всем отойти!; Don't touch the patient.|Не трогайте пациента.; Continue CPR.|Продолжайте реанимацию.
D D: Someone brought the AED. What do you do? | Кто-то принёс дефибриллятор. Что делаете?
D P: I switch it on and follow the voice. | Включаю и следую голосу.
D D: Right. Attach the pads to the bare chest as shown in the picture. | Верно. Наклейте электроды на голую грудь, как на картинке.
D P: It says "analysing rhythm". | Он говорит «анализ ритма».
D D: Don't touch the patient. If it says "shock advised", stand clear and press the button. | Не трогайте пациента. Если скажет «рекомендован разряд», отойдите и нажмите кнопку.
D P: Then I start CPR again? | А потом снова реанимация?
T Anyone Can Use an AED
X An automated external defibrillator, or AED, is found in airports, stations, gyms and shopping centres. It talks to you and tells you exactly what to do. It checks the heart rhythm and only gives a shock if it is needed, so you can't hurt the person by using it. Using an AED quickly doubles the chance of survival.
Q Where can you find an AED?|airports and stations|only hospitals|nowhere|0
Q Can it give a shock when not needed?|no|yes|always|0
Q During analysis you should...|not touch the patient|press the chest|give water|0

## Удушье | 😮 | B1
W choke|подавиться; choking|удушье; cough|кашлять; back blow|удар по спине; abdominal thrust|толчок в живот; Heimlich manoeuvre|приём Геймлиха; between the shoulder blades|между лопатками; lean forward|наклониться вперёд; object|предмет; dislodge|выбить
P Are you choking?|Вы подавились?; Keep coughing!|Кашляйте!; Lean forward.|Наклонитесь вперёд.; I'm going to hit your back.|Сейчас ударю по спине.; It's out!|Вышло!
D P: A man in the restaurant can't speak. He's holding his throat! | Мужчина в ресторане не может говорить. Держится за горло!
D D: He's choking. Can he cough? | Он подавился. Может кашлять?
D P: No, no sound at all. | Нет, ни звука.
D D: Lean him forward and give five firm back blows between the shoulder blades. | Наклоните его вперёд и сделайте пять сильных ударов между лопатками.
D P: It didn't work! | Не помогло!
D D: Then five abdominal thrusts — stand behind him, fist above the belly button, pull in and up. | Тогда пять толчков в живот — встаньте сзади, кулак над пупком, тяните внутрь и вверх.
T Help Someone Who Is Choking
X If someone is choking but can cough, encourage them to keep coughing. If they can't cough, speak or breathe, act fast: five back blows, then five abdominal thrusts, and repeat. If the person becomes unresponsive, call an ambulance and start CPR. Babies need a different technique.
Q If they can cough...|encourage coughing|hit them hard|give water|0
Q What comes after five back blows?|five abdominal thrusts|wait|CPR immediately|0
Q Do babies need the same technique?|no, a different one|yes|they don't choke|0

## Кровотечение | 🩸 | B1
W bleeding|кровотечение; pressure|давление; apply|прикладывать; dressing|повязка; elevate|приподнять; tourniquet|жгут; soak through|промокнуть; severe|сильный; shock|шок; gloves|перчатки
P Apply firm pressure.|Сильно прижмите.; Press on the wound.|Давите на рану.; Raise the arm.|Поднимите руку.; It's soaking through.|Промокает насквозь.; Put another dressing on top.|Положите ещё повязку сверху.
D D: There is heavy bleeding from the leg. What do you do? | Сильное кровотечение из ноги. Что вы делаете?
D P: Press hard on the wound with a cloth. | Сильно прижимаю рану тканью.
D D: Good. And if blood soaks through? | Хорошо. А если кровь промокает?
D P: Put another cloth on top, don't remove the first one. | Кладу ещё ткань сверху, первую не снимаю.
D D: Exactly. Keep pressing until the ambulance arrives. | Точно. Давите до приезда скорой.
D P: Should I use a tourniquet? | Нужен жгут?
T Stop the Bleed
X The most important thing for serious bleeding is direct pressure. Press firmly on the wound with a clean cloth or dressing. If blood soaks through, add more on top. A tourniquet is used only for life-threatening bleeding from an arm or leg when pressure does not work. Watch for signs of shock: pale, cold, sweaty skin.
Q What is the most important action?|direct pressure|washing with soap|giving food|0
Q If blood soaks through...|add more on top|remove the first cloth|stop pressing|0
Q Signs of shock include...|pale, cold, sweaty skin|red, hot face|hunger|0

## Ожоги и электротравма | 🔥 | B1
W burn|ожог; scald|ожог кипятком; cool|охлаждать; running water|проточная вода; cling film|пищевая плёнка; blister|волдырь; jewellery|украшения; electric shock|удар током; switch off|выключить; insulating|изолирующий
P Cool it under running water.|Охладите под проточной водой.; Twenty minutes at least.|Минимум двадцать минут.; Don't burst the blister.|Не прокалывайте волдырь.; Cover it with cling film.|Накройте пищевой плёнкой.; Switch off the power first!|Сначала отключите ток!
D P: My child spilled hot tea on her arm! | Ребёнок пролил горячий чай на руку!
D D: Cool it under cool running water for twenty minutes. | Охлаждайте под прохладной проточной водой двадцать минут.
D P: Should I use ice? | Можно лёд?
D D: No, ice can damage the skin. Remove her bracelet too. | Нет, лёд повреждает кожу. И снимите браслет.
D P: There's a blister now. | Теперь там волдырь.
D D: Don't burst it. Cover loosely with cling film and see a doctor. | Не прокалывайте. Неплотно накройте плёнкой и к врачу.
T Burns First Aid
X Cool a burn with cool running water for at least twenty minutes. Remove rings, watches and tight clothing before the area swells. Don't use ice, butter or creams. Cover it loosely with cling film or a clean plastic bag. With an electric shock, never touch the person until the power is switched off.
Q How long to cool a burn?|at least 20 minutes|10 seconds|2 hours|0
Q Why remove rings?|the area will swell|for safety at night|no reason|0
Q Electric shock: first...|switch off the power|touch the person|give water|0

## Переломы и вывихи | 🦴 | B1
W fracture|перелом; dislocation|вывих; deformed|деформированный; support|поддерживать; immobilise|обездвижить; splint|шина; sling|косынка; open fracture|открытый перелом; move|двигать; still|неподвижно
P Don't move it.|Не двигайте.; Keep still.|Не шевелитесь.; Support the arm.|Поддерживайте руку.; It looks deformed.|Выглядит деформированным.; I'll make a sling.|Я сделаю косынку.
D P: My friend fell off his bike. His arm looks strange. | Друг упал с велосипеда. Рука выглядит странно.
D D: It may be broken. Don't try to straighten it. | Может быть перелом. Не пытайтесь выпрямить.
D P: What should I do? | Что делать?
D D: Support it in the position you find it. A sling can help. | Поддерживайте в том положении, в каком нашли. Поможет косынка.
D P: There's bone coming through the skin. | Кость выходит через кожу.
D D: That's an open fracture. Cover it with a clean dressing and call an ambulance. | Это открытый перелом. Накройте чистой повязкой и вызывайте скорую.
T Broken Bones
X Signs of a fracture are pain, swelling, bruising and a strange shape. Don't try to put a bone back in place. Keep the injured part still and support it; a sling is useful for arm injuries. In an open fracture the bone breaks the skin — cover the wound and call for help.
Q Should you straighten a broken arm?|no|yes|only a little|0
Q A sling is useful for...|arm injuries|leg injuries|headaches|0
Q In an open fracture...|the bone breaks the skin|there is no pain|nothing is broken|0

## Инсульт и инфаркт | 🧠 | B1
W stroke|инсульт; heart attack|инфаркт; FAST|БЫСТРО (тест на инсульт); face drooping|опущение лица; arm weakness|слабость в руке; speech|речь; slurred|невнятный; crushing pain|давящая боль; aspirin|аспирин; time|время
P Can you smile for me?|Улыбнитесь, пожалуйста.; Raise both arms.|Поднимите обе руки.; Her speech is slurred.|У неё невнятная речь.; He has crushing chest pain.|У него давящая боль в груди.; Time is critical.|Время критически важно.
D P: My dad suddenly can't speak properly. | Папа вдруг не может нормально говорить.
D D: Ask him to smile. Is one side of his face drooping? | Попросите улыбнуться. Одна сторона лица опущена?
D P: Yes, the left side. | Да, левая.
D D: Can he raise both arms? | Может поднять обе руки?
D P: His left arm falls down. | Левая рука падает.
D D: This could be a stroke. Call 112 now and note the time. | Возможно, инсульт. Звоните 112 сейчас и запомните время.
T Think FAST
X FAST helps people recognise a stroke. Face: is it drooping on one side? Arms: can they raise both? Speech: is it slurred or strange? Time: call an ambulance immediately. A heart attack often causes crushing chest pain that may spread to the arm, jaw or back, with sweating and shortness of breath.
Q What does S in FAST mean?|Speech|Sleep|Sugar|0
Q Heart attack pain may spread to...|arm, jaw or back|toes only|ears|0
Q Why note the time?|treatment depends on it|for a diary|no reason|0

## Аллергический шок | 💉 | B1
W anaphylaxis|анафилаксия; adrenaline|адреналин; auto-injector|автоинъектор; EpiPen|ЭпиПен; thigh|бедро; swelling|отёк; wheezing|хрипы; hives|крапивница; trigger|аллерген, триггер; second dose|вторая доза
P She's having an allergic reaction.|У неё аллергическая реакция.; Where is her EpiPen?|Где её ЭпиПен?; Inject into the outer thigh.|Колите во внешнюю часть бедра.; Her lips are swelling.|У неё отекают губы.; Call an ambulance even if she feels better.|Вызовите скорую, даже если ей лучше.
D P: My colleague ate a cake and now her face is swelling. | Коллега съела торт, и у неё отекает лицо.
D D: Does she have an allergy? Does she carry an auto-injector? | У неё аллергия? Есть автоинъектор?
D P: Yes, she's allergic to nuts. Here's her EpiPen. | Да, аллергия на орехи. Вот её ЭпиПен.
D D: Help her use it in the outer thigh. It can go through clothes. | Помогите ввести во внешнюю часть бедра. Можно через одежду.
D P: Done. She's breathing a bit easier. | Готово. Ей немного легче дышать.
D D: Still call an ambulance. The reaction can return. | Всё равно вызывайте скорую. Реакция может вернуться.
T Anaphylaxis
X Anaphylaxis is a severe allergic reaction that can kill within minutes. Signs include swelling of the face and throat, wheezing, hives and feeling faint. People at risk carry an adrenaline auto-injector. Use it in the outer thigh, call an ambulance, and give a second dose after five minutes if there is no improvement.
Q Where is the auto-injector used?|outer thigh|arm|stomach|0
Q Should you call an ambulance if she feels better?|yes|no|only tomorrow|0
Q When can a second dose be given?|after 5 minutes without improvement|immediately|never|0

## Судороги и обморок | 🌀 | B1
W seizure|судорожный приступ; epilepsy|эпилепсия; faint|обморок, упасть в обморок; protect|защищать; cushion|подложить мягкое; restrain|удерживать; jerking|подёргивания; minutes|минуты; recover|приходить в себя; low blood sugar|низкий сахар
P Don't hold her down.|Не удерживайте её.; Put something soft under his head.|Подложите что-то мягкое под голову.; Time the seizure.|Засеките время приступа.; She fainted.|Она упала в обморок.; Lie down and raise your legs.|Лягте и поднимите ноги.
D P: A man is on the ground, his body is jerking! | Мужчина на земле, его тело дёргается!
D D: It's a seizure. Move hard objects away and protect his head. | Это судороги. Уберите твёрдые предметы и защитите голову.
D P: Should I put something in his mouth? | Положить ему что-то в рот?
D D: No, never. Don't hold him down. Time it. | Нет, никогда. Не удерживайте. Засекайте время.
D P: It's stopped after two minutes. | Прекратилось через две минуты.
D D: Put him in the recovery position and stay with him. | Положите в восстановительное положение и оставайтесь рядом.
T Seizures and Fainting
X During a seizure, protect the person from injury but don't restrain them or put anything in their mouth. Call an ambulance if it lasts more than five minutes or it is their first seizure. Fainting is a short loss of consciousness; help the person lie down and raise their legs to bring blood back to the brain.
Q Should you put something in their mouth?|never|yes|sometimes|0
Q Call an ambulance if the seizure lasts more than...|5 minutes|5 seconds|1 hour|0
Q For fainting, raise...|the legs|the arms|the head high|0

## Сценка: вызов и передача медикам | 📋 | B1
W paramedic|фельдшер скорой; hand over|передать; what happened|что случилось; how long|как долго; given|дали; medication|лекарства; unconscious|без сознания; for about|примерно в течение; witness|свидетель; information|информация
P He collapsed about ten minutes ago.|Он упал около десяти минут назад.; We started CPR immediately.|Мы сразу начали реанимацию.; The AED gave one shock.|Дефибриллятор дал один разряд.; He takes heart medication.|Он принимает сердечные лекарства.; I'm his colleague.|Я его коллега.
D M: We're paramedics. What happened? | Мы фельдшеры. Что случилось?
D P: He collapsed in the office about ten minutes ago. | Он упал в офисе около десяти минут назад.
D M: Did anyone start CPR? | Кто-нибудь начал реанимацию?
D P: Yes, straight away. The AED gave one shock. | Да, сразу. Дефибриллятор дал один разряд.
D M: Great work. Any medical history? | Отличная работа. Что известно о болезнях?
D P: He takes tablets for his heart, I think. | Кажется, он пьёт таблетки для сердца.
R M=Фельдшер; ai=a paramedic arriving at the scene; you=a colleague who helped
T Handing Over to Paramedics
X When paramedics arrive, give them short, clear information: what happened, when, what you saw and what you did. Mention any medicines or conditions you know about. Don't worry about perfect grammar — times, actions and facts are what matter. Then let the professionals take over.
Q What should you tell paramedics?|what happened, when, what you did|your life story|nothing|0
Q What matters most?|facts, times, actions|perfect grammar|long sentences|0
Q After the handover...|let professionals take over|keep doing CPR alone|leave quickly without a word|0
`};
