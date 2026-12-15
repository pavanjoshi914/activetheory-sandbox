Class(function VRInputControllerHand(_type, _controller) {
  Inherit(this, VRAbstractHand);
  const _this = this;
  var _geom,
    _mesh,
    _tip,
    _grip = new Matrix4();
  ((this.tips = []),
    (async function () {
      ((_geom = await GeomThread.loadGeometry("vrhands/pointy_hand_" + _type)),
        _this.flag("loaded", !0),
        (_this.shader.uniforms.uStatic.value = 1),
        (_mesh = new Mesh(_geom, _this.shader)).scale.multiplyScalar(0.01),
        _this.add(_mesh),
        (_mesh.frustumCulled = !1),
        _mesh.rotation.set(Math.radians(-90), 0, Math.radians(-90)),
        (_mesh.position.x = 0.03 * ("left" == _type ? -1 : 1)),
        (_tip = Utils3D.createDebug(0.02)).position.set(
          0.014 * ("left" == _type ? -1 : 1),
          0.02,
          -0.125,
        ),
        (_tip.shader.neverRender = !0),
        _this.add(_tip),
        (_this.tips[0] = _this.initClass(VRHandFingerTip, _tip)),
        RenderManager.camera.wrapper.add(_this.group),
        _this.group.add(_this.body));
    })(),
    (this.update = function (matrix) {
      16 == matrix.length &&
        (_grip.fromArray(matrix),
        _grip.decompose(_this.group.position, _this.group.quaternion, _this.group.scale),
        _this.tips[0] &&
          _this.tips[0].updateStatic(_tip.getWorldPosition(), _this.group.quaternion),
        window.PhysicalSync && PhysicalSync.realignObject(_this.group),
        _this.group.updateMatrixWorld(!0));
    }),
    (this.ready = function () {
      return _this.wait("loaded");
    }),
    this.get("index", (_) => _this.tips[0]));
}),
