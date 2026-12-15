Class(function HexagonGrid(_input, _group) {
  const _this = this;
  (Inherit(_this, Object3D),
    Inherit(_this, XComponent),
    (_this.fragName = "HexagonGrid"),
    (_this.contexts = "Object3D"),
    (_this.uilInput = _input),
    (_this.uilFolder = _group),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.mouseFluid = _this.initClass(MouseFluid)),
      _this.mouseFluid.isFragment && _promises.push(_this.wait(_this.mouseFluid, "__ready")),
      (_this.batch = _this.initClass(MeshBatch)),
      _this.batch.isFragment && _promises.push(_this.wait(_this.batch, "__ready")),
      (_this.uilInput = _input),
      (_this.uilFolder = _group),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()));
    const WIDTH = Math.floor((16 / 9) * 25);
    var _hold = { value: 0, v1: 0, v2: 0 },
      _time = { value: 0, v: 0 };
    ((_this.shaderUniforms = {
      tBaseColor: {
        value: Utils3D.getRepeatTexture("assets/images/pbr/damaged_road_basecolor.png"),
        getTexture: Utils3D.getRepeatTexture,
      },
      tMRO: {
        value: Utils3D.getRepeatTexture("assets/images/pbr/damaged_road_mro.png"),
        getTexture: Utils3D.getRepeatTexture,
      },
      tNormal: {
        value: Utils3D.getRepeatTexture("assets/images/pbr/damaged_road_normal.png"),
        getTexture: Utils3D.getRepeatTexture,
      },
      tEnvDiffuse: {
        value: Utils3D.getRepeatTexture("assets/images/pbr/corsica_beach-diffuse-RGBM.png"),
        premultiplyAlpha: !1,
      },
      tEnvSpecular: {
        value: Utils3D.getRepeatTexture("assets/images/pbr/corsica_beach-specular-RGBM.png"),
        premultiplyAlpha: !1,
      },
      tLightmap: { value: null, premultiplyAlpha: !1 },
      tLUT: { value: Utils3D.getLookupTexture("assets/images/pbr/lut.png"), ignoreUIL: !0 },
      tVideo: { value: Utils3D.getTexture("assets/images/lab.gif") },
      uTint: { value: new Color("#FFFFFF") },
      uTiling: { value: new Vector2(1, 1) },
      uOffset: { value: new Vector2(0, 0) },
      uMRON: { value: new Vector4(1, 0.4, 0.5, 0.04) },
      uEnv: { value: new Vector2(1, 0) },
      uEnvRotation: { value: 0 },
      uScroll: { value: 0 },
      uVisible: { value: 1 },
      uHold: _hold,
      uTime: _time,
      uRotation: { value: 0 },
      uUVScale: { value: new Vector2(1, 1) },
      uParams: { value: new Vector4(1, 1, 1, 1) },
      uFogColor: { value: new Color() },
      uUseLightmap: { value: 0 },
      uHDR: { value: 1 },
      uUseTonemapping: { value: 1, ignoreUIL: !0 },
      uUseLinearOutput: { value: 0, ignoreUIL: !0 },
    }),
      _this.group.add(_this.batch.group),
      (async function initGrid() {
        (await _this.wait((_) => !!_this.shader), ShaderUIL.add(_this.shader, _this.uilFolder));
        const hexagonWidth = 0.08 * Math.sqrt(3);
        await _this.mouseFluid.applyTo(_this.shader);
        let geometry = await GeomThread.loadGeometry("assets/geometry/hexgrid/hexagon_gem.bin");
        for (let i = 0; i < 25; i++)
          for (let j = 0; j < WIDTH; j++) {
            let side = 0;
            (0 == i
              ? (side = 1)
              : 24 == i
                ? (side = 3)
                : 0 == j && i % 2 == 0
                  ? (side = 4)
                  : j == WIDTH - 1 && i % 2 != 0 && (side = 2),
              ((0 == i && 0 == j) || (24 == i && 0 == j)) && (side = 5));
            let mesh = new Mesh(geometry, _this.shader);
            ((mesh.attributes = { side: side }),
              (mesh.position.x = hexagonWidth * j - hexagonWidth * WIDTH * 0.5),
              (mesh.position.x += 0.5 * hexagonWidth * (i % 2)),
              (mesh.position.y = 0.12 * i - 1.5 + 0.06),
              mesh.scale.setScalar(0.08),
              _this.batch.add(mesh));
          }
      })());
    Scroll.createUnlimited();
    var _hoverV = 0,
      _timeV = 0;
    let root = _this.findParent("CleanRoom");
    _this.startRender((_) => {
      ((_hold.v1 = Mouse.down ? 1 : 0),
        (_hold.v2 = Math.lerp(_hold.v1, _hold.v2, 0.03)),
        (_hold.value = Math.lerp(_hold.v2, _hold.value, 0.03)));
      Math.abs(_hold.v1 - _hold.value);
      ((_this.group.rotation.z = Stage.width > Stage.height ? 0 : Math.radians(90)),
        root.scrollProgress && (_this.shader.uniforms.uScroll.value = root.scrollProgress),
        _this.shader.set("uRotation", _this.group.rotation.z),
        (_this.shader.uniforms.uUVScale.value.x = Stage.width > Stage.height ? 1 : 2),
        (_this.group.scale.x = Stage.width > Stage.height ? 0.75 : 0.32),
        (_this.group.scale.y = Stage.width > Stage.height ? 0.6 : 0.4),
        (_timeV += 0.025 * Render.HZ_MULTIPLIER),
        (_hoverV = Math.lerp(Global.LOGO_HOVERED ? 1 : 0, _hoverV, 0.025)),
        (_time.value = 2 * _hoverV + _timeV));
    });
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.shader = _this.initClass(
        Shader,
        AppState.createLocal({ name: "PhysicalShader", uniforms: _this.shaderUniforms }, !0),
      )),
      _this.shader.isFragment && _promises.push(_this.wait(_this.shader, "__ready")),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
