// The video contains only the current card's text. No screen, camera or microphone.
let active;

function closeGuide(video) {
  if (!video) return;
  video.srcObject?.getTracks().forEach(track => track.stop());
  video.srcObject = null;
  if (active === video) active = null;
}

function draw(canvas, button) {
  const ctx = canvas.getContext('2d');
  const prompts = JSON.parse(button.dataset.lines);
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
    closeGuide(active);
    return;
  }
  button.hidden = !(document.pictureInPictureEnabled && HTMLCanvasElement.prototype.captureStream
    && HTMLVideoElement.prototype.requestPictureInPicture);
  if (active) draw(active.guideCanvas, button);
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
    draw(canvas, button);
    await video.play();
    await video.requestPictureInPicture();
  } catch {
    closeGuide(video);
    button.hidden = true;
    button.nextElementSibling.textContent = 'Can’t float steps here. Return to this tab for help.';
  }
}
