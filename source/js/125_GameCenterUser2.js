Class(function GameCenterUser2(_socket, _community) {
  Inherit(this, Component);
  ((this.connection = new (_community ? GameCenterSocket2 : GameCenterNull2)(_socket)),
    (this.me = !0),
    (this.data = GameCenter2.userData),
    (this.id = GameCenter2.GCID),
    (this.disconnect = function () {}));
}),
