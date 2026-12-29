/* Channel logo on the video overlay: put logo.png in the main folder of the repo */
(function () {
  const img = new Image();
  img.style.cssText = 'position:fixed;top:2.5vw;right:2.5vw;width:8vw;max-height:14vh;object-fit:contain;z-index:50';
  img.onload = () => document.body.appendChild(img);
  img.src = 'logo.png';
})();
