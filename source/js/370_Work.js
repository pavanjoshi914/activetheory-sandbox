Class(function Work(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, FragFXScene, "Work"),
    Inherit(_this, XComponent),
    (_this.fragName = "Work"),
    (_this.contexts = 'FragFXScene, "Work"'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.detail = _this.initClass(WorkDetail)),
      _this.detail.isFragment && _promises.push(_this.wait(_this.detail, "__ready")),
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
      (_this.refractionLayer = _this.initClass(
        FXLayer,
        AppState.createLocal({ name: "WorkRefraction" }, !0),
      )),
      _this.refractionLayer.isFragment &&
        _promises.push(_this.wait(_this.refractionLayer, "__ready")),
      (_this.refraction = _this.initClass(
        SnapshotFrame,
        AppState.createLocal({ texture: _this.refractionLayer }, !0),
      )),
      _this.refraction.isFragment && _promises.push(_this.wait(_this.refraction, "__ready")),
      ((_this.nuke || World.NUKE).paused = !0),
      (_this.chat = _this.initClass(ChatDOM)),
      _this.chat.isFragment && _promises.push(_this.wait(_this.chat, "__ready")),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.uniforms = {
        uRGBStrength: { value: 1 },
        uContrast: { value: new Vector2(1, 1) },
        uTransition: { value: 0 },
        tDetail: { value: _this.detail },
      }),
      _this.detail && (_this.detail.visible = !1),
      _this.set("refraction", _this.refraction),
      _this.set("pane", _this.layers.pane),
      _this.set("pane_ui", _this.layers.pane_ui),
      _this.set("camera", _this.layers.camera),
      _this.set("scene", _this.scene),
      _this.layers.camera.lock(),
      (Device.mobile?.phone || 0.9 * Stage.width < Stage.height) &&
        (_this.layers.camera.setFOV(55), (_this.layers.flower.group.scale.y *= 1.2)),
      GLA11y.registerPage(_this.scene, "WorkPage"));
    let video = _this.createFragment(
      VideoTexture,
      "data:video/mp4;base64,AAAAHGZ0eXBNNAACAAACAGlzb21pc28ybXA0MQAAAG1wNDFtcDQxaXNvbTFtcDQxaXNvbXNtcDQyaXNvbXZpc28ybXA0MgAAAChtZGF0AAAAAAIAAAABAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
      { preload: "none" },
    );
    (_this.set("video", video),
      _this.bind("WorkItems/videoURL", async (src) => {
        ((video.src = src), await video.start(), _this.fire("updatedVideo", src));
      }));
    let flowerRotation = 0;
    _this.startRender(async (_) => {
      (await _this.layers.flower.ready(),
        null != _this.scrollProgress &&
          ((_this.layers.flower.shader.uniforms.uRotate.value = Math.lerp(
            flowerRotation,
            _this.layers.flower.shader.uniforms.uRotate.value,
            0.05,
          )),
          (_this.layers.flower.group.rotation.y = Math.radians(100)),
          (_this.layers.flower.shader.uniforms.uScroll.value = _this.scrollProgress),
          (_this.layers.flower.shader.uniforms.uSparkle.value += 0.005),
          _this.set("scrollProgress", _this.scrollProgress)));
    });
    var _scroll = Scroll.getUnlimited();
    function checkScrollOut() {
      Math.abs(_scroll.delta.y) > (Device.mobile ? 20 : 10) && _this.set("Work/project", null);
    }
    (_this.events.sub(Keyboard.DOWN, async (e) => {
      e && e.key && e.key.toLowerCase().includes(["escape"]) && _this.set("Work/project", null);
    }),
      TweenManager.addCustomEase({ name: "workInOut", curve: "cubic-bezier(.29,.05,.06,.92)" }),
      _this.bind("ViewController/resetWork", (_) => {
        null != _this.scrollProgress &&
          ((flowerRotation += 2 * Math.radians(360 * _this.scrollProgress)),
          (_this.layers.flower.shader.uniforms.uSparkle.value = 0));
      }),
      _this.bind("Work/project", (data, prevData) => {
        data
          ? (_this.scrollProgress < 0.07
              ? _this.fire("ViewController/topOfWork")
              : _this.scrollProgress > 0.93 && _this.fire("ViewController/bottomOfWork"),
            _this.findParent("ViewController").lockScroll(),
            _this.startRender(checkScrollOut),
            _this.detail && (_this.detail.visible = !0),
            _this.composite.tween("uTransition", 1, 1500, "workInOut").onComplete((_) => {}))
          : prevData &&
            (_this.fire("ChatDOM/clearText"),
            _this.fire("ChatDOM/resetOptions"),
            _this.navigate("work"),
            _this.findParent("ViewController").unlockScroll(),
            _this.stopRender(checkScrollOut),
            _this.composite.tween("uTransition", 0, 800, "workInOut").onComplete((_) => {
              _this.detail.visible = !1;
            }));
      }),
      _this.bind("FXScroll/initialized", (_) => {
        Initializer3D.uploadAllAsync(_this.detail.layout);
      }),
      (_this.onInit = async (_) => {
        await _this.layers.flower.ready();
        let attenuation = 1;
        (Tests.particleCount() <= 16384
          ? (attenuation = 1.6)
          : Tests.particleCount() <= 65536
            ? (attenuation = 1.4)
            : Tests.particleCount() <= 262144 && (attenuation = 1.2),
          Device.mobile.phone && (attenuation *= 0.6),
          _this.layers.flower.shader.addUniforms({ uSizeBias: { value: attenuation } }));
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.composite = _this.initClass(
        NukePass,
        AppState.createLocal({ shader: "WorkComposite", uniforms: _this.uniforms }, !0),
      )),
      _this.composite.isFragment && _promises.push(_this.wait(_this.composite, "__ready")),
      _this.nuke && (_this.composite.texture = _this.nuke.rttBuffer),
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
