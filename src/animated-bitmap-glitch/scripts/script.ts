import Spinner from "../../js/spinner";
import { svg } from "../../js/query";

new Spinner("#arc1", 88, 10, 50, 4000, -5000);
new Spinner("#arc2", 83.5, 90, 170, -6000, 10000);
new Spinner("#arc3", 92.5, 70, 260, 4500, 9000);

const button = svg<HTMLElement>("#button");

async function fetchImage(imgURL: string, feImgID: string) {
  const imageFetched = new Promise<void | false>((resolve) => {
    fetch(imgURL, {
      method: "GET",
      headers: new Headers(),
      mode: "cors",
      cache: "default",
    })
      .then((response) => {
        return response.text();
      })
      .then((svgText) => {
        const feImg = document.getElementById(feImgID);
        const uri = encodeURIComponent(svgText);

        if (feImg) {
          feImg.setAttribute("href", `data:image/svg+xml;charset=utf-8,${uri}`);

          resolve();
        }

        resolve(false);
      });
  });

  return await imageFetched;
}

Promise.all([
  fetchImage(new URL("../img/fedm_glitch-blue.svg", import.meta.url).href, "feimage-glitchmask-b"),
  fetchImage(new URL("../img/fedm_glitch-red.svg", import.meta.url).href, "feimage-glitchmask-r"),
]).then(() => {
  requestAnimationFrame(() => {
    svg<HTMLElement>("#filtered").classList.add("glitch-button__filtered");
  });
});

const animations = document.querySelectorAll<SVGAnimateElement>(".glitch-anim");
let timeout: ReturnType<typeof setTimeout> | undefined;
const animate = (option: "begin" | "end") => {
  for (const animation of animations) {
    if (option === "begin") animation.beginElement();
    else animation.endElement();
  }
};

const startAnim = () => {
  button.removeEventListener("click", startAnim);
  button.addEventListener("click", revertAnim);
  button.classList.remove("glitch-button--inactive");
  button.classList.add("glitch-button--active", "glitch-button--morphing");

  setTimeout(() => {
    button.classList.remove("glitch-button--morphing");
  }, 300);

  animate("begin");
  timeout = setTimeout(revertAnim, 8000);
};

const revertAnim = () => {
  clearTimeout(timeout);
  button.removeEventListener("click", revertAnim);
  button.addEventListener("click", startAnim);
  button.classList.remove("glitch-button--active");
  button.classList.add("glitch-button--inactive", "glitch-button--morphing");

  setTimeout(() => {
    button.classList.remove("glitch-button--morphing");
  }, 300);

  animate("begin");
};

button.addEventListener("click", startAnim);
