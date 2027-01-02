import { sceneImage } from '../art/paint';
import { PROVINCES, townsIn } from '../data/places';
import { getEntry, photosOf } from '../store/diary';
import type { ProvinceId, Town } from '../types';
import { boardHtml, countHtml, polaroidHtml, writePage } from './parts';

function cardHtml(town: Town): string {
  const picture = photosOf(town.id)[0]?.url || sceneImage(town.art);
  const stamped = getEntry(town.id).been ? '<em>Been here</em>' : '';
  return `
    <a href="#${town.id}">
      ${polaroidHtml(picture, '', `<b>${town.landmark}</b><span>${town.name}</span>`)}${stamped}
    </a>`;
}

/** The places of one province, as a grid of framed cards */
export function showAlbum(id: ProvinceId): void {
  const towns = townsIn(id);
  const { name, about } = PROVINCES[id];
  writePage(
    name,
    `${countHtml(towns)}${boardHtml(about)}<div class="album">${towns.map(cardHtml).join('')}</div>`,
  );
}
