Class(function VRHandFingerTip(_bone, _prev) {
  const _this = this;
  ((this.position = new Vector3()), (this.quaternion = new Quaternion()));
  var _null = new Group(),
    _velocity = new VelocityTracker(this.position);
  ((this.velocity = _velocity.value),
    (this.direction = new Vector3()),
    (this.body = new Mesh(World.SPHERE, Utils3D.getTestShader())),
    (this.body.visible = !1),
    this.body.scale.setScalar(0.01),
    (this.update = function () {
      (_bone.getWorldPosition(_this.position),
        _prev.getWorldPosition(_null.position),
        _this.position.divideScalar(100),
        _null.position.divideScalar(100),
        _this.direction.copy(_bone.position).sub(_prev.position).normalize(),
        (_null.isCamera = !0),
        _null.lookAt(_this.position),
        _this.quaternion.copy(_null.quaternion),
        _this.position.applyMatrix4(RenderManager.camera.wrapper.matrixWorld),
        (_this.body.position.x = _this.position.x),
        (_this.body.position.y = _this.position.y),
        (_this.body.position.z = _this.position.z),
        (_this.body.matrix.elements[12] = _this.body.matrixWorld.elements[12] = _this.position.x),
        (_this.body.matrix.elements[13] = _this.body.matrixWorld.elements[13] = _this.position.y),
        (_this.body.matrix.elements[14] = _this.body.matrixWorld.elements[14] = _this.position.z),
        _velocity.update());
    }),
    (this.updateStatic = function (position, quaternion) {
      (_this.position.copy(position),
        _this.quaternion.copy(quaternion),
        _this.direction.set(0, 0, -1).applyQuaternion(quaternion),
        _this.body.position.copy(_this.position),
        (_this.body.matrix.elements[12] = _this.body.matrixWorld.elements[12] = _this.position.x),
        (_this.body.matrix.elements[13] = _this.body.matrixWorld.elements[13] = _this.position.y),
        (_this.body.matrix.elements[14] = _this.body.matrixWorld.elements[14] =
          _this.position.z));
    }));
}),
