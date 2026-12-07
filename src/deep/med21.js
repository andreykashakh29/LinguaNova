export default { id: 'med21', tr: 'med', e: '🦷', t: 'Стоматология', lvl: 'B1', ai: 'a friendly dentist', me: 'patient', my: 'P', roles: { D: 'Стоматолог', P: 'Пациент' }, m: `
## Зубы и рот | 🦷 | A2
W tooth|зуб; teeth|зубы; gum|десна; tongue|язык; jaw|челюсть; enamel|эмаль; cavity|кариес, полость; wisdom tooth|зуб мудрости; molar|коренной зуб
P I have a toothache.|У меня болит зуб.; My gums bleed when I brush.|Десны кровоточат, когда я чищу зубы.; I think I have a cavity.|Кажется, у меня кариес.; One tooth is sensitive to cold.|Один зуб чувствителен к холоду.; My jaw hurts.|У меня болит челюсть.
D D: Open wide, please. | Откройте пошире, пожалуйста.
D P: Is it bad? | Это серьёзно?
D D: You have a small cavity in a molar. | У вас небольшой кариес в коренном зубе.
D P: Do I need a filling? | Нужна пломба?
T Parts of a Tooth
X A tooth has three main parts. The enamel is the hard white layer outside. Under it is the dentin, and in the centre is the pulp with nerves and blood vessels. A cavity starts in the enamel and grows deeper if it is not treated.
Q What is enamel?|the hard outer layer|a nerve|a gum disease|0
Q Where are the nerves?|in the pulp|in the enamel|in the tongue|0
Q A cavity grows if...|it is not treated|you drink water|you sleep|0

## Запись и первый визит | 📅 | A2
W dentist|стоматолог; appointment|приём; check-up|осмотр; X-ray|рентген; dental clinic|стоматологическая клиника; emergency|срочный случай; waiting room|зал ожидания; form|анкета
P I would like to book a check-up.|Я хочу записаться на осмотр.; I have an emergency toothache.|У меня срочная зубная боль.; Do I need to fill in a form?|Нужно заполнить анкету?; When was your last visit?|Когда был ваш последний визит?; We will take an X-ray first.|Сначала сделаем рентген.
D P: Hello, I need to see a dentist today. | Здравствуйте, мне нужно к стоматологу сегодня.
D D: What is the problem? | В чём проблема?
D P: A sharp pain in my tooth since last night. | Острая боль в зубе со вчерашнего вечера.
D D: We have a free slot at four o'clock. | У нас есть свободное время в четыре.
T Regular Check-ups
X Most dentists recommend a check-up every six months. At the check-up the dentist looks at your teeth and gums and may take an X-ray. Small problems are easy to fix, but big problems are expensive and painful.
Q How often is a check-up usually advised?|every six months|every ten years|never|0
Q What may the dentist take?|an X-ray|a passport|a ticket|0
Q Small problems are...|easy to fix|impossible|funny|0

## Чистка зубов и гигиена | 🪥 | A2
W toothbrush|зубная щётка; toothpaste|зубная паста; floss|зубная нить; mouthwash|ополаскиватель; plaque|налёк; tartar|зубной камень; brush|чистить; rinse|полоскать
P Brush your teeth twice a day.|Чистите зубы два раза в день.; Do you use dental floss?|Вы пользуетесь зубной нитью?; Brush for two minutes.|Чистите две минуты.; Change your toothbrush every three months.|Меняйте щётку каждые три месяца.; Rinse after brushing.|Полощите рот после чистки.
D D: How often do you brush your teeth? | Как часто вы чистите зубы?
D P: Once a day, usually in the morning. | Раз в день, обычно утром.
D D: Try twice a day, and floss every evening. | Пробуйте дважды в день и нитью каждый вечер.
D P: Is mouthwash necessary? | Ополаскиватель обязателен?
T Why We Brush
X Plaque is a soft layer of bacteria on the teeth. If you do not remove it, it becomes hard tartar, and then only a dentist can clean it. Brushing and flossing remove plaque and protect the gums.
Q Plaque is...|a layer of bacteria|a kind of toothpaste|a tooth|0
Q Hard plaque is called...|tartar|enamel|floss|0
Q Who can remove tartar?|a dentist|you with water|nobody|0

## Кариес и пломба | 🔧 | B1
W filling|пломба; drill|бор, сверло; anaesthetic|анестезия; injection|укол; decay|разрушение зуба; numb|онемевший; temporary|временный; restore|восстанавливать
P You need a filling.|Вам нужна пломба.; I will give you a local anaesthetic.|Я сделаю местную анестезию.; Tell me if it hurts.|Скажите, если будет больно.; Your lip will feel numb for a while.|Губа будет онемевшей некоторое время.; Do not eat until the numbness goes.|Не ешьте, пока не пройдёт онемение.
D D: I will remove the decay and place a filling. | Я уберу кариес и поставлю пломбу.
D P: Will it hurt? | Будет больно?
D D: You will have an injection first, so you will not feel pain. | Сначала будет укол, поэтому боли не будет.
D P: How long does it take? | Сколько это длится?
T Treating a Cavity
X The dentist numbs the area with an anaesthetic, removes the decayed part with a drill and fills the hole with a special material. The filling protects the tooth from more damage. After the treatment the mouth may feel numb for two or three hours.
Q What does the anaesthetic do?|numbs the area|whitens teeth|cleans the mouth|0
Q What fills the hole?|a filling material|water|plaque|0
Q After treatment the mouth may be...|numb|loud|green|0

## Удаление зуба | 🦷 | B1
W extraction|удаление зуба; pull out|вырвать; socket|лунка; stitch|шов; swelling|отёк; bleeding|кровотечение; gauze|марля; dry socket|сухая лунка
P The tooth has to come out.|Зуб нужно удалить.; Bite on the gauze for thirty minutes.|Прикусите марлю на тридцать минут.; Do not spit or use a straw.|Не сплёвывайте и не пользуйтесь трубочкой.; Some swelling is normal.|Небольшой отёк — это нормально.; Call us if the bleeding does not stop.|Позвоните, если кровотечение не остановится.
D D: This tooth cannot be saved. We need to take it out. | Этот зуб нельзя спасти. Его нужно удалить.
D P: Is it dangerous? | Это опасно?
D D: No, it is a routine procedure. | Нет, это обычная процедура.
D P: What should I do afterwards? | Что мне делать потом?
T After an Extraction
X After a tooth is pulled out, a blood clot forms in the socket. This clot is important for healing. Do not rinse hard, spit or smoke for 24 hours. If the clot falls out, you may get a dry socket, which is very painful.
Q The blood clot...|helps healing|is dangerous|is food|0
Q Do not...|smoke for 24 hours|drink water|sleep|0
Q Dry socket is...|painful|pleasant|a food|0

## Зубной протез, коронка, имплант | 👑 | B1
W crown|коронка; bridge|мост; denture|съёмный протез; implant|имплант; missing tooth|отсутствующий зуб; cap|колпачок; fit|подходить по размеру; permanent|постоянный
P You need a crown on this tooth.|На этот зуб нужна коронка.; I would like an implant.|Я хочу имплант.; The denture does not fit well.|Протез плохо сидит.; The bridge replaces a missing tooth.|Мост заменяет отсутствующий зуб.; The temporary crown may feel loose.|Временная коронка может шататься.
D P: I lost a tooth last year. What are my options? | Я потерял зуб в прошлом году. Какие варианты?
D D: You can have a bridge, a denture or an implant. | Можно мост, протез или имплант.
D P: Which is best? | Что лучше?
D D: An implant is the strongest, but it costs more. | Имплант самый прочный, но дороже.
T Replacing a Tooth
X An implant is a small titanium screw placed in the jaw. After a few months the bone grows around it, and the dentist fixes a crown on top. It looks and works like a natural tooth. A bridge or a denture is cheaper but less stable.
Q An implant is made of...|titanium|wood|plastic only|0
Q What is fixed on top of an implant?|a crown|a bridge|a spoon|0
Q A denture is...|a removable replacement|a toothpaste|a filling|0

## Брекеты и выравнивание | 😁 | B1
W braces|брекеты; retainer|ретейнер; aligner|элайнер; crooked|кривой; bite|прикус; overbite|глубокий прикус; straighten|выравнивать; adjust|подтягивать
P I want to straighten my teeth.|Я хочу выровнять зубы.; Braces take about two years.|Брекеты носят около двух лет.; Wear your retainer every night.|Носите ретейнер каждую ночь.; Your bite is not correct.|У вас неправильный прикус.; The braces need adjusting.|Брекеты нужно подтянуть.
D D: Your teeth are a little crooked. | Ваши зубы немного кривые.
D P: Can I have clear aligners? | Можно прозрачные элайнеры?
D D: Yes, but you must wear them twenty-two hours a day. | Да, но их нужно носить двадцать два часа в сутки.
D P: Is it painful? | Это больно?
T Braces and Aligners
X Braces use small wires to move the teeth slowly into a better position. Clear aligners do the same job, and you can take them out. After the treatment you need a retainer to keep your teeth straight, because they try to move back.
Q Braces move teeth...|slowly|never|in one day|0
Q A retainer keeps teeth...|straight|dirty|small|0
Q Aligners can be...|taken out|eaten|colourful soup|0

## Десны и пародонтит | 🩸 | B1
W gum disease|болезнь дёсен; gingivitis|гингивит; periodontitis|пародонтит; inflamed|воспалённый; receding gums|рецессия дёсен; loose tooth|шатающийся зуб; bad breath|неприятный запах изо рта; scaling|снятие зубных отложений
P Your gums are inflamed.|Ваши дёсны воспалены.; You have early gum disease.|У вас начальная стадия болезни дёсен.; I have bad breath.|У меня неприятный запах изо рта.; The tooth feels loose.|Зуб шатается.; We will do a deep cleaning.|Мы проведём глубокую чистку.
D D: Your gums are red and swollen. | Ваши дёсны красные и опухшие.
D P: Is it serious? | Это серьёзно?
D D: It is gingivitis. It is reversible if you clean well. | Это гингивит. Он обратим, если хорошо чистить.
D P: What if I ignore it? | А если игнорировать?
T Gum Health
X Gingivitis is the first stage of gum disease. The gums are red and bleed easily, but the bone is still healthy. If it is not treated, it can become periodontitis, which damages the bone and may cause tooth loss. Smoking and diabetes make it worse.
Q Gingivitis is...|early gum disease|a filling|a toothpaste|0
Q Periodontitis can cause...|tooth loss|longer hair|bigger eyes|0
Q What makes it worse?|smoking|water|sleep|0

## Детская стоматология | 🧒 | A2
W baby teeth|молочные зубы; adult teeth|постоянные зубы; sweets|сладости; sealant|герметик; cry|плакать; brave|смелый; sticker|наклейка; fluoride|фтор
P Is it a baby tooth?|Это молочный зуб?; Do not give too many sweets.|Не давайте много сладостей.; Fluoride protects the teeth.|Фтор защищает зубы.; He is afraid of the dentist.|Он боится стоматолога.; You were very brave!|Ты был очень смелым!
D D: Hello, Tom. Do not be afraid. | Привет, Том. Не бойся.
D K: Will it hurt? | Будет больно?
D D: No, I will just count your teeth. | Нет, я просто посчитаю твои зубы.
D K: Can I have a sticker? | Можно мне наклейку?
T Children's Teeth
X Children get twenty baby teeth. Around the age of six they start to fall out, and adult teeth grow in. Baby teeth are important because they keep space for the adult teeth. Parents should help children brush until about the age of eight.
Q How many baby teeth do children have?|twenty|ten|forty|0
Q When do they start to fall out?|around six|at birth|at fifty|0
Q Parents should help until...|about eight|always|never|0

## Отбеливание и эстетика | ✨ | B1
W whitening|отбеливание; stain|пятно; veneer|винир; smile|улыбка; coffee|кофе; sensitive|чувствительный; shade|оттенок; cosmetic|косметический
P I want to whiten my teeth.|Я хочу отбелить зубы.; Coffee stains the teeth.|Кофе окрашивает зубы.; Whitening can make teeth sensitive.|Отбеливание может сделать зубы чувствительными.; Veneers cover the front of the tooth.|Виниры закрывают переднюю поверхность зуба.; Choose a natural shade.|Выберите естественный оттенок.
D P: My teeth look yellow. | Мои зубы выглядят жёлтыми.
D D: Coffee, tea and smoking cause stains. | Кофе, чай и курение вызывают пятна.
D P: Can you whiten them? | Вы можете их отбелить?
D D: Yes, but first we need to clean them. | Да, но сначала нужно их почистить.
T Whiter Teeth
X Whitening uses a gel to remove stains from the enamel. The result lasts from several months to a few years, depending on your habits. Some people feel sensitivity for a day or two. Veneers are thin covers that change the shape and colour of a tooth.
Q Whitening removes...|stains|teeth|gums|0
Q The result depends on...|your habits|the weather|your age only|0
Q Veneers are...|thin covers|a gel|a drill|0

## Челюстная боль и ночной бруксизм | 😬 | B2
W grind|скрипеть зубами; clench|сжимать; night guard|капа на ночь; temple|висок; joint|сустав; stress|стресс; headache|головная боль; muscle|мышца
P I grind my teeth at night.|Я скриплю зубами по ночам.; My jaw clicks when I open it.|Моя челюсть щёлкает, когда я открываю рот.; I wake up with a headache.|Я просыпаюсь с головной болью.; You need a night guard.|Вам нужна ночная капа.; Stress makes it worse.|Стресс усиливает проблему.
D D: Your teeth are worn down. Do you grind them? | Ваши зубы стёрты. Вы скрипите ими?
D P: My partner says I do at night. | Партнёр говорит, что да, по ночам.
D D: We can make a night guard for you. | Мы можем сделать вам ночную капу.
D P: Will it stop the headaches? | Это остановит головные боли?
T Teeth Grinding
X Bruxism means grinding or clenching your teeth, often during sleep. It wears down the enamel and can cause pain in the jaw and temples. Stress is a common cause. A night guard protects the teeth, and relaxation can reduce the problem.
Q Bruxism means...|grinding teeth|brushing teeth|losing teeth|0
Q A common cause is...|stress|vitamin C|sport shoes|0
Q A night guard...|protects the teeth|cures stress|whitens|0

## Неотложная стоматология | 🚨 | B2
W knocked out|выбитый; abscess|абсцесс; swollen face|опухшее лицо; fever|температура; chip|скол; crack|трещина; emergency|неотложный; milk|молоко
P My tooth was knocked out.|Мне выбили зуб.; Keep the tooth in milk.|Держите зуб в молоке.; I have a swollen face and a fever.|У меня опухшее лицо и температура.; A piece of my tooth broke off.|Откололся кусочек зуба.; This is a dental emergency.|Это неотложный стоматологический случай.
D P: My son fell and a tooth came out! | Мой сын упал, и зуб выпал!
D D: Put the tooth in milk and come immediately. | Положите зуб в молоко и приезжайте немедленно.
D P: How long do we have? | Сколько у нас времени?
D D: The sooner the better, ideally within an hour. | Чем скорее, тем лучше, в идеале в течение часа.
T Dental Emergencies
X If an adult tooth is knocked out, find it, hold it by the crown, not the root, and do not clean it. Put it in milk and see a dentist within an hour. A swollen face with fever may mean an abscess, an infection that can spread, so go to a doctor at once.
Q Hold the tooth by...|the crown|the root|the nose|0
Q Where do you put the tooth?|in milk|in a pocket|in tea|0
Q A swollen face and fever may mean...|an abscess|a good mood|a cold wind|0
`};
