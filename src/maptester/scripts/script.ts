import { svg } from "../../js/query";

const toggleButton = svg<HTMLElement>("#toggleview");
const sourceWrapper = svg<HTMLElement>("#viewsource");
const codeWrapper = svg<HTMLElement>("#filtercode");
const feImage = svg<Element>("#feimage");
const displacement = svg<Element>("#displacement");
const map = svg<HTMLImageElement>("#map-preview");
const slider = svg<HTMLInputElement>("#scale");
const thumbs = svg<HTMLElement>("#thumbs");
const scaleVal = svg<HTMLElement>("#scaleval");
const radios = svg<HTMLElement>("#channel").querySelectorAll<HTMLInputElement>("input[type=radio]");
const channelSelector: Record<string, string> = {
  x: "R",
  y: "B",
};
let displacementScale: string | number = 100;
const initialMapUrl = new URL("../img/fedm_identity.png", import.meta.url).href;
let mapSrc = "img/fedm_identity.png";

feImage.setAttribute("href", initialMapUrl);

for (let i = 0; i < radios.length; i++) {
  radios[i]?.addEventListener("change", swapChannel);
}

toggleButton.addEventListener("click", toggleCode);
thumbs.addEventListener("click", swapMap);
slider.addEventListener("input", setMapScale, false);
slider.addEventListener("change", setMapScale, false);

function toggleCode(_e: Event) {
  let cn = sourceWrapper.className;

  if (/--toggle/gi.test(cn)) {
    cn = cn.replace("--toggle", "");
  } else {
    cn += "--toggle";
  }
  sourceWrapper.className = cn;
}

function updateCode() {
  const code = `<filter width="256" height="256" x="0" y="0" color-interpolation-filters="sRGB">
    <feImage id="feimage"
     width="100%" height="100%"
     x="0" y="0"
     result="10_MAP"
     href="${mapSrc}"
    />
    <feDisplacementMap
     in="SourceGraphic" 
     in2="10_MAP"
     scale="${displacementScale}" 
     xChannelSelector="${channelSelector.x}"
     yChannelSelector="${channelSelector.y}'
    />
</filter>`;

  codeWrapper.innerText = code;
}

function swapChannel(e: Event) {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;
  const channel = target.dataset.channel;
  if (!channel) return;

  channelSelector[channel] = target.value;
  displacement.setAttribute(`${channel}ChannelSelector`, channelSelector[channel] ?? "");
  updateCode();
}

function swapMap(e: Event) {
  const target = e.target;

  if (target instanceof HTMLImageElement && target.src) {
    const src = target.src;
    mapSrc = src.match(/\/([^/]+)$/g)?.[0].replace("/", "") ?? mapSrc;
    map.setAttribute("src", src);
    feImage.setAttribute("href", src);
  }

  updateCode();
}

function setMapScale(e: Event) {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;
  displacementScale = target.value;
  displacement.setAttribute("scale", String(displacementScale));
  scaleVal.innerHTML = "scale: " + displacementScale;
  updateCode();
}

updateCode();
