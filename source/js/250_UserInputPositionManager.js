Class(function UserInputPositionManager() {
  Inherit(this, Component);
  const _this = this;
  var _type;
  const pointer = new Vector3(99999, 99999, 99999),
    leftHand = new Vector3(99999, 99999, 99999),
    rightHand = new Vector3(-99999, -99999, -99999),
    _inputs = _this.parent.inputs;
  function switchToBody() {
    (_this.stopRender(handlePointer),
      _this.stopRender(handleVR),
      AppState.set("UserInput/hand0", AppState.get("UserInputBody/leftHand3D")),
      AppState.set("UserInput/hand1", AppState.get("UserInputBody/rightHand3D")));
  }
  function handleVR() {
    (leftHand.set(99999, 99999, 99999),
      rightHand.set(-99999, -99999, -99999),
      _inputs.length <= 2
        ? (_inputs[0] && leftHand.copy(_inputs[0].position),
          _inputs[1] && rightHand.copy(_inputs[1].position))
        : _inputs.forEach((input, i) => {
            input.type == _type &&
              (i % 2 == 0 ? leftHand.copy(input.position) : rightHand.copy(input.position));
          }));
  }
  function handlePointer() {
    pointer.lerp(_inputs[0].position, 0.5);
  }
  (AppState.set("UserInput/hand0", leftHand),
    AppState.set("UserInput/hand1", rightHand),
    AppState.set("UserInput/pointer", pointer),
    AppState.bind("UserInputBody/detected", switchToBody),
    (this.update = function (type) {
      ((_type = type),
        _inputs.forEach((input) => {
          "controller" != input.type ||
            input.addedEvents ||
            ((input.addedEvents = !0),
            _this.events.sub(input.controller, VRInput.BUTTON, (e) =>
              AppState.set("UserInput/VRButton", e, !0),
            ),
            _this.events.sub(input.controller, VRInput.JOYSTICK, (e) =>
              AppState.set("UserInput/VRJoystick", e, !0),
            ));
        }));
    }),
    (this.initVR = function () {
      _this.startRender(handleVR);
    }),
    (this.initPointer = function () {
      _this.startRender(handlePointer);
    }));
}),
