Class(function PlayerModel2() {
  Inherit(this, Model);
  const _this = this;
  var _room;
  ((this.UPDATE = "player2_model_update"),
    (this.state = AppState.createLocal()),
    (this.state._set = this.state.set),
    (this.state.set = this.set),
    (function () {
      ((_this.data = Storage.get("playerModel") || {}), (GameCenter2.userData = _this.data));
      for (let key in _this.data) _this.state._set(key, _this.data[key]);
      _this.dataReady = !0;
    })(),
    (this.set = function (key, value) {
      _this.data[key] !== value &&
        ((_this.data[key] = value),
        Storage.set("playerModel", _this.data),
        _room && _room.updateUserData(_this.data),
        _this.events.fire(_this.UPDATE),
        _this.state._set(key, value));
    }),
    (this.get = function (key) {
      return _this.data[key];
    }),
    (this.useRoom = function (room) {
      _room = room;
    }));
}, "static"),
