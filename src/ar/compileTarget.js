import { Compiler } from 'mind-ar/dist/mindar-image.prod.js';

/**
 * Compile a user-uploaded image into a MindAR target ("`.mind`") entirely in
 * the browser. Returns a blob URL that MindARThree can consume as
 * `imageTargetSrc`, plus the image aspect ratio so we can size overlays.
 *
 * @param {File} file        the image the user uploaded
 * @param {(p:number)=>void} onProgress  0..100 compile progress
 */
export async function compileTargetImage(file, onProgress) {
  const img = await loadImage(file);

  const compiler = new Compiler();
  await compiler.compileImageTargets([img], (progress) => {
    onProgress?.(Math.min(100, Math.round(progress)));
  });

  const buffer = await compiler.exportData();
  const blob = new Blob([buffer]);
  const mindUrl = URL.createObjectURL(blob);

  return {
    mindUrl,
    aspect: img.naturalWidth / img.naturalHeight,
    previewUrl: img.src,
  };
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read that image file.'));
    img.src = URL.createObjectURL(file);
  });
}
