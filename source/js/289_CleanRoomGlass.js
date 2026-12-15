Class(function CleanRoomGlass(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "CleanRoomGlass"),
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
      _this.shader.addUniforms({
        tRefraction: { value: null },
        tEnv: { value: null },
        uDistortStrength: { value: 1 },
        uFresnelPow: { value: 1 },
        uRefractionRatio: { value: 1 },
      }),
      await _this.waitLayers());
    let inner = _this.createFragment(FXScene, _this.findParent("CleanRoom").nuke);
    ((inner.add(_this.layers.glass).shader = _this.createFragment(Shader, "GlassInner", {
      side: Shader.BACK_SIDE,
    })),
      _this.shader.set("tInner", inner));
    let rt = await _this.get("CleanRoom/refraction");
    _this.shader.set("tRefraction", rt);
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
