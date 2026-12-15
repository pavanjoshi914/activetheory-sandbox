Class(
  function Video(_params) {
    Inherit(this, Component);
    const _this = this;
    let $video,
      _video,
      _loadingState,
      _handlers,
      _sharedVideo = !1,
      _ready = Promise.create(),
      _loaded = Promise.create(),
      _initialPlay = !0,
      _buffering = !0;
    function startPreload() {
      return ((_loadingState = !0), _video.load(), _ready);
    }
    async function startPlayback() {
      if (
        !_this.playing &&
        ((_loadingState = !1),
        _video.readyState < 2 && (_video.load(), await _ready),
        !_this.playing)
      ) {
        (_initialPlay &&
          ((_initialPlay = !1),
          _params.currentTime && (_video.currentTime = _params.currentTime)),
          (_this.playing = !0));
        try {
          return await _video.play();
        } catch (error) {
          throw ((_this.playing = !1), error);
        }
      }
    }
    function getSource(src = "") {
      return (
        src &&
          !src.includes(["webm", "mp4", "ogv", "blob", "?"]) &&
          (src += "." + Device.media.video),
        src
      );
    }
    function progress(e) {
      _this.events.fire(Video.PROGRESS, e);
    }
    function timeupdate(e) {
      _this.events.fire(Video.UPDATE, e);
    }
    function play(e) {
      if (_loadingState) return (_loadingState = !1);
      _this.events.fire(Video.PLAY, e);
    }
    function pause(e) {
      _this.events.fire(Video.PAUSE, e);
    }
    function playing(e) {
      _this.events.fire(Video.PLAYING, e);
    }
    function buffering(state) {
      _this.events.fire(Video.BUFFERING, { isBuffering: state });
    }
    function ended(e) {
      _this.events.fire(Video.ENDED, e);
    }
    function waiting(e) {
      _this.events.fire(Video.WAITING, e);
    }
    function canplay(e) {
      (loadeddata(), _this.events.fire(Video.CANPLAY, e));
    }
    function loadedmetadata(e) {
      ((_this.dimensions.width = _video.videoWidth),
        (_this.dimensions.height = _video.videoHeight),
        _this.events.fire(Video.LOADEDMETADATA, e));
    }
    function loadeddata(e) {
      (_video.readyState >= 2 && _ready.resolve(), _video.readyState >= 4 && _loaded.resolve());
    }
    function error() {
      (_this.playing && (_this.playing = !1), _this.events.fire(Video.ERROR, _video.error));
    }
    (_params.toJSON &&
      (((_params = _params.toJSON()).autoplay = _params.autoPlay),
      "string" == typeof _params.events && (_params.events = _params.events.split(","))),
      (function initParam() {
        let defaults = {
          muted: !0,
          loop: !1,
          autoplay: !1,
          inline: !0,
          controls: !1,
          currentTime: 0,
          playback: 1,
          preload: !1,
          width: 640,
          height: 360,
          events: [],
          disableRemotePlayback: !0,
        };
        _params = Object.assign(defaults, _params);
      })(),
      (function init() {
        return (
          _params.src instanceof HTMLVideoElement
            ? ((_video = _params.src), (_sharedVideo = !0))
            : ((_video = document.createElement("video")),
              _params.src && (_video.src = getSource(_params.src)),
              _video.setAttribute("crossorigin", "anonymous"),
              (_video.disableRemotePlayback = _params.disableRemotePlayback),
              (_video.autoplay = _params.autoplay),
              (_video.loop = _params.loop),
              (_video.controls = _params.controls),
              (_video.height = _params.height),
              (_video.width = _params.width),
              (_video.defaultMuted = _params.muted),
              (_video.defaultPlaybackRate = _params.playback),
              (_video.preload =
                "string" == typeof _params.preload
                  ? _params.preload
                  : _params.preload
                    ? "auto"
                    : "none"),
              (_video.muted = _params.autoplay || _params.muted),
              _video.setAttribute("webkit-playsinline", _params.inline),
              _video.setAttribute("playsinline", _params.inline),
              _video.autoplay && _video.setAttribute("autoplay", _params.autoplay),
              _video.setAttribute("muted", _params.muted),
              _params.loop && _video.setAttribute("loop", _params.loop)),
          (_this.dimensions = { width: _params.width, height: _params.height }),
          (_this.div = _video),
          ($video = $(_video)),
          _params.autoplay ? startPlayback() : _params.preload ? startPreload() : void 0
        );
      })(),
      (function addHandlers() {
        (["loadedmetadata", "loadeddata", "error"].forEach((ev) => {
          _params.events.includes(ev) || _params.events.push(ev);
        }),
          (_handlers = {
            play: play,
            pause: pause,
            ended: ended,
            playing: playing,
            progress: progress,
            waiting: waiting,
            timeupdate: timeupdate,
            loadedmetadata: loadedmetadata,
            loadeddata: loadeddata,
            canplay: canplay,
            error: error,
          }),
          _params.events.forEach((ev) => _video.addEventListener(ev, _handlers[ev], !0)),
          (_video.onwaiting = (e) => {
            ((_buffering = !0), buffering(_buffering));
          }),
          (_video.onplaying = (e) => {
            ((_buffering = !1), buffering(_buffering));
          }));
      })(),
      (function initSharedVideo() {
        _sharedVideo &&
          (_video.readyState >= 1 &&
            ((_this.dimensions.width = _video.videoWidth),
            (_this.dimensions.height = _video.videoHeight)),
          _video.readyState >= 2 && _ready.resolve(),
          _video.readyState >= 4 && _loaded.resolve());
      })(),
      this.set("loop", (bool) => (_video.loop = bool)),
      this.get("loop", () => _video.loop),
      this.set("src", (src) => {
        (src = getSource(src)) !== _video.src &&
          ((_ready = Promise.create()),
          (_loaded = Promise.create()),
          (_video.src = src),
          _this.playing
            ? ((_this.playing = !1), startPlayback())
            : _params.preload && startPreload());
      }),
      this.get("src", () => _video.currentSrc),
      this.set("volume", (v) => {
        (v < 0.001 && (_video.muted = !0), (_video.volume = v));
      }),
      this.get("volume", () => _video.volume),
      this.set("muted", (bool) => (_video.muted = bool)),
      this.get("muted", () => _video.muted),
      this.set("controls", (bool) => (_video.controls = bool)),
      this.get("controls", () => _video.controls),
      this.get("duration", () => _video.duration),
      this.get("ended", () => _video.ended),
      this.get("playback", () => _video.playbackRate),
      this.get("time", () => _video.currentTime),
      this.get("error", () => _video.error),
      this.get("canRender", () => _video.readyState >= 2),
      this.get("canPlayThrough", () => _video.readyState >= 4),
      this.get("paused", () => _video.paused),
      this.get("buffering", () => _buffering),
      this.get("element", () => $video),
      this.get("object", () => $video),
      this.get("video", () => _video),
      this.get("bufferedSeconds", (_) =>
        _video.readyState < 2 ? 0 : _video.buffered.end(0) - _video.buffered.start(0),
      ),
      (this.load = async function () {
        return startPreload();
      }),
      (this.play = async function () {
        return startPlayback();
      }),
      (this.pause = function () {
        ((_this.playing = !1), _video.pause());
      }),
      (this.stop = function () {
        ((_this.playing = !1), _video.pause(), _this.seek(0));
      }),
      (this.seek = function (t) {
        if (_video.fastSeek) return _video.fastSeek(t);
        _video.currentTime = t;
      }),
      (this.seekExact = function (t) {
        _video.currentTime = t;
      }),
      (this.ready = function () {
        return _ready;
      }),
      (this.loaded = function () {
        return _loaded;
      }),
      (this.onDestroy = function () {
        (_this.stop(),
          _sharedVideo || (_video.src = ""),
          (function removeListeners() {
            (_params.events.forEach((ev) => _video.removeEventListener(ev, _handlers[ev], !0)),
              (_video.onwaiting = () => {}),
              (_video.onplaying = () => {}));
          })(),
          (_video = null));
      }),
      (this.setSize = function (width, height) {
        ((_video.width = width),
          (_video.height = height),
          (_this.dimensions.width = width),
          (_this.dimensions.height = height));
      }));
  },
  () => {
    ((Video.PLAY = "hydra_video_play"),
      (Video.CANPLAY = "hydra_video_can_play"),
      (Video.LOADEDMETADATA = "hydra_video_loaded_metadata"),
      (Video.PAUSE = "hydra_video_pause"),
      (Video.PROGRESS = "hydra_video_progress"),
      (Video.UPDATE = "hydra_video_update"),
      (Video.PLAYING = "hydra_video_playing"),
      (Video.BUFFERING = "hydra_video_buffering"),
      (Video.ENDED = "hydra_video_ended"),
      (Video.WAITING = "hydra_video_waiting"),
      (Video.ERROR = "hydra_video_error"));
  },
),
