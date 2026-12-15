Class(function SpineInstancer(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "SpineInstancer"),
    (_this.contexts = "Component,Object3D"),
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
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    let batch = _this.createFragment(MeshBatch),
      meshes = [];
    for (let i = 0; i < 40; i++) {
      let mesh = _this.mesh.clone();
      (mesh.position.set(0, 0, 0),
        (mesh.position.y = -0.65 * i + 4),
        (mesh.rotation.y = 0.4 * i),
        batch.add(mesh),
        meshes.push(mesh));
    }
    ((_this.mesh.visible = !1),
      _this.startRender((_) => {
        _this.group.position.copy(_this.mesh.position);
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
