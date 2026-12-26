// Only draw the instructions. No screen, microphone or camera access.
let active;

function closeGuide(video) {
  if (!video) return;
  video.srcObject?.getTracks().forEach(track => track.stop());
  video.srcObject = null;
  if (active === video) active = null;
}

export function syncGuide(app) {
  const button = app.querySelector('[data-action="float-guide"]');
  if (!button) {
    closeGuide(active);
    return;
  }
  button.hidden = !(document.pictureInPictureEnabled && HTMLCanvasElement.prototype.captureStream
    && HTMLVideoElement.prototype.requestPictureInPicture);
}

export async function floatGuide(button) {
  if (active) return;
  const video = document.createElement('video');
  active = video;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 290;
    const ctx = canvas.getContext('2d');
    function draw() {
      ctx.fillStyle = '#091726';
      ctx.fillRect(0, 0, 720, 450);
      ctx.font = 'bold 32px sans-serif';
      ctx.fillStyle = '#58efff';
      ctx.fillText('RECLAIM CITY', 36, 58);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 55px sans-serif';
      JSON.parse(button.dataset.lines).forEach((line, i) => ctx.fillText(line, 36, 148 + i * 86, 648));
    }
    video.muted = video.playsInline = true;
    video.srcObject = canvas.captureStream(1);
    video.addEventListener('leavepictureinpicture', () => closeGuide(video), { once: true });
    draw();
    await video.play();
    await video.requestPictureInPicture();
  } catch {
    closeGuide(video);
    button.hidden = true;
    button.nextElementSibling.textContent = 'This browser can’t float the guide. Come back to this tab after you check.';
  }
}
