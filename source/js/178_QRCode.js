Class(function QRCode(_params = { size: 512, key: "qrkey" }) {
  (Inherit(this, Component), Inherit(this, XComponent));
  const _this = this;
  var _context;
  !(async function () {
    ((_this.canvas = document.createElement("canvas")),
      (_this.canvas.width = _this.canvas.height = _params.size),
      (_context = _this.canvas.getContext("2d")),
      (_this.glui = $gl(_params.size, _params.size, new Texture(_this.canvas))));
    let url = location.href;
    ((url = url.split("#")[0]),
      (url += url.includes("?") ? "&" : "?"),
      (url += `roomqr=${encodeURIComponent(_params.key)}`));
    const items = await _this.get("WorkItems/items"),
      ids = [];
    (items.toJSON().forEach((item) => ids.push(item.index)),
      (url += `&workids=${encodeURIComponent(ids.join(","))}`),
      console.log("url ", url));
    let qrCode = await QRGen.create(url, _params.size);
    ((_context.filter = "invert(1)"), _context.drawImage(qrCode, 0, 0));
  })();
}),
