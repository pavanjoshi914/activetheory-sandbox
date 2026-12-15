Class(function Audio3DFallback() {
  Inherit(this, Audio3DBase);
  const _this = this;
  var _stream,
    _options = {},
    _settings = { playing: !1, loaded: !1, loading: !1 },
    _currentTime = 0;
  function initOptions() {
    ((_options.loop = _options.loop || !1),
      (_options.autoplay = _options.autoplay || !1),
      (_options.volume = void 0 === _options.volume ? 1 : _options.volume),
      (_options.playbackRate = _options.playbackRate || 1),
      (_options.preload = _options.preload || !1),
      (_options.muted = _options.muted || !1),
      (_options.rolloff = _options.rolloff || 1),
      (_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate));
  }
  function update(e) {
    ((_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate),
      (_this.volume = _this.volume),
      (_this.playbackRate = _this.playbackRate));
  }
  function ready() {
    (initOptions(), (_settings.autoplay || _options.autoplay) && _this.play());
  }
  (initOptions(),
    (function addListeners() {
      (_this.events.sub(GlobalAudio3D, Events.UPDATE, update),
        _this.events.sub(GlobalAudio3D, Events.READY, ready));
    })(),
    this.set("src", (src) => {
      (_this.unload(),
        (function destroyStream() {
          _stream && _stream.element && (Audio3DWA.unloadStream(_settings.src), (_stream = null));
        })(),
        (_settings.src = src));
    }),
    this.get("src", (_) => _settings.src),
    this.set(
      "volume",
      (v) => (
        (v = Math.clamp(v, 0, 1)),
        (_options.volume = v),
        _stream &&
          _stream.element &&
          (_stream.element.volume =
            _options.muted || _options.globalMuted ? 0 : v * Math.clamp(_options.globalVolume)),
        _options.volume
      ),
    ),
    this.get("volume", (_) => _options.volume),
    this.set(
      "loop",
      (l) => ((l = !!l), _stream && (_stream.element.loop = l), (_options.loop = l)),
    ),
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
    this.get("frequency", (_) => 0),
    this.get("activity", (_) => 0),
    this.get("playing", (_) => _settings.playing),
    this.set("rolloff", (r) => {}),
    this.get("rolloff", (_) => 0),
    this.get("loaded", (_) => !0),
    this.get("duration", (_) => (_stream ? _stream.element.duration : 0)),
    this.get("currentTime", (_) => (_stream ? _stream.element.currentTime : 0)),
    this.set("currentTime", (t) => {
      _this.seek(t);
    }),
    this.get("progress", (_) => _this.currentTime / _this.duration),
    this.set("playbackRate", (v) => {
      ((_options.playbackRate = v),
        _stream &&
          _stream.element &&
          (_stream.element.playbackRate = v * _options.globalPlaybackRate));
    }),
    this.get("playbackRate", (_) => _options.playbackRate),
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
    (this.play = function () {
      if (
        ((_settings.autoplay = !0),
        _settings.src &&
          GlobalAudio3D.initialized &&
          ((function createStream() {
            _stream ||
              (((_stream = Audio3DWA.loadStream(_settings.src)).element.onended = (_) => {
                (_this.unload(), _this.events.fire(Events.END));
              }),
              (_this.loop = _this.loop),
              (_this.volume = _this.volume),
              (_this.rolloff = _this.rolloff),
              (_this.muted = _this.muted),
              (_options.autoplay || _settings.autoplay) && _this.play());
          })(),
          !0 !== _settings.playing &&
            ((_settings.playing = !0), (_this.volume = _options.volume), _stream)))
      ) {
        ((_stream.element.playbackRate = _options.playbackRate), _stream.element.play());
        try {
          _stream.element.currentTime = _currentTime;
        } catch (e) {}
      }
    }),
    (this.pause = function () {
      if (
        ((_settings.autoplay = !1),
        _stream && GlobalAudio3D.initialized && _settings.src && _settings.playing)
      ) {
        try {
          _currentTime = _stream.element.currentTime;
        } catch (e) {}
        (_stream.element.pause(), (_settings.playing = !1));
      }
    }),
    (this.stop = function () {
      if (
        ((_settings.autoplay = !1),
        _settings.src &&
          GlobalAudio3D.initialized &&
          ((_currentTime = 0),
          (_settings.playing = !1),
          _stream && _stream.element && _stream.element.stop))
      ) {
        _stream.element.stop();
        try {
          _stream.element.currentTime = 0;
        } catch (e) {}
      }
    }),
    (this.seek = function (time) {
      if (_settings.src && ((_currentTime = time), _stream && _stream.element))
        try {
          _stream.element.currentTime = time;
        } catch (e) {}
    }),
    (this.load = function () {
      return !0;
    }),
    (this.unload = function () {
      ((_settings.autoplay = !1), _stream && _settings.src && _this.stop());
    }),
    (this.convolve = function (src) {}));
}),
