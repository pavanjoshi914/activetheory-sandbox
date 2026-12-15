Class(function MobileSync(_params, ...restArgs) {
  const _this = this;
  (Inherit(_this, Component),
    Inherit(_this, MultiplayerEnvironment),
    Inherit(_this, XComponent),
    (_this.fragName = "MobileSync"),
    (_this.contexts = "Component,MultiplayerEnvironment"),
    (_this.params = _params),
    (_this.args = arguments),
    (this.isFragment = !0));
  var _promises = [];
  !(async function () {
    (_this.element && (_this.element.onMountedHook = (_) => _this.onMounted?.()),
      (_this.params = _params),
      (_this.args = arguments),
      _this.parent?.layers && (_this.layers = _this.parent.layers),
      _this.layout?.getAllLayers && (_this.layers = await _this.layout.getAllLayers()),
      (_this.key = `atv6qr${Utils.uuid()}`));
    let isDesktop = !Device.mobile;
    function isDominant() {
      const otherplayer = _this.get("otherplayer", !0);
      if (!otherplayer) return;
      return !((otherplayer.state.lastaction || 0) > _this.get("lastaction", !0));
    }
    function onLastAction(e) {
      if (_this.fromSync) return;
      const now = +Date.now();
      (_this.set("lastaction", now), PlayerModel.set("lastaction", now));
    }
    (Utils.query("roomqr") && ((_this.key = Utils.query("roomqr")), (isDesktop = !1)),
      isDesktop && (_this.qrcode = _this.createFragment(QRCode, { size: 110, key: _this.key })),
      _this.set("qrcode", _this.qrcode),
      _this.set("otherplayer", !1),
      _this.set("lastaction", +Date.now()),
      (_this.otherx = 0),
      (_this.othery = 0),
      (_this.scroll = 0),
      _this.bind("otherplayer", (player) => {
        _this.qrcode && player && _this.set("ViewController/contact", !1);
      }),
      (_this.onConnection = (player) => {
        const { gcPlayer: gcPlayer } = player,
          { parent: parent } = gcPlayer;
        if (Multiplayer.room.id === parent.id) {
          if ((_this.set("otherplayer", player), isDesktop)) {
            let sm = _this.get("ViewController/scroll", !0);
            sm?.scrollTo?.(0, 0);
          } else onLastAction();
          (_this.set("ViewController/contact", !1),
            _this.bind("ViewController/contact", (open) => {
              (console.log("send contact"), _this.sendEvent("set_contact", open));
            }),
            _this.bindEvent("set_contact", (d) => {
              isDominant() ||
                (console.log("set contact"), _this.set("ViewController/contact", d));
            }),
            _this.bind("Work/project", (open) => {
              (console.log("send work", open?.index),
                _this.sendEvent("set_work", { index: open?.index }));
            }),
            _this.bindEvent("set_work", (work) => {
              if (isDominant()) return;
              const index = work?.index,
                item = _this
                  .get("WorkItems/items", !0)
                  .toJSON()
                  .find((t) => t.index === index);
              (console.log("open item", index),
                item
                  ? (_this.set("Work/project", item),
                    _this.set("WorkItems/videoURL", item.videoURL))
                  : _this.set("Work/project", null));
            }));
        }
      }),
      (_this.onDisconnection = (_) => {
        _this.set("otherplayer", !1);
      }),
      (_this.sendEvent = (key, data) => {
        Multiplayer.room && Multiplayer.room.broadcast({ data: data, type: key });
      }),
      (_this.bindEvent = (key, callback) => {
        Multiplayer.room &&
          Multiplayer.room.events.sub(
            Multiplayer.room.socket,
            SocketConnection.BINARY,
            ({ data: data }) => {
              try {
                if ((data = data[0]).from === GameCenter.GCID) return;
                data.type === key && callback(data.data);
              } catch (e) {
                console.error(e);
              }
            },
          );
      }),
      (_this.wasDominant = !1),
      _this.startRender((_) => {
        let sm = _this.get("ViewController/scroll", !0);
        if (!sm) return;
        const scroll = sm.renderManager.controller.scroll,
          total = sm.renderManager.controller.totalHeight,
          scrollIndex = scroll / total,
          otherplayer = _this.get("otherplayer", !0);
        if (
          (PlayerModel.set("scroll", scrollIndex),
          PlayerModel.set("mousex", Mouse.x / Stage.width),
          PlayerModel.set("mousey", Mouse.y / Stage.height),
          PlayerModel.set("mousedown", Mouse.down ? 1 : 0),
          !otherplayer)
        )
          return;
        if (isDominant()) return void (_this.wasDominant = !0);
        _this.fromSync = !0;
        const otherscroll = otherplayer.state.scroll;
        ((_this.scroll = otherscroll), sm.scrollTo(_this.scroll * total, 0));
        const x = otherplayer.state.mousex * Stage.width,
          y = otherplayer.state.mousey * Stage.height;
        ((_this.otherx = Math.lerp(x, _this.otherx, 0.1)),
          (_this.othery = Math.lerp(y, _this.othery, 0.1)));
        let uniforms = _this.get("ViewController/uniforms"),
          moved = Math.abs(_this.otherx - x) + Math.abs(_this.othery - y);
        ((uniforms.uSyncTouch.value = Math.lerp(
          Math.min(2, moved),
          uniforms.uSyncTouch.value,
          0.1,
        )),
          (function simulateMouseEvent(type, x, y) {
            const element = window,
              mouseEvent = new MouseEvent(type, {
                screenX: 0,
                screenY: 0,
                clientX: parseInt(x) || 0,
                clientY: parseInt(y) || 0,
                view: window,
                cancelable: !0,
                bubbles: !0,
              });
            element.dispatchEvent(mouseEvent);
          })("mousemove", _this.otherx, _this.othery),
          (function simulateTouchEvent(type, touches) {
            const touchEvents = [],
              element = window;
            (touches.forEach((touch) => {
              touchEvents.push(
                new Touch({
                  clientX: parseInt(touch.x) || 0,
                  clientY: parseInt(touch.y) || 0,
                  identifier: touch.id,
                  target: element,
                }),
              );
            }),
              element.dispatchEvent(
                new TouchEvent(type, {
                  touches: touchEvents,
                  view: window,
                  cancelable: !0,
                  bubbles: !0,
                }),
              ));
          })("touchmove", [{ x: _this.otherx, y: _this.othery, id: 0 }]),
          (_this.fromSync = !1));
      }),
      (_this.onInit = function () {
        ((_this.input = new Interaction(__window)),
          (_this.input.unlocked = !0),
          _this.events.sub(_this.input, Interaction.START, onLastAction),
          _this.events.sub(_this.input, Interaction.MOVE, onLastAction),
          _this.events.sub(Keyboard.DOWN, onLastAction),
          __window.bind("wheel", onLastAction));
      }));
    for (let key in _this)
      if (_this[key]?.then) {
        let store = _this[key];
        (store.then((val) => (_this[key] = val)), _promises.push(store));
      }
    (_promises.length && (await Promise.all(_promises)),
      (_this.ref_MultiplayerConfig262 = _this.initClass(
        MultiplayerConfig,
        AppState.createLocal(
          {
            server: "wss://s.dreamwave.network/ws",
            roomKey: _this.key,
            playerClass: "ScrollPlayer",
            maxInRoom: 2,
          },
          !0,
        ),
      )),
      _this.ref_MultiplayerConfig262.isFragment &&
        _promises.push(_this.wait(_this.ref_MultiplayerConfig262, "__ready")),
      (_promises = null),
      _this.flag?.("__ready", !0),
      _this.onInit?.());
  })();
}),
