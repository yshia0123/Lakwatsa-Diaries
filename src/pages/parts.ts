import { GRASS, ICONS } from '../art/stationery';
import { getEntry } from '../store/diary';
import type { Town } from '../types';
import { escapeHtml, get } from '../utils/dom';

/* Pieces shared by the notebook pages. */

const GRASS_HTML = `<img class="grass" src="${GRASS}" alt="">`;

/** Fills the notebook page: a title growing out of the grass, then the content */
export function writePage(title: string, content: string): void {
  get('page').innerHTML = `
    <header class="head">
      ${GRASS_HTML}<h1 class="plate" id="plate">${escapeHtml(title)}</h1>${GRASS_HTML}
    </header>
    ${content}`;
}

/** A heading on a little signpost, standing on the card below it */
export const signHtml = (number: string, text: string, tag = 'h3'): string =>
  `<${tag} class="sign">${ICONS.clipboard}<span>${number}</span> ${text}</${tag}>`;

/** A taped photo with a white border, and its caption below */
export const polaroidHtml = (url: string, description = '', caption = ''): string => `
  <div class="polaroid">
    <img src="${escapeHtml(url)}" alt="${escapeHtml(description)}">
    ${caption ? `<div class="caption-line">${caption}</div>` : ''}
  </div>`;

/** A small notice board with a few words about a place */
export const boardHtml = (text: string): string =>
  `<div class="board-note"><b>Note</b><p>${text}</p></div>`;

export const stampedCount = (towns: Town[]): number =>
  towns.filter((town) => getEntry(town.id).been).length;

export const countHtml = (towns: Town[]): string =>
  `<p class="count"><b>${stampedCount(towns)} of ${towns.length} towns stamped</b></p>`;
