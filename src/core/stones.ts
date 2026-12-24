// Six places to stop and listen. Every sentence names where it comes from, or says that it is ours.
import { FIELD } from './precinct.ts';

type Pair = { readonly hi: string; readonly en: string };
export interface Line extends Pair { source: string }
export interface Stone { id: string; x: number; z: number; title: Pair; lines: Line[] }

const l = (source: string, hi: string, en: string): Line => ({ source, hi, en });

export const STONES: Stone[] = [
  {
    id: 'cell', x: -8.5, z: -22.1, title: { hi: 'एक कोठरी', en: 'A cell' },
    lines: [
      l('maaih', 'यहाँ खुदाई में सोने के लिए ईंट के चबूतरे मिले।', 'Brick platforms for sleeping were dug out here.'),
      l('maaih', 'कुछ कोठरियों के कोने में आले थे। उनमें किताबें या क़ीमती चीज़ें रखी जाती होंगी।', 'Some cells had shelves in a corner, for books or precious things.'),
      l('ours', 'सोचिए, रात को एक छोटा दीया, और एक पढ़ने वाला।', 'Picture a small lamp at night, and someone reading.'),
    ],
  },
  {
    id: 'bell', x: -15, z: 4, title: { hi: 'घंटी और तालाब', en: 'The bell and the pools' },
    lines: [
      l('textbook', 'सातवीं सदी में चीन से आए यिजिंग ने लिखा कि सुबह एक घंटी नहाने का समय बताती थी।', 'Yijing, who came from China in the 7th century, wrote that a bell told the time to bathe.'),
      l('textbook', 'कभी सौ, तो कभी हज़ार भिक्षु बड़े तालाबों तक पैदल जाते थे।', 'Sometimes a hundred, sometimes a thousand monks walked to the great pools.'),
    ],
  },
  {
    id: 'debate', x: 0, z: 6, title: { hi: 'यहाँ क्या पढ़ते थे', en: 'What was studied' },
    lines: [
      l('textbook', 'श्वेनज़ांग ने लिखा कि यहाँ महायान और बौद्धों की अठारह शाखाओं की बातें पढ़ी जाती थीं।', 'Xuanzang wrote that the Mahayana and the teachings of eighteen Buddhist schools were studied here.'),
      l('textbook', 'वेद जैसी दूसरी किताबें भी पढ़ी जाती थीं।', 'Other books, such as the Vedas, were studied too.'),
      l('ours', 'सोचिए, इस आँगन में कोई सवाल पूछ रहा है, और कोई जवाब दे रहा है।', 'Picture someone in this court asking, and someone answering.'),
    ],
  },
  {
    id: 'food', x: 12, z: -11, title: { hi: 'उन्हें खाना कौन देता था', en: 'Who fed them' },
    lines: [
      l('textbook', 'यात्रियों ने लिखा कि आस-पास के गाँवों की आमदनी इस विहार को मिलती थी।', 'Travellers wrote that the income of villages round about was given to this place.'),
      l('textbook', 'श्वेनज़ांग के समय सौ से ज़्यादा गाँव, और बाद में यिजिंग के समय दो सौ।', 'More than a hundred villages in Xuanzang’s time, two hundred later in Yijing’s.'),
      l('textbook', 'गाँव के घरों से चावल, घी और दूध आता था। इस पढ़ाई के पीछे उन लोगों की मेहनत थी।', 'Rice, butter and milk came from village homes. Their work stood behind all this study.'),
    ],
  },
  {
    id: 'temple', x: -36, z: 44, title: { hi: 'सात बार बना मंदिर', en: 'Seven times over' },
    lines: [
      l('unesco', 'यह मंदिर एक छोटे स्तूप से शुरू हुआ और सात बार बनाया गया।', 'This temple began as a small stupa and was built seven times.'),
      l('unesco', 'हर बार नई ईंटों ने पुरानी इमारत को अपने अंदर ले लिया।', 'Each time, new brick took the older building inside itself.'),
      l('ours', 'ऊपर के स्लाइडर से एक-एक इमारत देखिए।', 'Use the slider to see the buildings one by one.'),
    ],
  },
  {
    id: 'library', x: FIELD.x, z: FIELD.z, title: { hi: 'पुस्तकालय', en: 'The library' },
    lines: [
      l('wire', 'बहुत बाद में तिब्बत में लिखी किताबें बताती हैं कि यहाँ एक बड़ा पुस्तकालय था।', 'Books written in Tibet, centuries later, tell of a great library here.'),
      l('ours', 'खुदाई में अब तक वह जगह नहीं मिली। इसलिए यहाँ हमने कुछ नहीं बनाया।', 'No dig has found where it stood. So we have built nothing here.'),
      l('wikipedia', 'सन 1200 के आस-पास हमला हुआ और इसे जलाया गया।', 'Around the year 1200 it was attacked and set on fire.'),
      l('wire', 'इसे किसने और कितना तोड़ा, इस पर इतिहासकार एक राय नहीं हैं।', 'Historians do not agree on who destroyed it, or how far.'),
      l('wire', 'तिब्बत के धर्मस्वामिन 1235 के आस-पास आए। तब भी एक बूढ़े गुरु क़रीब सत्तर छात्रों को पढ़ा रहे थे।', 'Dharmasvamin came from Tibet around 1235. An old teacher was still teaching some seventy students.'),
    ],
  },
];

export const nearestStone = (x: number, z: number) => STONES.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
