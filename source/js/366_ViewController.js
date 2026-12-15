Class(function ViewController(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Frag3D, "ViewController"),
    Inherit(_this, Router, null, ""),
    Inherit(_this, XComponent),
    (_this.fragName = "ViewController"),
    (_this.contexts = 'Frag3D, "ViewController",Router, null, ""'),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    let video;
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      ((_this.nuke || World.NUKE).paused = !0),
      (_this.ref_ShaderVariants629 = _this.initClass(ShaderVariants)),
      _this.ref_ShaderVariants629.isFragment &&
        _promises.push(_this.wait(_this.ref_ShaderVariants629, "__ready")),
      (_this.ref_Home295 = _this.initClass(Home)),
      _this.ref_Home295.isFragment && _promises.push(_this.wait(_this.ref_Home295, "__ready")),
      (_this.ref_About858 = _this.initClass(About)),
      _this.ref_About858.isFragment && _promises.push(_this.wait(_this.ref_About858, "__ready")),
      (_this.work = _this.initClass(Work)),
      _this.work.isFragment && _promises.push(_this.wait(_this.work, "__ready")),
      (_this.ref_TreeScene972 = _this.initClass(TreeScene)),
      _this.ref_TreeScene972.isFragment &&
        _promises.push(_this.wait(_this.ref_TreeScene972, "__ready")),
      (_this.ref_CleanRoom170 = _this.initClass(CleanRoom)),
      _this.ref_CleanRoom170.isFragment &&
        _promises.push(_this.wait(_this.ref_CleanRoom170, "__ready")),
      (_this.ref_Footer325 = _this.initClass(Footer)),
      _this.ref_Footer325.isFragment &&
        _promises.push(_this.wait(_this.ref_Footer325, "__ready")),
      (_this.scroll = _this.initClass(
        FXScroll,
        AppState.createLocal(
          {
            angle: 0.7,
            pingPong: Tests.pingPongRender(),
            keyboard: "false",
            virtualScroll: "false",
            pageScalar: Device.mobile.phone ? 0.5 : 1,
          },
          !0,
        ),
      )),
      _this.scroll.isFragment && _promises.push(_this.wait(_this.scroll, "__ready")),
      (_this.ref_NavUI766 = _this.initClass(NavUI)),
      _this.ref_NavUI766.isFragment && _promises.push(_this.wait(_this.ref_NavUI766, "__ready")),
      (_this.ref_ContactUI268 = _this.initClass(ContactUI)),
      _this.ref_ContactUI268.isFragment &&
        _promises.push(_this.wait(_this.ref_ContactUI268, "__ready")),
      (_this.ref_CookieBanner885 = _this.initClass(CookieBanner)),
      _this.ref_CookieBanner885.isFragment &&
        _promises.push(_this.wait(_this.ref_CookieBanner885, "__ready")),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      _this.set("hasMusic", !Tests.noMusic()),
      _this.set("scroll", _this.scroll),
      (_this.uniforms = {
        uRGBStrength: { value: 1 },
        uContrast: { value: new Vector2(1, 1) },
        uScrollDelta: { value: 0 },
        uScroll: { value: 0 },
        tNormal: {
          value: Utils3D.getTexture("assets/images/pbr/damaged_road_normal.jpg"),
          getTexture: Utils3D.getRepeatTexture,
        },
        uMouse: { value: new Vector2() },
        uNormalScale: { value: 1 },
        uFrostCorner: { value: new Vector3(0.8, 0.9, 0.1) },
        uGradient: { value: new Vector2(0, 1) },
        uContact: { value: 0 },
        uVisible: { value: 0 },
        uChatOpen: { value: 0 },
        uUIColor: { value: new Color("#ff0000") },
        uSyncTouch: { value: 0 },
        uUIBlend: { value: 0 },
      }),
      _this.set("uniforms", _this.uniforms),
      Device.mobile && _this.uniforms.uFrostCorner.value.set(0.75, 1.4, 0.35),
      _this.bind("ViewController/contact", (active) => {
        active
          ? _this.composite?.tween?.("uContact", 1, 1500, "workInOut")
          : _this.composite?.tween?.("uContact", 0, 1500, "workInOut");
      }),
      _this.bind("Work/project", (data, prevData) => {
        data
          ? (_this.composite?.set?.("uUIColor", new Color("#" + data.color)),
            _this.composite?.tween?.("uUIBlend", 1, 1500, "workInOut"))
          : prevData && _this.composite?.tween?.("uUIBlend", 0, 1500, "workInOut");
      }),
      (_this.onInit = (_) => {
        (MouseFluid.instance().applyTo(_this.composite.pass),
          ["home", "about", "work", "tree", "contact", "footer"].forEach((key) => {
            _this.createShaderVariant(key, _this.bloom.compositeShader);
          }),
          _this.bind("Router/state", (val) => {
            val &&
              ["home", "about", "work", "tree", "contact", "footer"].some((route) =>
                val.startsWith(route),
              ) &&
              _this.setShaderVariant(val.split("/")[0]);
          }),
          _this.listen("Global/loadFinished", (_) => {
            (_this.composite.set("uVisible", 0),
              _this.composite.tween("uVisible", 1, 5e3, "workInOut"));
          }));
      }),
      Tests.videoVFX()
        ? ((video = _this.createFragment(VideoTexture, "assets/video/reel-texture.mp4", {
            firstFrame: "assets/video/reel-frame.jpg",
          })),
          video.start())
        : (video = Utils3D.getTexture("assets/images/room/matcap-test.jpg")),
      _this.set("video", video),
      _this.bind("FXScroll/initialized", (_) => _this.set("scroll", _this.scroll)));
    let scrolled = 0,
      delta = 0;
    (_this.startRender((_) => {
      if (_this.scroll && _this.scroll.progress) {
        let dif = scrolled - _this.scroll.progress;
        ((delta = Math.clamp(1500 * dif, -3, 3)), (scrolled = _this.scroll.progress));
      }
      let lerp = Device.mobile ? 0.15 : 0.1;
      ((_this.uniforms.uScrollDelta.value = Math.lerp(
        delta,
        _this.uniforms.uScrollDelta.value,
        lerp,
      )),
        (_this.uniforms.uScroll.value = Math.lerp(
          20 * scrolled,
          _this.uniforms.uScroll.value,
          lerp,
        )),
        (_this.uniforms.uMouse.value = Math.lerp(
          Mouse.normal,
          _this.uniforms.uMouse.value,
          lerp,
        )),
        (_this.uniforms.uGradient.value.x =
          Device.mobile && Stage.width < Stage.height ? 0.05 : 0.02),
        (_this.uniforms.uGradient.value.y =
          Device.mobile && Stage.width < Stage.height ? 2 : 0.9),
        _this.set("visibleV", _this.uniforms.uVisible.value),
        _this.set("scrollV", _this.uniforms.uScroll.value),
        _this.set("scrollDeltaV", _this.uniforms.uScrollDelta.value));
    }),
      World.SCENE.add(_this.group),
      _this.listen("resetWork", (_) => {
        "work" === _this.get("Router/state") && _this.scroll.scrollTo(_this.work, 1e3);
      }),
      _this.listen("topOfWork", (_) => {
        _this.scroll.scrollTo(_this.work);
      }),
      _this.listen("bottomOfWork", (_) => {
        _this.scroll.scrollTo(_this.work.end - Stage.height);
      }),
      _this.listen("goToWork", (_) => {
        _this.scroll.scrollTo(_this.work, 1e3);
      }),
      _this.bind("navigate", (path) => _this.navigate(path)),
      (document.title = "Pavan Joshi · Learning sandbox"),
      _this.bind("Work/project", (data) => {
        document.title = data
          ? `${data.title} · Active Theory`
          : "Active Theory · Creative Digital Experiences";
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.composite = _this.initClass(
        NukePass,
        AppState.createLocal({ shader: "GlobalComposite", uniforms: _this.uniforms }, !0),
      )),
      _this.composite.isFragment && _promises.push(_this.wait(_this.composite, "__ready")),
      _this.nuke && (_this.composite.texture = _this.nuke.rttBuffer),
      (_this.bloom = _this.initClass(
        FX.UnrealBloom,
        AppState.createLocal(
          { unique: "globalbloom", nuke: _this.nuke, dpr: 0.3, enabled: Tests.bloom() },
          !0,
        ),
      )),
      _this.bloom.isFragment && _promises.push(_this.wait(_this.bloom, "__ready")),
      _this.bloom.uniforms && _this.composite.addUniforms(_this.bloom.uniforms),
      (_this.ref_FXHydraLensStreak666 = _this.initClass(
        FX.HydraLensStreak,
        AppState.createLocal({ nuke: _this.nuke, enabled: Tests.lensStreak() }, !0),
      )),
      _this.ref_FXHydraLensStreak666.isFragment &&
        _promises.push(_this.wait(_this.ref_FXHydraLensStreak666, "__ready")),
      _this.ref_FXHydraLensStreak666.uniforms &&
        _this.composite.addUniforms(_this.ref_FXHydraLensStreak666.uniforms),
      (_this.composite.upload || _this.composite.pass) &&
        ((_this.nuke || World.NUKE).add(
          _this.composite.pass instanceof NukePass ? _this.composite.pass : _this.composite,
        ),
        ShaderUIL.add(
          _this.composite.pass instanceof NukePass ? _this.composite.pass : _this.composite,
        )),
      ((_this.nuke || World.NUKE).paused = !1),
      _this._initFXScroll([
        { vh: "4", cameraMove: "20", privateRoute: "home", view: "$ref_Home295" },
        {
          vh: "1",
          cameraMove: "2",
          cameraLayer: "camera",
          privateRoute: "about",
          view: "$ref_About858",
        },
        { vh: "10", route: "work", view: "$work" },
        {
          vh: "2",
          cameraMove: "6",
          cameraLayer: "camera",
          privateRoute: "tree",
          view: "$ref_TreeScene972",
        },
        {
          vh: "1.2",
          cameraMove: "4",
          cameraLayer: "camera",
          privateRoute: "contact",
          view: "$ref_CleanRoom170",
        },
        { vh: "4", cameraMove: "20", privateRoute: "footer", view: "$ref_Footer325" },
      ]),
      _this.initClass(StateInitializer, MusicPlayerDOM, "music", void 0, { init: "hasMusic" }),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
