Class(function WorkUI(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, GLUIElement),
    Inherit(_this, FXScrollUI),
    Inherit(_this, XComponent),
    (_this.fragName = "WorkUI"),
    (_this.contexts = "GLUIElement,FXScrollUI"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        addTo: "GLUI.Stage",
        stickyY: 0,
        releaseY: 11.6,
        _type: "UI",
        refName: "ui",
        children: [{ _type: "ChatUI", refName: "unnamed", children: [] }],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.ui.alpha = 0));
    Scroll.createUnlimited();
    (_this.startRender((_) => {
      let scrollProgress = _this.get("Work/scrollProgress");
      0 == (scrollProgress > 0.05 && scrollProgress < 0.92 ? 1 : 0)
        ? _this.ui.showing &&
          ((_this.ui.showing = !1), _this.ui.tween({ alpha: 0 }, 500, "easeOutSine"))
        : _this.ui.showing ||
          ((_this.ui.showing = !0), _this.ui.tween({ alpha: 1 }, 500, "easeOutSine"));
    }),
      (_this.onHover = (e) => console.log(e.action)),
      (_this.onClick = (_) => console.log("click")),
      _this.onResize(function updateLayout() {}));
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
