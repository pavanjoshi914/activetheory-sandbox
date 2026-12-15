Class(function XRDeviceManager() {
  Inherit(this, Component);
  const _this = this;
  var _session, _promise;
  function getFoveationFeatureName() {
    switch (_this.foveationLevel) {
      case _this.FOVEATION_LEVEL_LOW:
        return "low-fixed-foveation-level";
      case _this.FOVEATION_LEVEL_MEDIUM:
        return "medium-fixed-foveation-level";
      case _this.FOVEATION_LEVEL_HIGH:
      case _this.FOVEATION_LEVEL_HIGH_TOP:
        return "high-fixed-foveation-level";
      default:
        return "no-fixed-foveation";
    }
  }
  ((this.SESSION_START = "xr_start"),
    (this.SESSION_END = "xr_end"),
    (this.CONTROLS_START = "controls_start"),
    (this.HEADSET_IDLE = "headset_idle"),
    (this.HEADSET_RESUME = "headset_resume"),
    (this.FOVEATION_LEVEL_NONE = 0),
    (this.FOVEATION_LEVEL_LOW = 1),
    (this.FOVEATION_LEVEL_MEDIUM = 2),
    (this.FOVEATION_LEVEL_HIGH = 3),
    (this.FOVEATION_LEVEL_HIGH_TOP = 4),
    (this.multiview = !0),
    (this.scaleFactor = 1),
    (this.preallocatedScaleFactors = []),
    (this.features = ["bounded-floor"]),
    (this.reloadWhenSessionEnds = !0),
    (this.mixedReality = !1),
    (this.getVRSession = async function () {
      if (_session) return _session;
      if (_this.flag("disable3D")) return (_this.flag("needNewSession", !0), null);
      let requiredFeatures = ["local-floor"];
      if (_this.multiview) {
        World.RENDERER.extensions.oculusMultiview &&
          (requiredFeatures.push("layers"), (_this.MULTIVIEW = !0));
      }
      let optionalFeatures = [..._this.features, getFoveationFeatureName()],
        sessionType = "immersive-" + (_this.mixedReality && Device.system.xr.ar ? "ar" : "vr");
      return (
        "immersive-vr" == sessionType && _this.mixedReality && (_this.mixedReality = !1),
        (_session = await navigator.xr.requestSession(sessionType, {
          requiredFeatures: requiredFeatures,
          optionalFeatures: optionalFeatures,
        })).addEventListener("end", (_) => {
          ((_session = null),
            _this.flag("needNewSession", !0),
            _this.events.fire(_this.SESSION_END));
        }),
        _session.addEventListener("visibilitychange", (e) => {
          switch (e.session.visibilityState) {
            case "visible":
              _this.events.fire(_this.HEADSET_RESUME);
              break;
            case "visible-blurred":
            case "hidden":
              _this.events.fire(_this.HEADSET_IDLE);
          }
        }),
        _session
      );
    }),
    (this.waitForVRSession = async function () {
      let promise = Promise.create(),
        inter = setInterval((_) => {
          _session && (clearInterval(inter), promise.resolve(_session));
        }, 20);
      return promise;
    }),
    (this.getARSession = async function () {
      return (
        _session ||
        ((_session = await navigator.xr.requestSession("immersive-ar")).addEventListener(
          "end",
          (_) => {
            ((_session = null),
              _this.flag("needNewSession", !0),
              _this.events.fire(_this.SESSION_END));
          },
        ),
        _session.addEventListener("visibilitychange", (e) => {
          switch (e.session.visibilityState) {
            case "visible":
              _this.events.fire(_this.HEADSET_RESUME);
              break;
            case "visible-blurred":
            case "hidden":
              _this.events.fire(_this.HEADSET_IDLE);
          }
        }),
        _session)
      );
    }),
    (this.startSession = function () {
      return (
        _this.isDisabled() && _this.enable3D(),
        _this.flag("needNewSession") &&
          (_this.flag("needNewSession", !1),
          RenderManager.camera.reset?.(),
          RenderManager.renderer.reset?.(),
          (_promise = null)),
        _this.getVRSession(),
        _promise ||
          ((_promise = Promise.create()),
          _this.events.sub(_this.SESSION_START, _promise.resolve),
          _promise)
      );
    }),
    (this.endSession = function () {
      (_this.flag("needNewSession", !0), _this.events.fire(_this.SESSION_END));
      let promise = _session?.end();
      return ((_session = null), promise);
    }),
    (this.waitForEnd = function () {
      let promise = Promise.create();
      return (_this.events.sub(_this.SESSION_END, promise.resolve), promise);
    }),
    (this.disable3D = function () {
      _this.flag("disable3D", !0);
    }),
    (this.enable3D = function () {
      _this.flag("disable3D", !1);
    }),
    (this.isDisabled = function () {
      return _this.flag("disable3D");
    }),
    this.set("targetFramerate", async (value) => {
      (await _promise, _session?.updateTargetFrameRate?.(value));
    }));
}, "static"),
