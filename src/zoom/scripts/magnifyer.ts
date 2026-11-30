const magnifyer = `
<svg xmlns="http://www.w3.org/2000/svg" class="displacementmap" id="absolute-displacementmap" width="100" height="100" preserveAspectRatio="none">
    <defs>
        <style type="text/css">
            .gradient {
                fill: url(#gradient);
                }
        </style>

        <radialGradient id="gradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="80%" style="stop-color:rgb(128,0,128); stop-opacity:1" />
            <stop offset="100%" style="stop-color:rgb(128,0,128); stop-opacity:0" />
        </radialGradient>
    </defs>
    <rect width="100%" height="100%" x="0" y="0" fill="url(#gradient)"/>
</svg>`;

export default magnifyer;
