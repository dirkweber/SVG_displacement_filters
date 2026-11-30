import { svg } from "../../js/query";

class BlobLoader {
  blobContainer: Record<string, Promise<Blob>> = {};

  async load(url: string) {
    const cached = this.blobContainer[url];
    if (cached) return cached;

    const res = await fetch(url, {
      method: "GET",
      headers: new Headers(),
      mode: "cors",
      cache: "default",
    });

    const blob = res.blob();
    this.blobContainer[url] = blob;
    return blob;
  }

  async readURL(url: string) {
    const blob = await this.load(url);

    return URL.createObjectURL(blob);
  }
}

const mapBlobs = new BlobLoader();

mapBlobs.readURL(new URL("../img/fedm_bezmap.svg", import.meta.url).href).then((url) => {
  svg<Element>("#feimage2").setAttribute("href", url);
  svg<Element>("#feimage3").setAttribute("href", url);
  svg<Element>("#feimage4").setAttribute("href", url);
});
