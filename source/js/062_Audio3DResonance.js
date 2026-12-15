Class(function Audio3DResonance() {
  Inherit(this, Component);
  const _this = this;
  require("Audio3DSilence");
  var _context, _resonance, _orientation, _cam;
  function loop() {
    (_cam = Audio3DWA.getCamera()) &&
      _context &&
      _context.listener &&
      (_orientation.set(0, 0, -1).applyQuaternion(_cam.quaternion),
      _resonance.setListenerOrientation(
        _orientation.x,
        _orientation.y,
        _orientation.z,
        _cam.up.x,
        _cam.up.y,
        _cam.up.z,
      ),
      _resonance.setListenerPosition(_cam.position.x, _cam.position.y, _cam.position.z));
  }
  ((this.createAudioInput = async function (url) {
    _context || (await _this.resonance());
    let audioElementSource,
      stream = {};
    ((stream.element = Audio3DWA.getElement()),
      (stream.element.crossOrigin = "anonymous"),
      (stream.element.src = url),
      (audioElementSource = stream.element.mediaSrc
        ? stream.element.mediaSrc
        : _context.createMediaElementSource(stream.element)),
      (stream.element.mediaSrc = audioElementSource));
    let source = _resonance.createSource();
    return (audioElementSource.connect(source.input), (stream.source = source), stream);
  }),
    (this.unloadStream = function (stream) {
      (stream.element.mediaSrc.disconnect(stream.source.input),
        Audio3DWA.putElement(stream.element));
    }),
    (this.resonance = async function (refresh) {
      return (
        window.ResonanceAudio || (await AssetLoader.waitForLib("ResonanceAudio")),
        await GlobalAudio3D.ready(),
        (_context && !refresh) ||
          (_context && (_context.close(), (_context = null)),
          (_orientation = new Vector3()),
          "running" !== (_context = Audio3DWA.audioContext()).state && _context.resume(),
          (_resonance = new ResonanceAudio(_context)).output.connect(_context.destination),
          Render.start(loop)),
        _resonance
      );
    }),
    (this.setRoomProperties = function (dimensions, materials) {
      _resonance.setRoomProperties(dimensions, materials);
    }),
    this.get("initialized", () => !!_context));
}, "static"),
