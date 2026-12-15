Class(function CleanRoomRefractionScene(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, FragFXScene, "CleanRoomRefractionScene"),
    Inherit(_this, XComponent),
    (_this.fragName = "CleanRoomRefractionScene"),
    (_this.contexts = 'FragFXScene, "CleanRoomRefractionScene"'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this._initFXScene(World.NUKE, null, {
        format: void 0,
        type: void 0,
        minFilter: void 0,
        magFilter: void 0,
        multiRenderTarget: void 0,
        mipmaps: void 0,
        screenQuad: void 0,
        vrMode: void 0,
        multisample: void 0,
        samplesAmount: void 0,
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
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
