Class(function VRCamera(_gl, _nuke) {
  Inherit(this, Component);
  const _this = this;
  var _session,
    _frame,
    _added,
    _map = new Map(),
    _tempCameras = new Map(),
    _wrapper0 = new Group(),
    _wrapper1 = new Group();
  function applyCamera(camera) {
    (_this.worldCamera.projectionMatrix.copy(camera.projectionMatrix),
      (function applyDepthClipPlanes() {
        let { near: depthNear, far: depthFar } = _this.worldCamera;
        (Math.abs(_session.renderState.depthNear - depthNear) < 0.001 &&
          Math.abs(_session.renderState.depthFar - depthFar) < 1) ||
          _session.updateRenderState({ depthNear: depthNear, depthFar: depthFar });
      })(),
      _this.worldCamera.position.copy(camera.position),
      _this.worldCamera.quaternion.copy(camera.quaternion),
      _this.worldCamera.matrixWorld.copy(camera.matrixWorld),
      _this.worldCamera.matrix.copy(camera.matrix));
  }
  ((this.worldCamera = new PerspectiveCamera(30, Stage.width / Stage.height, 0.1, 1e3)),
    (this.offset = _wrapper0.position),
    (this.inset = _wrapper1.position),
    (this.wrapper = _wrapper0),
    (this.absoluteCameraPos = new Vector3()),
    _wrapper0.add(_wrapper1),
    (this.getFrameOfReference = async function () {
      if (_frame) return _frame;
      _session = await XRDeviceManager.getVRSession();
      try {
        _frame = await _session.requestReferenceSpace("bounded-floor");
      } catch (e) {
        _frame = await _session.requestReferenceSpace("local-floor");
      }
      return _frame;
    }),
    (this.newFrame = function () {
      _map.clear();
    }),
    (this.getRenderCamera = function (view, pose) {
      if (!pose) return;
      if (_map.has(view.eye)) return (applyCamera(_map.get(view.eye)), _this.worldCamera);
      _tempCameras.has(view.eye) ||
        _tempCameras.set(
          view.eye,
          new PerspectiveCamera(30, Stage.width / Stage.height, 0.1, 1e3),
        );
      let camera = _tempCameras.get(view.eye);
      return (
        _added || (World.SCENE.add(_wrapper0), (_added = !0)),
        _this.absoluteCameraPos.copy(view.transform.position),
        _wrapper1.position.copy(view.transform.position),
        _wrapper1.quaternion.copy(view.transform.orientation),
        _wrapper0.updateMatrixWorld(!0),
        camera.projectionMatrix.fromArray(view.projectionMatrix),
        Utils3D.decompose(_wrapper1, camera),
        camera.updateMatrixWorld(!0),
        _map.set(view.eye, camera),
        applyCamera(camera),
        _this.worldCamera
      );
    }),
    (this.forceUpdate = function () {
      (_wrapper0.updateMatrixWorld(!0),
        Utils3D.decompose(_wrapper1, _this.worldCamera),
        _this.worldCamera.updateMatrixWorld(!0));
    }),
    (this.reset = function () {
      _frame = null;
    }));
}),
