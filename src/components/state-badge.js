// The four plain states as a badge: an icon and a word, never colour alone
// (utils/mission-status.js ITEM_STATES). Its own file because utils/ holds no markup.
import { ITEM_STATES } from '../utils/mission-status.js';

export function stateBadge(id, { word } = {}) {
  const s = ITEM_STATES[id];
  if (!s) return '';
  return `<span class="state-badge state-badge--${id}" data-state="${id}"><span class="state-icon" aria-hidden="true">${s.icon}</span> ${word ?? s.word}</span>`;
}
