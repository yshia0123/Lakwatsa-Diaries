const MAX_SIDE = 1600;

/** Thrown when a file can't be opened as a picture */
export class UnreadablePhotoError extends Error {}

type Picture = { source: CanvasImageSource; width: number; height: number; release: () => void };

async function open(file: Blob): Promise<Picture> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const { width, height } = bitmap;
    return { source: bitmap, width, height, release: () => bitmap.close() };
  } catch {
    // Some browsers can only open certain photos through an <img>
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    const release = () => URL.revokeObjectURL(url);
    try {
      await image.decode();
    } catch {
      release();
      throw new UnreadablePhotoError();
    }
    return { source: image, width: image.naturalWidth, height: image.naturalHeight, release };
  }
}

/** Resizes a photo to a smaller JPEG. This also drops the GPS location phones hide in photos. */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const picture = await open(file);
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));

    const context = canvas.getContext('2d');
    if (!context) throw new UnreadablePhotoError();
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture.source, 0, 0, canvas.width, canvas.height);

    const jpeg = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.82));
    if (!jpeg) throw new UnreadablePhotoError();
    return jpeg;
  } finally {
    picture.release();
  }
}
