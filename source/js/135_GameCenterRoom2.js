Class(
  function GameCenterRoom2(_id, _socket) {
    Inherit(this, Component);
    const _this = this;
    var _aliveTimer, _fallbackSocket, _roomConfig;
    ((this.id = _id), (this.host = !1), (this.players = []), (this.socket = _socket));
    var _waiting = {},
      _pending = [],
      _playerMap = new Map(),
      _players = _this.players;
    function handlePlayers(players) {
      let player;
      players.forEach((obj, i) => {
        (obj.id == GameCenter2.GCID
          ? (player = new GameCenterUser2(_socket, _this.isCommunity))
          : ((player = _playerMap.get(obj.id)),
            player ||
              ((player = createPlayer(obj.id, obj.data)), _playerMap.set(obj.id, player))),
          (_players[i] = player));
      });
    }
    function createPlayer(id, data, init) {
      data.data && (data = data.data);
      let player = _this.initClass(GameCenterPlayer2, id, _socket, data, init, _this.isCommunity);
      return (
        _this.events.sub(player, GameCenter2.DATA, playerData),
        _this.events.sub(player, Events.ERROR, playerDisconnect),
        _this.events.sub(player, GameCenterPlayer2.FALLBACK_SOCKET, fallbackSocket),
        _this.events.sub(player, Events.READY, async () => {
          (await defer(), _this.events.fire(GameCenterRoom2.PLAYER_READY, { player: player }));
        }),
        _waiting[id] && _waiting[id].resolve(player),
        player
      );
    }
    function fallbackSocket() {
      _fallbackSocket = !0;
    }
    function alive() {
      (_socket.send("alive"),
        Render.blurTime > 0 &&
          Date.now() - Render.blurTime > (_roomConfig.timeoutDisconnect || 6e6) &&
          (forceDisconnect(), _this.leave && _this.leave()));
    }
    function requestInitialState() {
      if (_this.events)
        try {
          _socket.send("request_state");
        } catch (e) {
          setTimeout(requestInitialState, 50);
        }
    }
    function addListeners() {
      (_this.events.sub(_socket, "player_disconnect", playerDisconnect),
        _this.events.sub(_socket, "become_host", becomeHost),
        _this.events.sub(_socket, "open_connection", openConnection),
        _this.events.sub(_socket, "establish_rtc", establishRTC),
        _this.events.sub(_socket, "ws_data", websocketData),
        _this.events.sub(_socket, "promote_watcher", promoteWatcher),
        _this.events.sub(_socket, "rebroadcast_players", rebroadcastPlayers),
        _this.events.sub(_socket, "start_game", startGame),
        _this.events.sub(_socket, "end_game", endGame),
        _this.events.sub(_socket, "force_disconnect", forceDisconnect),
        _this.events.sub(_socket, "update_user_data", updateUserData),
        _this.events.sub(_socket, "pin", handlePin),
        _this.events.sub(_socket, "unpin", handleUnpin),
        _this.events.sub(GameCenter2.LOST_CONNECTION, closeRoom),
        _this.events.sub(_socket, SocketConnection2.BINARY, communityData));
    }
    function updateUserData({ data: data }) {
      _players.forEach((player) => {
        player.id == data.gcID &&
          ((player.data = data.data),
          player.data.data && (player.data = player.data.data),
          player.events.fire(GameCenterPlayer2.UPDATE_DATA, {
            player: player,
            data: player.data,
          }));
      });
    }
    function forceDisconnect(e) {
      _this.events.fire(GameCenterRoom2.ERROR);
    }
    function closeRoom() {
      _this.destroy();
    }
    function startGame(e) {
      (_this.events.fire(GameCenter2.START_GAME, e), (_this.playing = !0));
    }
    function endGame(e) {
      (_this.events.fire(GameCenter2.END_GAME, e), (_this.playing = !1));
    }
    function establishRTC(e) {
      let found = !1;
      if (
        (_players.forEach((player) => {
          player.id == e.from && ((found = !0), player.connection.establish(e));
        }),
        !found)
      ) {
        let player = createPlayer(e.from, e.data);
        (_players.push(player), _playerMap.set(e.gcID, player), player.connection.establish(e));
      }
    }
    function playerDisconnect(e) {
      let toRemove;
      (_playerMap.delete(e.gcID),
        _players.forEach((player) => {
          player.id == e.gcID &&
            (player.disconnect(),
            (toRemove = player),
            _this.events.fire(GameCenterRoom2.PLAYER_DISCONNECT, { player: player }),
            player.destroy());
        }),
        toRemove && _players.remove(toRemove));
    }
    function becomeHost(e) {
      ((_this.host = !0), _this.events.fire(GameCenterRoom2.BECOME_HOST));
    }
    function rebroadcastPlayers({ data: data }) {
      data.forEach((obj) => {
        obj.id != GameCenter2.GCID && ((obj.gcID = obj.id), openConnection(obj));
      });
    }
    function openConnection(e) {
      if (_playerMap.has(e.gcID)) return;
      let player = createPlayer(e.gcID, e.data, !0);
      (_playerMap.set(e.gcID, player),
        _players.push(player),
        _this.events.fire(GameCenterRoom2.PLAYER_JOIN, { player: player }));
    }
    function playerData(e) {
      _this.events.fire(GameCenter2.DATA, e);
    }
    function websocketData(e) {
      let player = _playerMap.get(e.from);
      player && player.connection.wsData(e);
    }
    function promoteWatcher() {
      _this.flag("canPromote") && (_this.join(), _this.events.fire(GameCenterRoom2.PROMOTED));
    }
    function communityData({ data: data }) {
      _pending.length = 0;
      for (let i = data.length - 1; i > -1; i--) {
        let obj = data[i],
          player = _playerMap.get(obj.from);
        player &&
          !_pending.includes(obj.from) &&
          (player.onMessage(obj), _pending.push(obj.from));
      }
    }
    function handlePin(e) {
      let player;
      (_players.forEach((p) => {
        p.id == e.message.playerId && (player = p);
      }),
        _this.events.fire(GameCenterRoom2.PIN, { message: e.message, player: player }));
    }
    function handleUnpin(e) {
      let player;
      (_players.forEach((p) => {
        p.id == e.message.playerId && (player = p);
      }),
        _this.events.fire(GameCenterRoom2.UNPIN, { message: e.message, player: player }));
    }
    ((this.onDestroy = function () {
      this.leave && this.leave();
    }),
      (this.updateUserData = function (data = GameCenter2.userData) {
        ((GameCenter2.userData = data),
          GameCenter2.GCID &&
            _socket.send("update_user_data", { gcID: GameCenter2.GCID, data: data }));
      }),
      (this.create = function (type, data = {}) {
        ((_this.host = !0),
          GameCenter2.roundTrip(
            "create",
            {
              id: _id,
              coords: GameCenter2.coords,
              type: type,
              MAX_IN_ROOM: data.maxInRoom,
              TIMEOUT_DISCONNECT: data.timeoutDisconnect,
            },
            _this.join,
          ));
      }),
      (this.join = function (data = {}) {
        if (_this.flag("joined")) return Promise.resolve();
        (_this.flag("joined", !0), _this.flag("watching", !1));
        let promise = Promise.create();
        return (
          (_roomConfig = data).timeoutDisconnect > 0 &&
            (_roomConfig.timeoutDisconnect = Math.max(_roomConfig.timeoutDisconnect, 5e3)),
          GameCenter2.roundTrip(
            "join",
            {
              id: _id,
              user: GameCenter2.userData,
              MAX_IN_ROOM: data.maxInRoom,
              TIMEOUT_DISCONNECT: data.timeoutDisconnect,
              type: data.type,
            },
            (e) => {
              if (!e.success) return promise.reject();
              (e.host && (_this.host = !0),
                (GameCenter2.GCID = e.myID),
                handlePlayers(e.players),
                addListeners(),
                (_aliveTimer = setInterval(alive, 4e3)),
                promise.resolve(),
                setTimeout(requestInitialState, 500));
            },
          ),
          promise
        );
      }),
      (this.watch = function (canPromote) {
        let promise = Promise.create();
        return (
          _this.flag("canPromote", canPromote),
          _this.flag("watching", !0),
          GameCenter2.roundTrip("watch", { id: _id, user: GameCenter2.userData }, (e) => {
            if (!e.success) return promise.reject();
            ((GameCenter2.GCID = e.myID),
              handlePlayers(e.players),
              addListeners(),
              promise.resolve());
          }),
          promise
        );
      }),
      (this.leave = function () {
        ((_this.leave = null),
          clearTimeout(_aliveTimer),
          _this.flag("joined", !1),
          _players.forEach((player) => player.disconnect()),
          GameCenter2.roundTrip("leave", { id: _id, user: GameCenter2.userData }),
          _this.destroy());
      }),
      (this.broadcast = function (data) {
        if (_players.length && !_this.flag("watching")) {
          ((data.from = GameCenter2.GCID),
            _fallbackSocket || _this.isCommunity || (data = JSON.stringify(data)));
          for (let i = 0; i < _players.length; i++) _players[i].connection.emit(data);
        }
      }),
      (this.start = function (data) {
        _this.host && _socket.send("start_game", data);
      }),
      (this.end = function (data) {
        _this.host && _socket.send("end_game", data);
      }),
      (this.pin = function (data, timeInSeconds = 5) {
        ((data.playerId = GameCenter2.GCID),
          _socket.send("pin", {
            message: data,
            time: timeInSeconds,
            userData: GameCenter2.userData,
            playerId: GameCenter2.GCID,
          }));
      }),
      (this.unpin = function (data) {
        ((data.playerId = GameCenter2.GCID),
          _socket.send("unpin", { playerId: GameCenter2.GCID, message: data }));
      }),
      (this.communityRoom = function () {
        _this.isCommunity = !0;
      }),
      (this.waitForPlayer = function (id) {
        return _playerMap.has(id)
          ? _playerMap.get(id)
          : ((_waiting[id] = Promise.create()), _waiting[id]);
      }),
      this.get("me", (_) => {
        for (let i = 0; i < _players.length; i++) {
          let player = _players[i];
          if (player.me) return player;
        }
      }),
      this.get("watcher", (_) => _this.flag("watching")));
  },
  () => {
    ((GameCenterRoom2.PLAYER_DISCONNECT = "gc_room2_player_dc"),
      (GameCenterRoom2.BECOME_HOST = "gc2_become_host"),
      (GameCenterRoom2.PLAYER_JOIN = "gc2_player_join"),
      (GameCenterRoom2.PLAYER_READY = "gc2_player_ready"),
      (GameCenterRoom2.PROMOTED = "gc2_player_promoted"),
      (GameCenterRoom2.ERROR = "gc2_room_error"),
      (GameCenterRoom2.PIN = "gc2_room_pin"),
      (GameCenterRoom2.UNPIN = "gc2_room_unpin"));
  },
),
Module(function GenerateTube() {
  this.exports = function generate(numSides = 8, subdivisions = 50, openEnded = !1) {
    let geom = new CylinderGeometry(1, 1, 1, numSides, subdivisions, openEnded);
    (geom.applyMatrix(new Matrix4().makeRotationZ(Math.PI / 2)),
      require("BufferToVertices").toVertices(geom));
    let tmpVec = new Vector2(),
      xPositions = [],
      angles = [],
      uvs = [],
      vertices = geom.vertices,
      faceVertexUvs = geom.faceVertexUvs[0],
      indices = [];
    geom.faces.forEach((face, i) => {
      let { a: a, b: b, c: c } = face,
        verts = [vertices[a], vertices[b], vertices[c]],
        faceUvs = faceVertexUvs[i];
      verts.forEach((v, j) => {
        tmpVec.set(v.y, v.z).normalize();
        let angle = Math.atan2(tmpVec.y, tmpVec.x);
        (angles.push(angle),
          xPositions.push(v.x),
          uvs.push(faceUvs[j].toArray()),
          indices.push(Math.abs(Math.round(Math.range(v.x, -0.5, 0.5, 0, subdivisions - 1)))));
      });
    });
    let posArray = new Float32Array(xPositions),
      angleArray = new Float32Array(angles),
      uvArray = new Float32Array(2 * uvs.length);
    for (let i = 0; i < posArray.length; i++) {
      let [u, v] = uvs[i];
      ((uvArray[2 * i + 0] = u), (uvArray[2 * i + 1] = v));
    }
    let geometry = new Geometry();
    return (
      geometry.addAttribute(
        "position",
        new GeometryAttribute(new Float32Array(3 * posArray.length), 3),
      ),
      geometry.addAttribute("angle", new GeometryAttribute(angleArray, 1)),
      geometry.addAttribute("cIndex", new GeometryAttribute(new Float32Array(indices), 1)),
      geometry.addAttribute("tuv", new GeometryAttribute(uvArray, 2)),
      (geometry.indexLookup = indices),
      geom.destroy(),
      geometry
    );
  };
}),
