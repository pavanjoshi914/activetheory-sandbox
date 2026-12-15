Class(function ARRenderer(_renderer, _nuke) {
  Inherit(this, Component);
  const _this = this;
  var _session, _arCamera, _callback, _frame, _frameOfRef, _gl, _view;
  async function setup() {
    (((_session = await XRDeviceManager.getARSession()).baseLayer = new XRWebGLLayer(
      _session,
      _renderer.context,
      {
        framebufferScaleFactor: RenderManager.DPR / Device.pixelRatio,
        stencil: _renderer.stencil,
      },
    )),
      _session.updateRenderState({ baseLayer: _session.baseLayer }),
      (_gl = _renderer.context),
      (_arCamera = RenderManager.camera),
      (_frameOfRef = await _arCamera.getFrameOfReference()),
      (ARUtils.frameOfReference = _frameOfRef),
      _session.requestAnimationFrame(rAF),
      (Renderer.overrideViewport = !0),
      (_renderer.arRenderingPath = renderAR),
      Render.useRAF(rAFOverride),
      _this.events.fire(XRDeviceManager.SESSION_START));
  }
  function renderAR(render, scene, camera) {
    _gl.bindFramebuffer(_gl.FRAMEBUFFER, _session.baseLayer.framebuffer);
    let viewport = _session.baseLayer.getViewport(_view);
    (_gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height),
      _renderer.resolution.set(viewport.width, viewport.height),
      (_renderer.autoClear = !1),
      render(scene, camera),
      _gl.bindFramebuffer(_gl.FRAMEBUFFER, null),
      (_renderer.autoClear = !0),
      _nuke.postRender && _nuke.postRender());
  }
  function rAFOverride(callback) {
    _callback = callback;
  }
  function rAF(t, frame) {
    _session.requestAnimationFrame(rAF);
    let pose = frame.getViewerPose(_frameOfRef);
    pose &&
      ((ARUtils.pose = pose),
      (_view = pose.views[0]),
      window.AURA &&
        (ARUtils.setFramebuffer(_session.baseLayer, _view),
        (_nuke.rtt = ARUtils.getFramebuffer())),
      _arCamera.getRenderCamera(_view, pose),
      (_frame = frame),
      _callback && _callback(t));
  }
  (defer(setup),
    (this.render = function (scene, camera) {
      _frame &&
        (_nuke.passes.length && window.AURA ? _nuke.render() : _renderer.render(scene, camera));
    }),
    (this.setSize = function (width, height) {
      (_renderer.setPixelRatio(RenderManager.DPR), _renderer.setSize(width, height));
    }),
    (this.getCameraTexture = function (texture) {
      texture._gl = _session.getCameraTexture();
    }));
}),
