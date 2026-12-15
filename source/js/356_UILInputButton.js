Class(function UILInputButton(_data, _index, _params) {
  const _this = this;
  (Inherit(_this, Element),
    Inherit(_this, ViewStateElement),
    Inherit(_this, XComponent),
    (_this.fragName = "UILInputButton"),
    (_this.contexts = "Element,ViewStateElement"),
    (_this.data = _data),
    (_this.index = _index),
    (_this.params = _params),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        _type: "UI",
        refName: "unnamed",
        children: [
          {
            className: "button small",
            click: "$data.callback",
            _type: "button",
            _innerText: "$data.title",
            refName: "button",
            children: [],
          },
        ],
      }),
      (_this.data = _data),
      (_this.index = _index),
      (_this.params = _params),
      _this.createState(),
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
