Class(function Tests() {
  const _this = this;
  (Inherit(_this, Component),
    Inherit(_this, XComponent),
    (_this.fragName = "Tests"),
    (_this.contexts = "Component"),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.getDPR = (_) =>
        GPU.OVERSIZED
          ? 0.8
          : GPU.lt(0)
            ? 0.9
            : GPU.lt(1) || GPU.lt(2)
              ? Math.min(Device.pixelRatio, 1)
              : GPU.lt(3)
                ? Math.min(Device.pixelRatio, 1.25)
                : GPU.lt(4)
                  ? Math.max(1.5, Math.min(Device.pixelRatio, 1.5))
                  : GPU.lt(5)
                    ? Math.max(1.5, Math.max(Device.pixelRatio, 2))
                    : GPU.mobileLT(0)
                      ? 1
                      : GPU.mobileLT(1) || GPU.mobileLT(2)
                        ? Math.min(Device.pixelRatio, 1)
                        : GPU.mobileLT(3)
                          ? Math.min(Device.pixelRatio, 1.25)
                          : GPU.mobileLT(4)
                            ? Math.min(Device.pixelRatio, 1.5)
                            : GPU.mobileLT(5)
                              ? Math.min(Device.pixelRatio, 1.75)
                              : 1),
      (_this.capFPS = (_) =>
        GPU.lt(2) || GPU.mobileLT(2)
          ? 30.001
          : GPU.lt(3)
            ? Render.REFRESH_RATE > 60
              ? 60.001
              : null
            : Device.mobile && GPU.mobileLT(3) && Render.REFRESH_RATE > 100
              ? 100.001
              : null),
      (_this.renderFXAA = (_) => (
        !1 !== _this.msaaSamples() || GPU.lt(1) || GPU.mobileLT(2),
        !1
      )),
      (_this.noMusic = (_) => !!Device.mobile),
      (_this.enableWorldNukeMSAA = (_) => !1),
      (_this.videoVFX = (_) => !0),
      (_this.msaaSamples = (_) => 4),
      (_this.particleCount = (_) =>
        GPU.mobileLT(2)
          ? 16384
          : GPU.mobileLT(4)
            ? 65536
            : GPU.mobileLT(5)
              ? 262144
              : GPU.lt(2)
                ? 16384
                : GPU.lt(3)
                  ? 65536
                  : GPU.lt(4)
                    ? 524288
                    : 1048576),
      (_this.flowerParticleCount = (_) =>
        GPU.mobileLT(3)
          ? 16384
          : GPU.mobileLT(4)
            ? 65536
            : GPU.mobileLT(5)
              ? 262144
              : GPU.lt(2)
                ? 16384
                : GPU.lt(3)
                  ? 65536
                  : GPU.lt(4)
                    ? 262144
                    : 524288),
      (_this.detailParticleCount = (_) =>
        GPU.mobileLT(2)
          ? 16384
          : GPU.mobileLT(4)
            ? 65536
            : GPU.lt(2)
              ? 16384
              : GPU.lt(3)
                ? 65536
                : 262144),
      (_this.logoParticleCount = (_) => (GPU.mobileLT(3) || GPU.lt(2) ? 16384 : 65536)),
      (_this.hideChain = (_) => !!GPU.mobileLT(4) || !!GPU.lt(2)),
      (_this.lensStreak = (_) => !GPU.lt(3) && !GPU.mobileLT(3)),
      (_this.pingPongRender = (_) =>
        _this.capFPS() < 40 ? GPU.lt(0) || GPU.mobileLT(1) : !!GPU.lt(3) || !!GPU.mobileLT(3)),
      (_this.bloom = (_) => !GPU.lt(3) && !GPU.mobileLT(3)),
      (_this.volumetricLight = (_) =>
        !!Device.graphics.webgl.webgl2 && !GPU.lt(2) && !GPU.mobileLT(2)),
      (_this.interactiveTubes = (_) => !!_this.volumetricLight()));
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
}, "static"),
