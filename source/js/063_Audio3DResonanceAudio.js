Class(function Audio3DResonanceAudio() {
  Inherit(this, Audio3DBase);
  const _this = this;
  var _stream,
    _options = {},
    _settings = { playing: !1, loaded: !1, loading: !1 },
    _orientation = new Vector3(),
    _currentTime = 0;
  function loop() {
    let pos;
    if (((pos = _this.audioPosition()), pos && _stream)) {
      _stream.source.setPosition(pos.x, pos.y, pos.z);
      let euler = _this.audioOrientationInverse();
      (_orientation.set(0, 0, -1).applyEuler(euler),
        _stream.source.setOrientation(
          _orientation.x || 0,
          _orientation.y || 0,
          _orientation.z || 0,
          _this.group.up.x || 0,
          _this.group.up.y || 0,
          _this.group.up.z || 0,
        ));
    }
  }
  function update(e) {
    ((_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate),
      (_this.volume = _this.volume),
      (_this.gain = _this.gain),
      (_this.playbackRate = _this.playbackRate));
  }
  function handleEnded() {
    (_this.unload(), _this.events.fire(Events.END));
  }
  (!(async function () {
    (Audio3DResonance.initialized || (await Audio3DResonance.resonance()),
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
          (_options.globalPlaybackRate = GlobalAudio3D.playbackRate),
          (_options.gain =
            "number" == typeof _options.gain
              ? _options.gain
              : ResonanceAudio.Utils.DEFAULT_SOURCE_GAIN),
          (_options.sourceWidth =
            "number" == typeof _options.sourceWidth
              ? _options.sourceWidth
              : ResonanceAudio.Utils.DEFAULT_SOURCE_WIDTH),
          (_options.directivitySharpness =
            "number" == typeof _options.directivitySharpness
              ? _options.directivitySharpness
              : ResonanceAudio.Utils.DEFAULT_DIRECTIVITY_SHARPNESS),
          (_options.directivityAlpha =
            "number" == typeof _options.directivityAlpha
              ? _options.directivityAlpha
              : ResonanceAudio.Utils.DEFAULT_DIRECTIVITY_ALPHA));
      })(),
      (function addListeners() {
        _this.events.sub(GlobalAudio3D, Events.UPDATE, update);
      })());
  })(),
    this.set("src", (src) => {
      (_this.stop(),
        (_settings.src = src),
        defer((_) => {
          if (_options.autoplay) return _this.play();
          (_options.preload && _this.load(),
            (_this.volume = _this.volume),
            (_this.gain = _this.gain));
        }));
    }),
    this.get("src", (_) => _settings.src),
    this.get("selfDestruct", (_) => _options.selfDestruct),
    this.set("selfDestruct", (d) => {
      _options.selfDestruct = d;
    }),
    this.set(
      "volume",
      (v) => (
        (_options.volume = v),
        _stream &&
          (_stream.element.volume =
            _options.muted || _options.globalMuted ? 0 : v * Math.clamp(_options.globalVolume)),
        _options.volume
      ),
    ),
    this.get("volume", (_) => _options.volume),
    this.get("gain", () => _options.gain),
    this.set("gain", (v) => {
      ((_options.gain = v),
        _stream && _stream.source.setGain(_options.gain * Math.max(1, _options.globalVolume)));
    }),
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
    this.get("duration", (_) => (_stream ? _stream.element.duration : 0)),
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
      _options.playbackRate = v;
    }),
    this.get("playbackRate", (_) => _options.playbackRate),
    this.get("sourceWidth", () => _options.sourceWidth),
    this.set("sourceWidth", (v) => {
      ((_options.sourceWidth = v),
        _stream && _stream.source.setSourceWidth(_options.sourceWidth));
    }),
    this.get("directivitySharpness", () => _options.directivitySharpness),
    this.set("directivitySharpness", (v) => {
      ((_options.directivitySharpness = v),
        _stream &&
          _stream.source.setDirectivityPattern(
            _options.directivityAlpha,
            _options.directivitySharpness,
          ));
    }),
    this.get("directivityAlpha", () => _options.directivityAlpha),
    this.set("directivityAlpha", (v) => {
      ((_options.directivityAlpha = v),
        _stream &&
          _stream.source.setDirectivityPattern(
            _options.directivityAlpha,
            _options.directivitySharpness,
          ));
    }),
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
            (_stream.element.currentTime = _currentTime),
            _stream.element.play())));
    }),
    (this.pause = function () {
      ((_settings.autoplay = !1),
        _settings.src &&
          _settings.loaded &&
          _settings.playing &&
          ((_settings.loadingPlay = !1),
          (_settings.playing = !1),
          _stream && _stream.element.pause(),
          _this.stopRender(loop)));
    }),
    (this.stop = function () {
      ((_settings.autoplay = !1),
        _settings.loaded &&
          ((_currentTime = 0),
          _stream && (_stream.element.pause(), (_stream.element.currentTime = 0)),
          (_settings.playing = !1),
          _this.stopRender(loop)));
    }),
    (this.seek = function (time) {
      if (_settings.src) {
        _settings.loadingPlay = !1;
        var wasPlaying = _settings.playing;
        ((_currentTime = time),
          _stream && (_stream.element.seek(_currentTime), wasPlaying && _stream.element.play()));
      }
    }),
    (this.load = async function () {
      _settings.src &&
        (_settings.loading ||
          _settings.loaded ||
          ((_settings.loading = !0),
          (_this.ready = await (async function createBuffer() {
            let promise = Promise.create(),
              url = _settings.src;
            return (
              (_stream = await Audio3DResonance.createAudioInput(url)).element.addEventListener(
                "ended",
                handleEnded,
              ),
              (_this.loop = _this.loop),
              (_this.volume = _this.volume),
              (_this.rolloff = _this.rolloff),
              (_this.muted = _this.muted),
              (_this.gain = _this.gain),
              (_this.sourceWidth = _this.sourceWidth),
              (_this.directivitySharpness = _this.directivitySharpness),
              (_this.directivityAlpha = _this.directivityAlpha),
              (_stream.element.currentTime = _currentTime),
              (_stream.element.volume = _this.volume),
              (_stream.element.onloadeddata = promise.resolve),
              _stream.element.load(),
              (_options.autoplay || _settings.autoplay) && _this.play(),
              promise
            );
          })()),
          _this.events.fire(Events.LOADED),
          (_settings.loadingPlay = !1),
          (_settings.loading = !1),
          (_settings.loaded = !0)));
    }),
    (this.unload = function () {
      _settings.src &&
        _settings.loaded &&
        (_this.stop(),
        (function destroyStream() {
          _stream &&
            ((_settings.loaded = !1),
            _stream.element.removeEventListener("ended", handleEnded),
            Audio3DResonance.unloadStream(_stream),
            (_stream = null));
        })());
    }));
}),
