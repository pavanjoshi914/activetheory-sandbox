Class(function SnapshotFramePingPong(_fxScene) {
  Inherit(this, Component);
  const _this = this;
  let _rtClone;
  function loop() {
    (_this.rt || (_this.rt = _fxScene.rt),
      _this.rt && !_rtClone && (_rtClone = _this.rt.clone()),
      _this.rt &&
        _rtClone &&
        ((_this.rt.width === _rtClone.width && _this.rt.height === _rtClone.height) ||
          _rtClone.setSize(_this.rt.width, _this.rt.height),
        ([_rtClone, _this.rt] = [_this.rt, _rtClone]),
        _fxScene.useRT(_this.rt)));
  }
  ((_this.rt = _fxScene.rt),
    _this.rt && (_rtClone = _this.rt.clone()),
    _this.startRender(loop, _fxScene.nuke));
}),
