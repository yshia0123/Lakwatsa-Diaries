import { HOME_LANDMARKS, ISLANDS, PROVINCES, findTown, isProvinceId, townsIn } from './data/places';
import { get } from './utils/dom';
import { landmarksOf } from './world/landmarks';
import { isNotebookOpen } from './notebook';

/* The small sign on the map that says what you are looking at, or offers to open a page. */

const NEXT_LANDMARK_MS = 2900;
const PAUSE_AFTER_TAP_MS = 6000;
/* The order the landmarks take turns on the whole map, by their position in the list */
const TOUR = [3, 7, 11, 2, 5, 13, 0, 8, 9, 1, 4, 6, 12, 10];

let tour: ReturnType<typeof setInterval> | undefined;

export function showCaption(route: string, openPage: () => void): void {
  const caption = get('caption');
  clearInterval(tour);
  caption.className = 'caption';
  caption.onclick = null;

  const town = findTown(route);
  if (town || isProvinceId(route)) {
    caption.classList.add('ask');
    caption.textContent = town
      ? `Open ${town.name}`
      : isProvinceId(route)
        ? `See ${townsIn(route).length} places in ${PROVINCES[route].name}`
        : '';
    caption.onclick = openPage;
    return;
  }
  if (route === 'cagayan-valley') {
    caption.textContent = 'Pick a province to explore';
    return;
  }
  const island = ISLANDS.find(({ id }) => id === route);
  if (island) {
    caption.innerHTML =
      island.id === 'luzon'
        ? 'Tap <b>Region 2</b> to start exploring'
        : `<b>${island.name}</b> has no diary pages yet`;
    return;
  }
  caption.classList.add('top');
  startTour(caption);
}

/** On the whole map, landmarks take turns hopping while the caption names them */
function startTour(caption: HTMLElement): void {
  const homes = landmarksOf('home');
  let pausedUntil = 0;
  let turn = 0;

  const introduce = (index: number) => {
    const { name, place } = HOME_LANDMARKS[index];
    homes.forEach(({ element }, i) => element.classList.toggle('on', i === index));
    caption.innerHTML = `<b>${name}</b>, ${place}`;
  };
  homes.forEach(({ element }, index) => {
    element.onclick = () => {
      pausedUntil = Date.now() + PAUSE_AFTER_TAP_MS;
      // Removing the class and reading the size restarts the hop
      element.classList.remove('on');
      void element.offsetWidth;
      introduce(index);
    };
  });

  caption.textContent = 'Drag to look around, tap to visit';
  tour = setInterval(() => {
    if (Date.now() < pausedUntil || document.hidden || isNotebookOpen()) return;
    introduce(TOUR[turn++ % TOUR.length]);
  }, NEXT_LANDMARK_MS);
}
