Class(function LogoParticle(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Frag3D, "LogoParticle"),
    Inherit(_this, XComponent),
    (_this.fragName = "LogoParticle"),
    (_this.contexts = 'Frag3D, "LogoParticle"'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.onInit = async (_) => {
        let video = await _this.get("ViewController/video");
        (await _this.layers.logo.ready(),
          (_this.layers.logo.shader.uniforms.tVideo = video.uniform),
          (_this.layers.logo.isReady = !0));
      }));
    let root = _this.findParent("TreeScene");
    _this.startRender((_) => {
      root &&
        root.scrollProgress &&
        _this.layers.logo &&
        _this.layers.logo.isReady &&
        (_this.layers.logo.shader.uniforms.uScroll.value = root.scrollProgress);
    });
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
