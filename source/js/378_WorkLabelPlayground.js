Class(function WorkLabelPlayground(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "WorkLabelPlayground"),
    (_this.contexts = "Component"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.ref_WorkPaneUI344 = _this.initClass(
        WorkPaneUI,
        AppState.createLocal(
          {
            title: "Museum of Weed",
            copy: "A small write-up of the project to give context to what it was, and the techniques used to create it.",
          },
          !0,
        ),
      )),
      _this.ref_WorkPaneUI344.isFragment &&
        _promises.push(_this.wait(_this.ref_WorkPaneUI344, "__ready")),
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
