Class(
  function SplineParticles(_proton, _group, _input) {
    Inherit(this, Component);
    const _this = this;
    var _config, _life;
    async function initFile(file) {
      if (
        (file ||
          (file =
            _this.parent.data && _this.parent.data.splineFile
              ? _this.parent.data.splineFile
              : _config.get("json")),
        !file)
      )
        return (_proton.visible = _proton.group.visible = !1);
      let data = "string" == typeof file ? await SplineLoader.load(file) : file;
      (_proton.behavior.addUniforms({
        tSpline: { value: data.texture, ignoreUIL: !0 },
        uSplineTexSize: { value: data.textureSize, ignoreUIL: !0 },
        uPerSpline: { value: data.perSpline, ignoreUIL: !0 },
        uSplineCount: { value: data.splines, ignoreUIL: !0 },
        uSetup: { value: 1, ignoreUIL: !0 },
      }),
        await (async function initLifeBehavior() {
          let pass = _this.initClass(AntimatterPass, "SplineParticleLife", {
            unique: _input.prefix,
            uMaxCount: _proton.behavior.uniforms.uMaxCount,
            uSplineCount: _proton.behavior.uniforms.uSplineCount,
            uSetup: _proton.behavior.uniforms.uSetup,
            tAttribs: _proton.behavior.uniforms.tAttribs,
            tOrigin: _proton.behavior.uniforms.tOrigin,
            uDecayRate: { value: 0 },
            uDecayRange: { value: new Vector2(1, 1) },
            uFlowRange: { value: new Vector2(1, 1) },
            uSplineSpeed: { value: new Vector2(1, 1) },
            uTimeMultiplier: { value: 1 },
            uStartOffset: { value: 0 },
            uStartSpacing: { value: 0 },
            uDelayStart: { value: 0, ignoreUIL: !0 },
            uIHold: { value: 0, ignoreUIL: !0 },
            uMaxDelay: { value: 0 },
            uMaxSDelay: { value: 0 },
            uHoldBack: { value: 0 },
            uHoldBack2: { value: 0, ignoreUIL: !0 },
            uInfinite: { value: _config.get("infinite") ? 1 : 0, ignoreUIL: !0 },
            uRelease: { value: new Vector2(0, 1), ignoreUIL: !0 },
            uLifeSlow: { value: new Vector4(1, 1, 1, 1) },
            HZ: { value: Render.HZ_MULTIPLIER, ignoreUIL: !0 },
          });
          (ShaderUIL.add(pass, _group).setLabel("Life"),
            pass.addInput("tPos", _proton.behavior.output),
            _proton.antimatter.addPass(pass, 0),
            _proton.behavior.addInput("tLife", pass.output),
            (_this.life = _life = pass));
        })(),
        (_config.onUpdate = (key) => {
          "infinite" == key && _life.setUniform("uInfinite", _config.get("infinite") ? 1 : 0);
        }),
        _proton.behavior.setUniform("uSetup", 1),
        _life.setUniform("uSetup", 1),
        (_proton.behavior.onInit = (_) => {
          _this.delayedCall((_) => {
            (_proton.behavior.setUniform("uSetup", 0),
              _life.setUniform("uSetup", 0),
              _this.flag("setup", !0));
          }, 100);
        }),
        _proton.shader.addUniforms({
          uSplineCount: { value: data.splines, ignoreUIL: !0 },
          tLifeData: { value: _life.output, ignoreUIL: !0 },
          tSpline: { value: data.texture, ignoreUIL: !0 },
          uSplineTexSize: { value: data.textureSize, ignoreUIL: !0 },
          uPerSpline: { value: data.perSpline, ignoreUIL: !0 },
        }),
        _this.flag("setup", !0));
    }
    (!(function initConfig() {
      ((_config = InputUIL.create(_input.prefix + "SplineConfig", _group)).setLabel(
        "Spline Config",
      ),
        _config.add("json"),
        _config.addToggle("infinite"));
    })(),
      initFile(),
      (this.loadFile = initFile),
      (this.loadConfig = function (fromKey, toKey) {
        let copyConfig = InputUIL.create(fromKey.split("P_")[1] + "SplineConfig", null);
        _config.copyFrom(copyConfig, ["json", "infinite"]);
        let baseFromKey = `am_SplineParticleLife_${fromKey.split("P_")[1]}`,
          baseToKey = `am_SplineParticleLife_${toKey.split("P_")[1]}`;
        [
          "uDecayRate",
          "uDecayRange",
          "uFlowRange",
          "uSplineSpeed",
          "uTimeScale",
          "uStartOffset",
          "uMaxDelay",
          "uMaxSDelay",
          "uHoldBack",
        ].forEach((name) => {
          let val = UILStorage.get(baseFromKey + name);
          val && UILStorage.set(baseToKey + name, val);
        });
      }),
      (this.saveValues = function () {
        return _life.shader;
      }),
      (this.ready = function () {
        return _this.wait("setup");
      }),
      (this.release = async function () {
        await _this.wait("life");
        let v = _life.uniforms.uRelease.value;
        (++v.x >= v.y && (v.x = 0),
          _life.setUniform("uIHold", 0),
          _life.setUniform("uDelayStart", World.RENDERER.time.value));
      }),
      (this.hold = async function () {
        (await _this.wait("life"),
          _life.setUniform("uDelayStart", 9999999999),
          _life.setUniform("uIHold", 1));
      }),
      (this.loop = async function () {
        (await _this.wait("life"),
          _proton.behavior.setUniform("uInfinite", 1),
          _life.setUniform("uInfinite", 1));
      }),
      (this.reset = async function () {
        (await _this.wait("life"),
          _proton.behavior.setUniform("uSetup", 1),
          _life.setUniform("uSetup", 1),
          await _this.wait(100),
          _proton.behavior.setUniform("uSetup", 0),
          _life.setUniform("uSetup", 0));
      }),
      this.set("releaseSections", async (v) => {
        (await _this.wait("life"), (_life.uniforms.uRelease.value.y = v));
      }),
      this.set("holdBack", async (v) => {
        (await _this.wait("life"), (_life.uniforms.uHoldBack2.value = v));
      }),
      this.get("splineJSON", (_) => _config.get("json")));
  },
  (_) => {
    Shaders.ready().then((_) => {
      ProtonPresets.register("Spline", (input) => {
        let shader = Shaders.getShader("SplineParticlePreset.fs");
        shader = shader.split("void main() {")[1].slice(0, -1);
        let code = "#require(curl.glsl)\n#require(splineparticles.fs)\n" + shader;
        (input.setValue(
          "uniforms",
          "\n            uSplineThickness: 1\n            uThicknessStep: [1, 1]\n            uThicknessSpeed: 0\n            uRangeThickness: 0\n            uRangeScale: 1\n            uDistribution: 1\n            uDistributionRange: [1, 1]\n            uExtrudeRandom: 1\n            uSCurlNoiseScale: 1\n            uSCurlTimeScale: 0\n            uSCurlNoiseSpeed: 0\n            ",
        ),
          input.get("code") || input.setValue("code", code));
      });
    });
  },
),
