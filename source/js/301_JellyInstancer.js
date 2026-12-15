Class(function JellyInstancer(_mesh, _shader, _input, _group) {
  const _this = this;
  if (
    (Inherit(_this, Component),
    Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "JellyInstancer"),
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
    for (let i = 0; i < 4; i++) {
      let mesh = _this.mesh.clone();
      (reset(mesh),
        (mesh.position.y += Math.range(i, 0, 4, 30, -30)),
        (mesh.frustumCulled = !1),
        batch.add(mesh),
        meshes.push(mesh));
    }
    function reset(mesh) {
      ((mesh.position.x = Utils.headsTails(-1, 1) * Math.random(4, 12)),
        (mesh.position.z = Utils.headsTails(-1, 1) * Math.random(4, 12)),
        (mesh.position.y = Math.random(-10, -12)),
        mesh.scale.setScalar(Math.random(1.5, 3, 3)),
        (mesh.scale.y *= 1.5));
    }
    ((batch.frustumCulled = !1), (_this.mesh.visible = !1));
    let root1 = _this.findParent("Home"),
      root2 = _this.findParent("Footer");
    _this.startRender((_) => {
      _this.group.position.copy(_this.mesh.position);
      let root = root1 || root2;
      root &&
        null != root.scrollProgress &&
        ((batch.group.rotation.y =
          -root.scrollProgress * Math.radians(360) * 0.6 - 3e-5 * Render.TIME),
        meshes.forEach((mesh, i) => {
          ((mesh.shader.uniforms.uScroll.value = root.scrollProgress),
            root2 && (mesh.shader.uniforms.uDirection.value = 0),
            (mesh.position.y += 0.01),
            mesh.position.y > 60 && reset(mesh),
            (mesh.rotation.y =
              Math.radians(90) * i -
              root.scrollProgress * Math.radians(360) * 2 -
              5e-4 * Render.TIME));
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
