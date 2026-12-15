Class(function VideoTextureColorParser(_path, _static) {
  Inherit(this, Component);
  const _this = this;
  var _colorData,
    _color = new Color();
  ((this.color = new Color()),
    (this.lerp = 1),
    (async function () {
      let path = _path.split(".")[0] + ".json";
      _colorData = await get(path);
    })(),
    (this.update = function (time) {
      if (_colorData)
        for (let key in _colorData)
          if (time <= key) {
            (_color.set("#" + _colorData[key]), _this.color.lerp(_color, _this.lerp));
            break;
          }
    }));
}),
Namespace("FX"),
FX.Class(function VolumetricLight(_nuke = World.NUKE, _unique, _options = {}) {
  Inherit(this, Component);
  const _this = this;
  var _scene, _layer, _volume, _light, _invisible;
  if ("object" == typeof _nuke && _nuke.isAppState) {
    let params = _nuke;
    ((_nuke = params.nuke || _this.parent.nuke || World.NUKE),
      (_unique = params.unique),
      (_options = params));
  }
  var _obj = {},
    _blurs = [],
    _projection = new ScreenProjection(_nuke.camera),
    _lightPos = new Vector3();
  function render({ stage: stage, camera: camera }) {
    if (!_light || !_this.enabled || _invisible) return;
    (_scene.nuke.setSize(stage.width, stage.height),
      (_scene.nuke.stage = stage),
      (_scene.nuke.camera = camera),
      (_projection.camera = camera),
      _lightPos.setFromMatrixPosition(_light.matrixWorld));
    let screen = _projection.project(_lightPos, stage);
    ((screen.x /= stage.width),
      (screen.y /= stage.height),
      _volume.uniforms.lightPos.value.set(screen.x, 1 - screen.y),
      _scene.render());
  }
  (!(function polymorph() {
    ("object" == typeof _unique && ((_options = _unique), (_unique = void 0)),
      (_this.enabled = void 0 === _options.enabled || _options.enabled));
  })(),
    _this.enabled &&
      ((function initLayer() {
        (((_layer = _this.initClass(
          _options.useFXScene ? FXScene : FXLayer,
          _nuke,
          _options,
        )).name = (_unique ? _unique.capitalize() : "") + "VolumetricLight"),
          _this.startRender((_) => _layer.render()),
          _layer.setDPR(1),
          (_this.fxLayer = _layer));
      })(),
      (function initScene() {
        ((_scene = _this.initClass(FXScene, _nuke)).setDPR(_options.dpr || 1),
          (_this.rt = _scene.rt));
        let shader = _this.initClass(Shader, _options.screenQuadShader || "ScreenQuad", {
            customCompile: "volumetricLight",
            tMap: { value: _layer },
            depthWrite: !1,
          }),
          mesh = new Mesh(World.QUAD, shader);
        ((mesh.frustumCulled = !1),
          _scene.scene.add(mesh),
          (_this.screenQuadMesh = mesh),
          (_this.fxScene = _scene));
      })(),
      (function initPasses() {
        ([new Vector2(1.5 * _scene.nuke.dpr, 0), new Vector2(0, 1.5 * _scene.nuke.dpr)].forEach(
          (dir) => {
            let pass = new NukePass("LightBlur", { uDir: { value: dir } });
            (_blurs.push(pass), _scene.nuke.add(pass));
          },
        ),
          (_volume = new NukePass("VolumetricLight", {
            unique: _unique,
            lightPos: { value: new Vector2(), ignoreUIL: !0 },
            fExposure: { type: "f", value: 0.2 },
            fDecay: { type: "f", value: 0.93 },
            fDensity: { type: "f", value: 0.96 },
            fWeight: { type: "f", value: 0.4 },
            fClamp: { type: "f", value: 1 },
          })),
          _scene.nuke.add(_volume),
          ShaderUIL.add(_volume).setLabel("Volumetric Light"),
          (_this.volumeShader = _volume),
          (_this.uniforms = { tVolumetricBlur: { value: _scene } }));
      })(),
      (function addListeners() {
        _this.events.sub(_nuke, Nuke.RENDER, render);
      })()),
    (this.addOccluder = function (mesh) {
      _this.enabled && _layer.add(mesh);
    }),
    (this.addLight = function (mesh) {
      _this.enabled && (_light = mesh);
    }),
    this.set("resolution", (v) => {
      _this.enabled && (_layer.setResolution(v), _scene.setResolution(v));
    }),
    this.set("dpr", (v) => {
      _this.enabled && (_layer.setDPR(v), _scene.setDPR(v));
    }),
    (this.onInvisible = function () {
      _invisible = !0;
    }),
    (this.onVisible = function () {
      _invisible = !1;
    }),
    (this.upload = async function () {
      _scene && _scene.nuke && (await Initializer3D.uploadNukeAsync(_scene.nuke));
    }),
    (this.setComposite = function (texture) {
      _this.enabled && _this.screenQuadMesh.shader.set("tMap", texture);
    }),
    (this.render = function (stage, camera) {
      _this.enabled &&
        (_this.events.unsub(_nuke, Nuke.RENDER, render),
        (_obj.stage = stage),
        (_obj.camera = camera),
        render(_obj));
    }));
}),
