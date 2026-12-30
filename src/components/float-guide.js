// The video contains only the current card's text. No screen, camera or microphone.
let active;

// Shown in the window while the report is saved, before it closes itself.
export const SAVED_MS = 2000;

function closeGuide(video) {
  if (!video) return;
  // Stopping the video leaves the floating window open on its last words: close it too.
  if (document.pictureInPictureElement === video) document.exitPictureInPicture().catch(() => {});
  video.srcObject?.getTracks().forEach(track => track.stop());
  video.srcObject = null;
  if (active === video) active = null;
}

// The step's words, and what to do after them (data-after: drawn, never read aloud).
function promptsOf(button) {
  return [...JSON.parse(button.dataset.lines), ...(button.dataset.after ? [button.dataset.after] : [])];
}

function draw(canvas, prompts) {
  const ctx = canvas.getContext('2d');
  // Fit whole words, not a single squeezed line. Do not crop a safety condition.
  let rows;
  let size = 60;
  do {
    ctx.font = `bold ${size}px sans-serif`;
    rows = [];
    for (const prompt of prompts) {
      let row = '';
      for (const word of prompt.split(/\s+/)) {
        if (row && ctx.measureText(row + ' ' + word).width > 648) {
          rows.push(row);
          row = '';
        }
        row = row ? row + ' ' + word : word;
      }
      if (row) rows.push(row);
    }
    if (rows.length * size * 1.2 <= canvas.height - 88) break;
    size -= 2;
  } while (size > 16);
  ctx.fillStyle = '#091726';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#58efff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('RECLAIM CITY', 36, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${size}px sans-serif`;
  rows.forEach((line, i) => ctx.fillText(line, 36, 76 + size * (1 + i * 1.2), 648));
}

export function syncGuide(app) {
  const button = app.querySelector('[data-action="float-guide"]');
  if (!button) {
    // Still on the mission's steps (the question after the site): say to come back. Else close.
    if (active && app.querySelector('[data-step-card]')) draw(active.guideCanvas, ['Go back to Reclaim City to finish.']);
    else closeGuide(active);
    return;
  }
  button.hidden = !(document.pictureInPictureEnabled && HTMLCanvasElement.prototype.captureStream
    && HTMLVideoElement.prototype.requestPictureInPicture);
  if (active) draw(active.guideCanvas, promptsOf(button));
}

// The report is saved: the window says so, then closes itself.
export function finishGuide() {
  const video = active;
  if (!video) return;
  active = null;
  draw(video.guideCanvas, ['✓ Saved']);
  setTimeout(() => closeGuide(video), SAVED_MS);
}

export async function floatGuide(button) {
  if (active) {
    if (document.pictureInPictureElement === active) await document.exitPictureInPicture();
    return;
  }
  const video = document.createElement('video');
  active = video;
  try {
    const canvas = document.createElement('canvas');
    video.guideCanvas = canvas;
    canvas.width = 720;
    canvas.height = 405;
    video.muted = video.playsInline = true;
    video.srcObject = canvas.captureStream(2);
    video.addEventListener('leavepictureinpicture', () => closeGuide(video), { once: true });
    draw(canvas, promptsOf(button));
    await video.play();
    await video.requestPictureInPicture();
  } catch {
    closeGuide(video);
    button.hidden = true;
    button.nextElementSibling.textContent = 'Can’t float steps here. Return to this tab for help.';
  }
}
