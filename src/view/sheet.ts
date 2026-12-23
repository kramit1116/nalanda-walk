// The legend of the four marks, and the card that answers three questions about a thing.
import { CARDS, cardName, LEVELS, STANDING } from '../cards.ts';
import type { Part } from '../core/parts.ts';
import { CLAIMS, type Kind, SOURCES, weakest } from '../core/site.ts';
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

  function legend(on: boolean) {
    legendBox.hidden = !on;
    legendBox.replaceChildren(el('ul', {}, ...LEVELS.map((l, i) => el('li', {}, mark(i), l[lang()]))), button(t('allThings'), all));
  }

  return {
    show,
    legend,
    open: () => card.open,
    standing: (parts: Part[]) => { for (const p of parts) if (p.ruin > 0) stands.add(p.kind); },
  };
}
