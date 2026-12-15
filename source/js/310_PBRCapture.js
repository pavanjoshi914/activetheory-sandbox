Class(function PBRCapture(_input, _group) {
  const _this = this;
  (Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "PBRCapture"),
    (_this.contexts = "Object3D"),
    (_this.uilInput = _input),
    (_this.uilFolder = _group),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.uilInput = _input),
      (_this.uilFolder = _group),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    let [input, appState] = _this.createUIL(
      "pbrcapture_" + _this.uilInput.prefix,
      _this.uilFolder,
    );
    ((_this.input = input),
      _this.input.setLabel("PBR Capture"),
      _this.input.addButton("save", {
        label: "Save",
        actions: [
          {
            title: "Save",
            callback: function save() {
              let scene = World.SCENE,
                p = _this.group._parent;
              for (; p;) (p instanceof Scene && (scene = p), (p = p._parent));
              (cube.render(scene), equi.render(), equi.toBlob());
            },
          },
        ],
      }));
    let cube = new CubeCamera(0.1, 100, 2048);
    _this.add(cube);
    let equi = new CubemapToEquirectangular(2048, cube);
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
