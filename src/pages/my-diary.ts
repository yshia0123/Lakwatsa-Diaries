import { stickerHtml } from '../art/paint';
import { ICONS } from '../art/stationery';
import { TOWNS } from '../data/places';
import { diary, getEntry, isInDiary, photosOf, reloadDiary } from '../store/diary';
import type { Town } from '../types';
import { escapeHtml, find, formatDate } from '../utils/dom';
import { countHtml, writePage } from './parts';

function memoHtml(town: Town): string {
  const { been, date, note, weather, temperature, mood } = getEntry(town.id);
  const photos = photosOf(town.id).filter((photo) => photo.url);
  const pictures = photos.length
    ? photos.slice(0, 3).map((photo) => `<img src="${escapeHtml(photo.url)}" alt="">`)
    : [stickerHtml(town.art)];
  const details = [town.name, formatDate(date), been && 'been here'].filter(Boolean).join(', ');
  const feeling = [weather, temperature, mood].filter(Boolean).join(', ');
  return `
    <a class="memo" href="#${town.id}">
      <b class="sign">${ICONS.clipboard} ${town.landmark}</b>
      <span class="card">
        <span class="pics${photos.length ? ' roll' : ''}">${pictures.join('')}</span>
        <span class="when">${details}</span>
        ${feeling ? `<span class="when">${feeling}</span>` : ''}
      ${note ? `<span class="txt">${escapeHtml(note)}</span>` : ''}
      </span>
    </a>`;
}

const EMPTY = `
  <div class="empty">
    ${stickerHtml('park')}
    <p>Your diary is empty. Open a town, stamp it, and add a photo or a note.</p>
    <a class="btn main" href="#cagayan-valley">Pick a town</a>
  </div>`;

/** Every town with something in it, latest visit first */
export function showMyDiary(): void {
  const towns = TOWNS.filter((town) => isInDiary(town.id)).sort((a, b) =>
    getEntry(b.id).date.localeCompare(getEntry(a.id).date),
  );
  const top = diary.problem
    ? `<p class="warn">${diary.problem}</p>
       <button class="btn" id="again" type="button">Load my diary again</button>`
    : countHtml(TOWNS);
  const memos = towns.length ? towns.map(memoHtml).join('') : diary.problem ? '' : EMPTY;
  writePage(diary.user ? `${diary.name}’s diary` : 'My diary', top + memos);

  const again = find('again');
  if (again) again.onclick = () => void reloadDiary();
}
