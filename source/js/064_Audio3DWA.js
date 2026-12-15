Class(function Audio3DWA() {
  Inherit(this, Component);
  const _this = this,
    _silence = require("Audio3DSilence");
  var _context,
    _orientation,
    _cam,
    _pool,
    _streams = {},
    _buffers = {};
  function loop() {
    (_cam = _this.getCamera()) &&
      _cam.getWorldQuaternion &&
      _context &&
      _context.listener &&
      (_orientation.set(0, 0, -1).applyQuaternion(_cam.getWorldQuaternion()),
      _context.listener.forwardX
        ? (_context.listener.forwardX.setValueAtTime(_orientation.x, _context.currentTime),
          _context.listener.forwardY.setValueAtTime(_orientation.y, _context.currentTime),
          _context.listener.forwardZ.setValueAtTime(_orientation.z, _context.currentTime),
          _context.listener.upX.setValueAtTime(_cam.up.x, _context.currentTime),
          _context.listener.upY.setValueAtTime(_cam.up.y, _context.currentTime),
          _context.listener.upZ.setValueAtTime(_cam.up.z, _context.currentTime))
        : (_context.listener.setOrientation &&
            _context.listener.setOrientation(
              _orientation.x || 0,
              _orientation.y || 0,
              _orientation.z || 0,
              _cam.up.x || 0,
              _cam.up.y || 0,
              _cam.up.z || 0,
            ),
          _context.listener.setPosition &&
            _context.listener.setPosition(
              _cam.position.x || 0,
              _cam.position.y || 0,
              _cam.position.z || 0,
            ),
          _context.listener.setVelocity && _context.listener.setVelocity(0, 0, 0)));
  }
  function createAudioElement() {
    let audio;
    return (
      GlobalAudio3D.fallback
        ? ((audio = document.createElement("audio")),
          (audio.style.visibility = "hidden"),
          document.body.appendChild(audio),
          (audio.source = document.createElement("source")),
          audio.appendChild(audio.source),
          audio.setAttribute("controls", ""),
          audio.source.setAttribute("src", _silence),
          audio.source.setAttribute("type", "audio/mp3"),
          audio.play())
        : ((audio = new Audio()), (audio.src = _silence), audio.play().catch((e) => {})),
      audio
    );
  }
  function handleContextStateChange() {
    _this.suspended !== _this.flag("interactHandlerActive") &&
      (_this.suspended
        ? (Device.mobile
            ? _this.events.sub(Mouse.input, Interaction.CLICK, _this.resume)
            : document.addEventListener("mouseup", _this.resume, { passive: !1 }),
          _this.flag("interactHandlerActive", !0))
        : (Device.mobile
            ? _this.events.unsub(Mouse.input, Interaction.CLICK, _this.resume)
            : document.removeEventListener("mouseup", _this.resume, { passive: !1 }),
          _this.flag("interactHandlerActive", !1)));
  }
  ((this.createPool = function (n = 10) {
    ((_pool = _this.initClass(ObjectPool, createAudioElement, n)), _this.flag("init", !0));
  }),
    (this.audioContext = function (refresh) {
      let firstTime = !_context;
      return (
        (_context && !refresh) ||
          (_context &&
            (_context.close(),
            _context.removeEventListener("statechange", handleContextStateChange),
            (_context = null)),
          (_orientation = new Vector3()),
          ((_context = new (window.AudioContext || window.webkitAudioContext)({
            sampleRate: 48e3,
          })).dest = _context.createMediaStreamDestination()),
          _context.addEventListener("statechange", handleContextStateChange),
          Render.start(loop),
          firstTime &&
            (GlobalAudio3D.initialized
              ? _this.suspended && handleContextStateChange()
              : GlobalAudio3D.interacted.then(_this.resume))),
        _context
      );
    }),
    (this.unloadBuffer = function (url) {
      _buffers[url] && delete _buffers[url];
    }),
    (this.loadBuffer = async function (url) {
      if (!_buffers[url]) {
        _buffers[url] = { loaded: Promise.create(), data: null };
        var response = await fetch(url),
          buffer = await response.arrayBuffer();
        _this.audioContext().decodeAudioData(buffer, (data) => {
          ((_buffers[url].data = data), _buffers[url].loaded.resolve());
        });
      }
      return (await _buffers[url].loaded, _buffers[url].data);
    }),
    (this.unloadStream = function (url) {
      _streams[url] &&
        ((_streams[url].stream.element.src = _silence),
        _streams[url].stream.element.load(),
        _streams[url].count--,
        _pool.put(_streams[url].stream.element),
        0 == _streams[url].count &&
          defer((_) => {
            delete _streams[url];
          }));
    }),
    (this.loadStream = function (url) {
      let isElement = "string" != typeof url && void 0 !== url,
        element = null;
      if (
        (isElement &&
          ((element = url),
          (url = element.src ? element.src : element.srcObject ? element.srcObject.id : "")),
        !_streams[url])
      ) {
        let stream = {};
        ((_streams[url] = { stream: null, count: 0 }),
          isElement
            ? ((stream.element = element),
              element.setAttribute("muted", !0),
              (element.muted = !0))
            : ((stream.element = _this.getElement()),
              (stream.element.crossOrigin = "anonymous"),
              (stream.element.src = url)),
          GlobalAudio3D.fallback
            ? stream.element.setAttribute("src", url)
            : (stream.element.mediaSrc
                ? (stream.source = stream.element.mediaSrc)
                : stream.element.srcObject
                  ? ((stream.source = _this
                      .audioContext()
                      .createMediaStreamSource(stream.element.srcObject)),
                    (new Audio().srcObject = element.srcObject))
                  : (stream.source = _this
                      .audioContext()
                      .createMediaElementSource(stream.element)),
              (stream.element.mediaSrc = stream.source)),
          isElement || stream.element.load(),
          (_streams[url].stream = stream));
      }
      return (_streams[url].count++, _streams[url].stream);
    }),
    (this.getActiveStreamCount = function (stream) {
      for (let key in _streams) if (_streams[key].stream == stream) return _streams[key].count;
      return -1;
    }),
    (this.purge = function () {
      for (let stream in _streams) _this.unloadStream(stream);
      for (let buffer in _buffers) _this.unloadBuffer(buffer);
    }),
    (this.getElement = function () {
      return (_pool || _this.createPool(), _pool.get());
    }),
    (this.putElement = function (audio) {
      ((audio.src = _silence), audio.load(), _pool.put(audio));
    }),
    (this.useCamera = function (camera) {
      _this.CAMERA = camera;
    }),
    (this.getCamera = function () {
      return (_this.CAMERA || (_this.CAMERA = World.CAMERA), _this.CAMERA);
    }),
    this.get(
      "suspended",
      () => !_context || "interrupted" === _context.state || "suspended" === _context.state,
    ),
    (this.resume = async function () {
      (_context || _this.audioContext(), _this.suspended && (await _context.resume()));
    }));
}, "static"),
