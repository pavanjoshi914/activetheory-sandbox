Class(function GameCenterUser(_socket, _community) {
  Inherit(this, Component);
  ((this.connection = new (_community ? GameCenterSocket : GameCenterNull)(_socket)),
    (this.me = !0),
    (this.data = GameCenter.userData),
    (this.id = GameCenter.GCID),
    (this.disconnect = function () {}));
}),
