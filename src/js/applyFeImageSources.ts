export function applyFeImageSources(mapUrl: (name: string) => URL) {
  for (const feImg of document.querySelectorAll("feImage")) {
    const href = feImg.getAttribute("href");
    const map = feImg.getAttribute("data-map");

    if (href?.startsWith("#")) {
      const fragment = document.querySelector(href);
      if (!fragment) continue;
      feImg.setAttribute(
        "href",
        `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fragment.outerHTML)}`,
      );
    } else if (map) {
      fetch(mapUrl(map), {
        method: "GET",
        headers: new Headers(),
        mode: "cors",
        cache: "default",
      })
        .then((response) => response.blob())
        .then((blob) => URL.createObjectURL(blob))
        .then((url) => {
          feImg.setAttribute("href", url);
        });
    }
  }
}
