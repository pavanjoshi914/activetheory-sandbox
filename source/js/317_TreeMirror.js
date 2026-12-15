Class(function TreeMirror(_input, _group) {
  const _this = this;
  (Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "TreeMirror"),
    (_this.contexts = "Object3D"),
    (_this.uilInput = _input),
    (_this.uilFolder = _group),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.uilInput = _input),
      (_this.uilFolder = _group),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      await _this.waitLayers());
    let mirror = _this.createFragment(FX.Mirror, _this.layers.water.mesh, { size: 1024 });
    mirror.start();
    for (let key in _this.layers)
      _this.layers[key].shader && (console.log(key), mirror.add(_this.layers[key]));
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
