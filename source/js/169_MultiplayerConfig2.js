Class(function MultiplayerConfig2(_params) {
  (_params.server &&
    MultiplayerConfig2.connectedServer !== _params.server &&
    ((MultiplayerConfig2.connectedServer = _params.server), Multiplayer2.connect(_params.server)),
    this.parent.configure({
      roomKey: _params.roomKey,
      roomId: _params.roomId,
      playerClass: window[_params.playerClass],
      maxInRoom: _params.maxInRoom || 50,
      playerData: _params.data,
      watcher: _params?.data?.watcher || !1,
      alwaysOn: _params?.data?.alwaysOn || !1,
    }));
}),
