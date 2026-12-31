import { removePhoto } from '../store/diary';
import type { Photo } from '../types';
import { escapeHtml, get } from '../utils/dom';

const viewer = get<HTMLDialogElement>('viewer');

export const isViewerOpen = (): boolean => viewer.open;
export function closeViewer(): void {
  if (viewer.open) viewer.close();
}

/** Shows one photo large, with a two-step delete */
export function openViewer(photo: Photo, description: string, onDeleted: () => void): void {
  viewer.innerHTML = `
    <img src="${escapeHtml(photo.url)}" alt="${escapeHtml(description)}">
    <div class="row">
      <button class="btn" id="viewer-close" type="button">Close</button>
      <button class="btn" id="viewer-delete" type="button">Delete photo</button>
    </div>
    <p id="viewer-status" role="status"></p>`;
  const deleteButton = get<HTMLButtonElement>('viewer-delete');
  const status = get('viewer-status');
  let confirmed = false;

  get('viewer-close').onclick = closeViewer;
  deleteButton.onclick = async () => {
    if (!confirmed) {
      confirmed = true;
      deleteButton.textContent = 'Yes, delete it';
      deleteButton.classList.add('main');
      status.textContent = 'This photo will be gone for good.';
      return;
    }
    deleteButton.disabled = true;
    try {
      await removePhoto(photo);
      closeViewer();
      onDeleted();
    } catch {
      deleteButton.disabled = false;
      status.textContent = 'The photo was not deleted. Check your connection and try again.';
    }
  };
  viewer.showModal();
}
