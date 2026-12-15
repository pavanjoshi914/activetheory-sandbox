Class(function App() {
  const _this = this;
  (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "App"),
    (_this.contexts = "Component"),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.ref_XRConfig722 = _this.initClass(
        XRConfig,
        AppState.createLocal({ multiview: "false" }, !0),
      )),
      _this.ref_XRConfig722.isFragment &&
        _promises.push(_this.wait(_this.ref_XRConfig722, "__ready")),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.loaderData = { fragment: "LoaderView", assets: "shaders, uil" }),
      (_this.entryPointData = "ViewController"),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
