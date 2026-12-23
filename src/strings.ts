// Every word on screen, Hindi and English side by side. A missing language is a type error.
export type Lang = 'hi' | 'en';
type Pair = { readonly hi: string; readonly en: string };
const t = (hi: string, en: string): Pair => ({ hi, en });

export const S = {
  title: t('नालंदा: एक सैर', 'Nalanda Walk'),
  hold: t('दबाए रखिए', 'Hold'),
  holdHelp: t('बटन दबाए रखिए और देखिए', 'Hold the button, and watch'),
  lookHelp: t('उंगली से घुमाकर चारों ओर देखिए', 'Drag to look around'),
  risen: t('आँगन के चारों ओर दीवारें उठ खड़ी हुईं।', 'The walls have risen all round the court.'),
  ruin: t('आज जो बचा है', 'What is left today'),
  view: t('नालंदा के एक विहार का आँगन, सुबह', 'The court of a monastery at Nalanda, at dawn'),
  slider: t('आज का खंडहर ← → पूरा विहार', 'Ruin today ← → whole'),
  sure: t('कितना पक्का?', 'How sure?'),
  sureHelp: t('किसी चीज़ को छूकर पूछिए', 'Touch anything to ask about it'),
  free: t('चारों ओर देखिए।', 'Look around you.'),
  there: t('क्या यह था?', 'Was it there?'),
  size: t('कितना बड़ा?', 'How big?'),
  looked: t('कैसा दिखता था?', 'How did it look?'),
  source: t('स्रोत', 'Source'),
  unchecked: t('यह पन्ना अभी हमने खोलकर नहीं देखा।', 'We have not yet opened this page ourselves.'),
  close: t('बंद करें', 'Close'),
  allThings: t('सारी चीज़ें', 'Everything here'),
  walkHelp: t('ज़मीन छूकर चलिए, उंगली घुमाकर देखिए। कीबोर्ड पर तीर या WASD।', 'Touch the ground to walk, drag to look. Arrow keys or WASD on a keyboard.'),
  led: t('मुझे ले चलिए', 'Lead me'),
  stopLed: t('रुकें', 'Stop'),
  onward: t('आगे', 'Next'),
  sit: t('बैठें', 'Sit'),
  sitting: t('बैठे रहिए। उठने के लिए कहीं भी छूइए।', 'Stay as long as you like. Touch anywhere to stand.'),
  toCourt: t('आँगन में लौटें', 'Back to the court'),
  hour: t('समय', 'Time of day'),
  dawn: t('भोर', 'Dawn'),
  noon: t('दोपहर', 'Noon'),
  evening: t('शाम', 'Evening'),
  night: t('रात', 'Night'),
  tourStart: t('यह बरामदा है। पत्थरों पर खंभे खड़े थे।', 'This was a verandah. Posts stood on these stones.'),
  tourCourt: t('बीच का आँगन। चारों ओर कोठरियाँ थीं।', 'The court in the middle, with cells on all four sides.'),
  tourShrine: t('पूर्व में पूजा का स्थान। आसन मिला, मूर्ति हम नहीं गढ़ते।', 'The shrine, on the east. A base was found; we invent no statue.'),
  tourCell: t('एक कोठरी। ईंट का बिस्तर, और बस इतनी जगह।', 'A cell. A brick bed, and not much more room.'),
  tourWell: t('आँगन के कोने का कुआँ। इसके होने पर वर्णन एकमत नहीं हैं।', 'A well in a corner of the court. The accounts do not agree that there was one.'),
  tourUp: t('ऊपर की मंज़िल। यात्रियों ने लिखा कि मंज़िलें थीं, कितनी, इस पर वे एक नहीं।', 'An upper floor. Travellers wrote there were storeys, but not the same number.'),
  tourGate: t('पश्चिम का दरवाज़ा। बाहर रास्ता और उस पार मंदिर थे।', 'The gate, on the west. Outside lay the way, and temples beyond it.'),
  templeSlider: t('मंदिर की सात इमारतें', 'The temple’s seven buildings'),
  templeAge: t('सात में से {n}वीं इमारत। हर नई इमारत ने पुरानी को अपने अंदर ले लिया।', 'Building {n} of seven. Each new one took the last inside itself.'),
  tourStreet: t('पूर्व में विहार, पश्चिम में मंदिर, बीच में चौड़ा रास्ता।', 'Monasteries on the east, temples on the west, a wide way between.'),
  tourTemple: t('बड़ा मंदिर। यह सात बार बनाया गया, हर बार पहले से बड़ा।', 'The great temple. It was built seven times, each larger than before.'),
  tourField: t('पुस्तकालय कहाँ था, कोई नहीं जानता। पत्थर को छूकर सुनिए।', 'Where the library stood, nobody knows. Touch the stone to hear.'),
  otherLang: t('English', 'हिंदी'),
  noWebGL: t('यह फ़ोन तीन आयामों वाली तस्वीर नहीं बना पा रहा।', 'This device cannot draw the 3D view.'),
} as const;

export type Key = keyof typeof S;
export const say = (key: Key, lang: Lang): string => S[key][lang];
