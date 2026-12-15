Class(function MultiplayerEnvironment2() {
  const _this = this;
  var _config,
    _room,
    _active,
    _synced,
    _players = {},
    _playersState = new StateArray([]);
  function onConnection(e) {
    let player = _this.initClass(
      Player2,
      _config.playerClass,
      e.id,
      e.player,
      _config.playerData,
    );
    (_this.onConnection && _this.onConnection(player),
      (_players[e.id] = player),
      getStatePlayerById(e.id) || _playersState.push({ id: e.id, player: player }));
  }
  function getStatePlayerById(id) {
    let returnedPlayer = null;
    return (
      _playersState.forEach((state) => {
        state.get("id") === id && (returnedPlayer = state);
      }),
      returnedPlayer
    );
  }
  async function onDisconnection(e) {
    let statePlayer = getStatePlayerById(e.id);
    (statePlayer && _playersState.remove(statePlayer), delete _players[e.id]);
  }
  async function onError() {
    (await Multiplayer2.waitForFocus(),
      _active &&
        ((_room = await Multiplayer2.establish(_config)),
        _this.events.sub(_room, GameCenterRoom2.ERROR, onError)));
  }
  function onPromoted() {
    _this.player.enable();
  }
  async function onLostConnection(e) {
    (await e.reconnected(), _active && _this.onVisible());
  }
  async function createConnection() {
    if (!_config) return _this.delayedCall((_) => _this.onVisible?.(), 100);
    if (!_this._invisible) {
      if (
        (_this.events.sub(PhysicalSync2.CONNECTION, onConnection),
        _this.events.sub(PhysicalSync2.DISCONNECTION, onDisconnection),
        _this.events.sub(GameCenter2.LOST_CONNECTION, onLostConnection),
        (_active = !0),
        _config.maxInRoom > 0)
      )
        try {
          if (!(_room = await Multiplayer2.establish(_config)) || !_room.events) return;
          (_this.events.sub(_room, GameCenterRoom2.ERROR, onError),
            _this.events.sub(_room, GameCenterRoom2.PROMOTED, onPromoted));
        } catch (e) {
          _this.delayedCall((_) => _this.onVisible(), 100);
        }
      if (!_this.player || null == _this.player.enable) {
        if (!Multiplayer2.room) return;
        _this.player = _this.initClass(
          Player2,
          _config.playerClass,
          null,
          Multiplayer2.room.me,
          _config.playerData,
        );
      }
      _room.watcher && _this.player && _this.player.disable();
    }
  }
  (!(function () {
    if (!_this.events)
      throw "MultiplayerEnvironment2 must be inherited alongside Object3D, FXScene, or Component";
    _this.startRender((_) => {});
  })(),
    (this.configure = async function (obj) {
      if (Utils.query("mlt") && !Multiplayer2.usedMLTConfig)
        try {
          let data = JSON.parse(atob(Utils.query("mlt")));
          (data.roomId && (obj.roomId = data.roomId),
            data.roomKey && (obj.roomKey = data.roomKey),
            (Multiplayer2.usedMLTConfig = !0));
        } catch (e) {}
      if (obj) {
        if (_config && _config.roomKey == obj.roomKey && _config.roomId == obj.roomId) return;
        if (!obj.roomKey) throw "configure must define roomKey";
        if (!obj.playerClass) throw "configure must define playerClass";
        if (void 0 === obj.maxInRoom) throw "configure must define maxInRoom";
        (!0 !== obj.p2p && (obj.community = !0), (_config = obj));
      }
      return (
        _config.maxInRoom > 0 &&
          (_active
            ? ((_room = await Multiplayer2.establish(_config)).watcher &&
                _this.player &&
                _this.player.disable(),
              _this.events.sub(_room, GameCenterRoom2.ERROR, onError),
              _this.events.sub(_room, GameCenterRoom2.PROMOTED, onPromoted))
            : !1 === _this._invisible &&
              (_this.onVisible(),
              _this.delayedCall((_) => {
                !1 !== _this._invisible || Multiplayer.room || _this.onVisible();
              }, 1e3))),
        _room
      );
    }),
    (this.getShareConfig = async function () {
      return (
        await _this.wait((_) => !!_config),
        { roomId: _config.roomId, roomKey: _config.roomKey }
      );
    }),
    (this.onVisible = async function () {
      (_this.fxVisible && _this.fxVisible(), Utils.debounce(createConnection, 100));
    }),
    (this.clearMultiplayer = function () {
      if (!_this._invisible) {
        if ("boolean" != typeof _this._invisible) return _this.delayedCall(_this.onVisible, 100);
        (_this.player && (_this.player.visible = !1), this.onInvisible(), (_config = null));
      }
    }),
    (this.onInvisible = this.onDestroy =
      function () {
        _config?.alwaysOn ||
          (_this.flag("setVisible", !1),
          _this.fxInvisible && _this.fxInvisible(),
          _config &&
            (_this.events.unsub(PhysicalSync2.CONNECTION, onConnection),
            _this.events.unsub(PhysicalSync2.DISCONNECTION, onDisconnection),
            _this.events.unsub(GameCenter2.LOST_CONNECTION, onLostConnection),
            Multiplayer2.leave(_room),
            (_room = _active = !1),
            _this.player && _this.player.onDisconnect?.()));
      }),
    (this.onConnection = this.onDisconnection = function () {}),
    (this.synchronizedObjects = function (key) {
      return (_synced || (_synced = _this.initClass(SynchronizedObjects2, key)), _synced);
    }),
    (this.getPlayers = function (includeSelf = !1) {
      return includeSelf ? { ..._players, me: _this.player } : _players;
    }),
    (this.hasPlayer = function () {
      return _this.wait("player");
    }),
    (this.playersState = _playersState));
}),
