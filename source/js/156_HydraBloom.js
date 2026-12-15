Class(function HydraBloom(
  _nuke,
  {
    nMips: nMips = 6,
    enabled: enabled = !0,
    useMask: useMask = !1,
    useHdr: useHdr = !0,
    useRTPool: useRTPool = !1,
  } = {},
  _unique,
) {
  Inherit(this, Component);
  const _this = this;
  "string" == typeof options
    ? ((_unique = _params), (_nuke = World.NUKE))
    : "string" == typeof _nuke
      ? ((_unique = _nuke), (_nuke = World.NUKE))
      : !_nuke || _nuke instanceof Nuke
        ? ((_nuke = _nuke || World.NUKE), (_unique = _unique || ""))
        : (_nuke = World.NUKE);
  let _DPR = 0.5 * _nuke.dpr;
  const PASS_COUNT = nMips,
    FORMAT = !1 !== useHdr ? Texture.HALF_FLOAT : Texture.RGBAFormat;
  let _blitProgram,
    _lumaProgram,
    _downSampleProgram,
    _upSampleProgram,
    _inputTexture,
    _brightnessTexture,
    textureParams = {
      minFilter: Texture.LINEAR,
      magFilter: Texture.LINEAR,
      format: FORMAT,
      generateMipmaps: !1,
    };
  _this.blitResolution = new Vector2(
    Math.round(_nuke.stage.width * _DPR),
    Math.round(_nuke.stage.height * _DPR),
  );
  let _downSamplePasses = [],
    _upSamplePasses = [];
  _this.enabled = enabled || !0;
  let _inputUIL = null;
  function createRT(width, height, opts) {
    return new RenderTarget(width, height, opts);
  }
  function loop() {
    if (!_this.enabled || !1 === _this.visible) return;
    let inputTarget = _inputTexture || _nuke.rttBuffer.texture;
    _lumaProgram.shader.uniforms.luminosityThreshold.value > 0.001 && !useMask
      ? (_lumaProgram.shader.set("tDiffuse", inputTarget),
        World.RENDERER.renderSingle(_lumaProgram, World.CAMERA, _downSamplePasses[0].buffer),
        (inputTarget = _brightnessTexture.texture))
      : (_blitProgram.shader.set("tMap", inputTarget),
        World.RENDERER.renderSingle(_blitProgram, World.CAMERA, _downSamplePasses[0].buffer));
    for (let i = 0; i < PASS_COUNT - 1; i++)
      (_downSampleProgram.shader.set("uResolution", _downSamplePasses[i].resolution),
        _downSampleProgram.shader.set("tMap", _downSamplePasses[i].buffer.texture),
        World.RENDERER.renderSingle(
          _downSampleProgram,
          World.CAMERA,
          _downSamplePasses[i + 1].buffer,
        ));
    const count = PASS_COUNT - 2;
    for (let i = count; i >= 0; i--)
      (_upSampleProgram.shader.set("uResolution", _upSamplePasses[i + 1].resolution),
        _upSampleProgram.shader.set(
          "tMap",
          i === count
            ? _downSamplePasses[i + 1].buffer.texture
            : _upSamplePasses[i + 1].buffer.texture,
        ),
        _upSampleProgram.shader.set("tNext", _downSamplePasses[i].buffer.texture),
        World.RENDERER.renderSingle(_upSampleProgram, World.CAMERA, _upSamplePasses[i].buffer));
  }
  function handleResize() {
    _this.blitResolution = new Vector2(
      Math.round(_nuke.stage.width * _DPR),
      Math.round(_nuke.stage.height * _DPR),
    );
    let resX = _this.blitResolution.x,
      resY = _this.blitResolution.y;
    for (let i = 0; i < PASS_COUNT; i++)
      (_downSamplePasses[i].buffer.setSize(resX, resY),
        _upSamplePasses[i].buffer.setSize(resX, resY),
        (resX = Math.round(0.5 * resX)),
        (resY = Math.round(0.5 * resY)));
  }
  (!(function initPasses() {
    _brightnessTexture = createRT(_nuke.stage.width, _nuke.stage.height, textureParams);
    let resX = _this.blitResolution.x,
      resY = _this.blitResolution.y;
    for (let i = 0; i < PASS_COUNT; i++)
      (_downSamplePasses.push({
        buffer: createRT(resX, resY, textureParams),
        resolution: new Vector2(resX, resY),
      }),
        _upSamplePasses.push({
          buffer: createRT(resX, resY, textureParams),
          resolution: new Vector2(resX, resY),
        }),
        (resX = Math.round(0.5 * resX)),
        (resY = Math.round(0.5 * resY)));
  })(),
    (function initPrograms() {
      const geo = World.QUAD,
        blitShader = _this.initClass(Shader, "Blit", {
          tMap: { value: null },
          depthTest: !1,
          depthWrite: !1,
        });
      if (((_blitProgram = new Mesh(geo, blitShader)), !useMask)) {
        const luminosityShader = _this.initClass(Shader, "BloomLuminosityPass", {
          tDiffuse: { value: null, ignoreUIL: !0 },
          luminosityThreshold: { value: 0 },
          smoothWidth: { value: 0.01, ignoreUIL: !0 },
          defaultColor: { value: new Color(0), ignoreUIL: !0 },
          defaultOpacity: { value: 0, ignoreUIL: !0 },
          unique: _unique,
        });
        (ShaderUIL.add(luminosityShader).setLabel("Hydra Bloom Luminosity Params"),
          (_lumaProgram = new Mesh(geo, luminosityShader)));
      }
      const downSampleShader = _this.initClass(Shader, "DownSample", {
        tMap: { value: null },
        uResolution: { value: new Vector2(2, 2) },
        uSeed: { value: 0 },
        uRadius: { value: 1 },
        depthTest: !1,
        depthWrite: !1,
        unique: _unique,
      });
      _downSampleProgram = new Mesh(geo, downSampleShader);
      const upSampleShader = _this.initClass(Shader, "UpSample", {
        tMap: { value: null },
        tNext: { value: null },
        uResolution: { value: new Vector2(2, 2) },
        uSeed: { value: 0 },
        uRadius: { value: 1 },
        uIntensity: { value: 1 },
        uTint: { value: new Color() },
        depthTest: !1,
        depthWrite: !1,
        unique: _unique,
      });
      _upSampleProgram = new Mesh(geo, upSampleShader);
    })(),
    (function initPass() {
      _this.pass = _this.initClass(NukePass, "HydraBloomPass", {
        tHydraBloom: { value: _upSamplePasses[0].buffer.texture },
      });
    })(),
    (function initInputUIL() {
      ((_inputUIL = InputUIL.create(`HydraBloom${_unique || ""}`)),
        _inputUIL.setLabel(`Hydra Bloom ${_unique || ""}`),
        _inputUIL.addNumber("Bloom_Radius", 1, 0.1),
        _inputUIL.addNumber("Bloom_Intensity", 1, 0.1),
        _inputUIL.addColor("Bloom_Tint", new Color()),
        (_inputUIL.onUpdate = (key, value) => {
          (_upSampleProgram.shader.set("uRadius", _inputUIL.getNumber("Bloom_Radius")),
            _upSampleProgram.shader.set("uIntensity", _inputUIL.getNumber("Bloom_Intensity")),
            _upSampleProgram.shader.set("uTint", new Color(_inputUIL.get("Bloom_Tint"))),
            console.log(value));
        }));
    })(),
    (function addHandlers() {
      _this.onResize(handleResize);
    })(),
    _this.startRender(loop),
    this.set("texture", (texture) => {
      _inputTexture = texture;
    }),
    this.get("output", (_) => _upSamplePasses[0].buffer.texture),
    (this.onInvisible = function () {}),
    (this.onVisible = function () {}),
    (_this.onDestroy = function () {
      (_downSamplePasses.forEach((pass) => pass.buffer.destroy()),
        _upSamplePasses.forEach((pass) => pass.buffer.destroy()),
        (_downSamplePasses = []),
        (_upSamplePasses = []));
    }));
}),
Namespace("FX"),
FX.Class(function HydraLensStreak(
  _nuke,
  { nMips: nMips = 8, dpr: dpr = 1, enabled: enabled = !0, manualRender: manualRender = !1 } = {},
  _unique,
) {
  Inherit(this, Component);
  const _this = this;
  if ("object" == typeof _nuke && _nuke.isAppState) {
    let options = _nuke;
    ((_unique = _nuke.unique),
      (_nuke = _nuke.nuke || _this.parent.nuke),
      (nMips = options.nMips || 8),
      (dpr = options.dpr || 1),
      (enabled = void 0 === options.enabled || options.enabled),
      (manualRender = void 0 !== options.manualRender && options.manualRender));
  }
  let _blitMesh, _downsampleShader, _upsampleShader;
  ("string" == typeof options
    ? ((_unique = _params), (_nuke = World.NUKE))
    : "string" == typeof _nuke
      ? ((_unique = _nuke), (_nuke = World.NUKE))
      : !_nuke || _nuke instanceof Nuke
        ? ((_nuke = _nuke || World.NUKE), (_unique = _unique || ""))
        : (_nuke = World.NUKE),
    (this.uniforms = { tLightStreak: { value: null, ignoreUIL: !0 }, unique: _unique }));
  let _prefiltered,
    _prefilterShader,
    _lastUpsampleFBO,
    _compositeFBO,
    _compositeShader,
    _uil,
    _inputTexture,
    _upSamplePasses = [],
    _downSamplePasses = [];
  function render() {
    if (!_this.enabled || !1 === _this.visible) return;
    let inputTarget = _inputTexture || _nuke.rttBuffer.texture;
    (_inputTexture ||
      ((_blitMesh.shader = _prefilterShader),
      _blitMesh.shader.set("tMap", inputTarget),
      World.RENDERER.renderSingle(_blitMesh, World.CAMERA, _prefiltered)),
      (_blitMesh.shader = _downsampleShader),
      _blitMesh.shader.set("tMap", _inputTexture || _prefiltered.texture),
      _blitMesh.shader.set("uResolution", _downSamplePasses[0].resolution),
      World.RENDERER.renderSingle(_blitMesh, World.CAMERA, _downSamplePasses[0].fbo));
    for (let i = 1; i < nMips; i++)
      (_blitMesh.shader.set("tMap", _downSamplePasses[i - 1].fbo.texture),
        _blitMesh.shader.set("uResolution", _downSamplePasses[i - 1].resolution),
        World.RENDERER.renderSingle(_blitMesh, World.CAMERA, _downSamplePasses[i].fbo),
        (_lastUpsampleFBO = _downSamplePasses[i].fbo));
    ((_blitMesh.shader = _upsampleShader),
      _blitMesh.shader.set("tHigh", _downSamplePasses[_downSamplePasses.length - 1].fbo.texture),
      _blitMesh.shader.set("tScene", _lastUpsampleFBO.texture),
      _blitMesh.shader.set("uResolution", _upSamplePasses[0].resolution),
      World.RENDERER.renderSingle(_blitMesh, World.CAMERA, _upSamplePasses[0].fbo));
    for (let i = 1; i < nMips - 2; i++)
      (_blitMesh.shader.set("tHigh", _downSamplePasses[i - 1].fbo.texture),
        _blitMesh.shader.set("tScene", _lastUpsampleFBO.texture),
        _blitMesh.shader.set("uResolution", _upSamplePasses[i].resolution),
        World.RENDERER.renderSingle(_blitMesh, World.CAMERA, _upSamplePasses[i].fbo),
        (_lastUpsampleFBO = _upSamplePasses[i].fbo));
    ((_blitMesh.shader = _compositeShader),
      World.RENDERER.renderSingle(_blitMesh, World.CAMERA, _compositeFBO),
      (_this.uniforms.tLightStreak.value = _compositeFBO));
  }
  function handleResize() {
    const resolution = new Vector2();
    resolution.set(_nuke.stage.width * dpr, (_nuke.stage.height * dpr) / 2);
    for (let i = 0; i < nMips; i++)
      (_downSamplePasses[i].fbo.setSize(resolution.x, resolution.y), (resolution.x /= 2));
    for (let i = 0; i < nMips - 2; i++) {
      const width = _downSamplePasses[i].fbo.width,
        height = _downSamplePasses[i].fbo.height;
      _upSamplePasses[i].fbo.setSize(width, height);
    }
  }
  ((_this.enabled = void 0 === enabled || enabled),
    (function initPrograms() {
      ((_prefilterShader = _this.initClass(Shader, "LensFlarePrefilter", {
        tMap: { value: null, ignoreUIL: !0 },
        uThreshold: { value: 0.6 },
        uRotate: { value: 0 },
        uResolution: { value: new Vector2() },
        unique: _unique,
      })),
        (_downsampleShader = _this.initClass(Shader, "LensFlareDown", {
          tMap: { value: null, ignoreUIL: !0 },
          uResolution: { value: new Vector2() },
          uStretch: { value: 1 },
          unique: _unique,
        })),
        (_upsampleShader = _this.initClass(Shader, "LensFlareUp", {
          tHigh: { value: null, ignoreUIL: !0 },
          tScene: { value: null, ignoreUIL: !0 },
          uStretch: { value: 1 },
          uResolution: { value: new Vector2() },
          uSoftenEdge: { value: 1 },
          unique: _unique,
        })));
    })(),
    (function initPasses() {
      const options = {
        minFilter: Texture.LINEAR,
        magFilter: Texture.LINEAR,
        wrapS: Texture.CLAMP_TO_EDGE,
        wrapT: Texture.CLAMP_TO_EDGE,
        format: Texture.RGBAFormat,
        generateMipmaps: !0,
      };
      _lastUpsampleFBO = _prefiltered;
      const resolution = new Vector2();
      (resolution.set(_nuke.stage.width * dpr, _nuke.stage.height * dpr),
        (_prefiltered = new RenderTarget(resolution.x, resolution.y, options)),
        (_prefiltered.id = "prefiltered"));
      for (let i = 0; i < nMips; i++) {
        const downSampleFBO = new RenderTarget(resolution.x, resolution.y, options);
        ((downSampleFBO.id = "downSampleFBO" + i),
          _downSamplePasses.push({
            fbo: downSampleFBO,
            resolution: new Vector2(resolution.x, resolution.y),
          }),
          Utils.query("debugFBO") &&
            FBOHelper.instance().attach(_downSamplePasses[i].fbo, { name: "downSampleFBO" + i }),
          resolution.x >= 32 && ((resolution.x /= 2), (resolution.y /= 2)));
      }
      for (let i = 0; i < nMips - 2; i++) {
        const width = _downSamplePasses[i].fbo.width,
          height = _downSamplePasses[i].fbo.height,
          upsampleFBO = new RenderTarget(width, height, options);
        ((upsampleFBO.id = "upsampleFBO" + i),
          _upSamplePasses.push({ fbo: upsampleFBO, resolution: new Vector2(width, height) }),
          Utils.query("debugFBO") &&
            FBOHelper.instance().attach(_upSamplePasses[i].fbo, { name: "upsampleFBO" + i }));
      }
      _blitMesh = new Mesh(World.QUAD, _downsampleShader);
    })(),
    (function initCompositePass() {
      ((_compositeFBO = new RenderTarget(_nuke.stage.width * dpr, _nuke.stage.height * dpr, {
        minFilter: Texture.LINEAR,
        magFilter: Texture.LINEAR,
        wrapS: Texture.CLAMP_TO_EDGE,
        wrapT: Texture.CLAMP_TO_EDGE,
        format: Texture.RGBAFormat,
        generateMipmaps: !1,
      })),
        (_compositeShader = _this.initClass(Shader, "CompositeStreak", {
          tHigh: {
            value: _upSamplePasses[_upSamplePasses.length - 1].fbo.texture,
            ignoreUIL: !0,
          },
          tDown: {
            value: _downSamplePasses[_downSamplePasses.length - 2].fbo.texture,
            ignoreUIL: !0,
          },
          tPrefiltered: {
            value: _downSamplePasses[_downSamplePasses.length / 2].fbo.texture,
            ignoreUIL: !0,
          },
          uStreakColor: { value: new Color(1, 1, 1) },
          uStreakIntensity: { value: 6 },
          uGlowIntensity: { value: 1 },
          uFlareIntensity: { value: 0 },
          uAspectCorrection: { value: 1 },
          uHaloChroma: { value: 0.0025 },
          uHaloScale: { value: 0.8 },
          uHaloRotateSrc: { value: 0 },
          uHaloSoftness: { value: 1 },
          uHaloColor: { value: new Color(1, 1, 1) },
          uHaloRing: { value: new Vector4(1.1, 0.5, 0.48, 0.05) },
          uHaloConstant: { value: 0.04 },
          uDebugHalo: { value: !1 },
          uColor: { value: new Color() },
          uRotateStreak: { value: 0 },
          unique: _unique,
        })));
    })(),
    (function initInputUIL() {
      function update() {
        (_compositeShader.set("uStreakColor", new Color(_uil.get("uStreakColor"))),
          _compositeShader.set("uStreakIntensity", _uil.getNumber("uStreakIntensity")),
          _compositeShader.set("uGlowIntensity", _uil.getNumber("uGlowIntensity")),
          _compositeShader.set("uFlareIntensity", _uil.getNumber("uFlareIntensity")),
          _compositeShader.set("uAspectCorrection", _uil.getNumber("uAspectCorrection")),
          _compositeShader.set("uHaloChroma", _uil.getNumber("uHaloChroma")),
          _compositeShader.set("uHaloScale", _uil.getNumber("uHaloScale")),
          _compositeShader.set("uHaloSoftness", _uil.getNumber("uHaloSoftness")),
          _compositeShader.set("uHaloColor", new Color(_uil.get("uHaloColor"))),
          _compositeShader.set("uHaloRotateSrc", _uil.getNumber("uHaloRotateSrc")),
          _compositeShader.set("uHaloConstant", _uil.getNumber("uHaloConstant")),
          _compositeShader.set("uDebugHalo", _uil.get("uDebugHalo")));
        const haloRing = _uil.get("uHaloRing");
        haloRing &&
          (_compositeShader.set(
            "uHaloRing",
            new Vector4(haloRing[0], haloRing[1], haloRing[2], haloRing[3]),
          ),
          _compositeShader.set("uRotateStreak", _uil.getNumber("uRotateStreak")),
          _prefilterShader.set("uThreshold", _uil.getNumber("uThreshold")),
          _prefilterShader.set("uRotate", _uil.getNumber("uRotateStreak")),
          _upsampleShader.set("uSoftenEdge", _uil.getNumber("uSoftenEdge")),
          _downsampleShader.set("uStretch", _uil.getNumber("uStretch")));
      }
      ((_uil = InputUIL.create(`HydraLensStreak${_unique || ""}`)),
        _uil.setLabel(`Hydra Lens streak ${_unique || ""}`),
        _uil.addColor("uStreakColor", new Color(1, 1, 1)),
        _uil.addNumber("uThreshold", 0),
        _uil.addNumber("uStreakIntensity", 2),
        _uil.addNumber("uGlowIntensity", 0),
        _uil.addNumber("uRotateStreak", 0),
        _uil.addNumber("uFlareIntensity", 1),
        _uil.addNumber("uAspectCorrection", 0),
        _uil.addNumber("uHaloChroma", 0.0025),
        _uil.addNumber("uHaloScale", 0.8),
        _uil.addNumber("uHaloSoftness", 1),
        _uil.addColor("uHaloColor", new Color(1, 1, 1)),
        _uil.addVector("uHaloRing", [1.1, 0.5, 0.48, 0.05]),
        _uil.addNumber("uHaloRotateSrc", 0),
        _uil.addNumber("uStretch", 1),
        _uil.addNumber("uHaloConstant", 0.04),
        _uil.addNumber("uSoftenEdge", 1),
        _uil.addToggle("uDebugHalo"),
        update(),
        (_uil.onUpdate = (key, value) => {
          update();
        }));
    })(),
    (function addEventHandlers() {
      _this.onResize(handleResize);
    })(),
    !manualRender && _this.startRender(render, RenderManager.AFTER_LOOPS),
    this.set("texture", (texture) => {
      _inputTexture = texture;
    }),
    this.get("output", (_) => _compositeFBO.texture),
    (_this.onDestroy = function () {
      (_downSamplePasses.forEach((pass) => pass.buffer.destroy()),
        _upSamplePasses.forEach((pass) => pass.buffer.destroy()),
        (_downSamplePasses = []),
        (_upSamplePasses = []));
    }));
}),
