Class(function GameCenterSocket(_socket) {
  Inherit(this, Component);
  this.emit = function (data = {}) {
    _socket.sendBinary(data);
  };
}),
