Class(function ChatUI(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, GLUIElement),
    Inherit(_this, XComponent),
    (_this.fragName = "ChatUI"),
    (_this.contexts = "GLUIElement"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        _type: "UI",
        refName: "ui",
        children: [
          { _type: "ChatUIInput", refName: "input", children: [] },
          { _type: "ChatUIResponse", refName: "response", children: [] },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      _this.bind("ViewController/contact", (active) => {
        active
          ? _this.ui.tween({ alpha: 0 }, 500, "easeOutSine")
          : _this.ui.tween({ alpha: 1 }, 500, "easeOutSine");
      }),
      _this.onResize(function updateLayout() {
        let y = Stage.height - 300;
        ((_this.input.element.x = 0),
          (_this.input.element.y = y),
          (_this.response.element.x = 80),
          (_this.response.element.y = y + 140));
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
