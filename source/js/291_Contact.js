Class(function Contact(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, FragFXScene, "Contact"),
    Inherit(_this, XComponent),
    (_this.fragName = "Contact"),
    (_this.contexts = 'FragFXScene, "Contact"'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      ((_this.nuke || World.NUKE).paused = !0),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.uniforms = {
        uRGBStrength: { value: 1 },
        uVolumetricStrength: { value: 1 },
        uContrast: { value: new Vector2(1, 1) },
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.composite = _this.initClass(
        NukePass,
        AppState.createLocal({ shader: "HomeComposite", uniforms: _this.uniforms }, !0),
      )),
      _this.composite.isFragment && _promises.push(_this.wait(_this.composite, "__ready")),
      _this.nuke && (_this.composite.texture = _this.nuke.rttBuffer),
      (_this.composite.upload || _this.composite.pass) &&
        ((_this.nuke || World.NUKE).add(
          _this.composite.pass instanceof NukePass ? _this.composite.pass : _this.composite,
        ),
        ShaderUIL.add(
          _this.composite.pass instanceof NukePass ? _this.composite.pass : _this.composite,
        )),
      ((_this.nuke || World.NUKE).paused = !1),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
