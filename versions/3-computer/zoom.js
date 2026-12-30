/* Which part of the page is on screen when someone pinches in. The 3D room and the clips use it to
   redraw just that part at full resolution, instead of letting the browser stretch the picture.
   While the fingers are still moving, settled is false and the whole picture is drawn as usual. */
window.View = (function () {
  const v = window.visualViewport; let key = '', since = 0; const r = { z: 1, x: 0, y: 0, settled: true, key: '' };
  return function () {
    if (!v) return r;
    const k = v.scale.toFixed(3) + ',' + v.offsetLeft.toFixed(1) + ',' + v.offsetTop.toFixed(1), now = performance.now();
    if (k !== key) { key = k; since = now; }
    r.settled = now - since > 110 || v.scale < 1.01; r.z = r.settled ? Math.max(1, v.scale) : 1; if (r.z < 1.01) r.z = 1;
    r.x = r.z > 1 ? v.offsetLeft : 0; r.y = r.z > 1 ? v.offsetTop : 0; r.key = r.z + ',' + r.x + ',' + r.y; return r;
  };
})();
