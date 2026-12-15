Class(function Audio3DNBuffer(_backingType) {
  Inherit(this, Audio3DBase);
  const _this = this;
  var _backing,
    _options = {},
    _settings = { playing: !1, loaded: !1, loading: !1 },
    _currentTime = 0;
  function loop() {
    let pos, orientation;
    switch (_backingType) {
      case "AVF":
        ((pos = _this.audioPositionInverse()), (orientation = _this.audioOrientationInverse()));
        break;
      case "GVR":
        pos = _this.audioPosition();
    }
    pos &&
      _backing &&
      (_backing.setPos(pos.x, pos.y, pos.z),
      orientation &&
        _backing.setOrientation(
          orientation.x || 0,
          orientation.y || 0,
          orientation.z || 0,
          0,
          1,
          0,
        ));
  }
  function update(e) {
    ((_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate),
      (_this.volume = _this.volume),
      (_this.playbackRate = _this.playbackRate));
  }
  (Audio3DN.audioContext(),
    (function initOptions() {
      ((_options.loop = _options.loop || !1),
        (_options.autoplay = _options.autoplay || !1),
        (_options.volume = void 0 === _options.volume ? 1 : _options.volume),
        (_options.playbackRate = _options.playbackRate || 1),
        (_options.preload = _options.preload || !1),
        (_options.muted = _options.muted || !1),
        (_options.rolloff = _options.rolloff || 1),
        (_options.selfDestruct = _options.selfDestruct || !1),
        (_options.globalMuted = GlobalAudio3D.muted),
        (_options.globalVolume = GlobalAudio3D.volume),
        (_options.globalPlaybackRate = GlobalAudio3D.playbackRate));
    })(),
    (function addListeners() {
      _this.events.sub(GlobalAudio3D, Events.UPDATE, update);
    })(),
    this.set("src", (src) => {
      (_this.stop(),
        (_settings.src = src),
        defer((_) => {
          if (_options.autoplay) return _this.play();
          (_options.preload && _this.load(), (_this.volume = _options.volume));
        }));
    }),
    this.get("src", (_) => _settings.src),
    this.get("selfDestruct", (_) => _options.selfDestruct),
    this.set("selfDestruct", (d) => {
      _options.selfDestruct = d;
    }),
    this.set(
      "volume",
      (v) => ((_options.volume = v), _backing && _backing.volume(v), _options.volume),
    ),
    this.get("volume", (_) => _options.volume),
    this.set("loop", (l) => ((l = !!l), _backing && _backing.loop(l), (_options.loop = l))),
    this.get("loop", (_) => _options.loop),
    this.set("autoplay", (autoplay) => {
      _options.autoplay = autoplay;
    }),
    this.get("autoplay", (_) => _options.autoplay),
    this.set("preload", (preload) => {
      _options.preload = preload;
    }),
    this.get("preload", (_) => _options.preload),
    this.get("ready", (_) => _this.ready),
    this.get("frequency", (_) => []),
    this.get("activity", (_) => 0),
    this.get("playing", (_) => _settings.playing),
    this.set("rolloff", (r) => {
      _options.rolloff = r;
    }),
    this.get("rolloff", (_) => _options.rolloff),
    this.get("loaded", (_) => _settings.loaded),
    this.get("currentTime", (_) => _currentTime),
    this.set("currentTime", (t) => {
      _this.seek(t);
    }),
    this.get("duration", (_) => 0),
    this.get("progress", (_) => _this.currentTime / _this.duration),
    this.get("visibilityMuted", (_) => _options.muted),
    this.set("visibilityMuted", (muted) => {
      (!0 === muted
        ? (_options.muteState = _options.muted)
        : void 0 !== _options.muteState &&
          ((muted = _options.muteState), delete _options.muteState),
        _options.muted !== muted && ((_options.muted = muted), (_this.volume = _this.volume)));
    }),
    this.get("muted", (_) => _options.muted),
    this.set("muted", (muted) => {
      ((_options.muted = muted), (_this.volume = _this.volume));
    }),
    this.set("playbackRate", (v) => {
      ((_options.playbackRate = v), _backing && _backing.setRate(v));
    }),
    this.get("playbackRate", (_) => _options.playbackRate),
    (this.play = async function () {
      ((_settings.autoplay = !0),
        _settings.src &&
          ((_settings.loadingPlay = !0),
          _settings.loading ||
            _settings.playing ||
            (_settings.loaded || (await _this.load()),
            (_settings.playing = !0),
            (_this.volume = _options.volume),
            (_this.playbackRate = _options.playbackRate),
            _this.startRender(loop),
            _backing.seek(_currentTime),
            _backing.play(_options.loop))));
    }),
    (this.pause = function () {
      ((_settings.autoplay = !1),
        _settings.src &&
          _settings.loaded &&
          _settings.playing &&
          ((_settings.loadingPlay = !1),
          (_settings.playing = !1),
          _backing && _backing.pause(),
          _this.stopRender(loop)));
    }),
    (this.stop = function () {
      ((_settings.autoplay = !1),
        _settings.loaded &&
          ((_currentTime = 0),
          _backing && _backing.stop(),
          (_settings.playing = !1),
          _this.stopRender(loop)));
    }),
    (this.seek = function (time) {
      if (_settings.src) {
        _settings.loadingPlay = !1;
        var wasPlaying = _settings.playing;
        ((_currentTime = time),
          _backing && (_backing.seek(_currentTime), wasPlaying && _backing.play()));
      }
    }),
    (this.load = async function () {
      _settings.src &&
        (_settings.loading ||
          _settings.loaded ||
          ((_settings.loading = !0),
          (_this.ready = await (function createBuffer() {
            let promise = Promise.create(),
              url = _settings.src;
            switch ((url.includes("http") || (url = AURA.rootPath + url), _backingType)) {
              case "AVF":
                _backing = AVFSound.create(url);
                break;
              case "MP":
                _backing = new MPAudio(url);
                break;
              case "GVR":
                _backing = new GVRAudio(url);
            }
            return (
              (_backing.onComplete = (_) => {
                (_this.events.fire(Events.END), _options.selfDestruct && _this.parent.destroy());
              }),
              (_backing.onUpdate = (t) => {
                _currentTime = t;
              }),
              (_backing.onReady = promise.resolve),
              promise
            );
          })()),
          _this.events.fire(Events.LOADED),
          (_settings.loadingPlay = !1),
          (_settings.loading = !1),
          (_settings.loaded = !0)));
    }),
    (this.unload = function () {
      _settings.src && _settings.loaded && (_this.stop(), _backing.destroy());
    }),
    (this.convolve = async function (src) {}));
}),
