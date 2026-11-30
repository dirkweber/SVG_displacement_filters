const ABSOLUTE_MAP_WIDTH = 256;
const ABSOLUTE_MAP_HEIGHT = 256;
const WAVE_MAP_WIDTH = 256;
const WAVE_MAP_HEIGHT = 64;

let coverWidth = ABSOLUTE_MAP_WIDTH;
let coverHeight = ABSOLUTE_MAP_HEIGHT;

export function useTextBlockSize(width: number, height: number) {
  if (width < 1 || height < 1) return;
  coverWidth = Math.ceil(width) + 2;
  coverHeight = Math.ceil(height) + 2;
}

export function waveParkedX() {
  return -coverWidth;
}

function canvasBlobUrl(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D unavailable");
  draw(context);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Failed to encode displacement map"));
        return;
      }
      resolve(URL.createObjectURL(blob));
    }, "image/png");
  });
}

export function createDisplacementMapUrls(): Promise<{ absoluteUrl: string; waveUrl: string }> {
  const absoluteUrl = canvasBlobUrl(ABSOLUTE_MAP_WIDTH, ABSOLUTE_MAP_HEIGHT, (ctx) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ABSOLUTE_MAP_WIDTH, ABSOLUTE_MAP_HEIGHT);

    const red = ctx.createLinearGradient(0, 0, ABSOLUTE_MAP_WIDTH, 0);
    red.addColorStop(0, "rgba(255, 0, 0, 0.7)");
    red.addColorStop(1, "rgba(255, 0, 0, 0.3)");
    ctx.fillStyle = red;
    ctx.fillRect(0, 0, ABSOLUTE_MAP_WIDTH, ABSOLUTE_MAP_HEIGHT);

    ctx.globalCompositeOperation = "screen";
    const blue = ctx.createLinearGradient(0, 0, 0, ABSOLUTE_MAP_HEIGHT);
    blue.addColorStop(0, "rgba(0, 0, 255, 0.7)");
    blue.addColorStop(1, "rgba(0, 0, 255, 0.3)");
    ctx.fillStyle = blue;
    ctx.fillRect(0, 0, ABSOLUTE_MAP_WIDTH, ABSOLUTE_MAP_HEIGHT);
  });

  const waveUrl = canvasBlobUrl(WAVE_MAP_WIDTH, WAVE_MAP_HEIGHT, (ctx) => {
    const bands = ctx.createLinearGradient(0, 0, WAVE_MAP_WIDTH, 0);
    for (let stop = 0; stop <= 10; stop++) {
      const opaque = stop % 2 === 0;
      bands.addColorStop(stop / 10, opaque ? "rgb(0, 0, 127)" : "rgba(0, 0, 127, 0)");
    }
    ctx.fillStyle = bands;
    ctx.fillRect(0, 0, WAVE_MAP_WIDTH, WAVE_MAP_HEIGHT);
  });

  return Promise.all([absoluteUrl, waveUrl]).then(([absolute, wave]) => ({
    absoluteUrl: absolute,
    waveUrl: wave,
  }));
}

export default function filterTmpl(
  id: string,
  absoluteUrl: string,
  waveUrl: string,
  waveX: number,
  displacementScale: number,
) {
  const waveWidth = coverWidth * 2;

  return `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="linearRGB">
        <feImage href="${absoluteUrl}" x="0" y="0" width="${coverWidth}" height="${coverHeight}" preserveAspectRatio="none" result="ABSOLUTEMAP" id="${id}-absolutemap"/>
        <feImage href="${waveUrl}" x="${waveX}" y="0" width="${waveWidth}" height="${coverHeight}" preserveAspectRatio="none" result="DISPL-WAVE" id="${id}-wave-map"/>
        <feMerge result="MERGE_IMG">
            <feMergeNode in="ABSOLUTEMAP"/>
            <feMergeNode in="DISPL-WAVE"/>
        </feMerge>
        <feDisplacementMap in="SourceGraphic" in2="MERGE_IMG" scale="${displacementScale}" xChannelSelector="R" yChannelSelector="B" id="${id}-wave-displ"/>
    </filter>`;
}
