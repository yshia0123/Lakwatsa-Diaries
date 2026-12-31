import { showCaption } from './caption';
import { PROVINCES, findTown, isProvinceId } from './data/places';
import {
  clearTurningPages,
  closeNotebook,
  closeOnPull,
  isNotebookOpen,
  liftPage,
  openNotebook,
  turnPage,
  type NotebookSize,
} from './notebook';
import { showAccount } from './pages/account';
import { showAlbum } from './pages/album';
import { showMyDiary } from './pages/my-diary';
import { showTown } from './pages/town';
import { closeViewer, isViewerOpen } from './pages/viewer';
import { diary, getEntry, listeners } from './store/diary';
import type { Bounds } from './types';
import { find, get, isWide, prefersCalm } from './utils/dom';
import { flyTo, zoomBy, type FlyOptions, type ScreenArea } from './world/camera';
import { resizeWorld } from './world';
import { landmarksOf, shownAt } from './world/landmarks';
import { VIEW_BOUNDS } from './world/layout';
import { AREA_BOUNDS, COUNTRY_BOUNDS, isAreaId } from './world/outlines';
import { world } from './world/state';

/*
 * What each address opens. The part after # is the route: a town, a province, an area of the map,
 * 'my-diary', 'account', or nothing for the whole map.
 */

const page = get('page');
let route = '';
let started = false;
/** Goes up with every visit, so slow work can tell its page is gone */
let visit = 0;
/** Set when a link asks for a province's list, not only its map */
let wantsList = false;
const scrollPositions = new Map<string, number>();

/** How much of the screen a route's page takes. Null means it only shows the map. */
function pageSize(to: string): NotebookSize | null {
  if (to === 'my-diary' || to === 'account') return 'full';
  return findTown(to) || isProvinceId(to) ? 'half' : null;
}

function writeRoute(to: string): void {
  const current = visit;
  const isOpen = () => visit === current;
  const town = findTown(to);
  if (to === 'my-diary') showMyDiary();
  else if (to === 'account') showAccount(isOpen);
  else if (town) showTown(town, isOpen);
  else if (isProvinceId(to)) showAlbum(to);
}

/* ---- pointing the camera ---- */

/** The part of the map that buttons and the notebook leave visible */
function visibleArea(): ScreenArea {
  const { width, height } = world;
  const open = isNotebookOpen();
  if (isWide()) {
    const right = open ? width - Math.min(width * 0.52, 720) - 40 : width - 150;
    return { left: open ? 60 : 150, top: 110, right, bottom: height - 110 };
  }
  return { left: 8, top: 66, right: width - 8, bottom: open ? height * 0.4 : height - 146 };
}

function areaView(to: string): { bounds: Bounds; screen: ScreenArea } {
  const { width, height } = world;
  const wide = isWide();
  if (to === 'cagayan-valley' && VIEW_BOUNDS[to]) {
    const screen = {
      left: 8,
      top: wide ? 90 : 66,
      right: width - 8,
      bottom: height - (wide ? 160 : 146),
    };
    return { bounds: VIEW_BOUNDS[to], screen };
  }
  if (isAreaId(to)) {
    const screen = { left: 30, top: 84, right: width - 30, bottom: height - 146 };
    return { bounds: AREA_BOUNDS[to], screen };
  }
  const screen = {
    left: 2,
    top: wide ? 30 : 66,
    right: width - 2,
    bottom: height - (wide ? 100 : 88),
  };
  return { bounds: COUNTRY_BOUNDS, screen };
}

function pointCameraAt(to: string, options: FlyOptions = {}): void {
  const town = landmarksOf('town').find(({ id }) => id === to);
  if (town) {
    world.activeProvince = town.province;
    const [x, y] = shownAt(town);
    const zoom = world.provinceZoom[town.province] * 1.5;
    flyTo([x, y, x, y], visibleArea(), { ...options, minZoom: zoom, maxZoom: zoom });
    return;
  }
  if (isProvinceId(to)) {
    world.activeProvince = to;
    const zoom = world.provinceZoom[to];
    flyTo(VIEW_BOUNDS[to] ?? AREA_BOUNDS[to], visibleArea(), {
      ...options,
      minZoom: zoom * (isNotebookOpen() ? 0.8 : 0.97),
      maxZoom: zoom * 1.02,
    });
    return;
  }
  world.activeProvince = null;
  // My diary and Account cover the map, so it can stay where it is
  if (pageSize(to) === 'full' && !options.instant) return;
  const { bounds, screen } = areaView(to);
  flyTo(bounds, screen, options);
}

/* ---- things around the page ---- */

function showBackButton(to: string): void {
  const town = findTown(to);
  const parent = town
    ? { route: town.province as string, name: PROVINCES[town.province].name }
    : isProvinceId(to)
      ? { route: 'cagayan-valley', name: 'Cagayan Valley' }
      : to
        ? { route: '', name: 'Whole map' }
        : null;
  const back = get<HTMLAnchorElement>('back');
  back.hidden = !parent;
  if (!parent) return;
  back.href = `#${parent.route}`;
  const label = back.querySelector('span');
  if (label) label.textContent = parent.name;
}

function markTab(to: string): void {
  const current = pageSize(to) === 'full' ? `#${to}` : '#';
  document.querySelectorAll<HTMLAnchorElement>('.tabs a').forEach((tab) => {
    if (tab.getAttribute('href') === current) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  });
}

function markStampedTowns(): void {
  for (const { element, id } of landmarksOf('town')) {
    element.classList.toggle('been', getEntry(id).been);
  }
}

/** Opens the page of the current route again, after it was closed */
function reopen(): void {
  const size = pageSize(route);
  if (size) openNotebook(size);
  pointCameraAt(route);
}

function close(): void {
  if (pageSize(route) === 'full') {
    location.hash = '';
    return;
  }
  closeNotebook();
  pointCameraAt(route);
  showCaption(route, reopen);
}

/* ---- going somewhere ---- */

export function goToAddress(): void {
  const address = decodeURIComponent(location.hash.slice(1));
  const previous = route;
  route = pageSize(address) || isAreaId(address) ? address : '';
  visit++;
  closeViewer();
  scrollPositions.set(previous, page.scrollTop);
  showBackButton(route);
  showCaption(route, reopen);
  markStampedTowns();
  clearTurningPages();

  const size = pageSize(route);
  if (size) {
    const turning = isNotebookOpen() && previous !== route && !prefersCalm();
    const oldPage = turning ? liftPage(scrollPositions.get(previous) ?? 0) : null;
    writeRoute(route);
    const isList = isProvinceId(route);
    page.scrollTop = isList ? (scrollPositions.get(route) ?? 0) : 0;
    if (oldPage) void turnPage(oldPage, isList && Boolean(findTown(previous)));
  }

  // On a phone a province shows its map first, and its list opens on request
  const opens = size && (!isProvinceId(route) || isWide() || wantsList);
  wantsList = false;
  if (opens) openNotebook(size);
  else closeNotebook();
  pointCameraAt(route, { instant: !started });
  markTab(route);

  const title = find('plate');
  if (started && opens && title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  started = true;
}

/** Shows new data without disturbing someone who is typing */
function refreshPage(): void {
  if (!started) return;
  markStampedTowns();
  if (diary.recovering && route !== 'account') {
    location.hash = 'account';
    return;
  }
  const focused = document.activeElement;
  const isTyping =
    route !== 'account' && page.contains(focused) && Boolean(focused?.matches('input, textarea'));
  if (isTyping || isViewerOpen() || !pageSize(route)) return;
  const { scrollTop } = page;
  writeRoute(route);
  page.scrollTop = scrollTop;
}

export function startRouter(): void {
  listeners.changed = refreshPage;
  listeners.status = (message) => {
    const saved = find('saved');
    if (saved) saved.textContent = message;
  };

  document.addEventListener(
    'click',
    (event) => {
      wantsList = event.target instanceof Element && Boolean(event.target.closest('[data-list]'));
    },
    true,
  );
  // A link to the page you are already on should still respond
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href^="#"]');
    if (link?.getAttribute('href') !== `#${route}`) return;
    event.preventDefault();
    reopen();
  });
  addEventListener('hashchange', goToAddress);

  get('close').onclick = close;
  closeOnPull(close);
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isNotebookOpen() && !isViewerOpen()) close();
  });
  get('zoom-in').onclick = () => zoomBy(1.7);
  get('zoom-out').onclick = () => zoomBy(1 / 1.7);

  let { innerWidth: width, innerHeight: height } = window;
  addEventListener('resize', () => {
    // The phone keyboard also changes the height. That should not move the map.
    const typing = Boolean(document.activeElement?.matches('input, textarea'));
    if (innerWidth === width && (typing || innerHeight === height)) return;
    width = innerWidth;
    height = innerHeight;
    resizeWorld();
    pointCameraAt(route, { instant: true });
  });
}
