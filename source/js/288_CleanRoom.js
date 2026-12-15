Class(function CleanRoom(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, FragFXScene, "CleanRoom"),
    Inherit(_this, XComponent),
    (_this.fragName = "CleanRoom"),
    (_this.contexts = 'FragFXScene, "CleanRoom"'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this._initFXScene(World.NUKE, null, {
        format: void 0,
        type: void 0,
        minFilter: void 0,
        magFilter: void 0,
        multiRenderTarget: void 0,
        mipmaps: void 0,
        screenQuad: void 0,
        vrMode: void 0,
        multisample: void 0,
        samplesAmount: void 0,
      }),
      ((_this.nuke || World.NUKE).paused = !0),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.uniforms = {
        uRGBStrength: { value: 1 },
        uVolumetricStrength: { value: 1 },
        uContrast: { value: new Vector2(1, 1) },
      }),
      _this.layout.group.scale.setScalar(2),
      _this.layers.camera.lock());
    (GLA11y.registerPage(_this.scene, "CleanRoomPage"),
      GLA11y.textNode(_this.layers.text.group, _this.layers.text.text.text.string));
    let url = "https://atlab.io";
    async function updateLayout() {
      Device.mobile && Stage.height > Stage.width
        ? ((_this.layers.text.group.position.x = 0.2),
          (_this.layers.text.group.position.y = 0.9),
          (_this.layers.text2.group.position.x = -0.2),
          (_this.layers.text2.group.position.y = 0.4 - 0.5),
          (_this.layers.camera.position.z = 3))
        : ((_this.layers.camera.position.z = 5),
          _this.layers.text.group.position.copy(_this.layers.text.group.oPos),
          _this.layers.text2.group.position.copy(_this.layers.text2.group.oPos));
    }
    (_this.layers.hit.shader.set("uAlpha", 0),
      (_this.layers.text.text.alpha = 0.7),
      (_this.layers.text2.text.alpha = 0.7),
      _this.layers.atlogo.shader.set("uAlpha", _this.layers.hit.visible ? 0.6 : 0.7),
      Interaction3D.find(_this.layers.camera).add(
        _this.layers.hit,
        function onHover(e) {
          switch (((Global.LOGO_HOVERED = "over" == e.action ? 1 : 0), e.action)) {
            case "over":
              (_this.layers.text.text.tween({ alpha: 1 }, 500, "easeOutCubic"),
                _this.layers.text2.text.tween({ alpha: 1 }, 500, "easeOutCubic"),
                _this.layers.atlogo.shader.tween("uAlpha", 1, 500, "easeOutCubic"),
                tween(_this.layers.camera.group.position, { z: -0.25 }, 500, "easeOutCubic"));
              break;
            case "out":
              (_this.layers.text.text.tween({ alpha: 0.7 }, 800, "easeOutCubic"),
                _this.layers.text2.text.tween({ alpha: 0.7 }, 800, "easeOutCubic"),
                _this.layers.atlogo.shader.tween("uAlpha", 0.6, 800, "easeOutCubic"),
                tween(_this.layers.camera.group.position, { z: 0 }, 800, "easeOutCubic"));
          }
        },
        function onClick(e) {
          open(url, "_self");
        },
        { url: url },
      ),
      (_this.layers.text.group.oPos = new Vector3().copy(_this.layers.text.group.position)),
      (_this.layers.text2.group.oPos = new Vector3().copy(_this.layers.text2.group.position)),
      updateLayout(),
      _this.onResize(updateLayout),
      _this.startRender((_) => {
        if (null == _this.scrollProgress) return;
        let base = (Device.mobile && (Stage.height, Stage.width), 0.5),
          spin =
            Device.mobile && Stage.height > Stage.width ? Math.radians(-8) : Math.radians(-15);
        _this.layers.room.rotation.y = spin * (-base + _this.scrollProgress);
      }),
      (_this.onInit = async (_) => {
        _this.volumetricLight.addLight(_this.layers.white);
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.composite = _this.initClass(
        NukePass,
        AppState.createLocal({ shader: "CleanRoomComposite", uniforms: _this.uniforms }, !0),
      )),
      _this.composite.isFragment && _promises.push(_this.wait(_this.composite, "__ready")),
      _this.nuke && (_this.composite.texture = _this.nuke.rttBuffer),
      (_this.volumetricLight = _this.initClass(
        FX.VolumetricLight,
        AppState.createLocal(
          { unique: "cleanroom", nuke: _this.nuke, dpr: 0.4, enabled: Tests.volumetricLight() },
          !0,
        ),
      )),
      _this.volumetricLight.isFragment &&
        _promises.push(_this.wait(_this.volumetricLight, "__ready")),
      _this.volumetricLight.uniforms &&
        _this.composite.addUniforms(_this.volumetricLight.uniforms),
      (_this.composite.upload || _this.composite.pass) &&
        ((_this.nuke || World.NUKE).add(
          _this.composite.pass instanceof NukePass ? _this.composite.pass : _this.composite,
        ),
        ShaderUIL.add(
          _this.composite.pass instanceof NukePass ? _this.composite.pass : _this.composite,
        )),
      ((_this.nuke || World.NUKE).paused = !1),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
