Class(function ChainInstancer(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "ChainInstancer"),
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
    if (
      (_this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      Tests.hideChain())
    )
      return void (_this.mesh.visible = !1);
    let meshes = [],
      batch = _this.createFragment(MeshBatch);
    for (let i = 0; i < 80; i++) {
      let mesh = _this.mesh.clone();
      ((mesh.position.y = -0.22 * i),
        (mesh.rotation.y = Math.radians(90) * i),
        mesh.scale.setScalar(2.6),
        (mesh.scale.y *= 0.8),
        batch.add(mesh),
        meshes.push(mesh));
    }
    _this.mesh.visible = !1;
    let root = _this.findParent("Work");
    _this.startRender((_) => {
      root &&
        null != root.scrollProgress &&
        (_this.group.position.copy(_this.mesh.position),
        meshes.forEach((mesh, i) => {
          ((mesh.shader.uniforms.uScroll.value = root.scrollProgress),
            (mesh.rotation.y =
              Math.radians(90) * i - root.scrollProgress * Math.radians(360) * 4));
        }));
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
