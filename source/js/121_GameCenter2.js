Class(function GameCenter2() {
  Inherit(this, Component);
  let _socket,
    _coords,
    _this = this,
    _id = Utils.timestamp();
  function getCoords() {
    if (!_this.useCoordinates) return ((_coords = [0, 0]), Promise.resolve());
    let promise = Promise.create();
    return (
      navigator.geolocation.getCurrentPosition(
        (data) => {
          ((_coords = [data.coords.latitude, data.coords.longitude]),
            _this.events.fire(_this.LOCATED),
            promise.resolve());
        },
        (error) => {
          _this.events.fire(_this.LOCATION_ERROR);
        },
      ),
      promise
    );
  }
  function connected() {
    (_this.events.fire(_this.CONNECTED),
      _this.events.sub(_socket, "server_data", handleServerData),
      _this.flag("connected", !0));
  }
  function handleServerData(e) {
    _this.events.fire(_this.SERVER_DATA, e);
  }
  ((this.userData = {}),
    (this.useCoordinates = !1),
    (this.ports = 1),
    (this.maxServerConnections = 900),
    (this.CONNECTED = "gamecenter2_connect"),
    (this.DISCONNECTED = "gamecenter2_disconnected"),
    (this.LOCATION_ERROR = "gamecenter2_location_error"),
    (this.LOCATED = "gamecenter2_located"),
    (this.DATA = "gamecenter2_data"),
    (this.START_GAME = "gamecenter2_start_game"),
    (this.END_GAME = "gamecenter2_end_game"),
    (this.LOST_CONNECTION = "gamecenter2_lost_connection"),
    (this.SERVER_DATA = "gamecenter2_server_data"),
    (this.BROADCAST = "gamecenter2_server_data"),
    (this.BLOCKED_ERROR = "gamecenter2_blocked_error"),
    (this.connect = async function (server) {
      let port =
          "number" == typeof this.ports ? ":" + (7100 + Math.random(0, this.ports - 1)) : "",
        connectTime = 0;
      (await (async (_) => {
        let promise = Promise.create();
        if ((_socket && _socket.close(), !(Date.now() - connectTime < 100)))
          return (
            (connectTime = Date.now()),
            (_this.server = server),
            (_socket = new SocketConnection2(server + port)),
            (_this.socket = _socket),
            _this.events.sub(_socket, SocketConnection2.OPEN, (_) => {
              (promise.resolve(), connected());
            }),
            _this.events.sub(_socket, SocketConnection2.BLOCKED, (_) => {
              (_this.events.fire(_this.BLOCKED_ERROR),
                AppState.set(_this.BLOCKED_ERROR, !0),
                (_this.BLOCKED = !0));
            }),
            _this.events.sub(_socket, SocketConnection2.CLOSE, (_) => {
              _this.BLOCKED ||
                (_this.flag("connected", !1),
                _this.events.fire(_this.LOST_CONNECTION, {
                  reconnected: (_) => _this.wait("connected"),
                }));
            }),
            _this.events.sub(_socket, SocketConnection2.ERROR, (_) => {
              _this.BLOCKED ||
                (_this.flag("connected", !1),
                _this.events.fire(_this.LOST_CONNECTION, {
                  reconnected: (_) => _this.wait("connected"),
                }));
            }),
            _this.events.sub(_socket, "broadcast", (e) => {
              (console.log("receive broadcast", e), _this.events.fire(_this.BROADCAST, e));
            }),
            promise
          );
      })(),
        _this.flag("initialized", !0));
    }),
    (this.locateUser = function () {
      getCoords();
    }),
    (this.findRoom = async function (type = "any", config) {
      await _this.wait("initialized");
      let promise = Promise.create(),
        find = function () {
          _this.roundTrip(
            "findAny",
            { coords: _coords, type: type, forceNewRoom: config.forceNewRoom },
            async (data) => {
              let room = new GameCenterRoom2(data.id, _socket);
              type.includes("community") && room.communityRoom();
              try {
                (await room.join(config), promise.resolve(room));
              } catch (e) {
                promise.reject();
              }
            },
          );
        };
      return (_coords ? find() : getCoords().then(find), promise);
    }),
    (this.joinRoom = async function (id, config, watcher) {
      await _this.wait("initialized");
      try {
        let room = new GameCenterRoom2(id, _socket);
        return (
          id.includes("community") && room.communityRoom(),
          await room.join(config, watcher),
          room
        );
      } catch (e) {
        throw "Couldn't join!";
      }
    }),
    (this.watchRoom = async function (id, watcher) {
      await _this.wait("initialized");
      try {
        let room = new GameCenterRoom2(id, _socket);
        return (
          id.includes("community") && room.communityRoom(),
          await room.watch(watcher),
          room
        );
      } catch (e) {
        throw "Couldn't join!";
      }
    }),
    (this.findNearby = async function (type = "any") {
      await _this.wait("initialized");
      let promise = Promise.create();
      if (!this.useCoordinates) throw "findNearby requires user coords";
      let find = function () {
        _this.roundTrip("findNearby", { coords: _coords, type: type }, (data) => {
          promise.resolve(data);
        });
      };
      return (_coords ? find() : getCoords().then(find), promise);
    }),
    (this.roundTrip = function (evt, data, callback) {
      let receive = (e) => {
        (_this.events.unsub(_socket, `${evt}_response`, receive), callback && callback(e));
      };
      (_this.events.sub(_socket, `${evt}_response`, receive), _socket.send(evt, data));
    }),
    (this.sendData = function (data = {}) {
      _socket && ((data.id = _id), _socket.send("server_data", data));
    }),
    (this.broadcast = function (data = {}) {
      _socket.send("broadcast", data);
    }),
    (this.locateServer = function (roomId) {
      let promise = Promise.create();
      return (_this.roundTrip("locate_server", { roomId: roomId }, promise.resolve), promise);
    }),
    (this.getRoomCount = async function (roomId) {
      let promise = Promise.create();
      return (_this.roundTrip("roomCount", { roomId: roomId }, promise.resolve), promise);
    }),
    this.get("coords", (v) => {
      _coords = v;
    }),
    this.get("coords", (_) => _coords));
}, "static"),
