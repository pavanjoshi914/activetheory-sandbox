Class(function TubesInteraction(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Frag3D, "TubesInteraction"),
    Inherit(_this, MultiplayerEnvironment2),
    Inherit(_this, XComponent),
    (_this.fragName = "TubesInteraction"),
    (_this.contexts = 'Frag3D, "TubesInteraction",MultiplayerEnvironment2'),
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
      await _this.layers.particles.ready(),
      await _this.layers.particles.tubes.ready(),
      _this.layers.particles.tubes.shader.set("tRefraction", _this.params.refraction),
      _this.params.scene.add(_this.group),
      (_this.layers.particles.tubes.mesh.visible = !0));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.ref_MultiplayerConfig2610 = _this.initClass(
        MultiplayerConfig2,
        AppState.createLocal(
          {
            server: "wss://s.dreamwave.network/ws",
            roomKey: "atv6",
            playerClass: "TubePlayer",
            maxInRoom: 3,
            data: { camera: _this.params.camera, proton: _this.layers.particles, alwaysOn: !1 },
          },
          !0,
        ),
      )),
      _this.ref_MultiplayerConfig2610.isFragment &&
        _promises.push(_this.wait(_this.ref_MultiplayerConfig2610, "__ready")),
      (_this.ref_TubePlayer936 = _this.initClass(
        TubePlayer,
        AppState.createLocal(
          { local: 1, camera: _this.params.camera, proton: _this.layers.particles },
          !0,
        ),
      )),
      _this.ref_TubePlayer936.isFragment &&
        _promises.push(_this.wait(_this.ref_TubePlayer936, "__ready")),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
