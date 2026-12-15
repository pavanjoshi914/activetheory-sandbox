Class(function Audio3DLayer(...args) {
  Inherit(this, Component);
  const _this = this;
  var _group,
    _input,
    _mesh,
    _audio3D,
    _config,
    _key,
    _autoplay,
    _volume = { value: 0 },
    _captionsSetup = "undefined" != typeof CaptionsController;
  async function fadeIn() {
    _this.flag("init") || (await _this.wait("init"));
    let captionsPath = _config.get("captions");
    _captionsSetup &&
      captionsPath &&
      _config.get("enableCaptions") &&
      (await (async function loadCaptions(path) {
        await CaptionsController.instance().load(path);
      })(captionsPath));
    let delay = _config.getNumber("delay");
    if (
      (delay && (await _this.wait(delay)),
      _audio3D.play(),
      _captionsSetup && captionsPath && _config.get("enableCaptions") && toggleCaptions(!0),
      0 != _config.getNumber("fadeInTime"))
    ) {
      ((_volume.value = 0), (_audio3D.volume = 0));
      let volumeTween = tween(
        _volume,
        { value: _config.getNumber("volume") },
        _config.getNumber("fadeInTime"),
        "easeOutExpo",
      );
      (volumeTween.onUpdate(() => {
        _audio3D.volume = _volume.value;
      }),
        await volumeTween.promise());
    }
  }
  async function fadeOut() {
    if (
      (_this.flag("init") || (await _this.wait("init")),
      _captionsSetup &&
        _config.get("captions") &&
        _config.get("enableCaptions") &&
        toggleCaptions(!1),
      0 != _config.getNumber("fadeOutTime"))
    ) {
      _volume.value = _config.getNumber("volume");
      let volumeTween = tween(
        _volume,
        { value: 0 },
        _config.getNumber("fadeOutTime"),
        "easeOutExpo",
        0,
      );
      (volumeTween.onUpdate(() => {
        _audio3D.volume = _volume.value;
      }),
        volumeTween.onComplete(() => {
          (_audio3D.context &&
            _audio3D.context.stream &&
            Audio3DWA.getActiveStreamCount(_audio3D.context.stream) > 1) ||
            _audio3D.pause();
        }),
        await volumeTween.promise());
    } else {
      if (
        _audio3D.context &&
        _audio3D.context.stream &&
        Audio3DWA.getActiveStreamCount(_audio3D.context.stream) > 1
      )
        return;
      _audio3D.pause();
    }
  }
  function toggleCaptions(bool = !1) {
    bool ? CaptionsController.instance().start() : CaptionsController.instance().stop();
  }
  (!(function parseArgs() {
    (args.forEach((arg) => {
      switch (Utils.getConstructorName(arg)) {
        case "InputUILConfig":
          _input = arg;
          break;
        case "UILFolder":
          _group = arg;
          break;
        case "Mesh":
          ((_mesh = arg),
            (_this.parent = _mesh),
            _mesh.audioCount ? _mesh.audioCount++ : (_mesh.audioCount = 1),
            _mesh.findSound ||
              ((_mesh.shader.visible = !1),
              (_mesh.findSound = async function (key) {
                if (!Array.isArray(_mesh.scriptClass)) return _mesh.scriptClass;
                for (let scriptClass of _mesh.scriptClass)
                  if ((await scriptClass.key) == key) return scriptClass;
              })));
      }
    }),
      (_this.visible = _input.get("visible")));
  })(),
    (function initConfig() {
      let config = InputUIL.create(
        _input.prefix + "audio3dLayer" + (_mesh ? _mesh.audioCount : ""),
        _group,
      );
      (config
        .add("path")
        .add("key")
        .add("label")
        .addToggle("autoplay", !1)
        .addToggle("loop", !1)
        .addToggle("stream", !1)
        .addToggle("positional", !1)
        .addNumber("volume", 1)
        .addNumber("rolloff", 1)
        .addNumber("fadeInTime", 0)
        .addNumber("fadeOutTime", 0)
        .addNumber("delay", 0)
        .addNumber("gain", 1)
        .setLabel("Audio"),
        config.addButton("preview", {
          label: "Preview",
          actions: [
            { title: "Play", callback: fadeIn },
            { title: "Stop", callback: fadeOut },
          ],
        }),
        _captionsSetup && config.add("captions").addToggle("enableCaptions", !1),
        (config.onUpdate = (key) => {
          if (_audio3D)
            switch (key) {
              case "autoplay":
              case "loop":
                _audio3D[key] = _config.get(key);
                break;
              case "volume":
              case "rolloff":
              case "gain":
                _audio3D[key] = _config.getNumber(key);
            }
        }),
        (_config = config));
    })(),
    (async function initAudio() {
      (GlobalAudio3D.initialized || (await GlobalAudio3D.interacted),
        (_key = _config.get("key")),
        (_autoplay = _config.get("autoplay")));
      let path = Assets.getPath(_config.get("path"));
      if (path) {
        _audio3D = _this.initClass(Audio3D, {
          src: path,
          autoplay: !1,
          volume: _config.getNumber("volume"),
          loop: _config.get("loop"),
          stream: _config.get("stream"),
          positional: _config.get("positional"),
          label: _config.get("label"),
          rolloff: _config.getNumber("rolloff"),
        });
        let gain = _config.get("gain");
        ("string" == typeof gain && (gain = Number(gain)),
          isFinite(gain) && (_audio3D.gain = gain),
          _mesh && _mesh.add(_audio3D.group),
          _this.flag("init", !0));
      }
    })(),
    _this.startRender(() => {}),
    this.get("audio", () => _audio3D),
    (this.play = async function () {
      await fadeIn();
    }),
    (this.stop = async function () {
      await fadeOut();
    }),
    this.get("key", async () => (await _this.wait("init"), _key)),
    _this.set("volume", (volume) => {
      _audio3D.volume = volume;
    }),
    _this.set("rolloff", (rolloff) => {
      _audio3D.rolloff = rolloff;
    }),
    (this.onVisible = async function () {
      (_this.flag("init") || (await _this.wait("init")),
        _audio3D && _autoplay && (await fadeIn()));
    }),
    (this.onInvisible = async function () {
      (_this.flag("init") || (await _this.wait("init")), _audio3D && (await fadeOut()));
    }),
    (this.onDestroy = function () {
      _audio3D && fadeOut();
    }));
}),
