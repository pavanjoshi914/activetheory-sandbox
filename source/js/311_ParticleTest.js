Class(function ParticleTest(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Frag3D, "ParticleTest"),
    Inherit(_this, XComponent),
    (_this.fragName = "ParticleTest"),
    (_this.contexts = 'Frag3D, "ParticleTest"'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.onInit = async (_) => {
        let video = await _this.get("ViewController/video");
        ((_this.layers.video.shader.uniforms.tMap = video.uniform),
          (_this.layers.bg.shader.uniforms.tMap = video.uniform),
          (_this.layers.logo.shader.uniforms.tVideo = video.uniform),
          await _this.layers.particles.ready(),
          (_this.layers.particles.shader.uniforms.tVideo = video.uniform));
        let attenuation = 1;
        (Tests.particleCount() <= 16384
          ? (attenuation = 1.6)
          : Tests.particleCount() <= 65536
            ? (attenuation = 1.4)
            : Tests.particleCount() <= 262144 && (attenuation = 1.2),
          Device.mobile.phone && (attenuation *= 0.9),
          _this.layers.particles.shader.addUniforms({ uSizeBias: { value: attenuation } }));
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
