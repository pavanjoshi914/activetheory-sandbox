Class(
  function Player2(PlayerClass, _id, _player, _playerData = {}) {
    (Inherit(this, Object3D), Inherit(this, PhysicalLink2, _id));
    const _this = this;
    var _view,
      _playerId = _player.id;
    function updateState(data) {
      for (let key in data) _this.state.set(key, data[key]);
    }
    ((this.gcPlayer = _player),
      (this.state = AppState.createLocal()),
      (this.data = _player.data),
      _player.data && _player.data.data && (this.data = _player.data.data),
      (function () {
        let playerData = {};
        for (let key in _playerData) playerData[key] = _playerData[key];
        if (
          ((playerData.local = !_id),
          (_this.view = _view = _this.initClass(PlayerClass, playerData)),
          !_view.setUserData)
        )
          throw "Player2 :: View must inherit PlayerView2";
        (_this.bindLink(_this.group, "player"),
          _id
            ? (function initRemote() {
                let data = _player.data;
                data.data && (data = data.data);
                (updateState(data),
                  _view.setUserData(data, _player),
                  _this.events.sub(_player, GameCenterPlayer2.UPDATE_DATA, ({ data: data }) => {
                    (data.data && (data = data.data),
                      _view.setUserData(data, _player),
                      updateState(data));
                  }));
              })()
            : (async function initLocal() {
                (_view.setUserData(PlayerModel2.data),
                  updateState(PlayerModel2.data),
                  _this.events.sub(PlayerModel2, PlayerModel2.UPDATE, (_) => {
                    (_view?.setUserData?.(PlayerModel2.data), updateState(PlayerModel2.data));
                  }));
              })(),
          _this.events.fire(Player2.JOIN, { player: _this }));
      })(),
      (this.onDisconnect = async function () {
        (_this.parent.onDisconnection && _this.parent.onDisconnection(_this),
          await _view?.onDisconnect?.(),
          _this.parent &&
            (_this.events.fire(Player2.LEAVE, {
              id: _playerId,
              player: _this,
              playerData: _this.data,
            }),
            tween(_this.group.scale, { x: 0, y: 0, z: 0 }, 300, "easeOutCubic").onComplete(
              (_) => {
                (_this.parent && _this.parent.group && _this.parent.group.remove(_this.group),
                  _this.destroy && _this.destroy());
              },
            )));
      }),
      (this.disable = function () {
        _this.group.visible = !1;
      }),
      (this.enable = function () {
        _this.group.visible = !0;
      }));
  },
  (_) => {
    ((Player2.JOIN = "player2_join"), (Player2.LEAVE = "player2_leave"));
  },
),
