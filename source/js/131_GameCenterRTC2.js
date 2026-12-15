Class(function GameCenterRTC2(_id, _socket, _initiator, _parent) {
  Inherit(this, Component);
  var _peer,
    _data,
    _fallbackSocket,
    _timeout,
    _this = this;
  function fallbackToSocket() {
    (clearTimeout(_timeout),
      _socket.send("ws_data", { from: GameCenter2.GCID, fallbackToSocket: !0 }),
      (_fallbackSocket = !0),
      _this.events.fire(Events.READY, { socket: !0 }));
  }
  function sendNegotiation(type, sdp) {
    let data = { to: _id, type: type, sdp: sdp };
    _socket.send("establish_rtc", data);
  }
  function dataMessage(e) {
    _this.onMessage && _this.onMessage(JSON.parse(e.data));
  }
  function dataOpen(e) {
    _this.events.fire(Events.READY);
  }
  function dataClose(e) {
    (clearTimeout(_timeout), _this.events.fire(Events.ERROR, { gcID: _id }));
  }
  function dataError(e) {
    _this.events.fire(Events.ERROR, { gcID: _id });
  }
  (!(function initPeerConnection() {
    ((_peer = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] })),
      (_timeout = _this.delayedCall(fallbackToSocket, 7e3)),
      (_peer.onicecandidate = (e) => {
        _peer && e && e.candidate && sendNegotiation("candidate", e.candidate);
      }),
      ((_data = _peer.createDataChannel("gamecenter", {
        ordered: !1,
        negotiated: !0,
        id: 7,
      })).onmessage = dataMessage),
      (_data.onopen = dataOpen),
      (_data.onclose = dataClose),
      (_data.onerror = dataError),
      (_peer.ondatachannel = (e) => {
        ((e.channel.onmessage = dataMessage),
          (e.channel.onclose = dataClose),
          (e.channel.onerror = dataError));
      }),
      (_peer.onconnectionstatechange = (e) => {
        switch (_peer.iceConnectionState) {
          case "connected":
            (_this.flag("connected", !0), clearTimeout(_timeout));
            break;
          case "disconnected":
            _this.flag("connected", !1);
        }
      }),
      (_peer.oniceconnectionstatechange = (e) => {
        "failed" == _peer.iceConnectionState && fallbackToSocket();
      }));
  })(),
    _initiator &&
      (async function initConnection() {
        let sdp = await _peer.createOffer();
        (_peer.setLocalDescription(sdp), sendNegotiation("offer", sdp));
      })(),
    (this.establish = function (data) {
      if (_peer)
        switch (data.type) {
          case "candidate":
            !(function processIce(iceCandidate) {
              if (!_this.flag("connected"))
                try {
                  _peer.addIceCandidate(new RTCIceCandidate(iceCandidate));
                } catch (e) {
                  _this.events.fire(Events.ERROR, { gcID: _id });
                }
            })(data.sdp);
            break;
          case "offer":
            !(async function processOffer(offer) {
              if (!_this.flag("connected"))
                try {
                  await _peer.setRemoteDescription(new RTCSessionDescription(offer));
                  let sdp = await _peer.createAnswer();
                  (_peer
                    .setLocalDescription(sdp)
                    .catch((e) => _this.events.fire(Events.ERROR, { gcID: _id })),
                    sendNegotiation("answer", sdp));
                } catch (e) {}
            })(data.sdp);
            break;
          case "answer":
            !(async function processAnswer(answer) {
              if (!_this.flag("connected")) {
                try {
                  await _peer.setRemoteDescription(new RTCSessionDescription(answer));
                } catch (e) {
                  _this.events.fire(Events.ERROR, { gcID: _id });
                }
                return !0;
              }
            })(data.sdp);
        }
    }),
    (this.emit = function (data) {
      if (("string" != typeof data && (data = JSON.stringify(data)), _fallbackSocket))
        _socket.sendBinary(data);
      else {
        if (_data && "open" != _data.readyState) return;
        try {
          _data && _data.send(data);
        } catch (e) {}
      }
    }),
    (this.wsData = function (data) {
      if (data.fallbackToSocket)
        return ((_fallbackSocket = !0), void _this.events.fire(Events.READY));
      _this.onMessage && _this.onMessage(data);
    }),
    (this.close = function () {
      _peer &&
        (_peer.close(),
        (_peer.onconnectionstatechange = null),
        (_peer.ondatachannel = null),
        (_peer.oniceconnectionstatechange = null),
        (_peer.onicecandidate = null),
        (_peer = null),
        clearTimeout(_timeout));
    }));
}),
