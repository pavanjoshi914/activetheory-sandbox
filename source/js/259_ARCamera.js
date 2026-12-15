Class(function ARCamera() {
  Inherit(this, Component);
  const _this = this;
  var _session;
  ((this.worldCamera = new PerspectiveCamera(30, Stage.width / Stage.height, 0.1, 1e3)),
    (this.getFrameOfReference = async function () {
      return (
        (_session = await XRDeviceManager.getARSession()),
        await _session.requestReferenceSpace("local")
      );
    }),
    (this.getRenderCamera = function (view, pose) {
      if (pose)
        return (
          _this.worldCamera.position.copy(view.transform.position),
          _this.worldCamera.quaternion.copy(view.transform.orientation),
          _this.worldCamera.updateMatrixWorld(!0),
          _this.worldCamera.projectionMatrix.fromArray(view.projectionMatrix),
          _this.worldCamera
        );
    }));
}),
