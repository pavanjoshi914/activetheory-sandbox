Class(function Audio3DWAStream() {
  Inherit(this, Audio3DBase);
  const _this = this;
  var _context,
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
      ((_analyser = _context.createAnalyser()).fftSize = 32),
      (_frequency = new Uint8Array(_analyser.frequencyBinCount)),
      ((_filter = _context.createBiquadFilter()).type = "lowshelf"),
      (_filter.frequency.value = 0),
      (_filter.gain.value = 1),
      ((_delay = _context.createDelay(10)).delayTime.value = 0));
  }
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
  function createStream() {
    _stream ||
      ((_stream = Audio3DWA.loadStream(_settings.src)).element.addEventListener(
        "ended",
        handleEnded,
      ),
      (_this.loop = _this.loop),
      (_this.volume = _this.volume),
      (_this.rolloff = _this.rolloff),
      (_this.muted = _this.muted),
      _stream.source.connect(_panner),
      _panner.connect(_gain),
      _convolver
        ? (_gain.connect(_convolver), _convolver.connect(_filter))
        : _gain.connect(_filter),
      _filter.connect(_delay),
      _delay.connect(_analyser),
      _analyser.connect(_context.destination),
      (_stream.element.currentTime = _currentTime),
      (_options.autoplay || _settings.autoplay) && _this.play());
  }
  function destroyStream() {
    _stream &&
      (_stream.element.removeEventListener("ended", handleEnded),
      _stream.source.disconnect(_panner),
      (_stream = null));
  }
  function update(e) {
    ((_options.globalMuted = GlobalAudio3D.muted),
      (_options.globalVolume = GlobalAudio3D.volume),
      (_options.globalPlaybackRate = GlobalAudio3D.playbackRate),
      (_this.volume = _this.volume),
      (_this.playbackRate = _this.playbackRate));
  }
  function ready() {
    (destroyStream(),
      (_context = null),
      (_gain = null),
      (_panner = null),
      (_analyser = null),
      (_delay = null),
      (_filter = null),
      (_frequency = null),
      initContext(),
      initOptions(),
      _convolution && _this.convolve(_convolution),
      (_settings.autoplay || _options.autoplay) && _this.play());
  }
  function handleEnded() {
    (_this.unload(), _this.events.fire(Events.END));
  }
  (initOptions(),
    initContext(),
    (function addListeners() {
      (_this.events.sub(GlobalAudio3D, Events.UPDATE, update),
        _this.events.sub(GlobalAudio3D, Events.READY, ready));
    })(),
    this.set("src", (src) => {
      if ((destroyStream(), (_settings.src = src), _options.autoplay)) return _this.play();
      _options.preload && _this.load();
    }),
    this.get("src", (_) => _settings.src),
    this.set(
      "volume",
      (v) => (
        (v = Math.clamp(v, 0, 1)),
        (_options.volume = v),
        _gain &&
          (_gain.gain.value =
            _options.muted || _options.globalMuted ? 0 : v * _options.globalVolume),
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
    this.get("ready", (_) => !!_stream),
    this.get(
      "frequency",
      (_) => (_analyser && _analyser.getByteFrequencyData(_frequency), _frequency),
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
    this.get("filter", (_) => _filter),
    this.get("delay", (_) => _delay),
    this.get("panner", (_) => _panner),
    (this.play = function () {
      ((_settings.autoplay = !0),
        _settings.src &&
          (createStream(),
          _stream &&
            !0 !== _settings.playing &&
            ((_settings.playing = !0),
            (_this.volume = _this.volume),
            _this.startRender(loop),
            (_stream.element.playbackRate = _options.playbackRate ? _options.playbackRate : 1),
            _stream.element.play().catch((e) => {}))));
    }),
    (this.pause = function () {
      ((_settings.autoplay = !1),
        _stream &&
          _settings.src &&
          _settings.playing &&
          ((_currentTime = _stream.element.currentTime),
          _stream.element.pause(),
          (_settings.playing = !1),
          _this.stopRender(loop)));
    }),
    (this.stop = function () {
      ((_settings.autoplay = !1),
        _settings.src &&
          ((_currentTime = 0),
          (_settings.playing = !1),
          _this.stopRender(loop),
          _stream &&
            _stream.element &&
            _stream.element.stop &&
            (_stream.element.stop(), (_stream.element.currentTime = 0))));
    }),
    (this.seek = function (time) {
      _settings.src && ((_currentTime = time), _stream && (_stream.element.currentTime = time));
    }),
    (this.load = function () {
      _settings.src && (_settings.playing || (createStream(), _stream.element.load()));
    }),
    (this.unload = function () {
      ((_settings.autoplay = !1),
        _settings.src &&
          (_this.stop && _this.stop(), destroyStream(), Audio3DWA.unloadStream(_settings.src)));
    }),
    (this.convolve = async function (src) {
      if (((_convolution = src), !1 === src))
        return void (
          _convolver &&
          (_convolver.disconnect(),
          _gain.disconnect(),
          _gain.connect(_analyser),
          (_convolver = null))
        );
      let buffer = await Audio3DWA.loadBuffer(src);
      (_convolver ||
        ((_convolver = _context.createConvolver()),
        _gain.disconnect(),
        _convolver.connect(_analyser),
        _gain.connect(_convolver)),
        (_convolver.buffer = buffer));
    }),
    this.get("stream", (_) => _stream));
}),
Module(function BufferToVertices() {
  const FACES = ["a", "b", "c"];
  this.exports = {
    toVertices: function toVertices(geom) {
      !(function buildFaces(geom) {
        let attributes = geom.attributes,
          positions = attributes.position.array,
          normals = attributes.normal.array,
          uvs = attributes.uv.array,
          tempNormals = [],
          tempUVs = [];
        ((geom.vertices = []), (geom.faceVertexUvs = [[]]), (geom.faces = []));
        let indices = geom.index;
        function Face3(a, b, c, normal) {
          ((this.a = a), (this.b = b), (this.c = c), (this.normal = normal));
        }
        for (let i = 0, j = 0; i < positions.length; i += 3, j += 2)
          (geom.vertices.push(new Vector3(positions[i], positions[i + 1], positions[i + 2])),
            tempNormals.push(new Vector3(normals[i], normals[i + 1], normals[i + 2])),
            tempUVs.push(new Vector2(uvs[j], uvs[j + 1])));
        function addFace(a, b, c, materialIndex) {
          let face = new Face3(a, b, c, [
            tempNormals[a].clone(),
            tempNormals[b].clone(),
            tempNormals[c].clone(),
          ]);
          (geom.faces.push(face),
            geom.faceVertexUvs[0].push([
              tempUVs[a].clone(),
              tempUVs[b].clone(),
              tempUVs[c].clone(),
            ]));
        }
        for (var i = 0; i < indices.length; i += 3)
          addFace(indices[i], indices[i + 1], indices[i + 2]);
        !(function mergeVertices(geom) {
          var v,
            key,
            i,
            il,
            face,
            indices,
            j,
            jl,
            verticesMap = {},
            unique = [],
            changes = [],
            precisionPoints = 4,
            precision = Math.pow(10, precisionPoints);
          for (i = 0, il = geom.vertices.length; i < il; i++)
            ((v = geom.vertices[i]),
              void 0 ===
              verticesMap[
                (key =
                  Math.round(v.x * precision) +
                  "_" +
                  Math.round(v.y * precision) +
                  "_" +
                  Math.round(v.z * precision))
              ]
                ? ((verticesMap[key] = i),
                  unique.push(geom.vertices[i]),
                  (changes[i] = unique.length - 1))
                : (changes[i] = changes[verticesMap[key]]));
          var faceIndicesToRemove = [];
          for (i = 0, il = geom.faces.length; i < il; i++) {
            (((face = geom.faces[i]).a = changes[face.a]),
              (face.b = changes[face.b]),
              (face.c = changes[face.c]),
              (indices = [face.a, face.b, face.c]));
            for (var n = 0; n < 3; n++)
              if (indices[n] === indices[(n + 1) % 3]) {
                faceIndicesToRemove.push(i);
                break;
              }
          }
          for (i = faceIndicesToRemove.length - 1; i >= 0; i--) {
            var idx = faceIndicesToRemove[i];
            for (geom.faces.splice(idx, 1), j = 0, jl = geom.faceVertexUvs.length; j < jl; j++)
              geom.faceVertexUvs[j].splice(idx, 1);
          }
          var diff = geom.vertices.length - unique.length;
          return ((geom.vertices = unique), diff);
        })(geom);
      })(geom);
    },
    toBuffer: function toBuffer(geom) {
      let faces = geom.faces,
        array = geom.attributes.position.array;
      for (let i = 0; i < faces.length; i++) {
        let face = faces[i];
        for (let f = 0; f < FACES.length; f++) {
          let index = face[FACES[f]],
            vertex = geom.vertices[index];
          ((array[3 * index + 0] = vertex.x),
            (array[3 * index + 1] = vertex.y),
            (array[3 * index + 2] = vertex.z));
        }
      }
    },
  };
}),
