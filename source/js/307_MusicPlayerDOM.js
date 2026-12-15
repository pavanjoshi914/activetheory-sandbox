Class(function MusicPlayerDOM(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Element),
    Inherit(_this, XComponent),
    (_this.fragName = "MusicPlayerDOM"),
    (_this.contexts = "Element"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      _this.initClass(FragUIHelper, {
        addTo: "Stage",
        _type: "UI",
        refName: "unnamed",
        children: [
          {
            _type: "div",
            refName: "wrapper",
            children: [
              {
                "aria-label": "Previous Song",
                click: "$goPrev",
                _type: "button",
                refName: "arrowL",
                children: [{ _type: "p", _innerText: "<<", refName: "textL", children: [] }],
              },
              {
                _type: "div",
                refName: "ticker",
                children: [
                  {
                    _type: "div",
                    _innerText: "Song--Artist",
                    refName: "tickerItem0",
                    children: [],
                  },
                  {
                    _type: "div",
                    _innerText: "Song--Artist",
                    refName: "tickerItem1",
                    children: [],
                  },
                ],
              },
              {
                "aria-label": "Next Song",
                click: "$goNext",
                _type: "button",
                refName: "arrowR",
                children: [{ _type: "p", _innerText: ">>", refName: "textR", children: [] }],
              },
            ],
          },
        ],
      }),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      GlobalAudio3D.setup(),
      (_this.sfx = SFXController.instance()));
    let SONGS = [
      { title: "Sergey Azbel - Themis", src: "assets/music/Sergey Azbel - Themis.mp3" },
      { title: "nuer self - Dusk", src: "assets/music/nuer self - Dusk.mp3" },
      { title: "Flint - Fly up High", src: "assets/music/Flint - Fly up High.mp3" },
      { title: "Hotham - To the Stars", src: "assets/music/Hotham - To the Stars.mp3" },
      {
        title: "Jozeque - Sultans of Streams",
        src: "assets/music/Jozeque - Sultans of Streams.mp3",
      },
      {
        title: "Downtown Binary - Other Worlds",
        src: "assets/music/Downtown Binary - Other Worlds.mp3",
      },
      { title: "Magiksolo - Quantum World", src: "assets/music/Magiksolo - Quantum World.mp3" },
      { title: "BXRDVJA - Ghost Cities", src: "assets/music/BXRDVJA - Ghost Cities.mp3" },
    ];
    ((SONGS = SONGS.shuffle()),
      (_this.goPrev = (_) =>
        _this.set("songIndex", (_this.get("songIndex") - 1 + SONGS.length) % SONGS.length)),
      (_this.goNext = (_) => _this.set("songIndex", (_this.get("songIndex") + 1) % SONGS.length)),
      (function setup() {
        SONGS.forEach((song) => _this.sfx.registerSound(song.title, Assets.getPath(song.src)));
      })(),
      _this.set("readyToShow", 0),
      _this.listen(GlobalAudio3D, Events.READY, () => {
        (_this.bind("songIndex", (index) => {
          (_this.ticker.tween({ opacity: 0 }, 100, "easeInSine").onComplete((_) => {
            (_this.tickerItem0.text(index + 1 + ". " + SONGS[index].title),
              _this.tickerItem1.text(index + 1 + ". " + SONGS[index].title),
              _this.ticker.tween({ opacity: 0.5 }, 1e3, "easeOutSine", 200));
          }),
            SONGS.forEach((song) => _this.sfx.stop(song.title)),
            _this.sfx.play(SONGS[index].title));
        }),
          Storage.get("muted") ? (_this.sfx.muted = !0) : (_this.sfx.muted = !1),
          (GlobalAudio3D.volume = 0),
          tween(GlobalAudio3D, { volume: 0.15 }, 2e3, "easeInOutSine"),
          _this.set("Global/audioEnabled", _this.sfx.muted ? 0 : 1),
          (GlobalAudio3D.muted = _this.sfx.muted),
          _this.set("readyToShow", _this.get("readyToShow") + 1));
      }),
      _this.set("songIndex", Math.random(0, SONGS.length - 1)),
      _this.bind("Global/audioEnabled", (enabled) => {
        _this.visible &&
          (Storage.set("muted", !enabled),
          tween(GlobalAudio3D, { volume: enabled ? 0.15 : 0 }, 500, "easeOutSine"),
          2 !== enabled && _this.events.fire(SFXController.TOGGLE_AUDIO),
          _this.wrapper.tween({ opacity: enabled ? 0.8 : 0 }, 500, "easeOutSine"));
      }),
      (_this.wrapper.div.style.opacity = 0),
      _this.listen("Global/loadFinished", (_) =>
        _this.set("readyToShow", _this.get("readyToShow") + 1),
      ),
      _this.bind("readyToShow", (ready) => {
        2 === ready &&
          ((_this.visible = !0),
          _this.wrapper.css({ opacity: 0 }).transform({ y: -100 }),
          _this.wrapper.tween(
            { opacity: _this.sfx.muted ? 0 : 0.8, y: 0 },
            2e3,
            "easeOutCubic",
            1500,
          ));
      }),
      _this.bind("Work/project", (data, prevData) => {
        data
          ? GlobalAudio3D.events.fire(Events.MESSAGE, { isMuffled: !0 })
          : prevData && GlobalAudio3D.events.fire(Events.MESSAGE, { isMuffled: !1 });
      }),
      _this.startRender((_) => {
        for (const title in _this.sfx.activeSounds)
          if (_this.sfx.activeSounds[title].length) return;
        _this.goNext();
      }, 5),
      _this.element.goob(
        '\n    .wrapper {\n        display: flex;\n        flex-direction: row;\n        justify-content: space-between;\n        align-items: center;\n        mix-blend-mode: plus-lighter;\n\n        position: fixed;\n        top: 70px;\n        right: 32px;\n        margin: 2.6rem 2.6rem;\n        @media (max-width: 768px) {\n            top: 55px;\n            margin: 2rem 2rem;\n        }\n        z-index: 3;\n        padding: 10px 4px;\n        pointer-events: none;\n        border: 1px solid rgba(255,255,255,0.1);\n        background-color: rgba(255,255,255,0.1);\n\n        width: 170px;\n        height: 42px;\n        background-color: transparent;\n        border-radius: 7px;\n        opacity: 0;\n\n        transition: all 0.4s ease-out;\n        &:hover {\n            opacity: 1;\n        }\n    }\n\n    button {\n        width: 36px;\n        height: 32px;\n        pointer-events: auto;\n        cursor: pointer;\n        background-color: rgba(255,255,255,0.1);\n        border-radius: 5px;\n        border: 1px solid rgba(255,255,255,0.6);\n        mix-blend-mode: color-dodge;\n\n        font-family: "nbarchitekt", monospace;\n        font-size: 14px;\n        font-weight: 700;\n        color: white;\n\n        display: flex;\n        align-items: center;\n        justify-content: center;\n        opacity: 0.3;\n        transition: all 0.4s ease-out;\n        &:hover {\n            opacity: 1;\n        }\n    }\n\n    @keyframes ticker {\n        0% {\n            -webkit-transform: translate3d(0, 0, 0);\n            transform: translate3d(0, 0, 0);\n            visibility: visible;\n        }\n      \n        100% {\n            -webkit-transform: translate3d(-100%, 0, 0);\n            transform: translate3d(-100%, 0, 0);\n        }\n    }\n    .ticker {\n        display: inline-block;\n        height: 30px;\n        line-height: 30px;\n        width: 80px;\n        overflow: hidden;\n        background-color: transparent;\n        white-space: nowrap;\n        opacity: 0.4;\n        box-sizing: content-box;\n        mix-blend-mode: color-dodge;\n\n        > * {\n            display: inline-block;\n            height: 30px;\n            margin: 0;\n\n            animation-iteration-count: infinite;\n            animation-timing-function: linear;\n            animation-name: ticker;\n            animation-duration: 9s;\n\n            padding: 0 0.8rem;\n            font-family: "nbarchitekt", monospace;\n            font-size: 10px;\n            font-weight: 400;\n            color: white;\n        }\n    }\n    \n',
      ));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
