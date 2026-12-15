Class(function Audio3DN() {
  Inherit(this, Component);
  const _this = this;
  var _init;
  function loop() {
    window.GVRAudio &&
      (GVRAudio.setHeadPos(
        World.CAMERA.position.x,
        World.CAMERA.position.y,
        World.CAMERA.position.z,
      ),
      GVRAudio.setHeadRotation(
        World.CAMERA.quaternion.x,
        World.CAMERA.quaternion.y,
        World.CAMERA.quaternion.z,
        World.CAMERA.quaternion.w,
      ));
  }
  this.audioContext = function () {
    window.GVRAudio &&
      !_init &&
      (GVRAudio.initEngine(GlobalAudio3D.quality), (_init = !0), _this.startRender(loop));
  };
}, "static"),
