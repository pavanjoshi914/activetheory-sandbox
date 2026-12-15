Class(function Multiplayer2() {
  Inherit(this, Component);
  const _this = this;
  let _room, _focusPromise, _leavingPromise, _joiningPromise;
  async function leave() {
    (await _joiningPromise, (_leavingPromise = Promise.create()));
    let fallback = _this.delayedCall((_) => {
      ((_this.leaving = !1), _leavingPromise.resolve());
    }, 5e3);
    ((_this.leaving = !0),
      PhysicalSync2.useRoom(null),
      _room && _room.leave && (_room = _room.leave()),
      PlayerModel2.useRoom(null),
      window.GameCenterMedia2 && (await GameCenterMedia2.useRoom(null)),
      (_this.leaving = !1),
      _leavingPromise.resolve(),
      clearTimeout(fallback));
  }
  function onVisibility(e) {
    "focus" == e.type ? _focusPromise && _focusPromise.resolve() : (_focusPromise = null);
  }
  function handlePin(e) {
    _this.events.fire(_this.PIN, e);
  }
  function handleUnpin(e) {
    _this.events.fire(_this.UNPIN, e);
  }
  function gameCenterBlocked() {
    _this.events.fire(_this.UNREACHABLE);
  }
  ((this.ROOM = "multiplayer2_room"),
    (this.PIN = "multiplayer2_pin"),
    (this.UNPIN = "multiplayer2_unpin"),
    (this.UNREACHABLE = "multiplayer2_unreachable"),
    (function addListeners() {
      _this.events.sub(Events.VISIBILITY, onVisibility);
    })(),
    (this.connect = function (server) {
      (GameCenter2.connect(server),
        _this.events.sub(GameCenter2.BLOCKED_ERROR, gameCenterBlocked));
    }),
    (this.establish = async function (obj) {
      (_room && leave(),
        await _leavingPromise,
        await _this.wait(50),
        (_joiningPromise = Promise.create()));
      try {
        if (obj.roomId) {
          let fn = obj.watcher ? GameCenter2.watchRoom : GameCenter2.joinRoom;
          _room = await fn(
            `${obj.community ? "community_" : ""}${obj.roomKey + "/" + obj.roomId}`,
            obj,
          );
        } else
          _room = await GameCenter2.findRoom(
            `${obj.community ? "community_" : ""}${obj.roomKey}`,
            obj,
          );
      } catch (e) {
        if (!obj.roomId || !obj.community) throw e;
        try {
          _room = await GameCenter2.watchRoom(
            "community_" + (obj.roomKey + "/" + obj.roomId),
            !0,
          );
        } catch (e) {
          throw e;
        }
      }
      return (
        PhysicalSync2.useRoom(_room),
        PlayerModel2.useRoom(_room),
        window.GameCenterMedia2 && (await GameCenterMedia2.useRoom(_room)),
        Dev.expose("room", _room),
        _this.events.sub(_room, GameCenterRoom2.PIN, handlePin),
        _this.events.sub(_room, GameCenterRoom2.UNPIN, handleUnpin),
        _this.events.fire(_this.ROOM, { room: _room }),
        _joiningPromise.resolve(),
        _room
      );
    }),
    (this.leave = function (room) {
      _room == room && leave();
    }),
    (this.pin = function (data, timeInSeconds) {
      _room && _room.pin(data, timeInSeconds);
    }),
    (this.unpin = function (data) {
      _room && _room.unpin(data);
    }),
    (this.waitForFocus = function () {
      return (_focusPromise || (_focusPromise = Promise.create()), _focusPromise);
    }),
    this.get("room", (_) => _room));
}, "static"),
