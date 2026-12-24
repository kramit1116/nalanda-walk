// One card for each kind of thing in the court: what it is, and in one plain sentence why we show it so.
import type { Kind } from './core/site.ts';
import type { Lang } from './strings.ts';

type Pair = { readonly hi: string; readonly en: string };
const c = (nameHi: string, nameEn: string, hi: string, en: string) => ({ name: { hi: nameHi, en: nameEn } as Pair, why: { hi, en } as Pair });

export const CARDS: Record<Kind, { name: Pair; why: Pair }> = {
  outerWall: c('बाहरी दीवार', 'Outer wall', 'इसकी नींव खुदाई में मिली है। मोटाई और ऊँचाई हमने मानी है।', 'Its foot was dug out. We chose how thick and how tall.'),
  outerWallUpper: c('ऊपर की बाहरी दीवार', 'Outer wall, upper floor', 'ऊपर की मंज़िलें अब नहीं हैं। यात्रियों ने लिखा था कि मंज़िलें थीं।', 'The upper floors are gone. Travellers wrote that there were some.'),
  cellWall: c('कोठरी की दीवार', 'Cell wall', 'कोठरियाँ खुदाई में मिलीं। 34 कोठरियाँ किस विहार की हैं, इस पर वर्णन एकमत नहीं हैं। पलस्तर हमने उस समय की दूसरी इमारतों से लिया है।', 'The cells were dug out. Accounts differ on which monastery had the 34 we show. The plaster we took from other buildings of the time.'),
  cellWallUpper: c('ऊपर की कोठरी', 'Cell, upper floor', 'माना गया है कि ऊपर भी नीचे जैसी कोठरियाँ थीं।', 'We suppose the cells above were like those below.'),
  cellDoor: c('दरवाज़ा', 'Door', 'कोठरी का रास्ता मिला है। लकड़ी की चौखट हमारा अंदाज़ा है।', 'The way into the cell was found. The wooden frame is our guess.'),
  bed: c('ईंट का बिस्तर', 'Brick bed', 'कोठरियों में सोने के चबूतरे मिले। कुछ में किताबें रखने के आले भी थे।', 'Sleeping platforms were found in the cells, and in some, shelves for books.'),
  parapet: c('बरामदे की मेड़', 'Verandah kerb', 'आँगन के किनारे की यह नीची दीवार खुदाई में मिली।', 'This low wall round the court was found in the ground.'),
  postBase: c('खंभे का पत्थर', 'Post stone', 'मेड़ पर बराबर दूरी पर रखे पत्थर मिले। इन्हीं पर खंभे खड़े थे।', 'Stones set at even steps were found on the kerb. Posts stood on them.'),
  post: c('लाल खंभा', 'Red post', 'खंभे थे, यह पत्थर बताते हैं। लाल रंग एक यात्री ने लिखा। मोटाई हमारा अंदाज़ा है।', 'The stones say posts stood here. A traveller wrote they were red. How thick is our guess.'),
  postUpper: c('ऊपर का खंभा', 'Post, upper floor', 'ऊपर के खंभे यात्रियों के लिखे से बनाए गए हैं।', 'Posts above are built from what travellers wrote.'),
  floor: c('छत और फ़र्श', 'Floor and ceiling', 'यिजिंग ने लिखा कि मंज़िलें क़रीब बारह-बारह फ़ुट की थीं। लकड़ी की कड़ियाँ हमारा अंदाज़ा हैं।', 'Yijing wrote that each storey was about twelve feet. The wooden beams are our guess.'),
  rail: c('जँगला', 'Railing', 'ऐसी इमारतों में जँगले होते थे। इसका आकार हमारा अंदाज़ा है।', 'Buildings like this had railings. Its shape is our guess.'),
  roof: c('खपरैल की छत', 'Tiled roof', 'यात्री ने चमकती खपरैल लिखी थी। छत का ढाल हमारा अंदाज़ा है।', 'A traveller wrote of shining tiles. The shape of the roof is our guess.'),
  stair: c('सीढ़ी', 'Stair', 'दक्षिण-पश्चिम कोने में सीढ़ी मिली। इसी से पता चलता है कि ऊपर मंज़िल थी।', 'A stair was found in the south-west corner. It tells us there was a floor above.'),
  gate: c('दरवाज़े की चौखट', 'Gate', 'प्रवेश पश्चिम की ओर था। चौखट हमारा अंदाज़ा है।', 'The way in was on the west. The timber is our guess.'),
  shrine: c('पूजा की कोठरी', 'Shrine', 'पूर्व की कतार के बीच में पूजा का स्थान मिला।', 'A shrine was found in the middle of the east side.'),
  pedestal: c('खाली आसन', 'Empty base', 'यहाँ आसन मिला। हम कोई मूर्ति नहीं गढ़ते।', 'A base was found here. We do not invent a statue for it.'),
  teacherSeat: c('गुरु का चबूतरा', 'Teacher’s platform', 'पूजा की कोठरी के सामने एक चबूतरा मिला, जहाँ गुरु बैठते होंगे।', 'A platform was found before the shrine, where a teacher may have sat.'),
  courtShrine: c('आँगन का छोटा मंदिर', 'Small shrine in the court', 'इसकी नींव मिली है, और कुछ पता नहीं।', 'Its base was found. Nothing more is known.'),
  well: c('कुआँ', 'Well', 'एक वर्णन में कोने में कुआँ है, दूसरे में कोई कुआँ नहीं मिला। हमें पक्का पता नहीं।', 'One account has a well in a corner, another says none was found. We are not sure.'),
  lamp: c('दीया', 'Lamp', 'यह हमारा अंदाज़ा है।', 'This is our guess.'),
  street: c('चौड़ा रास्ता', 'The wide way', 'विहारों और मंदिरों के बीच क़रीब तीस मीटर चौड़ा रास्ता मिला है।', 'A way about thirty metres wide was found between monasteries and temples.'),
  farMonastery: c('पड़ोस का विहार', 'Neighbouring monastery', 'यहाँ और भी विहार मिले हैं। हमने इन्हें केवल आकार में दिखाया है।', 'More monasteries were found here. We show only their mass.'),
  farTemple: c('पड़ोस का मंदिर', 'Neighbouring temple', 'सामने मंदिरों की कतार मिली है। इनका रूप हमारा अंदाज़ा है।', 'A row of temples was found opposite. Their shape is our guess.'),
  temple: c('बड़ा मंदिर', 'The great temple', 'यह सात बार बनाया गया। हर इमारत का आकार हमारा अंदाज़ा है।', 'It was built seven times. The size of each building is our guess.'),
  templeTower: c('कोने की मीनार', 'Corner tower', 'खुदाई में मंदिर के कोनों पर मीनारें मिलीं। उनके आलों में मूर्तियाँ थीं। हम मूर्ति नहीं गढ़ते।', 'Towers were found at the temple’s corners, with figures in niches. We invent no statues.'),
  votive: c('छोटा स्तूप', 'Small stupa', 'बड़े मंदिर के चारों ओर छोटे-छोटे स्तूप मिले। इनकी जगह और रूप हमने माने हैं।', 'Many small stupas were found round the great temple. Where each stands and its shape are ours.'),
  shelf: c('कोने का आला', 'Corner shelf', 'कुछ कोठरियों के कोने में आले मिले। लकड़ी का तख़्ता हमारा अंदाज़ा है।', 'Shelves were found in the corners of a few cells. The wooden board is our guess.'),
  book: c('ताड़पत्र की पोथी', 'Palm-leaf book', 'आले किताबों के लिए रहे होंगे। यह पोथी हमने रखी है।', 'The shelves may have held books. We put this one there.'),
  mat: c('चटाई', 'Mat', 'यह हमारा अंदाज़ा है।', 'This is our guess.'),
  listeningStone: c('सुनने का पत्थर', 'Listening stone', 'ये पत्थर हमने रखे हैं। इन्हें छूकर उस जगह की बात सुनिए।', 'We placed these stones. Touch one to hear about its place.'),
  ground: c('आँगन का फ़र्श', 'Courtyard floor', 'ईंटों का आँगन खुदाई में मिला।', 'The brick court was dug out.'),
};

/** Said on the card of anything that still stands: its height today is ours. */
export const STANDING = { hi: 'जो हिस्सा आज खड़ा है वह खुदाई में मिला है। वह कितना ऊँचा है, यह हमने मान लिया है।', en: 'The part standing today was dug out. How high it stands is our guess.' };

export const LEVELS: (Pair & { readonly mark: string })[] = [
  { hi: 'खुदाई में मिला', en: 'Found in the ground', mark: 'solid' },
  { hi: 'किसी ने देखकर लिखा', en: 'Someone who saw it wrote', mark: 'ink' },
  { hi: 'उस समय की दूसरी जगहों जैसा', en: 'Like other places of the time', mark: 'dots' },
  { hi: 'हमारा अंदाज़ा', en: 'Our guess', mark: 'empty' },
];

/** The legend's own words for what is drawn solid and what is drawn as an open web. */
export const FOUND_LINE = { hi: 'खुदाई में मिला (ऊँचाई हमने मानी है)', en: 'Found in the ground (the height is ours)' };
export const SPARSE_LINE = { hi: 'आज खड़ा है, पर रूप हमारा अंदाज़ा', en: 'Stands today, but the shape is our guess' };

export const cardName = (kind: Kind, lang: Lang) => CARDS[kind].name[lang];
