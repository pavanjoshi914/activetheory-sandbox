Class(function FloorShader(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "FloorShader"),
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
    function updateGlassShader(obj) {
      obj.shader = _this.createFragment(Shader, "GlassReflection", { transparent: !0 });
    }
    (_this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      fbr(_this.shader),
      _this.shader.addUniforms({
        uDistortStrength: { value: 1 },
        uMirrorStrength: { value: 1 },
        uRUVOffset: { value: new Vector2() },
        uRUVScale: { value: 1 },
      }),
      (_this.normal = new Vector3(0, 1, 0)),
      (_this.onInit = async (_) => {
        await _this.waitLayers();
        for (let key in _this.layers)
          if (
            "floor" != key &&
            "arealight" != key &&
            "camera" != key &&
            "floaters" != key &&
            _this.layers[key].clone
          ) {
            let obj = await _this.mirror.add(_this.layers[key]);
            "glass" == key && updateGlassShader(obj);
          }
        _this.mirror.start();
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.mirror = _this.initClass(
        FX.Mirror,
        AppState.createLocal({ mesh: _this.mesh, normal: _this.normal, size: 1280 }, !0),
      )),
      _this.mirror.isFragment && _promises.push(_this.wait(_this.mirror, "__ready")),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
