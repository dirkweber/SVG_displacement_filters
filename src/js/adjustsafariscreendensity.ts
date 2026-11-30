export default function adjustSafariScreenDensity(
  svgElem: SVGElement,
  options?: { maxScale?: number },
) {
  /*
   * Some things can't be featuredetected. This Safari bug needs UA sniffing.
   * maxScale caps a compensating style transform. The cubic-bezier demo needs
   * that cap; past 2, Safari runs out of memory.
   */

  if (!/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) {
    return;
  }
  const devicePixelRatio = window.devicePixelRatio;

  if (!devicePixelRatio || devicePixelRatio === 1) {
    return;
  }

  const scaleFactor = `${1 / devicePixelRatio}`;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");

  g.append(...svgElem.childNodes);
  g.setAttribute("transform", `scale(${scaleFactor}, ${scaleFactor})`);

  if (options?.maxScale !== undefined) {
    svgElem.setAttribute(
      "style",
      `transform: scale(${Math.min(devicePixelRatio, options.maxScale)});`,
    );
  }

  svgElem.append(g);
}
