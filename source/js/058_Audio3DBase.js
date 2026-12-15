Class(function Audio3DBase() {
  Inherit(this, Object3D);
  const _this = this;
  var _quaternion,
    _euler,
    _position = new Vector3();
  ((this.audioPosition = function () {
    return (_position = _this.group._parent
      ? _this.group.getWorldPosition()
      : Audio3DWA.getCamera().getWorldPosition());
  }),
    (this.audioPositionInverse = function () {
      return (
        (_position = _this.audioPosition()),
        _this.group._parent && _position.applyMatrix4(Audio3DWA.getCamera().matrixWorldInverse),
        _position
      );
    }),
    (this.audioOrientationInverse = function () {
      return (
        _quaternion || ((_quaternion = new Quaternion()), (_euler = new Euler())),
        _this.group.parent
          ? (_this.group.getWorldQuaternion(_quaternion), _euler.setFromQuaternion(_quaternion))
          : _euler.set(0, 0, 0),
        _euler
      );
    }),
    (this.listenerPosition = function () {
      return (
        _this.group._parent && (_position = Audio3DWA.getCamera().getWorldPosition()),
        _position
      );
    }));
}),
