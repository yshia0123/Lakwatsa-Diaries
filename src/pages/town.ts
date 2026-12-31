import { sceneImage, stampHtml } from '../art/paint';
import { PROVINCES, townsIn } from '../data/places';
import { MAX_PHOTOS, addPhoto, diary, getEntry, photosOf, saveEntry } from '../store/diary';
import { UnreadablePhotoError } from '../store/shrink';
import type { Town } from '../types';
import { escapeHtml, find, formatDate, get } from '../utils/dom';
import { frameHtml, writePage } from './parts';
import { openViewer } from './viewer';

const PLUS =
  '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 5v24M5 17h24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';

/** One town: its picture, stamp, photos and diary entry. `isOpen` tells if it is still showing. */
export function showTown(town: Town, isOpen: () => boolean): void {
  const province = PROVINCES[town.province];
  const neighbours = townsIn(town.province);
  const next = neighbours[(neighbours.indexOf(town) + 1) % neighbours.length];
  const entry = getEntry(town.id);
  const readMore = town.source
    ? ` <a href="${town.source}" target="_blank" rel="noopener">Read more</a>`
    : '';
  const guestNote =
    diary.client && !diary.user
      ? 'You are not signed in. This page is saved on this device only.'
      : '';

  writePage(
    town.landmark,
    `<p class="where">${town.name}, ${province.name}</p>
    <figure class="shot" id="shot"></figure>
    <p>${town.about}${readMore}</p>
    <div class="visit">
      <button class="btn main" id="been" type="button"></button>
      <div>
        <label for="date">Date of visit</label>
        <input id="date" type="date" value="${escapeHtml(entry.date)}">
      </div>
    </div>
    <h3>My photos</h3>
    <div class="photos" id="photos"></div>
    <p class="note" id="photo-status" role="status"></p>
    <label for="note" class="big">My diary entry</label>
    <textarea id="note" maxlength="5000" placeholder="Who came along? What did you eat?">${escapeHtml(entry.note)}</textarea>
    <p class="note" id="saved" role="status">${guestNote}</p>
    <a class="btn wide" href="#${next.id}">Next town: ${next.name}</a>
    <a class="btn wide" data-list href="#${town.province}">All places in ${province.name}</a>`,
  );

  showPicture(town);
  showPhotos(town, isOpen);

  get('been').onclick = () => {
    saveEntry(town.id, { been: !getEntry(town.id).been });
    showPicture(town);
  };
  const date = get<HTMLInputElement>('date');
  date.onchange = () => {
    saveEntry(town.id, { date: date.value });
    showPicture(town);
  };
  const note = get<HTMLTextAreaElement>('note');
  note.oninput = () => saveEntry(town.id, { note: note.value });
}

/** The big framed picture, the stamp on it, and the stamp button */
function showPicture(town: Town): void {
  const { been, date } = getEntry(town.id);
  const [first, second] = photosOf(town.id);
  const picture = first?.url
    ? frameHtml(first.url, `My photo of ${town.landmark}`)
    : frameHtml(sceneImage(town.art), `Drawing of ${town.landmark}`);
  const smaller = second?.url ? `<div class="second">${frameHtml(second.url)}</div>` : '';
  get('shot').innerHTML = picture + smaller + (been ? stampHtml(formatDate(date)) : '');

  const button = get('been');
  button.textContent = been ? 'Remove stamp' : 'Stamp as visited';
  button.classList.toggle('main', !been);
}

function showPhotos(town: Town, isOpen: () => boolean): void {
  const photos = photosOf(town.id);
  const thumbnails = photos.map(
    ({ url }, index) => `
      <button type="button" class="ph" aria-label="Open photo ${index + 1}">
        ${url ? `<img src="${escapeHtml(url)}" alt="">` : 'Photo unavailable'}
      </button>`,
  );
  const addButton =
    photos.length < MAX_PHOTOS
      ? `<label class="add" for="file">${PLUS}Add photos
           <input id="file" type="file" accept="image/*" multiple>
         </label>`
      : '';
  const grid = get('photos');
  grid.innerHTML = thumbnails.join('') + addButton;

  const refresh = () => {
    if (!isOpen()) return;
    showPhotos(town, isOpen);
    showPicture(town);
  };
  grid.querySelectorAll<HTMLButtonElement>('.ph').forEach((button, index) => {
    button.onclick = () => openViewer(photos[index], `My photo of ${town.landmark}`, refresh);
  });
  const input = find<HTMLInputElement>('file');
  if (input) {
    input.onchange = async () => {
      const files = [...(input.files ?? [])];
      input.disabled = true;
      const message = await addPhotos(town, files);
      refresh();
      if (isOpen()) get('photo-status').textContent = message;
    };
  }
}

/** Adds the chosen files one by one and returns what to tell the person */
async function addPhotos(town: Town, files: File[]): Promise<string> {
  const chosen = files.slice(0, MAX_PHOTOS - photosOf(town.id).length);
  let unreadable = 0;
  let failed = 0;
  for (const [index, file] of chosen.entries()) {
    const status = find('photo-status');
    if (status) status.textContent = `Adding photo ${index + 1} of ${chosen.length}…`;
    try {
      await addPhoto(town.id, file);
    } catch (error) {
      if (error instanceof UnreadablePhotoError) unreadable++;
      else failed++;
    }
  }

  const problems: string[] = [];
  if (failed) {
    problems.push(`${failed} could not be saved. Check your connection and try again.`);
  }
  if (unreadable) problems.push(`${unreadable} could not be opened. Try a JPEG or PNG.`);
  if (files.length > chosen.length) {
    problems.push(`Each town holds ${MAX_PHOTOS} photos, so the rest were left out.`);
  }
  if (problems.length) return problems.join(' ');
  return diary.user
    ? 'Added. Only you can see your photos.'
    : 'Added. Photos are kept on this device only.';
}
