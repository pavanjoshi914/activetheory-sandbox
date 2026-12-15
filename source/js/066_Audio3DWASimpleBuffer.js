Class(function Audio3DWASimpleBuffer() {
  Inherit(this, Audio3DBase);
  const _this = this;
  var _context,
    _buffer,
    _stream,
    _gain,
    _filter,
    _options = {},
    _settings = { playing: !1, loaded: !1, loading: !1 },
    _currentTime = 0;
  function initContext() {
    ((_context = Audio3DWA.audioContext()),
      ((_filter = _context.createBiquadFilter()).type = "lowpass"),
      (_filter.fValue = 16e3),
      (_filter.frequency.value = 16e3),
      _filter.connect(_context.destination),
      (_gain = _context.createGain ? _context.createGain() : _context.createGainNode()).connect(
        _filter,
      ));
  }
  function initOptions() {
    ((_options.loop = _options.loop || !1),
      (_options.autoplay = _options.autoplay || !1),
      (_options.volume = void 0 === _options.volume ? 1 : _options.volume),
      (_options.playbackRate = _options.playbackRate || 1),
      (_options.preload = _options.preload || !1),
      (_options.muted = _options.muted || !1),
      (_options.selfDestruct = _options.selfDestruct || !1),
      (_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate));
  }
  function destroyBuffer() {
    _buffer &&
      _stream &&
      ((_settings.loaded = !1),
      _stream.disconnect(_gain),
      _gain.disconnect(_filter),
      _filter.disconnect(_context.destination),
      _buffer.stop(),
      (_buffer = null),
      Audio3DWA.unloadBuffer(_settings.src));
  }
  async function createStream() {
    _stream ||
      (((_stream = _context.createBufferSource()).buffer = _buffer.buffer),
      (_stream.loop = _options.loop),
      (_stream.playbackRate = _options.playbackRate),
      (_stream.onended = (_) => {
        (_this.stop(), _options.selfDestruct && _this.parent.destroy());
      }),
      (_this.volume = _this.volume),
      (_this.rolloff = _this.rolloff),
      (_this.muted = _this.muted),
      _stream.connect(_gain),
      _settings.loadingPlay && _stream.start(0, _currentTime));
  }
  function destroyStream(fromPause = !1) {
    if (_stream) {
      _stream.disconnect(_gain);
      try {
        (_stream.stop(), fromPause || _this.events.fire(Events.END));
      } catch (e) {}
      _stream = null;
    }
  }
  function muffle({ isMuffled: isMuffled }) {
    const logLerp = (a, b, t) => Math.exp((1 - t) * Math.log(a) + t * Math.log(b));
    let obj = { value: 0 };
    tween(obj, { value: 1 }, 500, "linear").onUpdate((_) => {
      ((_filter.fValue = logLerp(500, 16e3, isMuffled ? 1 - obj.value : obj.value)),
        (_filter.frequency.value = logLerp(500, 16e3, isMuffled ? 1 - obj.value : obj.value)));
    });
  }
  function update(e) {
    ((_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate),
      (_this.volume = _this.volume),
      (_this.playbackRate = _this.playbackRate));
  }
  function ready() {
    (destroyBuffer(),
      destroyStream(),
      (_context = null),
      (_gain = null),
      initContext(),
      initOptions(),
      (_options.autoplay || _settings.autoplay) && _this.play());
  }
  (initContext(),
    initOptions(),
    (function addListeners() {
      (_this.events.sub(GlobalAudio3D, Events.UPDATE, update),
        _this.events.sub(GlobalAudio3D, Events.READY, ready),
        _this.events.sub(GlobalAudio3D, Events.MESSAGE, muffle));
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
      (v) => (
        (_options.volume = v),
        _gain &&
          (_gain.gain.value =
            _options.muted || _options.globalMuted ? 0 : v * _options.globalVolume),
        _options.volume
      ),
    ),
    this.get("volume", (_) => _options.volume),
    this.set("loop", (l) => ((l = !!l), _stream && (_stream.loop = l), (_options.loop = l))),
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
    this.get("playing", (_) => _settings.playing),
    this.get("loaded", (_) => _settings.loaded),
    this.get("currentTime", (_) =>
      _context && _buffer ? _context.currentTime % _buffer.buffer.duration : 0,
    ),
    this.set("currentTime", (t) => {
      _this.seek(t);
    }),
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
      ((_options.playbackRate = v),
        _stream && (_stream.playbackRate.value = v * _options.globalPlaybackRate));
    }),
    this.get("playbackRate", (_) => _options.playbackRate),
    this.get("duration", (_) => (_buffer ? _buffer.buffer.duration : 0)),
    this.get("progress", (_) => _this.currentTime / _this.duration),
    this.get("context", (_) => _context),
    this.get("stream", (_) => _stream),
    this.get("buffer", (_) => _buffer),
    (this.play = async function () {
      ((_settings.autoplay = !0),
        _settings.src &&
          GlobalAudio3D.initialized &&
          ((_settings.loadingPlay = !0),
          _stream ||
            _settings.loading ||
            _settings.playing ||
            (_settings.loaded || (await _this.load()),
            await createStream(),
            (_settings.playing = !0),
            (_this.volume = _options.volume))));
    }),
    (this.pause = function () {
      ((_settings.autoplay = !1),
        _stream &&
          GlobalAudio3D.initialized &&
          _settings.src &&
          _settings.loaded &&
          _settings.playing &&
          ((_currentTime = _context.currentTime),
          destroyStream(!0),
          (_settings.loadingPlay = !1),
          (_settings.playing = !1)));
    }),
    (this.stop = function () {
      ((_settings.autoplay = !1),
        _settings.src &&
          GlobalAudio3D.initialized &&
          _settings.loaded &&
          ((_currentTime = 0),
          destroyStream(),
          (_settings.loading = !1),
          (_settings.loaded = !1),
          (_settings.loadingPlay = !1),
          (_settings.playing = !1)));
    }),
    (this.seek = function (time) {
      if (_settings.src) {
        _settings.loadingPlay = !1;
        var wasPlaying = _settings.playing;
        (_stream && (_stream.onended = null),
          _this.stop(),
          (_currentTime = time),
          wasPlaying && _this.play());
      }
    }),
    (this.load = async function () {
      _settings.src &&
        (_settings.loading ||
          _settings.loaded ||
          ((_settings.loading = !0),
          (_this.ready = await (async function createBuffer() {
            (((_buffer = _context.createBufferSource()).buffer = await Audio3DWA.loadBuffer(
              _settings.src,
            )),
              (_settings.loaded = !0));
          })()),
          await createStream(),
          _options.autoplay ||
            _settings.loadingPlay ||
            ((_stream.onended = null), destroyStream()),
          _this.events.fire(Events.LOADED),
          (_settings.loadingPlay = !1),
          (_settings.loading = !1),
          (_settings.loaded = !0)));
    }),
    (this.unload = function () {
      _settings.src && _settings.loaded && (_this.stop(), destroyBuffer());
    }),
    (this.convolve = async function (src) {}));
}),
