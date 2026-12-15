Class(function QRGen() {
  Inherit(this, Component);
  const _this = this;
  this.create = async function (url, size, config = {}) {
    (_this.flag("loadLib") ||
      (function loadLib() {
        (_this.flag("loadLib", !0), AssetLoader.loadAssets(["assets/js/lib/qrious.js"]));
      })(),
      await AssetLoader.waitForLib("QRious"));
    let canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    new QRious(Utils.mergeObject(config, { element: canvas, value: url, size: size }));
    return canvas;
  };
}, "static"),
