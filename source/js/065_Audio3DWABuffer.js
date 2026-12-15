Class(function Audio3DWABuffer() {
  Inherit(this, Audio3DBase);
  const _this = this;
  var _context,
    _buffer,
    _stream,
    _gain,
    _panner,
    _analyser,
    _filter,
    _delay,
    _convolver,
    _position,
    _frequency,
    _convolution,
    _options = {},
    _settings = { playing: !1, loaded: !1, loading: !1 },
    _currentTime = 0;
  function loop() {
    _context &&
      ((_position = _context.listener.forwardX
        ? _this.audioPosition().sub(_this.listenerPosition())
        : _this.audioPosition()),
      _panner.setPosition(_position.x, _position.y, _position.z));
  }
  function initContext() {
    ((_context = Audio3DWA.audioContext()),
      (_gain = _context.createGain ? _context.createGain() : _context.createGainNode()),
      (_panner = _context.createPanner()),
      ((_filter = _context.createBiquadFilter()).type = "lowshelf"),
      (_filter.frequency.value = 0),
      (_filter.gain.value = 1),
      (_analyser = _context.createAnalyser()),
      ((_delay = _context.createDelay(10)).delayTime.value = 0),
      (_analyser.fftSize = 32),
      (_frequency = new Uint8Array(_analyser.frequencyBinCount)),
      _analyser.connect(_context.destination),
      _delay.connect(_analyser),
      _filter.connect(_delay),
      _convolver
        ? (_convolver.connect(_filter), _gain.connect(_convolver))
        : _gain.connect(_filter),
      _panner.connect(_gain));
  }
  function initOptions() {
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
  }
  function destroyBuffer() {
    if (_buffer && _stream) {
      _settings.loaded = !1;
      try {
        (_stream.disconnect(_panner),
          _convolver
            ? (_convolver.disconnect(_filter), _gain.disconnect(_convolver))
            : _gain.disconnect(_filter),
          _analyser.disconnect(_context.destination),
          _buffer.stop(),
          (_buffer = null),
          Audio3DWA.unloadBuffer(_settings.src));
      } catch (e) {}
    }
  }
  async function createStream() {
    _stream ||
      (((_stream = _context.createBufferSource()).buffer = _buffer.buffer),
      (_stream.loop = _options.loop),
      (_stream.playbackRate = _options.playbackRate),
      (_stream.onended = (_) => {
        _this &&
          _this.stop &&
          (_this.stop(),
          _this.events.fire(Events.END),
          _options.selfDestruct && _this.parent.destroy());
      }),
      (_this.volume = _this.volume),
      (_this.rolloff = _this.rolloff),
      (_this.muted = _this.muted),
      _stream.connect(_panner),
      _settings.loadingPlay && _stream.start(0, _currentTime));
  }
  function destroyStream() {
    if (_stream) {
      try {
        (_stream.disconnect(_panner), _stream.stop());
      } catch (e) {}
      _stream = null;
    }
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
      (_panner = null),
      (_analyser = null),
      (_delay = null),
      (_frequency = null),
      (_filter = null),
      initContext(),
      initOptions(),
      _convolution && _this.convolve(_convolution),
      (_options.autoplay || _settings.autoplay) && _this.play());
  }
  (!(async function () {
    (initContext(),
      initOptions(),
      (function addListeners() {
        (_this.events.sub(GlobalAudio3D, Events.UPDATE, update),
          _this.events.sub(GlobalAudio3D, Events.READY, ready));
      })());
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
    this.get("frequency", (_) =>
      _analyser ? (_analyser.getByteFrequencyData(_frequency), _frequency) : [],
    ),
    this.get("activity", (_) =>
      _analyser
        ? (_analyser.getByteFrequencyData(_frequency),
          Math.clamp(_frequency.slice(3, 13).reduce((n1, n2) => n1 + n2, 0) / 2560, 0, 1))
        : 0,
    ),
    this.get("playing", (_) => _settings.playing),
    this.set("rolloff", (r) => {
      ((_options.rolloff = r), _panner && (_panner.rolloffFactor = r));
    }),
    this.get("rolloff", (_) => _options.rolloff),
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
    this.get("filter", (_) => _filter),
    this.get("delay", (_) => _delay),
    this.get("panner", (_) => _panner),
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
            (_this.volume = _options.volume),
            _this.startRender(loop))));
    }),
    (this.pause = function () {
      ((_settings.autoplay = !1),
        _stream &&
          GlobalAudio3D.initialized &&
          _settings.src &&
          _settings.loaded &&
          _settings.playing &&
          ((_currentTime = _context.currentTime),
          destroyStream(),
          (_settings.loadingPlay = !1),
          (_settings.playing = !1),
          _this.stopRender(loop)));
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
          (_settings.playing = !1),
          _this.stopRender(loop)));
    }),
    (this.seek = function (time) {
      if (_settings.src) {
        _settings.loadingPlay = !1;
        var wasPlaying = _settings.playing;
        (_this.stop(), (_currentTime = time), wasPlaying && _this.play());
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
          _options.autoplay || _settings.loadingPlay || destroyStream(),
          _this.events.fire(Events.LOADED),
          (_settings.loadingPlay = !1),
          (_settings.loading = !1),
          (_settings.loaded = !0)));
    }),
    (this.unload = function () {
      _settings.src && _settings.loaded && (_this.stop(), destroyBuffer());
    }),
    (this.convolve = async function (src) {
      if (((_convolution = src), !1 === src))
        return void (
          _convolver &&
          (_convolver.disconnect(),
          _gain.disconnect(),
          _gain.connect(_filter),
          (_convolver = null))
        );
      let buffer = await Audio3DWA.loadBuffer(src);
      (_convolver ||
        ((_convolver = _context.createConvolver()),
        _gain.disconnect(),
        _convolver.connect(_filter),
        _gain.connect(_convolver)),
        (_convolver.buffer = buffer));
    }));
}),
