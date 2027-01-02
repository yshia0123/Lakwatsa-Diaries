import './style.css';
import './notebook.css';
import './pages.css';
import { fontsReady, picturesReady, unfoldMap } from './opening';
import { goToAddress, startRouter } from './router';
import { startDiary } from './store/diary';
import { settle } from './utils/dom';
import { startWorld } from './world';

async function start(): Promise<void> {
  // Signs are measured to lay out the map, so give the lettering a moment to arrive
  await settle(Promise.all([fontsReady(), picturesReady()]), 1200);
  startWorld();
  startRouter();
  goToAddress();
  void startDiary();
  await unfoldMap();
}

void start();
