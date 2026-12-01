export default { id: 'med20', tr: 'med', e: '🗣️', t: 'Язык врача: общение с пациентом', lvl: 'B2', ai: 'a patient talking to you as the doctor', me: 'doctor', my: 'D', roles: { D: 'Вы (врач)', P: 'Пациент' }, m: `
## Знакомство и открытый вопрос | 👋 | B2
W introduce|представиться; rapport|контакт; open question|открытый вопрос; closed question|закрытый вопрос; agenda|повестка; concern|беспокойство; invite|приглашать; listen actively|активно слушать; eye contact|зрительный контакт; summarise|резюмировать
P Hello, I'm Dr Ivanov, one of the doctors here.|Здравствуйте, я доктор Иванов, один из врачей.; What would you like to discuss today?|Что бы вы хотели обсудить сегодня?; Is there anything else?|Что-нибудь ещё?; Tell me more about that.|Расскажите об этом подробнее.; Let me summarise to check I've understood.|Подведу итог, чтобы убедиться, что понял.
D D: Hello, I'm Dr Ivanov. Please have a seat. What would you like to talk about today? | Здравствуйте, я доктор Иванов. Присаживайтесь. О чём хотите поговорить сегодня?
D P: I've been feeling very tired lately. | В последнее время я очень устаю.
D D: I see. Tell me more about that. | Понимаю. Расскажите подробнее.
D P: For about two months. I sleep, but I wake up exhausted. | Около двух месяцев. Сплю, но просыпаюсь без сил.
D D: Is there anything else you wanted to mention today? | Есть ещё что-то, что вы хотели упомянуть?
D P: Well, I've also been feeling a bit low. | Ну, ещё у меня немного подавленное настроение.
T Opening the Consultation
X A good consultation starts with a clear introduction and an open question, such as "What would you like to discuss today?" Doctors should let patients speak without interrupting for the first minute or two. Asking "Is there anything else?" early helps uncover all concerns — the most important problem is often not the first one mentioned.
Q A good opening question is...|What would you like to discuss today?|Do you have a cough?|Are you okay, yes or no?|0
Q "Is there anything else?" helps...|uncover all concerns|end the visit|save time only|0
Q The most important problem is often...|not the first one mentioned|always first|never mentioned|0

## Сбор анамнеза: SOCRATES | 🧭 | B2
W site|локализация; onset|начало; character|характер; radiation|иррадиация; associated symptoms|сопутствующие симптомы; timing|время, динамика; exacerbating factors|усугубляющие факторы; relieving factors|облегчающие факторы; severity|интенсивность; structured|структурированный
P Where exactly is the pain?|Где именно боль?; How did it start — suddenly or gradually?|Как началась — внезапно или постепенно?; Can you describe the pain?|Можете описать боль?; Does it spread anywhere?|Куда-нибудь отдаёт?; What makes it better or worse?|Что облегчает или усиливает?
D D: Can you show me exactly where the pain is? | Покажите, где именно боль.
D P: Here, in the upper part of my stomach. | Здесь, в верхней части живота.
D D: Did it start suddenly or gradually? | Началась внезапно или постепенно?
D P: Gradually, over a few days. | Постепенно, за несколько дней.
D D: How would you describe it — sharp, dull, burning? | Как бы вы её описали — острая, тупая, жгучая?
D P: Burning, especially when I'm hungry. | Жгучая, особенно на голодный желудок.
T A Framework for Pain
X Doctors often use the acronym SOCRATES to ask about pain: Site, Onset, Character, Radiation, Associated symptoms, Timing, Exacerbating and relieving factors, and Severity. A structured approach means important details are not missed. The questions should still sound natural and be adapted to the patient.
Q What does O in SOCRATES mean?|Onset|Oxygen|Opinion|0
Q Why use a structure?|not to miss details|to sound like a robot|to save paper|0
Q Character means...|what the pain feels like|where it is|how long|0

## Полный анамнез | 📋 | B2
W past medical history|анамнез заболеваний; drug history|лекарственный анамнез; allergies|аллергии; family history|семейный анамнез; social history|социальный анамнез; occupation|профессия; smoke|курить; alcohol intake|употребление алкоголя; living situation|условия проживания; systems review|опрос по системам
P Do you have any medical conditions?|У вас есть заболевания?; Do you take any regular medicines?|Принимаете постоянные лекарства?; Any allergies to medicines?|Аллергия на лекарства?; Does anything run in the family?|Что-то передаётся в семье?; Who do you live with?|С кем вы живёте?
D D: Do you have any medical conditions? | У вас есть какие-то заболевания?
D P: High blood pressure, for five years. | Повышенное давление, пять лет.
D D: Do you take anything for it? Any allergies? | Что-то принимаете? Аллергии?
D P: Amlodipine every morning. No allergies. | Амлодипин каждое утро. Аллергий нет.
D D: Do you smoke or drink alcohol? | Курите или пьёте алкоголь?
D P: I stopped smoking last year. A glass of wine at weekends. | Бросил курить в прошлом году. Бокал вина по выходным.
T The Medical History
X A full history includes the presenting complaint, past medical history, drug history and allergies, family history and social history — work, smoking, alcohol, home and support. A brief systems review checks for other symptoms. Asking sensitive questions in a neutral, routine way ("I ask everyone this…") helps patients answer honestly.
Q Social history includes...|work, smoking, alcohol|blood tests|X-rays|0
Q Sensitive questions are best asked...|in a neutral routine way|loudly|never|0
Q Drug history includes...|regular medicines and allergies|favourite food|sports|0

## Идеи, опасения, ожидания | 💭 | B2
W ideas|представления; concerns|опасения; expectations|ожидания; ICE|ИОО (идеи, опасения, ожидания); worried about|беспокоиться о; explore|выяснять; perspective|точка зрения; reassurance|успокоение; shared understanding|общее понимание; hidden agenda|скрытый мотив
P What do you think might be causing it?|Как вы думаете, что может быть причиной?; Is there anything you're worried about?|Что-то вас беспокоит?; What were you hoping we could do today?|На что вы надеялись сегодня?; That's a very understandable worry.|Это очень понятное беспокойство.; Thank you for telling me.|Спасибо, что рассказали.
D D: Have you had any thoughts about what might be causing the headaches? | Были ли у вас мысли, что может вызывать головные боли?
D P: Honestly, I'm afraid it's a brain tumour. My colleague had one. | Честно, боюсь, что это опухоль мозга. У коллеги была.
D D: That's a very understandable worry. Thank you for telling me. | Это очень понятное беспокойство. Спасибо, что рассказали.
D P: Do you think it is? | Вы думаете, это она?
D D: Let me examine you, and then I'll explain what I think. | Позвольте вас осмотреть, а потом объясню, что думаю.
D P: Okay. I was hoping for a scan. | Хорошо. Я надеялся на сканирование.
T Ideas, Concerns and Expectations
X Patients often have their own ideas about their illness, hidden worries and expectations about what the doctor will do. Exploring ICE — ideas, concerns and expectations — helps doctors address what really matters. A patient who fears cancer will not feel reassured until that fear is discussed directly, even if the diagnosis is simple.
Q ICE stands for...|ideas, concerns, expectations|investigations, care, exam|injury, cure, emergency|0
Q Why explore concerns?|to address what really matters|to save time only|it's optional politeness|0
Q A frightened patient feels reassured when...|the fear is discussed directly|it is ignored|they get a leaflet only|0

## Объяснение простыми словами | 💬 | B2
W jargon|профессиональный жаргон; plain language|простой язык; chunk and check|порциями с проверкой; analogy|аналогия; diagram|схема; teach-back|обратное объяснение; check understanding|проверить понимание; summary|итог; written information|письменная информация; avoid|избегать
P Let me explain what's happening.|Позвольте объяснить, что происходит.; Think of it like a blocked pipe.|Представьте засорившуюся трубу.; Does that make sense so far?|Пока понятно?; Can you tell me in your own words what we discussed?|Можете своими словами пересказать, что мы обсудили?; I'll give you a leaflet too.|Также дам вам буклет.
D D: Your arteries are a bit narrowed. Think of them like pipes that slowly get blocked with fat. | Ваши артерии немного сужены. Представьте трубы, которые постепенно засоряются жиром.
D P: Oh, I see. | А, понятно.
D D: The tablets help keep the pipes clear. Does that make sense so far? | Таблетки помогают держать трубы чистыми. Пока понятно?
D P: Yes, that's clear. | Да, ясно.
D D: Just to check I explained it well — can you tell me why you're taking the statin? | Чтобы проверить, хорошо ли я объяснил — скажите, зачем вы принимаете статин?
D P: To stop my arteries getting more blocked. | Чтобы артерии больше не засорялись.
T Explaining Clearly
X Patients remember only a small part of what doctors say. Using plain language instead of jargon, giving information in small chunks and checking understanding helps. Analogies and diagrams make ideas concrete. The teach-back method — asking patients to explain in their own words — checks the doctor's explanation, not the patient's intelligence.
Q Teach-back checks...|the doctor's explanation|the patient's IQ|the price|0
Q Information should be given...|in small chunks|all at once|never|0
Q Analogies make ideas...|concrete|confusing|longer|0

## Совместное принятие решений | 🤝 | B2
W shared decision|совместное решение; options|варианты; pros and cons|за и против; preferences|предпочтения; values|ценности; risk|риск; numbers|цифры; out of 100 people|из 100 человек; think it over|обдумать; decision aid|материал для принятия решения
P There are a few options.|Есть несколько вариантов.; Let's look at the pros and cons.|Рассмотрим за и против.; What matters most to you?|Что для вас важнее всего?; Out of 100 people like you, about 5 would…|Из 100 таких, как вы, примерно 5 бы…; You don't need to decide today.|Решать сегодня не обязательно.
D D: There are two options: a small operation, or physiotherapy first. | Есть два варианта: небольшая операция или сначала физиотерапия.
D P: What would you do? | А вы бы что сделали?
D D: It depends on what matters most to you. Is it a quick recovery, or avoiding surgery? | Зависит от того, что для вас важнее. Быстрое восстановление или избежать операции?
D P: I'd prefer to avoid surgery if possible. | Я бы предпочёл избежать операции, если можно.
D D: Then physiotherapy is a reasonable first step. About 7 in 10 people improve with it. | Тогда физиотерапия — разумный первый шаг. Примерно 7 из 10 человек становится лучше.
D P: Let's try that first. | Давайте сначала попробуем это.
T Deciding Together
X In shared decision-making, the doctor explains the options, their benefits and risks, and the patient shares their values and preferences. Risks are easier to understand as natural frequencies — "7 out of 100 people" — rather than percentages or relative risks. When there is time, patients can take information home and decide later.
Q In shared decision-making the patient shares...|values and preferences|nothing|the bill|0
Q Risks are easier to understand as...|natural frequencies|complex formulas|no numbers|0
Q Must patients always decide immediately?|no|yes|only on Mondays|0

## Сообщение плохих новостей | 🕯️ | B2
W bad news|плохие новости; warning shot|предупреждение; pause|пауза; silence|молчание; emotion|эмоция; empathy|эмпатия; I'm sorry to tell you|мне жаль сообщать; take your time|не спешите; support|поддержка; next steps|дальнейшие шаги
P I'm afraid the results are not what we hoped.|Боюсь, результаты не такие, как мы надеялись.; I'm very sorry.|Мне очень жаль.; Take your time.|Не торопитесь.; What's going through your mind?|О чём вы сейчас думаете?; We'll support you through this.|Мы будем поддерживать вас.
D D: I have your results. Would you like someone with you while we talk? | У меня ваши результаты. Хотите, чтобы кто-то был рядом во время разговора?
D P: No, it's okay. Please tell me. | Нет, всё нормально. Говорите.
D D: I'm afraid the results are not what we hoped. The scan shows a tumour. | Боюсь, результаты не такие, как мы надеялись. Исследование показывает опухоль.
D P: Oh no... | О нет…
D D: I'm very sorry. Take your time. | Мне очень жаль. Не торопитесь.
D P: What happens now? | Что теперь?
T Breaking Bad News
X Breaking bad news is one of the hardest skills in medicine. A common approach is SPIKES: prepare the Setting, find out the patient's Perception, ask how much Information they want, give Knowledge clearly with a warning shot, respond to Emotions with empathy, and agree a Strategy. Silence and pauses give patients time to absorb the news.
Q A "warning shot" is...|a sentence that prepares for bad news|a loud noise|an injection|0
Q Silence helps patients...|absorb the news|forget|leave|0
Q The S at the end of SPIKES is...|Strategy|Silence|Surgery|0

## Эмпатия и сложные эмоции | 💙 | B2
W empathy|эмпатия; acknowledge|признать; validate|подтвердить (чувства); angry|злой; upset|расстроенный; anxious|тревожный; frustrated|раздосадованный; de-escalate|снизить напряжение; apologise|извиниться; calm|спокойный
P I can see this is really upsetting for you.|Я вижу, что вас это очень расстраивает.; It sounds like you've had a difficult time.|Похоже, вам пришлось нелегко.; I understand why you're frustrated.|Понимаю, почему вы раздосадованы.; I'm sorry you had to wait so long.|Простите, что пришлось так долго ждать.; Let's see what we can do now.|Давайте посмотрим, что можно сделать сейчас.
D P: I've waited four hours! Nobody tells me anything! | Я ждал четыре часа! Мне никто ничего не говорит!
D D: I'm really sorry you've waited so long. I understand why you're frustrated. | Мне очень жаль, что вы так долго ждали. Понимаю ваше раздражение.
D P: My mother is in pain and nobody cares. | Моя мама страдает от боли, а всем всё равно.
D D: I can see how worried you are about her. Let's deal with her pain first. | Вижу, как вы за неё переживаете. Давайте сначала займёмся её болью.
D P: Thank you. That's all I wanted. | Спасибо. Это всё, чего я хотел.
D D: I'll also explain what's happening and what the plan is. | Я также объясню, что происходит и какой план.
T Responding to Emotion
X Patients and relatives can be anxious, sad or angry. Empathy means recognising the emotion and responding to it: "I can see you're worried." Arguing or becoming defensive usually makes anger worse. Acknowledging feelings, apologising for poor experiences, staying calm and focusing on what you can do now helps de-escalate difficult situations.
Q Empathy means...|recognising and responding to emotion|agreeing with everything|ignoring feelings|0
Q Arguing with an angry person usually...|makes it worse|calms them|is required|0
Q Helpful focus:|what you can do now|whose fault it is|leaving quickly|0

## Обсуждение образа жизни без осуждения | 🌿 | B2
W non-judgemental|без осуждения; permission|разрешение; ask permission|спросить разрешения; readiness|готовность; ambivalence|амбивалентность; change talk|высказывания о переменах; brief intervention|краткое вмешательство; support|поддержать; resources|ресурсы; follow up|вернуться к вопросу
P Would it be okay if we talked about smoking?|Можно поговорить о курении?; How do you feel about your drinking?|Как вы относитесь к своему употреблению алкоголя?; What would be the benefits of changing?|Какие плюсы были бы от перемен?; It's your decision.|Решение за вами.; Would you like some support with that?|Хотите поддержку в этом?
D D: Would it be okay if we talked about smoking for a moment? | Можно ненадолго поговорить о курении?
D P: Everyone tells me to stop. | Все говорят мне бросить.
D D: It's your decision. I'm curious — how do you feel about smoking yourself? | Решение за вами. Мне интересно — как вы сами относитесь к курению?
D P: I'd like to stop, for my kids. But it helps with stress. | Хотел бы бросить ради детей. Но оно помогает со стрессом.
D D: So part of you wants to stop for your children, and part of you uses it to cope. | Значит, часть вас хочет бросить ради детей, а часть использует его, чтобы справляться.
D P: Exactly. | Именно.
T Talking About Lifestyle
X Patients often feel judged when doctors talk about smoking, alcohol or weight, which makes change less likely. Asking permission, staying non-judgemental and exploring the patient's own reasons for change work better than lecturing. Reflecting ambivalence — the part that wants change and the part that doesn't — is a key skill of motivational interviewing.
Q Lecturing patients usually...|makes change less likely|always works|is required|0
Q A good first step is to...|ask permission|give a lecture|threaten|0
Q Ambivalence means...|mixed feelings about change|total agreement|anger|0

## Телемедицина | 💻 | B2
W video consultation|видеоконсультация; phone consultation|телефонная консультация; connection|связь; camera|камера; privacy|приватность; show me|покажите; limitations|ограничения; in person|очно; safety-net|«страховочная сетка»; follow-up call|повторный звонок
P Can you hear and see me clearly?|Вы меня хорошо видите и слышите?; Are you somewhere private?|Вы в уединённом месте?; Could you show me the rash on camera?|Покажите сыпь на камеру.; I'd like to see you in person.|Хотел бы осмотреть вас очно.; If anything changes, please call back.|Если что-то изменится, перезвоните.
D D: Hello, can you hear and see me clearly? | Здравствуйте, вы меня хорошо видите и слышите?
D P: Yes, the connection is fine. | Да, связь хорошая.
D D: Are you somewhere private where you can talk? | Вы в уединённом месте, где можно говорить?
D P: Yes, I'm alone at home. | Да, я один дома.
D D: Could you move the camera closer to the rash? Good. | Можете поднести камеру ближе к сыпи? Хорошо.
D P: Do I need to come in? | Мне нужно прийти?
T Remote Consultations
X Video and phone consultations save time and travel, but they have limitations: doctors cannot examine fully, and connection problems happen. Good practice includes checking identity and privacy, confirming a phone number in case the call drops, using the camera to look at visible problems, and arranging an in-person visit when needed. Safety-netting is especially important.
Q A limitation of video calls is...|no full examination|no talking|no doctor|0
Q Why confirm a phone number?|in case the call drops|for advertising|no reason|0
Q Safety-netting in remote care is...|especially important|unnecessary|forbidden|0

## Медицинская документация и передача | 📝 | B2
W notes|записи; handover|передача смены; SBAR|SBAR (схема передачи); situation|ситуация; background|предыстория; assessment|оценка; recommendation|рекомендация; referral letter|направление; discharge summary|выписка; concise|сжатый
P I'm calling about a patient on Ward 5.|Звоню по поводу пациента в отделении 5.; The situation is…|Ситуация такая…; My assessment is that he's deteriorating.|По моей оценке, ему хуже.; I recommend that you review him within 30 minutes.|Рекомендую осмотреть его в течение 30 минут.; I'll document this in the notes.|Я запишу это в карту.
D D: Hi, this is Dr Lee, the junior doctor on Ward 5. I'm calling about Mr Brown. | Здравствуйте, это доктор Ли, младший врач отделения 5. Звоню по поводу мистера Брауна.
D S: Go ahead. | Слушаю.
D D: Situation: his oxygen has dropped to 88 percent. Background: he had surgery two days ago. | Ситуация: кислород упал до 88 процентов. Предыстория: операция два дня назад.
D S: What's your assessment? | Ваша оценка?
D D: I'm worried about a pulmonary embolism. I'd recommend you review him now. | Подозреваю ТЭЛА. Рекомендую осмотреть его сейчас.
D S: I'm on my way. | Иду.
R S=Старший врач; ai=a senior doctor receiving a phone call
T Clear Communication Between Professionals
X Clear handover saves lives. SBAR is a common structure: Situation (what is happening now), Background (relevant history), Assessment (what you think the problem is) and Recommendation (what you need). Notes and letters should be concise, factual and dated. Good documentation lets the next professional continue care safely.
Q What does B in SBAR mean?|Background|Blood|Bed|0
Q Good notes are...|concise, factual, dated|long and emotional|optional|0
Q SBAR is used for...|handover between professionals|billing|diet plans|0

## Сценка: полная консультация | 🎬 | B2
W consultation|консультация; structure|структура; open|начать; gather|собрать; examine|осмотреть; explain|объяснить; plan|план; close|завершить; any questions|есть вопросы; safety-net|страховочная сетка
P What brings you in today?|Что привело вас сегодня?; Let me examine you, if that's okay.|Позвольте вас осмотреть, если вы не против.; Here's what I think is going on.|Вот что, по-моему, происходит.; Here's what I suggest we do.|Вот что я предлагаю сделать.; Do you have any questions?|У вас есть вопросы?
D D: Hello, I'm Dr Smirnova. What brings you in today? | Здравствуйте, я доктор Смирнова. Что привело вас сегодня?
D P: I've had a cough and fever for five days. | Пять дней кашель и температура.
D D: Thank you. Let me ask a few questions and then examine you. | Спасибо. Задам несколько вопросов и осмотрю вас.
D P: Of course. | Конечно.
D D: Your chest sounds like a mild infection. I suggest antibiotics and rest. Any questions? | По звукам в лёгких — лёгкая инфекция. Предлагаю антибиотики и отдых. Вопросы есть?
D P: When should I come back? | Когда прийти снова?
T The Whole Consultation
X A good consultation has a clear structure: open with an introduction and an open question, gather information including ICE, examine with consent, explain in plain language, agree a plan together and close with questions and safety-netting. This structure works in any language — and knowing the key phrases in English allows you to communicate well with patients and colleagues worldwide.
Q A consultation ends with...|questions and safety-netting|the patient leaving silently|an argument|0
Q Examination should be done...|with consent|without asking|never|0
Q The plan should be...|agreed together|decided by the doctor alone|secret|0
`};
