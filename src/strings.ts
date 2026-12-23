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
  otherLang: t('English', 'हिंदी'),
  noWebGL: t('यह फ़ोन तीन आयामों वाली तस्वीर नहीं बना पा रहा।', 'This device cannot draw the 3D view.'),
} as const;

export type Key = keyof typeof S;
export const say = (key: Key, lang: Lang): string => S[key][lang];
