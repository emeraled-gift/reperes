import { openState } from '../lib/hours';

export function initResourceSort(): void {
  const list = document.querySelector<HTMLElement>('[data-resource-list]');
  if (!list) return;

  const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-resource-card]'));
  if (!cards.length) return;

  const open: HTMLElement[] = [];
  const rest: HTMLElement[] = [];
  let known = 0;

  for (const card of cards) {
    const days = (card.dataset.days ?? '')
      .split(',')
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value >= 1 && value <= 7);
    const from = card.dataset.from ?? '';
    const to = card.dataset.to ?? '';
    const h24 = card.dataset.h24 === 'true';
    const state = openState({ days, from, to, h24 });
    if (state !== null) known += 1;
    if (state === true) {
      card.dataset.open = 'true';
      open.push(card);
    } else {
      rest.push(card);
    }
  }

  if (known === 0) return;

  for (const card of cards) card.remove();
  for (const card of [...open, ...rest]) list.appendChild(card);

  const note = document.querySelector<HTMLElement>('[data-sort-note]');
  if (note) note.hidden = false;
}
