Class(function Assets() {
  const _this = this;
  function AssetList(arr) {
    return ((arr.__proto__ = AssetList.prototype), arr);
  }
  ((this.__loaded = []),
    (this.FLIPY = !0),
    (this.CDN = window.HYDRA_ASSETS_CDN ?? ""),
    (this.CORS = "anonymous"),
    (this.IMAGES = {}),
    (this.VIDEOS = {}),
    (this.AUDIOS = {}),
    (this.SDF = {}),
    (this.JSON = {
      push: function (prop, value) {
        ((this[prop] = value),
          Object.defineProperty(this, prop, { get: () => JSON.parse(JSON.stringify(value)) }));
      },
    }),
    Object.defineProperty(this.JSON, "push", { enumerable: !1, writable: !0 }),
    (this.SVG = {}),
    (AssetList.prototype = new Array()),
    (AssetList.prototype.filter = function (items) {
      for (let i = this.length - 1; i >= 0; i--) this[i].includes(items) || this.splice(i, 1);
      return this;
    }),
    (AssetList.prototype.exclude = function (items) {
      for (let i = this.length - 1; i >= 0; i--) this[i].includes(items) && this.splice(i, 1);
      return this;
    }),
    (AssetList.prototype.prepend = function (prefix) {
      for (let i = this.length - 1; i >= 0; i--) this[i] = prefix + this[i];
      return this;
    }),
    (AssetList.prototype.append = function (suffix) {
      for (let i = this.length - 1; i >= 0; i--) this[i] = this[i] + suffix;
      return this;
    }),
    (this.list = function () {
      return (
        window.ASSETS || console.warn("ASSETS list not available"),
        new AssetList(window.ASSETS.slice(0) || [])
      );
    }),
    (this.BASE_PATH = window.HYDRA_ASSETS_BASE_PATH || ""),
    (this.getPath = function (path) {
      if (path.includes("~")) return _this.BASE_PATH + path.replace("~", "");
      if (path.includes("//")) return path;
      if (
        ((path = (function parseResolution(path) {
          if (!window.ASSETS || !ASSETS.RES) return path;
          var res = ASSETS.RES[path],
            ratio = Math.min(Device.pixelRatio, 3);
          if (!res) return path;
          if (!res["x" + ratio]) return path;
          var split = path.split("/"),
            file = split[split.length - 1];
          return (
            (split = file.split(".")),
            path.replace(file, split[0] + "-" + ratio + "x." + split[1])
          );
        })(path)),
        _this.replacementPaths)
      )
        for (let pathKey in _this.replacementPaths)
          if (path.startsWith(pathKey))
            return (path = path.replace(pathKey, _this.replacementPaths[pathKey]));
      if (_this.dictionary)
        for (let pathKey in _this.dictionary)
          if (_this.dictionary[pathKey].includes(path.split("?")[0])) return pathKey + path;
      return (this.CDN && !~path.indexOf(this.CDN) && (path = this.CDN + path), path);
    }),
    (this.registerPathReplacement = function (path, replacedPath) {
      (_this.replacementPaths || (_this.replacementPaths = {}),
        (_this.replacementPaths[path] = replacedPath));
    }),
    (this.registerPath = function (path, assets) {
      (_this.dictionary || (_this.dictionary = {}), (_this.dictionary[path] = assets));
    }),
    (this.loadImage = function (path, isStore) {
      var img = new Image();
      return (
        (img.crossOrigin = this.CORS),
        (img.src = _this.getPath(path)),
        (img.loadPromise = function () {
          let promise = Promise.create();
          return ((img.onload = promise.resolve), promise);
        }),
        isStore && (this.IMAGES[path] = img),
        img
      );
    }),
    (this.decodeImage = function (path, params, promise) {
      promise || (promise = Promise.create());
      let img = _this.loadImage(path);
      return (
        (img.onload = () => promise.resolve(img)),
        (img.onerror = () =>
          _this.decodeImage("assets/images/_scenelayout/uv.jpg", params, promise)),
        promise
      );
    }));
  const _supportsWebP = (function () {
    try {
      return (
        0 == document.createElement("canvas").toDataURL("image/webp").indexOf("data:image/webp")
      );
    } catch (e) {
      return !1;
    }
  })();
  ((this.supportsWebP = function () {
    return !!_supportsWebP;
  }),
    (this.perfImage = function (path) {
      let result = path;
      return (
        _this.supportsWebP() &&
          path.includes([".jpg", ".png"]) &&
          (result = `${path.substring(0, path.lastIndexOf("."))}.webp`),
        result
      );
    }));
}, "static"),
