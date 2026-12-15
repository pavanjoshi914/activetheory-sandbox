Class(function TriangleInstance(_proton, _group, _input) {
  const _this = this;
  (Inherit(_this, Component),
    Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "TriangleInstance"),
    (_this.contexts = "Component,Object3D"),
    (_this.proton = _proton),
    (_this.uilInput = _input),
    (_this.uilFolder = _group),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.proton = _proton),
      (_this.uilInput = _input),
      (_this.uilFolder = _group),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    let geom = (function createEquilateralTriangleGeometry(sideLength) {
      const height = (sideLength * Math.sqrt(3)) / 2,
        vertices = new Float32Array([0, height, 0, -sideLength / 2, 0, 0, sideLength / 2, 0, 0]),
        geometry = new Geometry();
      return (
        geometry.addAttribute("position", new GeometryAttribute(vertices, 3)),
        geometry.computeVertexNormals(),
        geometry
      );
    })(0.5);
    _this.proton.applyToInstancedGeometry(geom);
    let shader = _this.createFragment(Shader, "TriangleParticleShader", {}),
      mesh = new Mesh(geom, shader);
    _this.add(mesh);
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
