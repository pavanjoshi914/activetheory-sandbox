Class(function GlobalAudio3D() {
  Inherit(this, Component);
  const _this = this;
  var _volume = 1,
    _muted = !1,
    _blurs = !0,
    _playbackRate = 1,
    _poolSize = 1,
    _interacted = Promise.create(),
    _labelStates = {};
  function initInteraction(e) {
    _this.initialized ||
      (e && e.preventDefault && e.preventDefault(),
      document.removeEventListener(Device.mobile ? "touchend" : "mouseup", initInteraction, {
        passive: !1,
      }),
      "undefined" != typeof XRDeviceManager &&
        _this.events.unsub(XRDeviceManager.SESSION_START, initInteraction),
      Audio3DWA.createPool(_poolSize),
      (_this.initialized = !0),
      _this.events.fire(Events.READY),
      _interacted.resolve());
  }
  ((this.native = !1),
    (this.TRANSPARENT = 0),
    (this.ACOUSTIC_CEILING_TILES = 1),
    (this.BRICK_BARE = 2),
    (this.BRICK_PAINTED = 3),
    (this.CONCRETE_BLOCK_COARSE = 4),
    (this.CONCRETE_BLOCK_PAINTED = 5),
    (this.CURTAIN_HEAVY = 6),
    (this.FIBER_GLASS_INSULATION = 7),
    (this.GLASS_THICK = 8),
    (this.GLASS_THIN = 9),
    (this.GRASS = 10),
    (this.LINOLEUM_ON_CONCRETE = 11),
    (this.MARBLE = 12),
    (this.METAL = 13),
    (this.PARQUET_ON_CONCRETE = 14),
    (this.PLASTER_ROUGH = 15),
    (this.PLASTER_SMOOTH = 16),
    (this.PLYWOOD_PANEL = 17),
    (this.POLISHED_CONCRETE_OR_TILE = 18),
    (this.SHEET_ROCK = 19),
    (this.WATER_OR_ICE_SURFACE = 20),
    (this.WOOD_CEILING = 21),
    (this.WOOD_PANEL = 22),
    (this.LOW = 0),
    (this.MED = 1),
    (this.HIGH = 2),
    (this.RESONANCE_AUDIO = "resonance_audio"),
    (this.quality = this.HIGH),
    (async function () {
      (await defer(),
        window.AURA &&
          (function initNative() {
            ((_this.native = !0), !window._al || Audio3DAL.init());
            ((_this.initialized = !0), _interacted.resolve());
          })(),
        (function initDebug() {
          Hydra.LOCAL &&
            Utils.query("audioDebug") &&
            (AudioNode.prototype.connect =
              ((func = AudioNode.prototype.connect),
              function () {
                var target = arguments[0];
                return (
                  (this.outputs || (this.outputs = [])).push(arguments[0]),
                  (target.inputs || (target.inputs = [])).push(this),
                  func.apply(this, arguments)
                );
              }));
          var func;
        })());
    })(),
    this.set("volume", (v) => {
      ((_volume = v), _this.events.fire(Events.UPDATE, { volume: _volume }));
    }),
    this.get("volume", (_) => _volume),
    this.set("muted", (v) => {
      ((_muted = v), _this.events.fire(Events.UPDATE, { muted: _muted }));
    }),
    this.get("muted", (_) => _muted),
    this.set("blurs", (v) => {
      ((_blurs = v), _this.events.fire(Events.UPDATE, { blurs: _blurs }));
    }),
    this.get("blurs", (_) => _blurs),
    this.set("playbackRate", (v) => {
      ((_playbackRate = v), _this.events.fire(Events.UPDATE, { playbackRate: _playbackRate }));
    }),
    this.get("playbackRate", (_) => _playbackRate),
    this.get("pool", (_) => _poolSize),
    this.set("pool", (n) => {
      _poolSize = n;
    }),
    this.get("interacted", (_) => _interacted),
    this.get("fallback", (_) => !1),
    (this.setup = function (type = "default") {
      (Utils.query("muted") && Hydra.LOCAL && (_muted = !0),
        Device.mobile
          ? _this.events.sub(Mouse.input, Interaction.CLICK, initInteraction)
          : document.addEventListener(Device.mobile ? "touchend" : "mouseup", initInteraction, {
              passive: !1,
            }),
        "undefined" != typeof XRDeviceManager &&
          _this.events.sub(XRDeviceManager.SESSION_START, initInteraction),
        "resonance_audio" != type ||
          _this.native ||
          _this.fallback ||
          ((_this.resonanceAudio = !0),
          AssetLoader.loadAssets(["assets/js/lib/_resonance/resonance-audio.min.js"])));
    }),
    (this.ready = function () {
      return _this.wait(_this, "initialized");
    }),
    (this.enableRoom = function (bool) {
      window.GVRAudio && GVRAudio.enableRoom(bool);
    }),
    (this.setRoomProperties = function (x, y, z, wall, ceiling, floor) {
      window.GVRAudio && GVRAudio.setRoomProperties(x, y, z, wall, ceiling, floor);
    }),
    (this.setRoomReverbAdjustments = function (gain, time, brightness) {
      window.GVRAudio && GVRAudio.setRoomReverbAdjustments(gain, time, brightness);
    }),
    (this.muteLabel = function (label) {
      _this.getLabelState(label).set("mute", !0);
    }),
    (this.unmuteLabel = function (label) {
      _this.getLabelState(label).set("mute", !1);
    }),
    (this.getLabelState = function (label) {
      return (
        _labelStates[label] || (_labelStates[label] = AppState.createLocal()),
        _labelStates[label]
      );
    }));
}, "static"),
