// Курс мазмұны: A0–A2, ағылшын → қазақ
// words: [ағылшынша, қазақша, сурет]
// sentences: [ағылшынша, қазақша]
window.LEVELS = [
  { id: 'A0', name: 'Бастау', desc: 'Нөлден: алғашқы сөздер мен сөйлемдер' },
  { id: 'A1', name: 'Негіз', desc: 'Күнделікті өмір, қала, хобби' },
  { id: 'A2', name: 'Сенімді бастау', desc: 'Өткен шақ, саяхат, жұмыс' }
];

window.UNITS = [
  // ───────── A0 ─────────
  { id: 'u1', lv: 'A0', title: 'Сәлемдесу', icon: '👋',
    grammar: { title: 'I am… / My name is…',
      text: ['Өзіңді таныстыру үшін: My name is … — Менің атым …', 'I am … — Мен …мын. «am» тек «I» сөзімен бірге қолданылады.', 'Сыпайы сөздер: please — өтінемін, thank you — рахмет.'],
      ex: [['My name is Aru.', 'Менің атым Ару.'], ['I am a student.', 'Мен студентпін.']] },
    words: [['hello','сәлем','👋'],['goodbye','сау бол','🙋'],['thank you','рахмет','🙏'],['please','өтінемін','🤲'],['yes','иә','✅'],['no','жоқ','❌'],['sorry','кешіріңіз','😔'],['good morning','қайырлы таң','🌅']],
    sentences: [['Hello, my name is Aru.','Сәлем, менің атым Ару.'],['Good morning!','Қайырлы таң!'],['Thank you very much.','Көп рахмет.'],['Sorry, I am late.','Кешіріңіз, мен кешіктім.'],['Goodbye, see you tomorrow.','Сау бол, ертең көрісеміз.']] },

  { id: 'u2', lv: 'A0', title: 'Отбасы', icon: '👨‍👩‍👧',
    grammar: { title: 'This is my… / he, she',
      text: ['This is my … — Бұл менің …', 'he — ол (ер адам), she — ол (әйел адам). Қазақшада екеуі де «ол».', 'my — менің, your — сенің, his — оның (ер), her — оның (әйел).'],
      ex: [['This is my mother.', 'Бұл менің анам.'], ['He is my father.', 'Ол менің әкем.']] },
    words: [['mother','ана','👩'],['father','әке','👨'],['brother','аға, іні','👦'],['sister','әпке, сіңлі','👧'],['grandmother','әже','👵'],['grandfather','ата','👴'],['family','отбасы','🏡'],['child','бала','🧒']],
    sentences: [['This is my mother.','Бұл менің анам.'],['My father is a doctor.','Менің әкем — дәрігер.'],['She is my grandmother.','Ол менің әжем.'],['I have a brother.','Менің ағам бар.'],['We are a big family.','Біз үлкен отбасымыз.']] },

  { id: 'u3', lv: 'A0', title: 'Сандар мен түстер', icon: '🎨',
    grammar: { title: 'Көпше түр: -s',
      text: ['Бір заттан көп болса, сөздің соңына -s қосылады: apple → apples.', 'Сан тұрса да -s керек: two apples — екі алма. Қазақшада «екі алмалар» демейміз, ал ағылшыншада -s міндетті.'],
      ex: [['one cat — two cats', 'бір мысық — екі мысық'], ['I have three books.', 'Менің үш кітабым бар.']] },
    words: [['one','бір','1️⃣'],['two','екі','2️⃣'],['three','үш','3️⃣'],['ten','он','🔟'],['red','қызыл','🔴'],['blue','көк','🔵'],['green','жасыл','🟢'],['white','ақ','⚪']],
    sentences: [['I have two brothers.','Менің екі ағам бар.'],['The sky is blue.','Аспан көк.'],['My car is white.','Менің көлігім ақ.'],['The apple is red.','Алма қызыл.'],['I have three books.','Менің үш кітабым бар.']] },

  { id: 'u4', lv: 'A0', title: 'Тамақ', icon: '🍎',
    grammar: { title: 'I like / I don\'t like',
      text: ['I like … — Маған … ұнайды.', 'I don\'t like … — Маған … ұнамайды. (don\'t = do not)', 'Ағылшыншада сөз тәртібі: кім → не істейді → нені. I (мен) like (ұнатамын) tea (шай).'],
      ex: [['I like tea.', 'Маған шай ұнайды.'], ['I don\'t like milk.', 'Маған сүт ұнамайды.']] },
    words: [['bread','нан','🍞'],['water','су','💧'],['tea','шай','🍵'],['milk','сүт','🥛'],['meat','ет','🥩'],['apple','алма','🍎'],['eat','жеу','🍽️'],['drink','ішу','🥤']],
    sentences: [['I like tea.','Маған шай ұнайды.'],['I don\'t like milk.','Маған сүт ұнамайды.'],['I eat bread every day.','Мен күнде нан жеймін.'],['She drinks water.','Ол су ішеді.'],['We eat meat.','Біз ет жейміз.']] },

  // ───────── A1 ─────────
  { id: 'u5', lv: 'A1', title: 'Үй', icon: '🏠',
    grammar: { title: 'There is / There are',
      text: ['Бір нәрсенің бар екенін айту үшін: There is … (біреу), There are … (бірнешеу).', 'There is a table. — Үстел бар.', 'Сұрақ: Is there …? Are there …?'],
      ex: [['There is a bed in my room.', 'Менің бөлмемде төсек бар.'], ['There are two windows.', 'Екі терезе бар.']] },
    words: [['house','үй','🏠'],['room','бөлме','🛋️'],['kitchen','ас үй','🍳'],['bed','төсек','🛏️'],['table','үстел','🍽️'],['chair','орындық','🪑'],['window','терезе','🪟'],['door','есік','🚪']],
    sentences: [['There is a table in the kitchen.','Ас үйде үстел бар.'],['There are two chairs.','Екі орындық бар.'],['My room is small.','Менің бөлмем кішкентай.'],['The door is open.','Есік ашық.'],['Where is the bed?','Төсек қайда?']] },

  { id: 'u6', lv: 'A1', title: 'Күн тәртібі', icon: '⏰',
    grammar: { title: 'Present Simple: he/she + -s',
      text: ['Күнделікті әрекет үшін Present Simple: I work — мен жұмыс істеймін.', 'he, she, it болса етістікке -s қосылады: she works, he goes.', 'Болымсыз: I don\'t work, she doesn\'t work.'],
      ex: [['I wake up at seven.', 'Мен жетіде оянамын.'], ['She works in a bank.', 'Ол банкте жұмыс істейді.']] },
    words: [['wake up','ояну','⏰'],['work','жұмыс істеу','💼'],['study','оқу','📚'],['sleep','ұйықтау','😴'],['morning','таң','🌅'],['evening','кеш','🌆'],['every day','күнде','📅'],['go','бару','🚶']],
    sentences: [['I wake up at seven.','Мен жетіде оянамын.'],['She works in a bank.','Ол банкте жұмыс істейді.'],['We study English every day.','Біз күнде ағылшын тілін оқимыз.'],['He goes to school.','Ол мектепке барады.'],['I sleep at eleven.','Мен он бірде ұйықтаймын.']] },

  { id: 'u7', lv: 'A1', title: 'Қала', icon: '🏙️',
    grammar: { title: 'Where is…? / near, on the left',
      text: ['Жол сұрау: Where is …? — … қайда?', 'near — жанында, on the left — сол жақта, on the right — оң жақта.', 'Turn left / Turn right — Солға / Оңға бұрылыңыз.'],
      ex: [['Where is the shop?', 'Дүкен қайда?'], ['It is near the park.', 'Ол саябақтың жанында.']] },
    words: [['city','қала','🏙️'],['street','көше','🛣️'],['shop','дүкен','🏪'],['hospital','аурухана','🏥'],['school','мектеп','🏫'],['park','саябақ','🌳'],['left','сол жақ','⬅️'],['right','оң жақ','➡️']],
    sentences: [['Where is the hospital?','Аурухана қайда?'],['The shop is on the left.','Дүкен сол жақта.'],['The park is near my house.','Саябақ үйімнің жанында.'],['Almaty is a big city.','Алматы — үлкен қала.'],['Turn right.','Оңға бұрылыңыз.']] },

  { id: 'u8', lv: 'A1', title: 'Ауа райы мен киім', icon: '🌦️',
    grammar: { title: 'It is cold / It is raining',
      text: ['Ауа райы туралы «It» арқылы айтамыз: It is cold — Суық.', 'Дәл қазір болып жатқан әрекет: am/is/are + -ing. It is raining — Жаңбыр жауып тұр.', 'I am wearing a coat — Мен пальто киіп тұрмын.'],
      ex: [['It is hot today.', 'Бүгін ыстық.'], ['It is snowing.', 'Қар жауып тұр.']] },
    words: [['hot','ыстық','🔥'],['cold','суық','🥶'],['rain','жаңбыр','🌧️'],['snow','қар','❄️'],['sunny','күн ашық','☀️'],['coat','пальто','🧥'],['shoes','аяқ киім','👟'],['hat','бас киім','🧢']],
    sentences: [['It is cold today.','Бүгін суық.'],['It is raining.','Жаңбыр жауып тұр.'],['Wear your coat.','Пальтоңды ки.'],['I need new shoes.','Маған жаңа аяқ киім керек.'],['It is sunny in summer.','Жазда күн ашық.']] },

  { id: 'u9', lv: 'A1', title: 'Хобби', icon: '⚽',
    grammar: { title: 'can / can\'t',
      text: ['can — істей аламын: I can swim — Мен жүзе аламын.', 'can\'t — істей алмаймын: She can\'t draw — Ол сурет сала алмайды.', 'can-нан кейін етістік өзгермейді: he can swim (swims емес).'],
      ex: [['I can play football.', 'Мен футбол ойнай аламын.'], ['Can you swim?', 'Сен жүзе аласың ба?']] },
    words: [['football','футбол','⚽'],['music','музыка','🎵'],['book','кітап','📖'],['film','фильм','🎬'],['swim','жүзу','🏊'],['draw','сурет салу','🎨'],['play','ойнау','🎮'],['weekend','демалыс күндері','🗓️']],
    sentences: [['I can swim.','Мен жүзе аламын.'],['She can\'t draw.','Ол сурет сала алмайды.'],['I play football at the weekend.','Мен демалыста футбол ойнаймын.'],['Do you like music?','Саған музыка ұнай ма?'],['We watch a film.','Біз фильм көреміз.']] },

  // ───────── A2 ─────────
  { id: 'u10', lv: 'A2', title: 'Өткен шақ', icon: '⏪',
    grammar: { title: 'Past Simple',
      text: ['Өткен оқиға үшін көп етістікке -ed қосылады: visit → visited.', 'Бұрыс етістіктерді жаттау керек: go → went, see → saw, buy → bought, be → was/were.', 'Сұрақ пен болымсызда did: Did you go? I didn\'t go.'],
      ex: [['I went to Astana yesterday.', 'Мен кеше Астанаға бардым.'], ['Did you see the film?', 'Сен фильмді көрдің бе?']] },
    words: [['yesterday','кеше','⏪'],['last week','өткен апта','📆'],['ago','бұрын','⌛'],['went','барды (go)','🚶'],['saw','көрді (see)','👀'],['bought','сатып алды (buy)','🛍️'],['was','болды (be)','🕰️'],['visited','барып қайтты (visit)','🧳']],
    sentences: [['I went to Astana yesterday.','Мен кеше Астанаға бардым.'],['She bought a new phone.','Ол жаңа телефон сатып алды.'],['We saw a good film.','Біз жақсы фильм көрдік.'],['It was cold last week.','Өткен аптада суық болды.'],['I visited my grandmother two days ago.','Мен екі күн бұрын әжеме барып келдім.']] },

  { id: 'u11', lv: 'A2', title: 'Саяхат', icon: '✈️',
    grammar: { title: 'be going to — жоспар',
      text: ['Болашақ жоспар: am/is/are going to + етістік.', 'I am going to travel — Мен саяхаттауды жоспарлап отырмын.', 'Сұрақ: Are you going to …?'],
      ex: [['I am going to visit Turkey.', 'Мен Түркияға баруды жоспарлап отырмын.'], ['We are going to take a train.', 'Біз пойызбен баратын боламыз.']] },
    words: [['ticket','билет','🎫'],['airport','әуежай','✈️'],['train','пойыз','🚆'],['hotel','қонақүй','🏨'],['passport','төлқұжат','🛂'],['luggage','жүк','🧳'],['trip','сапар','🗺️'],['book a room','бөлме брондау','📲']],
    sentences: [['I am going to visit Turkey.','Мен Түркияға баруды жоспарлап отырмын.'],['Where is my passport?','Менің төлқұжатым қайда?'],['I want to book a room.','Мен бөлме брондағым келеді.'],['The train leaves at nine.','Пойыз тоғызда жүреді.'],['My luggage is heavy.','Менің жүгім ауыр.']] },

  { id: 'u12', lv: 'A2', title: 'Денсаулық', icon: '🩺',
    grammar: { title: 'should — кеңес беру',
      text: ['Кеңес: should + етістік. You should rest — Демалуың керек.', 'Болымсыз: shouldn\'t. You shouldn\'t eat sugar — Қант жемеуің керек.', 'Ауырғанын айту: I have a headache — Басым ауырып тұр.'],
      ex: [['You should see a doctor.', 'Дәрігерге қаралуың керек.'], ['You shouldn\'t work so much.', 'Сонша көп жұмыс істемеуің керек.']] },
    words: [['doctor','дәрігер','🩺'],['medicine','дәрі','💊'],['ill','ауру','🤒'],['tired','шаршаған','😩'],['healthy','сау','💪'],['headache','бас ауруы','🤕'],['rest','демалу','🛌'],['should','керек (кеңес)','☝️']],
    sentences: [['I have a headache.','Менің басым ауырып тұр.'],['You should see a doctor.','Дәрігерге қаралуың керек.'],['I feel tired.','Мен шаршадым.'],['Take this medicine.','Мына дәріні іш.'],['Sport is good for your health.','Спорт денсаулыққа пайдалы.']] },

  { id: 'u13', lv: 'A2', title: 'Жұмыс', icon: '💼',
    grammar: { title: 'for / since — қанша уақыттан бері',
      text: ['for + уақыт ұзақтығы: for two years — екі жыл бойы.', 'since + басталған уақыт: since 2020 — 2020 жылдан бері.', 'I have worked here for two years — Мен мұнда екі жылдан бері жұмыс істеймін.'],
      ex: [['I have lived here since 2020.', 'Мен мұнда 2020 жылдан бері тұрамын.'], ['She has worked here for a year.', 'Ол мұнда бір жылдан бері жұмыс істейді.']] },
    words: [['job','жұмыс','💼'],['interview','сұхбат','🤝'],['salary','жалақы','💰'],['boss','басшы','👔'],['colleague','әріптес','👥'],['meeting','жиналыс','📋'],['experience','тәжірибе','📈'],['skill','дағды','🛠️']],
    sentences: [['I have an interview tomorrow.','Ертең менің сұхбатым бар.'],['I have worked here for two years.','Мен мұнда екі жылдан бері жұмыс істеймін.'],['My colleague is very kind.','Менің әріптесім өте мейірімді.'],['The meeting starts at ten.','Жиналыс онда басталады.'],['She has a lot of experience.','Оның тәжірибесі көп.']] },

  { id: 'u14', lv: 'A2', title: 'Салыстыру', icon: '⚖️',
    grammar: { title: 'bigger than / the best',
      text: ['Салыстыру: қысқа сөзге -er + than. big → bigger than — …-нан үлкенірек.', 'Ұзын сөзге more: more expensive than — …-нан қымбатырақ.', 'Ең: the + -est немесе the most. Бұрыс: good → better → the best.'],
      ex: [['A plane is faster than a train.', 'Ұшақ пойыздан жылдамырақ.'], ['She is the best student.', 'Ол — ең жақсы оқушы.']] },
    words: [['bigger','үлкенірек','🐘'],['smaller','кішірек','🐭'],['better','жақсырақ','👍'],['the best','ең жақсы','🏆'],['cheap','арзан','🏷️'],['expensive','қымбат','💎'],['fast','жылдам','🚀'],['slow','баяу','🐢']],
    sentences: [['Almaty is bigger than Taraz.','Алматы Тараздан үлкенірек.'],['This phone is cheaper.','Бұл телефон арзанырақ.'],['She is the best student.','Ол — ең жақсы оқушы.'],['A plane is faster than a train.','Ұшақ пойыздан жылдамырақ.'],['Gold is more expensive than silver.','Алтын күмістен қымбатырақ.']] }
];

// Деңгей анықтау тесті: q — сұрақ, o — нұсқалар (бірінші — дұрыс), lv — деңгей
window.PLACEMENT = [
  { lv: 'A0', q: '«Сәлем» ағылшынша қалай?', o: ['Hello', 'Goodbye', 'Thanks', 'Sorry'] },
  { lv: 'A0', q: '«apple» қазақша не?', o: ['алма', 'нан', 'су', 'ет'] },
  { lv: 'A0', q: 'I ___ a student.', o: ['am', 'is', 'are', 'be'] },
  { lv: 'A0', q: '«three» — қай сан?', o: ['үш', 'екі', 'он', 'бір'] },
  { lv: 'A1', q: 'She ___ in a bank.', o: ['works', 'work', 'working', 'is work'] },
  { lv: 'A1', q: 'There ___ two chairs in the room.', o: ['are', 'is', 'be', 'am'] },
  { lv: 'A1', q: 'I ___ swim very well.', o: ['can', 'cans', 'am can', 'to can'] },
  { lv: 'A1', q: '«Ол мектепке барады» ағылшынша:', o: ['He goes to school.', 'He go to school.', 'He going school.', 'He is go to school.'] },
  { lv: 'A2', q: 'I ___ to Astana yesterday.', o: ['went', 'go', 'goes', 'gone'] },
  { lv: 'A2', q: 'Almaty is ___ than Taraz.', o: ['bigger', 'big', 'biggest', 'more big'] },
  { lv: 'A2', q: 'You have a headache. You ___ rest.', o: ['should', 'should to', 'shoulds', 'must to'] },
  { lv: 'A2', q: 'I am going ___ visit Turkey.', o: ['to', 'for', 'at', 'on'] },
  { lv: 'B1', q: 'I have lived here ___ 2020.', o: ['since', 'for', 'from', 'ago'] },
  { lv: 'B1', q: 'If it rains tomorrow, I ___ stay at home.', o: ['will', 'would', 'am', 'did'] },
  { lv: 'B1', q: 'The novel «Abai Zholy» ___ Mukhtar Auezov.', o: ['was written by', 'wrote by', 'is write by', 'written'] }
];
