Class(function GLUITextureDragHelper(_capture, $obj) {
  Inherit(this, Component);
  const _this = this;
  function dragMove(e) {
    (_this.flag("persist") ||
      (e || _capture.unbindMove(),
      e &&
        _this.flag("handMode") &&
        e.hit.distance > _this.distanceThreshold &&
        _capture.unbindMove()),
      !_this.onDragMove || (_this.flag("persist") && !e) || _this.onDragMove(e));
  }
  function vrButton(e) {
    _this.flag("persist") ||
      ("trigger" == e.label &&
        (e.pressed ? _this.flag("hover") && _capture.bindMove() : _capture.unbindMove()));
  }
  function mouseDown(e) {
    _this.flag("persist") ||
      (_this.flag("mouse_down", !0), _this.flag("hover") && _capture.bindMove());
  }
  function mouseUp(e) {
    _this.flag("persist") || (_this.flag("mouse_down", !1), _capture.unbindMove());
  }
  function hover(e) {
    _this.flag("persist") ||
      (_this.flag("hover", "over" == e.action),
      window.VRInput &&
        (VRInput.isSetupFakeHands || VRInput.isSetupHands) &&
        (_this.flag("handMode", !0), _capture.bindMove()));
  }
  ((this.distanceThreshold = 0.2),
    $obj && $obj.interact(hover, (_) => {}),
    (function addListeners() {
      (_this.events.sub(Mouse.input, Interaction.START, mouseDown),
        _this.events.sub(Mouse.input, Interaction.END, mouseUp),
        window.VRInput &&
          VRInput.ready().then((_) => {
            VRInput.controllers.forEach((c) => {
              _this.events.sub(VRInput.BUTTON, vrButton);
            });
          }));
    })(),
    (_capture.onDragMove = dragMove),
    (this.persistMove = function () {
      (_capture.bindMove(), _this.flag("persist", !0));
    }));
}),
Module(function FirefoxGPUFixer() {
  this.exports = function () {
    GPU.detect("radeon r9 200") &&
      ("mac" == Device.system.os || Device.pixelRatio > 1) &&
      (Device.graphics.webgl.gpu = "radeon pro 455");
  };
}),
