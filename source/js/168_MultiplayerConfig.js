Class(function MultiplayerConfig(_params) {
  (_params.server &&
    MultiplayerConfig.connectedServer !== _params.server &&
    ((MultiplayerConfig.connectedServer = _params.server), Multiplayer.connect(_params.server)),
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
