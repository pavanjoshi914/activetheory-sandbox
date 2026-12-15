Class(
  function SplineParticlesStatic(_proton, _group, _input) {
    Inherit(this, Component);
    const _this = this;
    var _config;
    (!(function initConfig() {
      ((_proton.antimatter.preventRender = !0),
        (_config = InputUIL.create(_input.prefix + "SplineConfig", _group)).setLabel(
          "Spline Config",
        ),
        _config.add("json"));
    })(),
      (async function initFile() {
        let file = _config.get("json");
        if (!file) return;
        let data = await SplineLoader.loadStatic(file, _proton.particleCount);
        (_proton.antimatter.vertices.bufferData(data, 4),
          (_proton.antimatter.preventRender = !1),
          _this.flag("initialized", !0));
      })(),
      (this.loaded = function () {
        return _this.wait("initialized");
      }));
  },
  (_) => {
    Hydra.ready().then((_) => {
      Proton.forceCloneVertices.push("SplineParticlesStatic");
    });
  },
),
