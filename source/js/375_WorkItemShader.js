Class(function WorkItemShader(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "WorkItemShader"),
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
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    let mouse = new Vector2();
    (_this.shader.addUniforms({
      tMap: { value: null },
      tVideo: { value: null },
      uVideoBlend: { value: 0 },
      tRefraction: { value: null },
      tEnv: { value: null },
      tNormal: { value: null, getTexture: Utils3D.getRepeatTexture },
      uDistortStrength: { value: 1 },
      uFresnelPow: { value: 1 },
      uRefractionRatio: { value: 1 },
      uScale: { value: new Vector2(1, 1) },
      uColor: { value: new Color(Utils.randomColor()), batchUnique: !0 },
      uHover: { value: 0 },
      uMouse: { value: mouse },
      uPhone: { value: Device.mobile && Stage.height > Stage.width ? 1 : 0 },
    }),
      _this.startRender(async (_) => {
        let refraction = await _this.get("Work/refraction");
        (_this.shader.set("tRefraction", refraction),
          _this.shader.set("uPhone", Device.mobile && Stage.height > Stage.width ? 1 : 0));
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
