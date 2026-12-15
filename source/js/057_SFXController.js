Class(
  function SFXController() {
    Inherit(this, Component);
    const _this = this,
      POOL_SIZE = 1;
    var _pool,
      _srcMap = {},
      _preloaded = {},
      _activeSounds = {};
    function init() {
      (!(function initPool() {
        _pool = _this.initClass(ObjectPool);
        let sfx = [];
        for (; sfx.length < POOL_SIZE;) sfx.push(generate());
        _pool.insert(sfx);
      })(),
        defer(() => {
          let wasMuted = _this.muted;
          ((_this.initialized = !0),
            wasMuted !== _this.muted &&
              _this.events.fire(
                _this.muted ? SFXController.AUDIO_MUTED : SFXController.AUDIO_UNMUTED,
              ));
        }));
    }
    function generate() {
      return _this.initClass(Audio3D, { simpleBuffer: !0 });
    }
    function handleToggle() {
      let nextMuted = !GlobalAudio3D.muted;
      (_this.initialized || (nextMuted = !1),
        nextMuted !== GlobalAudio3D.muted && (GlobalAudio3D.muted = nextMuted),
        _this.initialized &&
          _this.events.fire(nextMuted ? SFXController.AUDIO_MUTED : SFXController.AUDIO_UNMUTED));
    }
    function handlePlayRequest({ name: name, ...options }) {
      _this.play(name, options);
    }
    function handleStopRequest({ name: name, ...options }) {
      _this.stop(name, options);
    }
    (!(async function () {
      let muted = !0 === Storage.get("muted");
      (muted !== GlobalAudio3D.muted && (GlobalAudio3D.muted = muted),
        GlobalAudio3D.initialized ? init() : _this.events.sub(GlobalAudio3D, Events.READY, init),
        (function addListeners() {
          (_this.events.sub(SFXController.TOGGLE_AUDIO, handleToggle),
            _this.events.sub(SFXController.PLAY_SFX, handlePlayRequest),
            _this.events.sub(SFXController.STOP_SFX, handleStopRequest));
        })());
    })(),
      (this.registerSounds = function (srcMap) {
        ((_srcMap = { ..._srcMap, ...srcMap }),
          Object.keys(_srcMap).forEach((name) => {
            _activeSounds[name] = [];
          }));
      }),
      (this.registerSound = function (name, src) {
        ((_srcMap[name] = src), (_activeSounds[name] = []));
      }),
      (this.preload = async function (name) {
        let src = _srcMap[name];
        if (!src) return console.warn(`missing sound '${name}'`);
        let sound = _preloaded[name];
        return (
          sound || (sound = _preloaded[name] = generate()),
          (sound.src = src),
          sound.load()
        );
      }),
      (this.play = async function (name, options = {}) {
        if (!_this.initialized)
          return void _this.delayedCall((_) => {
            _this.initialized = !0;
          }, 1e3);
        let sound,
          preloaded = _preloaded[name];
        if (
          (preloaded &&
            (_activeSounds[name].includes(preloaded)
              ? (preloaded = void 0)
              : (sound = preloaded)),
          !sound)
        ) {
          let src = _srcMap[name];
          if (!src) return console.warn(`missing sound '${name}'`);
          ((sound = _pool.get()), null === sound && (sound = generate()), (sound.src = src));
        }
        if (options.onBeforePlay) {
          if (!1 === (await options.onBeforePlay(sound)))
            return void (preloaded || _pool.put(sound));
        }
        _activeSounds[name].push(sound);
        let promise = Promise.create();
        return (
          _this.events.sub(sound, Events.END, function onSoundEnd() {
            (_this.events.unsub(sound, Events.END, onSoundEnd),
              preloaded || _pool.put(sound),
              _activeSounds[name].remove(sound),
              promise.resolve());
          }),
          sound.play(),
          promise
        );
      }),
      (_this.stop = function (name) {
        let sound = _activeSounds[name][0];
        sound && sound.stop();
      }),
      (_this.muted = !1),
      _this.get("preloaded", () => _preloaded),
      _this.get("activeSounds", () => _activeSounds));
  },
  "singleton",
  () => {
    ((SFXController.AUDIO_MUTED = "sfx_muted"),
      (SFXController.AUDIO_UNMUTED = "sfx_unmuted"),
      (SFXController.TOGGLE_AUDIO = "sfx_toggle_mute"),
      (SFXController.PLAY_SFX = "SFXAssetsController.PLAY_SFX"),
      (SFXController.STOP_SFX = "SFXAssetsController.STOP_SFX"));
  },
),
Module(function Audio3DConfig() {
  this.exports = {
    getters: [
      "playbackRate",
      "loop",
      "autoplay",
      "volume",
      "rolloff",
      "preload",
      "visibilityMuted",
      "selfDestruct",
      "src",
      "frequency",
      "group",
      "duration",
      "currentTime",
      "activity",
      "playing",
      "filter",
      "panner",
      "delay",
      "progress",
      "reverb",
      "gain",
      "sourceWidth",
      "directivitySharpness",
      "directivityAlpha",
    ],
    setters: [
      "playbackRate",
      "loop",
      "autoplay",
      "volume",
      "rolloff",
      "preload",
      "visibilityMuted",
      "selfDestruct",
      "src",
      "gain",
      "sourceWidth",
      "directivitySharpness",
      "directivityAlpha",
    ],
    commands: ["play", "pause", "stop", "seek", "load", "unload", "convolve"],
  };
}),
Module(function Audio3DSilence() {
  this.exports =
    "data:audio/mpeg;base64,//uQxAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAADAAAGhgBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVWqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr///////////////////////////////////////////8AAAA5TEFNRTMuOThyAc0AAAAAAAAAABSAJAiqQgAAgAAABobxtI73AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//uQxAACFEII9ACZ/sJZwWEoEb8w/////N//////JcxjHjf+7/v/H2PzCCFAiDtGeyBCIx7bJJ1mmEEMy6g8mm2c8nrGABB4h2Mkmn//4z/73u773R5qHHu/j/w7Kxkzh5lWRWdsifCkNAnY9Zc1HvDAhjhSHdFkHFzLmabt/AQxSg2wwzLhHIJOBnAWwVY4zrhIYhhc2kvhYDfQ4hDi2Gmh5KyFn8EcGIrHAngNgIwVIEMf5bzbAiTRoAD///8z/KVhkkWEle6IX+d/z4fvH3BShK1e5kmjkCMoxVmXhd4ROlTKo3iipasvTilY21q19ta30/v/0/idPX1v8PNxJL6ramnOVsdvMv2akO0iSYIzdJFirtzWXCZicS9vHqvSKyqm5XJBdqBwPxyfJdykhWTZ0G0ZyTZGpLKxsNwwoRhsx3tZfhwmeOBVISm3impAC/IT/8hP/EKEM1KMdVdVKM2rHV4x7HVXZvbVVKN/qq8CiV9VL9jjH/6l6qf7MBCjZmOqsAibjcP+qqqv0oxqpa/NVW286hPo1nz2L/h8+jXt//uSxCmDU2IK/ECN98KKtE5IYzNoCfbw+u9i5r8PoadUMFPKqWL4LK3T/LCraMSHGkW4bpLXR/E6LlHOVQxmslKVJ8IULktMN06N0FKCpHCoYsjC4F+Z0NVqdNFoGSTjSiyjzLdnZ2fNqTi2eHKONONKLMPMKLONKLMPQRJGlFxZRoKcJFAYEeIFiRQkUWUeYfef//Ko04soswso40UJAgMw8wosososy0EalnZyjQUGBRQGIFggOWUacWUeYmuadrZziQKKEgQsQLAhQkUJAgMQDghltLO1onp0cpkNInSFMqlYeSEJ5AHsqFdOwy1DA2sRmRJKxdKRfLhfLw5BzUxBTUUzLjk4LjJVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjk4LjJVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7ksRRA8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=";
}),
