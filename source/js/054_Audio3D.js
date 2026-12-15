Class(function Audio3D(_options) {
  Inherit(this, Component);
  const _this = this;
  var _bindingLabel;
  const _config = require("Audio3DConfig");
  function onVisibility(e) {
    if (!_this.context || !GlobalAudio3D.blurs) return;
    let hasFocus = "focus" === e.type;
    ((_this.context.visibilityMuted = !hasFocus),
      (_this.context.playing || _this.flag("wasPlaying")) &&
        (hasFocus
          ? (_this.flag("wasPlaying", !1), _this.context.play())
          : (_this.flag("wasPlaying", !0), _this.context.pause())));
  }
  (!(function initContext() {
    (_options || (_options = {}),
      GlobalAudio3D.native
        ? (window._al && (_this.context = _this.initClass(Audio3DALBuffer)),
          window.AVFSound && (_this.context = _this.initClass(Audio3DNBuffer, "AVF")),
          window.MPAudio &&
            (_options.stream
              ? (_this.context = _this.initClass(Audio3DNBuffer, "MP"))
              : (_this.context = _this.initClass(Audio3DNBuffer, "GVR"))))
        : _options.fallback || GlobalAudio3D.fallback
          ? (_this.context = _this.initClass(Audio3DFallback))
          : _options.positional && GlobalAudio3D.resonanceAudio
            ? (_this.context = _this.initClass(Audio3DResonanceAudio))
            : _options.simpleBuffer && "ie" !== Device.system.browser
              ? (_this.context = _this.initClass(Audio3DWASimpleBuffer))
              : !0 !== _options.stream && "ie" !== Device.system.browser
                ? (_this.context = _this.initClass(Audio3DWABuffer))
                : (_this.context = _this.initClass(Audio3DWAStream)));
  })(),
    (function initInterface() {
      for (let command of _config.commands) _this[command] = _this.context[command];
      for (let setter of _config.setters)
        _this.set(setter, (e) => {
          _this.context && (_this.context[setter] = e);
        });
      for (let getter of _config.getters)
        _this.get(getter, (_) => {
          if (_this.context) return _this.context[getter];
        });
    })(),
    (function addHandlers() {
      (_this.events.sub(_this.context, Events.END, (e) => _this.events.fire(Events.END, e)),
        _this.events.sub(_this.context, Events.LOADED, (e) =>
          _this.events.fire(Events.LOADED, e),
        ),
        _this.events.sub(Events.VISIBILITY, onVisibility));
    })(),
    (function initOptions() {
      if (_options) {
        for (let option in _options)
          _config.setters.includes(option) && (_this.context[option] = _options[option]);
        _options.label &&
          (_bindingLabel = GlobalAudio3D.getLabelState(_options.label).bind(
            "mute",
            async (bool) => {
              if (!_this.context) return _bindingLabel.destroy();
              _this.context.muted = bool;
            },
          ));
      }
    })(),
    (this.tween = function () {
      return tween(_this, ...arguments);
    }),
    (this.clone = function () {
      return new Audio3D(_options);
    }),
    (this.onDestroy = function () {
      (_this.context.unload(), _bindingLabel?.destroy?.());
    }));
}),
