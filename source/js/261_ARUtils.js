Class(function ARUtils() {
  Inherit(this, Component);
  const _this = this;
  var _origin,
    _direction,
    _matrix,
    _session,
    _env,
    _framebuffer,
    _originArray,
    _directionArray,
    _cameraTexture,
    _envShaders = [],
    _tracking = !1;
  function checkStatus() {
    _session.trackingStatus
      ? _tracking ||
        ((_tracking = !0), _this.events.fire(_this.TRACKING_CHANGE, { tracking: !0 }))
      : _tracking &&
        ((_tracking = !1), _this.events.fire(_this.TRACKING_CHANGE, { tracking: !1 }));
  }
  async function handleEnvTexture({ texture: texture }) {
    let t = new Texture();
    ((t.cube = !0), (t.needsReupload = t.needsUpdate = !1), (t._metal = t._gl = texture));
    let size = "ios" == Device.system.os ? 256 : 16,
      hdr = "android" == Device.system.os,
      lastEnv = _env;
    ((_env = _this.initClass(DynamicEnvGenerator, t, size, 30, hdr)),
      await _env.ready(),
      _envShaders.forEach((shader) => {
        (shader.set("tEnvSpecular", _env.specular.texture),
          shader.set("tEnvDiffuse", _env.diffuse.texture));
      }),
      lastEnv && lastEnv.destroy());
  }
  ((this.lightIntensity = { type: "f", value: 0 }),
    (this.FIRST_TRANSFORM = "arutils_first_transform"),
    (this.TRACKING_CHANGE = "arutils_tracking_change"),
    (this.TRACKING_STARTED = "arutils_tracking_started"),
    (this.CLOUD_ANCHOR = "cloud_anchor"),
    (async function () {
      (await Hydra.ready(),
        _this.events.sub(XRDeviceManager.SESSION_START, async (_) => {
          RenderManager.type == RenderManager.WEBAR &&
            (((_session = await XRDeviceManager.getARSession()).onCreated = (_) =>
              _this.events.fire(_this.TRACKING_STARTED)),
            _this.startRender(checkStatus, 10),
            _session.addEventListener("envTexture", handleEnvTexture));
        }));
    })(),
    (this.getTrackingStatus = async function () {
      return (
        _session || (_session = await XRDeviceManager.getARSession()),
        _session.trackingStatus
      );
    }),
    (this.resetOrigin = function () {}),
    (this.findSurface = async function (obj = Mouse) {
      if (
        (_session || (_session = await XRDeviceManager.getARSession()), !_this.frameOfReference)
      )
        return;
      (_origin ||
        ((_origin = new Vector3()),
        (_direction = new Vector3()),
        (_matrix = new Matrix4()),
        (_originArray = new Float32Array(3)),
        (_directionArray = new Float32Array(3))),
        _matrix.copy(World.CAMERA.matrixWorld),
        _origin.set(0, 0, 0),
        _origin.applyMatrix4(_matrix),
        _direction.set(0, 0, -1),
        _direction.applyMatrix4(_matrix),
        _direction.sub(_origin).normalize(),
        _origin.toArray(_originArray),
        _direction.toArray(_directionArray));
      let output = [];
      return (
        (
          await _session.requestHitTest(_originArray, _directionArray, _this.frameOfReference)
        ).forEach((hit) => {
          let array = hit.hitMatrix,
            group = new Group();
          (group.matrixWorld.fromArray(array),
            group.matrix.fromArray(array),
            group.matrixWorld.decompose(group.position, group.rotation, group.scale),
            (group.hit = hit),
            output.push(group));
        }),
        output
      );
    }),
    (this.addAnchor = async function (hit, type = "normal") {
      return (
        _session || (_session = await XRDeviceManager.getARSession()),
        (hit = hit.hit || hit),
        window.AURA ? (hit.type = type) : (type = void 0),
        _session.addAnchor(hit, type)
      );
    }),
    (this.removeAnchor = async function (hit) {
      ((hit = hit.hit || hit),
        _session || (_session = await XRDeviceManager.getARSession()),
        _session.removeAnchor(hit, hit.type));
    }),
    (this.getCameraTexture = async function () {
      return (
        _session || (_session = await XRDeviceManager.getARSession()),
        _cameraTexture ||
          ((_cameraTexture = new Texture()),
          await RenderManager.renderer.getCameraTexture(_cameraTexture),
          (_cameraTexture.needsUpdate = !1)),
        _cameraTexture
      );
    }),
    (this.getCameraQuad = async function (shader) {
      let texture = await _this.getCameraTexture();
      shader
        ? shader.set("tMap", texture)
        : (shader = _this.initClass(Shader, "ARCameraQuad", {
            tMap: { value: texture },
            depthWrite: !1,
            depthTest: !1,
          }));
      let mesh = new Mesh(World.QUAD, shader);
      return ((mesh.renderOrder = -999), mesh);
    }),
    (this.applyEnvLighting = async function (shader) {
      (_env && (await _env.ready(), shader.set("tEnvDiffuse", _env.diffuse.texture)),
        _envShaders.push(shader));
    }),
    (this.setFramebuffer = function (baseLayer, view) {
      if (!_this.framebuffer) {
        let viewport = baseLayer.getViewport(view);
        (_framebuffer = new RenderTarget(viewport.width, viewport.height))._gl =
          baseLayer.framebuffer;
      }
    }),
    (this.getFramebuffer = function () {
      return _framebuffer;
    }));
}, "static"),
