// The legend of the four marks, and the card that answers three questions about a thing.
import { CARDS, cardName, FOUND_LINE, LEVELS, SPARSE_LINE, STANDING } from '../cards.ts';
import type { Part } from '../core/parts.ts';
import { CLAIMS, type Kind, SOURCES, weakest } from '../core/site.ts';
import { type Stone, STONES } from '../core/stones.ts';
import { type Key, type Lang, say } from '../strings.ts';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string> = {}, ...children: (Node | string)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
  e.append(...children);
  return e;
}
const button = (label: string, onclick: () => void, cls = '') => {
  const b = el('button', { type: 'button', class: cls }, label);
  b.addEventListener('click', onclick);
  return b;
};
const mark = (level: number) => el('span', { class: `mark ${LEVELS[level]!.mark}`, 'aria-hidden': 'true' });

export function makeSheet(legendBox: HTMLElement, card: HTMLDialogElement, lang: () => Lang) {
  const t = (key: Key) => say(key, lang());
  /** Kinds of which something still stands today. */
  const stands = new Set<Kind>();
  const close = () => button(t('close'), () => card.close(), 'close');

  function show(kind: Kind) {
    const c = CARDS[kind], claims = CLAIMS[kind];
    const row = (question: Key, claim: (typeof claims)['there']) => {
      const s = SOURCES[claim.source]!;
      // A guess needs no link, and its name already says what it is.
      const from = claim.source === 'ours' ? '' : el('small', {}, `${t('source')}: `, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), s.checked ? '' : ` ${t('unchecked')}`);
      return el('div', {}, el('dt', {}, t(question)), el('dd', {}, mark(claim.level)), el('dd', {}, LEVELS[claim.level]![lang()], from));
    };
    card.replaceChildren(
      el('h2', { id: 'card-name' }, c.name[lang()]),
      el('p', {}, c.why[lang()]),
      ...(claims.there.level === 0 && stands.has(kind) ? [el('p', {}, STANDING[lang()])] : []),
      el('dl', {}, row('there', claims.there), row('size', claims.size), row('looked', claims.look)),
      close(),
    );
    if (!card.open) card.showModal();
  }

  /** Every kind of thing, for those who cannot point at it. */
  function all() {
    card.replaceChildren(
      el('h2', { id: 'card-name' }, t('allThings')),
      el('ul', {}, ...(Object.keys(CARDS) as Kind[]).map((k) => el('li', {}, button(`${cardName(k, lang())} — ${LEVELS[weakest(k)]![lang()]}`, () => show(k))))),
      close(),
    );
    if (!card.open) card.showModal();
  }

  const local = () => window.speechSynthesis?.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(lang()));
  card.addEventListener('close', () => window.speechSynthesis?.cancel());

  /** The words of a stone, each with its source. */
  function words(stone: Stone) {
    return el('ol', { class: 'lines' }, ...stone.lines.map((line) => {
      const s = SOURCES[line.source]!;
      return el('li', {}, el('p', {}, line[lang()]), el('small', {}, s.url ? el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, `${t('source')}: ${s.title}`) : t('ourWords')));
    }));
  }

  function stone(s: Stone) {
    window.speechSynthesis?.cancel();
    const voice = local();
    const read = button(t('readAloud'), () => {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(s.lines.map((line) => line[lang()]).join(' '));
      u.voice = voice!;
      u.lang = voice!.lang;
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }, 'close');
    card.replaceChildren(el('h2', { id: 'card-name' }, s.title[lang()]), words(s), ...(voice ? [read] : []), close());
    if (!card.open) card.showModal();
  }

  /** All six, for those who cannot walk to them. */
  function stones() {
    card.replaceChildren(el('h2', { id: 'card-name' }, t('listen')), el('ul', {}, ...STONES.map((s) => el('li', {}, button(s.title[lang()], () => stone(s))))), close());
    if (!card.open) card.showModal();
  }

  /** Without three dimensions: the six stones as a plain page. */
  function plain(box: HTMLElement) {
    box.replaceChildren(el('h1', {}, t('title')), el('p', {}, t('noWebGL')), ...STONES.flatMap((s) => [el('h2', {}, s.title[lang()]), words(s)]));
  }

  function legend(on: boolean) {
    legendBox.hidden = !on;
    const rows = LEVELS.map((l, i) => el('li', {}, mark(i), i ? l[lang()] : FOUND_LINE[lang()]));
    rows.splice(1, 0, el('li', {}, el('span', { class: 'mark sparse', 'aria-hidden': 'true' }), SPARSE_LINE[lang()]));
    legendBox.replaceChildren(el('ul', {}, ...rows), button(t('allThings'), all));
  }

  return {
    stone,
    stones,
    plain,
    show,
    legend,
    open: () => card.open,
    standing: (parts: Part[]) => { for (const p of parts) if (p.ruin > 0) stands.add(p.kind); },
  };
}
