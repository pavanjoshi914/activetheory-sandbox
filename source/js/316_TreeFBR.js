Class(function TreeFBR(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "TreeFBR"),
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
      _this.shader.addUniforms({ uScroll: { value: 1 } }),
      (_this.onInit = async (_) => {
        if (!Global.PLAYGROUND) {
          let video = await _this.get("ViewController/video");
          _this.shader.uniforms.tVideo = video.uniform;
        }
      }));
    let root = _this.findParent("TreeScene");
    (_this.startRender((_) => {
      root &&
        null != root.scrollProgress &&
        (_this.shader.uniforms.uScroll.value = root.scrollProgress);
    }),
      _this.layers.camera && _this.layers.camera.lock());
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
