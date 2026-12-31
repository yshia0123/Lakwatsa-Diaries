import { getEntry } from '../store/diary';
import type { Town } from '../types';
import { escapeHtml, get } from '../utils/dom';

/* Pieces shared by the notebook pages. */

const CURL =
  '<svg viewBox="0 0 46 30" aria-hidden="true"><path d="M44 24C30 26 18 24 14 16C11 8 20 3 25 8C29 13 23 19 18 15M30 24C24 30 10 29 2 23" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

/** Fills the notebook page: a carved sign with the title, then the content */
export function writePage(title: string, content: string): void {
  get('page').innerHTML = `
    <header class="head">${CURL}<h1 class="plate" id="plate">${escapeHtml(title)}</h1>${CURL}</header>
    ${content}`;
}

/** A picture in a frame with scooped corners */
export const frameHtml = (url: string, description = ''): string =>
  `<div class="frame"><div><img src="${escapeHtml(url)}" alt="${escapeHtml(description)}"></div></div>`;

export const stampedCount = (towns: Town[]): number =>
  towns.filter((town) => getEntry(town.id).been).length;

export const countHtml = (towns: Town[]): string =>
  `<p class="count"><b>${stampedCount(towns)} of ${towns.length} towns stamped</b></p>`;
