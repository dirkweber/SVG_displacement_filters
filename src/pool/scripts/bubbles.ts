export const bubbles = () => {
  const gridSize = 8;
  const radius = 32;
  const grid = () => {
    let grid = "";

    for (let x = radius / 2; x < gridSize * radius; x += radius) {
      for (let y = radius / 2; y < gridSize * radius; y += radius) {
        grid += `<circle cx="${x}" cy="${y}" r="~" class="c" />`;
      }
    }
    return grid;
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" id="displacementmap" width="256" height="256" preserveAspectRatio="xMidYMid slice" viewBox="0 0 256 256" >
        <defs>
            <style type="text/css">
                .c {
                    overflow: visible;
                    fill: rgb(128, 0, 128);
                }
            </style>
        </defs>
          ${grid()}
    </svg>`;
};
