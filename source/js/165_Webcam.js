  Class(function Webcam(_width, _height, _audio) {
    Inherit(this, Component);
    var _this = this;
    let _stream,
      _imageData,
      _cameras = {},
      _config = {},
      _back = !1,
      _attempts = 0;
    if ("object" == typeof _width && _width.isAppState) {
      let config = _width;
      ((_width = config.width), (_height = config.height), (_audio = config.audio));
    }
    function establishWebcam() {
      if (_attempts >= 2 || !navigator.mediaDevices) return error();
      ((function lookupDevices() {
        let promise = Promise.create();
        return (
          navigator.mediaDevices.enumerateDevices().then((devices) => {
            (devices.forEach((device) => {
              (device.label.includes("front") &&
                (_cameras.front = { deviceId: { exact: device.deviceId } }),
                device.label.includes("back") &&
                  ((_cameras.back = { deviceId: { exact: device.deviceId } }), (_back = !0)));
            }),
              _cameras.front || (_cameras.front = { facingMode: "user" }),
              _cameras.back || ((_cameras.back = { facingMode: "environment" }), (_back = !1)),
              promise.resolve());
          }),
          promise
        );
      })().then(() => {
        (_stream && _config.back && _stream.getTracks()[0].stop(),
          Device.mobile.phone &&
            (_cameras && _cameras.back && (_cameras.back.frameRate = { ideal: 60 }),
            _cameras && _cameras.front && (_cameras.front.frameRate = { ideal: 60 })),
          _width && (_cameras.front.width = { ideal: _width }),
          _height && (_cameras.front.height = { ideal: _height }),
          navigator.mediaDevices
            .getUserMedia({
              video: _config.back ? _cameras.back : _cameras.front || !0,
              audio: _audio,
            })
            .then(success)
            .catch(error));
      }),
        (_attempts += 1));
    }
    function success(stream) {
      ((_this.denied = !1), (_stream = stream));
      let settings = _stream.getTracks()[0].getSettings();
      ((_width = settings.width),
        (_height = settings.height),
        _config.back && !_back
          ? establishWebcam()
          : ((_this.div.width = _width),
            (_this.div.height = _height),
            (_this.div.srcObject = stream),
            _this.events.fire(Events.READY, null, !0)));
    }
    function error() {
      ((_this.denied = !0), _this.events.fire(Events.ERROR, null, !0));
    }
    function update() {
      (_this.events.fire(Events.UPDATE),
        _this.div.requestVideoFrameCallback?.(update),
        (_imageData = null));
    }
    ((_this.facing = "back"),
      (function createVideo() {
        ((_this.div = document.createElement("video")),
          (_this.div.width = _width || 320),
          (_this.div.height = _height || 180),
          (_this.div.autoplay = !0),
          (_this.div.playsinline = !0),
          _this.div.setAttribute("playsinline", !0),
          (_this.div.style.zIndex = -1),
          (_this.div.style.position = "absolute"),
          Stage.add(_this.div),
          (_this.element = $(_this.div)));
      })(),
      (function initNavigator() {
        navigator.getUserMedia =
          navigator.getUserMedia ||
          navigator.webkitGetUserMedia ||
          navigator.mozGetUserMedia ||
          navigator.msGetUserMedia;
      })(),
      (this.createStream = function (config = {}) {
        ((_attempts = 0),
          (_config = config),
          Device.mobile || (delete _config.back, delete _config.front),
          establishWebcam(),
          _this.div.requestVideoFrameCallback
            ? _this.div.requestVideoFrameCallback(update)
            : _this.startRender(update, 24));
      }),
      (this.flip = function () {
        if (!_back) return;
        let direction;
        ("front" === _this.facing
          ? ((_this.facing = "back"), (direction = _cameras.back))
          : ((_this.facing = "front"), (direction = _cameras.front)),
          _stream.getTracks()[0].stop(),
          navigator.getUserMedia({ video: direction || !0, audio: _audio }, success, error));
      }),
      this.get("width", function () {
        return _width;
      }),
      this.get("height", function () {
        return _height;
      }),
      (this.size = function (w, h) {
        ((_this.div.width = _width = w),
          (_this.div.height = _height = h),
          _this.element.size(w, h));
      }),
      (this.getPixels = function (width = _width, height = _height) {
        return (
          _this.canvas ||
            ((_this.canvas = document.createElement("canvas")),
            (_this.canvas.width = width),
            (_this.canvas.height = height),
            (_this.canvas.context = _this.canvas.getContext("2d", { willReadFrequently: !0 }))),
          _imageData || _this.canvas.context.drawImage(_this.div, 0, 0, width, height),
          (_imageData = !0),
          _this.canvas.context.getImageData(0, 0, width, height)
        );
      }),
      (this.getCanvas = function () {
        return (
          _this.canvas ||
            ((_this.canvas = document.createElement("canvas")),
            (_this.canvas.width = _width),
            (_this.canvas.height = _height),
            (_this.canvas.context = _this.canvas.getContext("2d"))),
          _this.canvas.context.drawImage(_this.div, 0, 0, _width, _height),
          _this.canvas
        );
      }),
      (this.ready = function () {
        return _this.wait((_) => _this.div.readyState > 0);
      }),
      (this.end = function () {
        ((_this.active = !1), _this.div.pause(), _stream && (_stream.getTracks()[0].enabled = !1));
      }),
      (this.restart = function () {
        (_this.div.play(), _stream && (_stream.getTracks()[0].enabled = !0), (_this.active = !0));
      }),
      (this.deviceCount = async function (kind) {
        if (!navigator.mediaDevices) return 0;
        let devices = await navigator.mediaDevices.enumerateDevices(),
          count = 0;
        return (
          devices.forEach((d) => {
            d.kind.includes(kind) && count++;
          }),
          count
        );
      }),
      this.get("frameRate", () => {
        if (_stream) return _stream.getTracks()[0].getSettings().frameRate;
      }),
      this.get("aspectRatio", () => {
        if (_stream) return _stream.getTracks()[0].getSettings().aspectRatio;
      }));
  }),
  Namespace("FX"),
  FX.Class(
    function Mirror(_mesh, _params = {}) {
      Inherit(this, FXScene);
      const _this = this;
      var _renderer, _renderer2;
      if (_mesh.isAppState) {
        let props = _mesh;
        ((_mesh = props.mesh), (_params = props));
      }
      var _renderTarget,
        _frustum = new Frustum();
      function loop({ stage: stage, camera: camera, view: view, eye: eye }) {
        if (!_this.visible || !_this.enabled || !_mesh) return;
        let renderer = "right" === eye ? _renderer2 : _renderer;
        if (
          (stage
            ? ((renderer.camera = camera), (_this.nuke.camera = camera), (_this.nuke.stage = stage))
            : (_params.nuke &&
                _params.nuke.camera != _this.nuke.camera &&
                (_this.nuke.camera = _params.nuke.camera),
              _this.nuke.camera != _renderer.camera && (_renderer.camera = _this.nuke.camera)),
          _this.frustumCulled &&
            (_frustum.setFromCamera(_this.nuke.camera), !_frustum.intersectsObject(_mesh)))
        )
          return;
        (_this.draw(),
          _mesh.matrixWorld.decompose(renderer.position, renderer.quaternion, renderer.scale));
        let clearColor = null;
        (_this.clearColor &&
          ((clearColor = World.RENDERER.getClearColor().getHex()),
          World.RENDERER.setClearColor(_this.clearColor)),
          (World.RENDERER.overridePreventShadows = !0),
          (_renderTarget.customViewport = renderer.customViewport),
          (renderer.autoClear = !view),
          renderer.render(_this.scene),
          (World.RENDERER.overridePreventShadows = !1),
          _this.clearColor && World.RENDERER.setClearColor(clearColor),
          _this.postRender && _this.postRender());
      }
      function decorateShader(shader) {
        ((shader.uniforms.tMirrorReflection = {
          value: _renderer.renderTarget.texture,
          ignoreUIL: !0,
        }),
          (shader.uniforms.uMirrorMatrix = { value: _renderer.textureMatrix, ignoreUIL: !0 }),
          (shader.uniforms.uIsMirror = FX.Mirror.isMirrorUniform),
          _this.usingVR &&
            RenderManager.schedule(({ object: object, eye: eye }) => {
              object.shader === shader &&
                Shader.renderer.appendUniform(
                  object.shader,
                  "uMirrorMatrix",
                  "left" === eye ? _renderer.textureMatrix : _renderer2.textureMatrix,
                );
            }, RenderManager.BEFORE_OBJECT_EYE_RENDER));
      }
      ((this.visible = !0),
        (this.enabled = "boolean" != typeof _params.enabled || _params.enabled),
        (this.frustumCulled = !0),
        (this.manualRender = !0),
        _mesh &&
          _mesh.isGroup &&
          _mesh.traverse((obj) => {
            obj.shader && "TestMaterial" !== obj.shader.fsName && (_mesh = obj);
          }),
        _mesh && !_params.shader && (_params.shader = _mesh.shader),
        (_params.nuke =
          _params.nuke ||
          (function findNuke() {
            let p = _this.parent;
            for (; p;) {
              if (p.nuke) return p.nuke;
              p = p.parent;
            }
            for (p = _this.parent; p;) {
              if (p.nuke) return p.nuke;
              p = p.group ? p.group._parent : p.parent || p._parent;
            }
            return World.NUKE;
          })()),
        _this.create(_params.nuke),
        (_this.preventRTDraw = !0),
        (_this.usingVR = RenderManager.type === RenderManager.VR),
        (function initMirror() {
          let width = _params.width || 512,
            height = _params.height || 512;
          (_params.size && (width = height = _params.size), _this.usingVR && (width *= 2));
          let filter = _params.mipmaps ? Texture.LINEAR_MIPMAP : Texture.LINEAR;
          ((_renderTarget = new RenderTarget(width, height, {
            minFilter: filter,
            magFilter: filter,
            format: _params.format || Texture.RGBFormat,
            generateMipmaps: _params.mipmaps || !1,
          })),
            (_renderer = new MirrorRenderer(_params.nuke.camera, {
              renderTarget: _renderTarget,
              clipBias: _params.clipBias || 0.01,
              sx: _this.usingVR ? 0.25 : 0.5,
            })),
            _this.usingVR &&
              ((_renderer2 = new MirrorRenderer(_params.nuke.camera, {
                renderTarget: _renderTarget,
                clipBias: _params.clipBias || 0.01,
                sx: 0.25,
                tx: 0.5,
              })),
              (_renderer.customViewport = new Vector4(0, 0, width / 2, height)),
              (_renderer2.customViewport = new Vector4(width / 2, 0, width / 2, height))),
            _params.normal &&
              ((_renderer.normalDir = _params.normal),
              _this.usingVR && (_renderer2.normalDir = _params.normal)));
        })(),
        decorateShader(_params.shader),
        (this.onDestroy = function () {
          (_renderer.destroy(), _renderer2 && _renderer2.destroy());
        }),
        (this.applyTo = decorateShader),
        (this.start = function (nuke = _params.nuke) {
          _this.startRender(loop, _this.usingVR ? RenderManager.EYE_RENDER : nuke);
        }),
        (this.stop = function (nuke = _params.nuke) {
          _this.stopRender(loop, _this.usingVR ? RenderManager.EYE_RENDER : nuke);
        }),
        (this.decorate = decorateShader),
        (this.useMesh = function (mesh) {
          ((_mesh = mesh),
            _params.shader || (_params.shader = _mesh.shader),
            decorateShader(_params.shader));
        }),
        (this.useCamera = function (camera) {
          ((camera = camera.camera || camera),
            (_renderer.camera = camera),
            (_this.nuke.camera = camera),
            _renderer2 && (_renderer2.camera = camera));
        }),
        (this.add = async function (obj) {
          return _params.nuke.attachments > 1
            ? (await obj.shader.onBeforePrecompilePromise, _this.addObject(obj))
            : _this.addObject(obj);
        }),
        (this.render = loop),
        this.set("clipBias", (v) => (_renderer.clipBias = v)));
    },
    () => {
      FX.Mirror.isMirrorUniform = { value: 0, type: "f", ignoreUIL: !0 };
    },
  ));
class MirrorRenderer extends Base3D {
  constructor(camera, options = {}) {
    (super(),
      (this._camera = camera),
      (this.autoClear = options.autoClear ?? !0),
      (this.width = options.width || 512),
      (this.height = options.height || 512),
      (this.clipBias = options.clipBias || 0),
      (this.sx = options.sx || 0.5),
      (this.tx = options.tx || 0),
      (this.renderer = World.RENDERER),
      (this.mirrorPlane = new Plane()),
      (this.normalDir = new Vector3(0, 0, 1)),
      (this.normal = new Vector3(0, 0, 1)),
      (this.mirrorWorldPosition = new Vector3()),
      (this.cameraWorldPosition = new Vector3()),
      (this.rotationMatrix = new Matrix4()),
      (this.lookAtPosition = new Vector3(0, 0, -1)),
      (this.clipPlane = new Vector4()),
      (this.textureMatrix = new Matrix4()),
      (this.mirrorCamera = this._camera.clone()));
    let filter = options.mipmaps ? Texture.LINEAR_MIPMAP : Texture.LINEAR;
    ((this.renderTarget =
      options.renderTarget ||
      new RenderTarget(this.width, this.height, {
        minFilter: filter,
        magFilter: filter,
        format: options.format || Texture.RGBFormat,
        generateMipmaps: options.mipmaps || !1,
      })),
      (this.viewVec = new Vector3()),
      (this.targetVec = new Vector3()),
      (this.q = new Quaternion()),
      this.updateTextureMatrix());
  }
  updateTextureMatrix() {
    (this.updateMatrixWorld(),
      this._camera.updateMatrixWorld(),
      this.mirrorWorldPosition.setFromMatrixPosition(this.matrixWorld),
      this.cameraWorldPosition.setFromMatrixPosition(this._camera.matrixWorld),
      this.rotationMatrix.extractRotation(this.matrixWorld),
      this.normal.copy(this.normalDir),
      this.normal.applyMatrix4(this.rotationMatrix),
      this.viewVec.copy(this.mirrorWorldPosition).sub(this.cameraWorldPosition),
      this.viewVec.reflect(this.normal).negate(),
      this.viewVec.add(this.mirrorWorldPosition),
      this.rotationMatrix.extractRotation(this._camera.matrixWorld),
      this.lookAtPosition.set(0, 0, -1),
      this.lookAtPosition.applyMatrix4(this.rotationMatrix),
      this.lookAtPosition.add(this.cameraWorldPosition),
      this.targetVec.copy(this.mirrorWorldPosition).sub(this.lookAtPosition),
      this.targetVec.reflect(this.normal).negate(),
      this.targetVec.add(this.mirrorWorldPosition),
      this.up.set(0, -1, 0),
      this.up.applyMatrix4(this.rotationMatrix),
      this.up.reflect(this.normal).negate(),
      this.mirrorCamera.position.copy(this.viewVec),
      (this.mirrorCamera.up = this.up),
      this.mirrorCamera.lookAt(this.targetVec),
      this.mirrorCamera.updateMatrixWorld(),
      this.mirrorCamera.projectionMatrix.copy(this._camera.projectionMatrix),
      this.textureMatrix.set(
        this.sx,
        0,
        0,
        this.sx + this.tx,
        0,
        0.5,
        0,
        0.5,
        0,
        0,
        0.5,
        0.5,
        0,
        0,
        0,
        1,
      ),
      this.textureMatrix.multiply(this.mirrorCamera.projectionMatrix),
      this.textureMatrix.multiply(this.mirrorCamera.matrixWorldInverse),
      this.mirrorPlane.setFromNormalAndCoplanarPoint(this.normal, this.mirrorWorldPosition),
      this.mirrorPlane.applyMatrix4(this.mirrorCamera.matrixWorldInverse),
      this.clipPlane.set(
        this.mirrorPlane.normal.x,
        this.mirrorPlane.normal.y,
        this.mirrorPlane.normal.z,
        this.mirrorPlane.constant,
      ));
    let projectionMatrix = this.mirrorCamera.projectionMatrix,
      q = this.q;
    ((q.x =
      (Math.sign(this.clipPlane.x) + projectionMatrix.elements[8]) / projectionMatrix.elements[0]),
      (q.y =
        (Math.sign(this.clipPlane.y) + projectionMatrix.elements[9]) /
        projectionMatrix.elements[5]),
      (q.z = -1),
      (q.w = (1 + projectionMatrix.elements[10]) / projectionMatrix.elements[14]));
    let c = this.clipPlane.multiplyScalar(2 / this.clipPlane.dot(q));
    ((projectionMatrix.elements[2] = c.x),
      (projectionMatrix.elements[6] = c.y),
      (projectionMatrix.elements[10] = c.z + 1 - this.clipBias),
      (projectionMatrix.elements[14] = c.w));
  }
  render(scene) {
    (this.updateTextureMatrix(), (FX.Mirror.isMirrorUniform.value = 1));
    let autoClear = this.renderer.autoClear;
    ((this.renderer.autoClear = this.autoClear),
      this.renderer.render(scene, this.mirrorCamera, this.renderTarget),
      (this.renderer.autoClear = autoClear),
      (FX.Mirror.isMirrorUniform.value = 0));
  }
  destroy() {
    this.renderTarget.destroy();
  }
  set camera(c) {
    ((this._camera = c), (this.mirrorCamera = c.clone()));
  }
  get camera() {
    return this._camera;
  }
}
(Class(function MouseFluid(_params = { active: !0 }) {
  Inherit(this, Object3D);
  const _this = this;
  var _config, _fluid, _custom;
  this.scale = 1;
  var _scale = 1,
    _last = new Vector2(),
    _mouse = new Vector2(),
    _white = new Color("#ffffff");
  function loop() {
    ((_scale += (_this.scale - _scale) * Math.framerateNormalizeLerpAlpha(0.05)),
      _custom || _mouse.copy(Mouse));
    let len = _mouse.distanceTo(_last),
      size = _this.scaleBasedOnVelocity ? Math.range(len, 0, 5, 0, 60, !0) : 25;
    size *= 0.6;
    let delta = Math.range(len, 0, 15, 0, 10, !0);
    (len > 0.01 &&
      _fluid.drawInput(
        _mouse.x,
        _mouse.y,
        (_mouse.x - _last.x) * delta,
        (_mouse.y - _last.y) * delta,
        _white,
        size * _scale,
      ),
      _last.copy(_mouse));
  }
  ((this.scaleBasedOnVelocity = !0),
    (async function () {
      let layout = _this.initClass(SceneLayout, "mousefluid");
      ((_fluid = await layout.getLayer("fluid")),
        (function initConfig() {
          ((_config = InputUIL.create(
            _fluid.uilInput.prefix + "mousefluid",
            _fluid.uilGroup,
          )).setLabel("MouseFluid Config"),
            _config.add("scale", 1),
            (_config.onUpdate = (key) => {
              if ("scale" === key) _this.scale = _config.getNumber("scale");
            }),
            _config.onUpdate());
        })(),
        _this.isPlayground() && _fluid.initMesh(),
        (_this.fluid = _fluid),
        _params.active
          ? _this.startRender(loop, RenderManager.AFTER_LOOPS)
          : (_fluid.visible = !1));
    })(),
    (this.applyTo = async function (shader) {
      (await _this.wait("fluid"),
        (shader.uniforms.tFluid = _fluid.fbos.velocity.uniform),
        (shader.uniforms.tFluidMask = { value: _fluid }));
    }),
    (this.useCustomMouse = function () {
      _custom = !0;
    }),
    (this.getFluid = async function () {
      return (await _this.wait("fluid"), _this.fluid);
    }),
    this.get("mouse", (_) => _mouse));
}, "singleton"),
