Class(function UILExternalTimeline(_title, _height = 500, _width = 700, _config) {
  Inherit(this, Component);
  const _this = this;
  var _window;
  ((_window = window.open(
    location.protocol + "//localhost/hydra/editor/timeline/index.html",
    "_blank",
    `width=${_width},height=${_height},left=200,top=100`,
  )),
    _this.events.sub(Events.UNLOAD, (_) => _window.close()),
    (_window.window.onload = (_) => {
      _window.window.initEditor(_title, _config);
    }),
    _window.window.addEventListener("message", (e) => {
      if ((e.data.bundle && _this.onMessage && _this.onMessage(e.data.bundle), e.data.save)) {
        let path;
        (_this.onSave && _this.onSave(),
          window.UIL_STATIC_PATH
            ? ((path = window.UIL_STATIC_PATH), (path = path.substring(0, path.lastIndexOf("/"))))
            : (path = "assets/data"),
          Dev.writeFile(`${path}/timeline-${_title}.json?compress`, e.data.save));
      }
      (e.data.visualizePath && _this.onVisualizePath?.(e.data.visualizePath),
        void 0 !== e.data.position &&
          _this.onPositionChange &&
          _this.onPositionChange(e.data.position));
    }),
    _this.startRender((_) => {
      _window.closed && _this.destroy();
    }, 10),
    (this.saved = async function (code) {
      (_this.onSave && _this.onSave(code), await defer(), UILStorage.write());
    }),
    (this.sendUpdate = function (layerName, value, key) {
      _window.window.sendUpdate(layerName, value, key);
    }));
}),
Namespace("FX"),
FX.Class(
  function UnrealBloom(_nuke, options, _unique) {
    Inherit(this, Component);
    var _triangleGeometry,
      _luminosityShader,
      _compositeShader,
      _mesh,
      _inputTexture,
      _this = this;
    if ("object" == typeof _nuke && _nuke.isAppState) {
      let params = _nuke;
      ((_nuke = _this.parent.nuke || params.nuke || World.NUKE),
        (_unique = params.unique),
        (options = params));
    }
    "string" == typeof options
      ? ((_unique = _params), (options = {}), (_nuke = World.NUKE))
      : "string" == typeof _nuke
        ? ((_unique = _nuke), (options = {}), (_nuke = World.NUKE))
        : !_nuke || _nuke instanceof Nuke
          ? ((_nuke = _nuke || World.NUKE), (options = options || {}), (_unique = _unique || ""))
          : ((options = _nuke), (_nuke = World.NUKE));
    var _oldClearColor = new Color(),
      _oldClearAlpha = 1,
      _renderTargetsHorizontal = [],
      _renderTargetsVertical = [],
      _separableBlurShaders = [],
      _nMips = options.nMips || 3,
      _DPR = options.dpr || _nuke.dpr,
      _blurDirectionX = new Vector2(_DPR, 0),
      _blurDirectionY = new Vector2(0, _DPR),
      _kernelSizeArray = options.kernelSizeArray || [3, 5, 7, 9, 11],
      _bloomFactors = options.bloomFactors || [1, 0.8, 0.6, 0.4, 0.2],
      _useRTPool = !1 !== options.useRTPool;
    function render() {
      if (!_this.enabled || !1 === _this.visible) return;
      let renderer = _nuke.renderer;
      (_oldClearColor.copy(renderer.getClearColor()),
        (_oldClearAlpha = renderer.getClearAlpha()));
      let oldAutoClear = renderer.autoClear;
      ((renderer.autoClear = !0), renderer.setClearColor(_this.clearColor, 0));
      let inputRenderTarget = _inputTexture || _nuke.rttBuffer.texture;
      _luminosityShader.uniforms.luminosityThreshold.value > 0.01 &&
        ((_luminosityShader.uniforms.tDiffuse.value = inputRenderTarget),
        (_mesh.shader = _luminosityShader),
        renderer.renderSingle(_mesh, _nuke.camera, _this.renderTargetBright),
        (inputRenderTarget = _this.renderTargetBright));
      for (let i = 0; i < _nMips; i++)
        ((_mesh.shader = _separableBlurShaders[i]),
          (_separableBlurShaders[i].uniforms.colorTexture.value = inputRenderTarget),
          (_separableBlurShaders[i].uniforms.direction.value = _blurDirectionX),
          renderer.renderSingle(_mesh, _nuke.camera, _renderTargetsHorizontal[i]),
          (_separableBlurShaders[i].uniforms.colorTexture.value =
            _renderTargetsHorizontal[i].texture),
          (_separableBlurShaders[i].uniforms.direction.value = _blurDirectionY),
          renderer.renderSingle(_mesh, _nuke.camera, _renderTargetsVertical[i]),
          (inputRenderTarget = _renderTargetsVertical[i]));
      ((_mesh.shader = _compositeShader),
        renderer.renderSingle(_mesh, _nuke.camera, _renderTargetsHorizontal[0]),
        renderer.setClearColor(_oldClearColor, _oldClearAlpha),
        (renderer.autoClear = oldAutoClear));
    }
    function resizeHandler() {
      (_this.resolution.set(_nuke.stage.width, _nuke.stage.height).multiplyScalar(_DPR),
        (_blurDirectionX.x = _DPR),
        (_blurDirectionY.y = _DPR));
      let resx = Math.round(_this.resolution.x / 2),
        resy = Math.round(_this.resolution.y / 2);
      _this.renderTargetBright && _this.renderTargetBright.setSize(resx, resy);
      for (var i = 0; i < _renderTargetsHorizontal.length; i++) {
        (_renderTargetsHorizontal[i].setSize(resx, resy),
          _renderTargetsVertical[i].setSize(resx, resy));
        let shader = _separableBlurShaders[i];
        (shader && (shader.uniforms.texSize.value = new Vector2(resx, resy)),
          (resx = Math.round(resx / 2)),
          (resy = Math.round(resy / 2)));
      }
    }
    ((this.uniforms = { tUnrealBloom: { value: null, ignoreUIL: !0 }, unique: _unique }),
      (this.resolution = new Vector2(_nuke.stage.width * _DPR, _nuke.stage.height * _DPR)),
      (this.clearColor = new Color(0, 0, 0)),
      (this.enabled = void 0 === options.enabled || options.enabled),
      (this.outputTexture = null),
      (function initRTs() {
        if (FX.UnrealBloom.hasRTs) return;
        let pars = {
            minFilter: Texture.LINEAR,
            magFilter: Texture.LINEAR,
            format: Texture.RGBAFormat,
          },
          resx = Math.round(_this.resolution.x / 2),
          resy = Math.round(_this.resolution.y / 2);
        ((_this.renderTargetBright = new RenderTarget(resx, resy, pars)),
          (_this.renderTargetBright.texture.generateMipmaps = !1),
          FX.UnrealBloom.putRT("renderTargetBright", _this.renderTargetBright));
        for (let i = 0; i < _nMips; i++) {
          let renderTargetHorizonal = new RenderTarget(resx, resy, pars);
          ((renderTargetHorizonal.texture.generateMipmaps = !1),
            _renderTargetsHorizontal.push(renderTargetHorizonal),
            FX.UnrealBloom.putRT("mipHorizontal" + i, renderTargetHorizonal));
          let renderTargetVertical = new RenderTarget(resx, resy, pars);
          ((renderTargetVertical.texture.generateMipmaps = !1),
            _renderTargetsVertical.push(renderTargetVertical),
            FX.UnrealBloom.putRT("mipVertical" + i, renderTargetVertical),
            (resx = Math.round(resx / 2)),
            (resy = Math.round(resy / 2)));
        }
        ((_this.outputTexture = _renderTargetsHorizontal[0].texture),
          (_this.uniforms.tUnrealBloom.value = _renderTargetsHorizontal[0].texture));
      })(),
      (function initScene() {
        ((_triangleGeometry = World.QUAD),
          (_luminosityShader = _this.initClass(Shader, "UnrealBloomLuminosity", {
            tDiffuse: { value: null, ignoreUIL: !0 },
            luminosityThreshold: { value: 1 },
            smoothWidth: { value: 0.01, ignoreUIL: !0 },
            defaultColor: { value: new Color(0), ignoreUIL: !0 },
            defaultOpacity: { value: 0, ignoreUIL: !0 },
            unique: _unique,
          })),
          ((_mesh = new Mesh(_triangleGeometry, _luminosityShader)).frustumCulled = !1));
      })(),
      (function initBlurShaders() {
        let resx = Math.round(_this.resolution.x / 2),
          resy = Math.round(_this.resolution.y / 2);
        for (let i = 0; i < _nMips; i++) {
          let shader = _this.initClass(
            Shader,
            "UnrealBloomGaussian",
            {
              unique: _unique,
              colorTexture: { value: null },
              texSize: { value: new Vector2(resx, resy) },
              direction: { value: new Vector2(0.5, 0.5) },
            },
            null,
            (glsl) =>
              `\n#define KERNEL_RADIUS ${_kernelSizeArray[i]}\n#define SIGMA ${_kernelSizeArray[i]}\n${glsl}`,
            `gaussian${i}`,
          );
          (_separableBlurShaders.push(shader),
            (resx = Math.round(resx / 2)),
            (resy = Math.round(resy / 2)));
        }
      })(),
      (function initCompositeShader() {
        let uniforms = {
          bloomStrength: { value: 1 },
          bloomTintColor: { value: new Color("#ffffff") },
          bloomRadius: { value: 0 },
          unique: _unique,
        };
        for (let i = 0; i < _nMips; i++)
          uniforms[`blurTexture${i + 1}`] = {
            value: _useRTPool ? null : _renderTargetsVertical[i].texture,
            ignoreUIL: !0,
          };
        (_compositeShader = _this.initClass(
          Shader,
          "UnrealBloomComposite",
          uniforms,
          null,
          (glsl, type) => {
            if ("vs" === type) return glsl;
            let compositeUniforms = "",
              compositeMain = "";
            for (let i = 0; i < _nMips; i++)
              ((compositeUniforms += `uniform sampler2D blurTexture${i + 1};\n`),
                (compositeMain += `lerpBloomFactor(${_bloomFactors[i].toFixed(4)}) * vec4(bloomTintColor, 1.0) * texture2D(blurTexture${i + 1}, vUv) ${i < _nMips - 1 ? "+ " : ""}`));
            return (glsl = glsl.replace(
              "uniform sampler2D blurTexture1;",
              compositeUniforms,
            )).replace(
              "lerpBloomFactor(1.0) * vec4(bloomTintColor, 1.0) * texture2D(blurTexture1, vUv)",
              compositeMain,
            );
          },
        )).needsUpdate = !0;
      })(),
      (function initPass() {
        _this.pass = _this.initClass(NukePass, "UnrealBloomPass", _this.uniforms);
      })(),
      (function addListeners() {
        (_this.events.sub(Events.RESIZE, resizeHandler),
          _this.events.sub(_nuke, Nuke.BEFORE_PASSES, render),
          _this.startRender(() => {}));
      })(),
      options.noUIL ||
        _this.delayedCall((_) => {
          (ShaderUIL.add(_luminosityShader).setLabel("UnrealBloom Luminosity"),
            ShaderUIL.add(_compositeShader).setLabel("UnrealBloom Composite"));
        }, 2e3),
      this.set("texture", (texture) => {
        _inputTexture = texture;
      }),
      this.get("luminosityShader", (_) => _luminosityShader),
      this.get("compositeShader", (_) => _compositeShader),
      this.set("dpr", (dpr) => {
        ((_DPR = dpr), resizeHandler());
      }),
      (this.renderBloom = render),
      (this.renderMesh = _mesh),
      (this.onDestroy = function () {
        (_renderTargetsHorizontal.forEach((r) => r.destroy()),
          _renderTargetsVertical.forEach((r) => r.destroy()),
          _this.renderTargetBright && _this.renderTargetBright.destroy());
      }),
      (this.getRTs = function () {
        const rt = FX.UnrealBloom.getRT;
        ((_this.renderTargetBright = rt("renderTargetBright")),
          (_renderTargetsHorizontal = []),
          (_renderTargetsVertical = []));
        for (let i = 0; i < _nMips; i++)
          (_renderTargetsHorizontal.push(rt("mipHorizontal" + i)),
            _renderTargetsVertical.push(rt("mipVertical" + i)),
            (_compositeShader.uniforms[`blurTexture${i + 1}`].value =
              _renderTargetsVertical[i].texture));
        ((_this.outputTexture = _renderTargetsHorizontal[0].texture),
          (_this.uniforms.tUnrealBloom.value = _renderTargetsHorizontal[0].texture),
          resizeHandler());
      }),
      (this.putRTs = function () {
        ((_this.renderTargetBright = null),
          (_renderTargetsHorizontal = []),
          (_renderTargetsVertical = []));
      }),
      (this.onInvisible = function () {
        (_this.putRTs(), (_this.visible = !1));
      }),
      (this.onVisible = function () {
        (_this.getRTs(), (_this.visible = !0));
      }));
  },
  (_) => {
    var _pool = {};
    ((FX.UnrealBloom.putRT = function (key, rt) {
      ((FX.UnrealBloom.hasRTs = !0), (_pool[key] = rt));
    }),
      (FX.UnrealBloom.getRT = function (key) {
        return _pool[key];
      }));
  },
),
