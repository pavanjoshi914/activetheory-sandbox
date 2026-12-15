Class(function PlayerView2() {
  Inherit(this, Object3D);
  const _this = this;
  ((this.state = this.parent.state),
    (this.bindLink = this.parent.bindLink),
    (this.bindEvent = this.parent.bindEvent),
    (this.bindGlobal = this.parent.bindGlobal),
    (this.bindGlobalEvent = this.parent.bindGlobalEvent),
    (this.fireEvent = this.parent.fireEvent),
    (this.setPlayerData = PlayerModel2.set),
    (this.setUserData = function () {}),
    (this.onDisconnect = function () {}),
    (this.getIndex = function () {
      let gcPlayer = _this.parent.gcPlayer;
      return Multiplayer2.room.players.indexOf(gcPlayer);
    }));
}),
