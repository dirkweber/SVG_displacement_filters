import { svg } from "../../js/query";

export default function setupMap() {
  const feImage = svg<Element>("#absoluteMap");
  const absMapUrl = feImage.getAttribute("href");
  if (!absMapUrl) return;
  const absMap = document.querySelector(absMapUrl);
  if (!absMap) return;
  feImage.setAttribute(
    "href",
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(absMap.outerHTML)}`,
  );
}
