Class(function GameCenterSocket2(_socket) {
  Inherit(this, Component);
  this.emit = function (data = {}) {
    _socket.sendBinary(data);
  };
}),
