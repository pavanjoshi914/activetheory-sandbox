Class(function LightDebug(_type, _light, _folder) {
  Inherit(this, Object3D);
  const _this = this;
  function createLight() {
    let geom = World.SPHERE,
      shader = Utils3D.getTestShader(_light.color);
    (shader.set("color", _light.color), (shader.depthTest = !1), (shader.transparent = !0));
    let mesh = new Mesh(geom, shader);
    (mesh.scale.setScalar(0.5), _this.add(mesh));
  }
  (!(function () {
    switch (_type) {
      case -1:
      case 1:
      case 0:
        !(function initPoint() {
          createLight();
          let geom = new IcosahedronGeometry(1, 1),
            shader = Utils3D.getTestShader(_light.color);
          (shader.set("color", _light.color),
            (shader.wireframe = !0),
            (shader.transparent = !0),
            shader.set("alpha", 0.2));
          let mesh = new Mesh(geom, shader);
          (mesh.scale.setScalar(_light.distance),
            _this.add(mesh),
            _this.startRender((_) => mesh.scale.setScalar(_light.distance)));
        })();
        break;
      case 2:
        !(function initSpot() {
          createLight();
        })();
        break;
      case 3:
        !(function initArea() {
          let geom = World.PLANE,
            shader = Utils3D.getTestShader(_light.color);
          (shader.set("color", _light.color),
            (shader.transparent = !0),
            (shader.side = Shader.DOUBLE_SIDE));
          let mesh = new Mesh(geom, shader);
          (_this.add(mesh),
            _this.startRender((_) => mesh.scale.set(_light.width, _light.height, 1)));
        })();
    }
  })(),
    (this.onDestroy = function () {
      _this.parent.group.remove(_this.group);
    }));
}),
