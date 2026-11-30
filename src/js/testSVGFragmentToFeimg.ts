async function testSVGFragmentToFeimg(): Promise<boolean> {
  if (!document.createElement("canvas").getContext) {
    return false;
  }

  const testCode = `<svg width="10" height="10" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <rect id="m" x="0" y="0" width="10" height="10" fill="rgb(255, 0, 127)" />
            <filter id="fltr" x="0" y="0" width="10" height="10" color-interpolation-filters="sRGB">
                <feImage width="10" height="10" x="0" y="0" result="FEIMG" href="#m" />
                <feDisplacementMap in="SourceGraphic" in2="FEIMG" scale="10" xChannelSelector="R" yChannelSelector="B" />
            </filter>
        </defs>
        <rect x="0" y="0" height="10" width="10" fill="rgb(0, 0, 255)" />
        <rect filter="url(#fltr)" x="0" y="0" height="10" width="10" fill="rgb(0, 255, 0)"/>
    </svg>`;
  const imgURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(testCode)}`;
  const cnvs = document.createElement("canvas");
  const ctx = cnvs.getContext("2d");
  if (!ctx) return false;
  cnvs.width = 10;
  cnvs.height = 10;
  ctx.fillStyle = "rgb(0,0,0)";
  ctx.fillRect(0, 0, 10, 10);

  const isSupported = new Promise<boolean>((resolve) => {
    const svg2img = new Image(10, 10);

    svg2img.onload = () => {
      ctx.drawImage(svg2img, 0, 0);
      const { data, width } = ctx.getImageData(0, 0, 10, 10);
      const greenAt = (x: number, y: number) => data[(y * width + x) * 4 + 1];

      resolve(greenAt(1, 1) !== greenAt(9, 1));
    };

    svg2img.onerror = () => resolve(false);
    svg2img.src = imgURI;
  });

  return await isSupported;
}

export default testSVGFragmentToFeimg;
