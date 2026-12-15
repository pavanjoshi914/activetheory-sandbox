Class(function TreeWaterShader(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "TreeWaterShader"),
    (_this.contexts = "Component"),
    (_this.mesh = _mesh),
    (_this.shader = _shader),
    (_this.uilInput = _input),
    (_this.uilFolder = _group),
    _this.uilFolder?.addButton)
  ) {
    let a = _this.uilFolder;
    ((_this.uilFolder = _this.uilInput), (_this.uilInput = a));
  }
  this.isFragment = !0;
  var _promises = [];
  !(async function () {
    if (
      (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.mesh = _mesh),
      (_this.shader = _shader),
      (_this.uilInput = _input),
      (_this.uilFolder = _group),
      _this.uilFolder?.addButton)
    ) {
      let a = _this.uilFolder;
      ((_this.uilFolder = _this.uilInput), (_this.uilInput = a));
    }
    (_this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      fbr(_this.shader),
      _this.shader.addUniforms({
        tWaterNormal: { value: null, getTexture: Utils3D.getRepeatTexture },
        uSpeed: { value: 1 },
        uScale: { value: 1 },
        uWaterUVStrength: { value: 1 },
        uBrightness: { value: 1 },
      }));
    let mirror = _this.createFragment(FX.Mirror, _this.mesh, { size: 1024 });
    (mirror.start(),
      (_this.onInit = async (_) => {
        let video = await _this.get("ViewController/video");
        ((_this.shader.uniforms.tVideo = video.uniform), await _this.waitLayers());
        for (let key in _this.layers) {
          if ("water" == key) continue;
          let layer = _this.layers[key];
          ("logo_particle" == key &&
            ((layer = layer.layers.logo), await layer.ready(), (layer = layer.mesh)),
            layer.shader && layer.clone && mirror.add(layer));
        }
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
