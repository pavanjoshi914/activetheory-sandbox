Class(
  function GameCenterPlayer2(_id, _socket, _data, _initiator, _community) {
    Inherit(this, Component);
    var _this = this,
      _evt = { target: _this, id: _id },
      _results = [],
      _messages = {},
      _lastMessage = Render.TIME;
    function sendPing() {
      if (_results.length >= 3) return;
      let message = { _ping: !0 };
      ((message.id = Utils.timestamp()),
        (message.outTime = Date.now()),
        (message.to = _id),
        (message.from = GameCenter2.GCID),
        (_messages[message.id] = message),
        _this.emit(message));
    }
    function handlePing(data) {
      if (_messages[data.id]) {
        let difference = Date.now() - data.inTime;
        (_results.unshift(difference),
          (_this.offset = difference),
          _results.length < 3
            ? sendPing()
            : (function calculate() {
                (_this.flag("ready", !0),
                  _this.events.fire(Events.READY),
                  _results.length > 3 && (_results = _results.slice(0, 3)),
                  _results.sort((a, b) => a - b),
                  (_this.offset = _results[1]));
              })());
      } else ((data.inTime = Date.now()), _this.emit(data));
    }
    function onMessage(data) {
      if (!data.to || data.to == GameCenter2.GCID) {
        if (((_this.ping = Render.TIME - _lastMessage), (_lastMessage = Render.TIME), data._ping))
          return handlePing(data);
        ((_evt.player = _this), (_evt.data = data), _this.events.fire(GameCenter2.DATA, _evt));
      }
    }
    function ready(e) {
      _this.connection.isNull ||
        _this.parent.flag("watcher") ||
        (e.socket && _this.events.fire(GameCenterPlayer2.FALLBACK_SOCKET),
        _this.delayedCall(() => {
          sendPing();
        }, 10));
    }
    ((this.connection = _this.initClass(
      _community ? GameCenterNull2 : GameCenterRTC2,
      _id,
      _socket,
      _initiator,
      _this,
    )),
      (this.id = _id),
      (this.data = _data),
      (this.offset = 0),
      (this.ping = 0),
      (function addListeners() {
        _this.connection.isNull ||
          (_this.events.sub(_this.connection, Events.READY, ready),
          _this.events.bubble(_this.connection, Events.ERROR),
          (_this.connection.onMessage = onMessage));
      })(),
      (this.onMessage = onMessage),
      (this.emit = function (data) {
        _this.connection.emit(data.length ? data : JSON.stringify(data));
      }),
      (this.disconnect = function () {
        (_this.connection.close(), _this.events.fire(GameCenter2.DISCONNECTED));
      }),
      (this.connected = function () {
        return _this.wait("ready");
      }),
      (this.sever = function () {
        _this.videos?.forEach((v) => v.destroy());
      }));
  },
  (_) => {
    ((GameCenterPlayer2.UPDATE_DATA = "gcp2_update_data"),
      (GameCenterPlayer2.FALLBACK_SOCKET = "gcp2_fallback_socket"));
  },
),
