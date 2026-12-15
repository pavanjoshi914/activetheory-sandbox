Class(function VRInput() {
  Inherit(this, Component);
  const _this = this;
  var _sources,
    _session,
    _frame,
    _reference,
    _controller,
    _matrix,
    _identity,
    _controllers = [],
    _handColors = {},
    _hands = {},
    _fakeHands = {};
  function onXRFrame(t, frame) {
    ((_session = (_frame = frame).session),
      _frame.getViewerPose(_reference),
      (function updateControllers() {
        _sources = _session.inputSources;
        for (let index = 0; index < _sources.length; ++index) {
          let source = _sources[index];
          if (source.hand) {
            if (
              (_hands[source.handedness] ||
                (_hands[source.handedness] = _this.initClass(VRInputHand, source.handedness)),
              _handColors[source.handedness] &&
                _hands[source.handedness].setColor(_handColors[source.handedness]),
              _hands[source.handedness].update(_frame, source.hand, _reference),
              !_this.flag("handsActive"))
            ) {
              (_this.flag("handsActive", !0),
                _controllers.forEach((c) => (c.group.visible = !1)));
              for (let key in _fakeHands) _fakeHands[key].group.visible = !1;
              for (let key in _hands) _hands[key].group.visible = !0;
              _this.isSetupFakeHands = !1;
            }
          } else {
            let pose = _frame.getPose(source.targetRaySpace, _reference);
            if (!pose) continue;
            if ((_matrix.fromArray(pose.transform.matrix), _matrix.equals(_identity))) continue;
            let handedness = source.handedness,
              controller = _controllers.find((c) => c.handedness === handedness);
            if (!controller) {
              controller = _this.initClass(VRInputController, handedness, _controller);
              let insertIndex = Math.min(index, _controllers.length);
              _controllers.splice(insertIndex, 0, controller);
            }
            if (
              ((controller.inputSource = source),
              source.gamepad && controller.processGamepad(source.gamepad),
              pose && pose.transform && (controller.grip = pose.transform.matrix),
              _this.useControllerHands &&
                (_fakeHands[handedness] ||
                  (_fakeHands[handedness] = _this.initClass(
                    VRInputControllerHand,
                    handedness,
                    controller,
                  )),
                _handColors[source.handedness] &&
                  _fakeHands[handedness].setColor(_handColors[source.handedness]),
                (_fakeHands[handedness].handedness = handedness),
                _fakeHands[handedness].update(pose.transform.matrix),
                _controllers.forEach((c) => (c.group.visible = !1))),
              _this.isSetupHands && _this.flag("handsActive"))
            ) {
              if ((_this.flag("handsActive", !1), _this.useControllerHands))
                for (let key in _fakeHands) _fakeHands[key].group.visible = !0;
              else _controllers.forEach((c) => (c.group.visible = !0));
              for (let key in _hands) _hands[key].group.visible = !1;
              _this.isSetupHands = !1;
            }
          }
        }
        !_this.isSetup && _controllers[0] && (_this.isSetup = !0);
        !_this.isSetupHands &&
          _hands.left &&
          _this.flag("handsActive") &&
          ((_this.isSetupHands = !0),
          Promise.all([_hands.left.ready(), _hands.right.ready()]).then((_) => {
            Interaction3D.useInput([..._hands.left.tips, ..._hands.right.tips]);
          }),
          _this.events.fire(_this.CHANGE, { type: "hands" }));
        _this.isSetupFakeHands ||
          !_fakeHands.left ||
          _this.flag("handsActive") ||
          ((_this.isSetupFakeHands = !0),
          Promise.all([_fakeHands.left.ready(), _fakeHands.right.ready()]).then((_) => {
            Interaction3D.useInput([..._fakeHands.left.tips, ..._fakeHands.right.tips]);
          }),
          _this.events.fire(_this.CHANGE, { type: "controllers" }));
      })());
  }
  async function setup() {
    if (RenderManager.type == RenderManager.WEBVR) {
      var session = await XRDeviceManager.getVRSession();
      session &&
        ((_matrix = new Matrix4()),
        new Matrix4(),
        (_identity = new Matrix4()),
        (_reference = await RenderManager.camera.getFrameOfReference()),
        session.addEventListener("selectstart", onSelectStart),
        session.addEventListener("selectend", onSelectEnd),
        session.addEventListener("native", nativeEvent),
        await _this.wait(100),
        (RenderManager.renderer.onFrame = onXRFrame),
        await _this.wait(_this, "isSetup"),
        _this.events.fire(XRDeviceManager.CONTROLS_START));
    }
  }
  function nativeEvent(e) {
    if (_this.enabled)
      for (let controller of _controllers)
        controller.inputSource == e.inputSource &&
          ((e.controller = controller), controller.events.fire(_this.NATIVE, e));
  }
  function onSelectStart(e) {
    if (_this.enabled)
      for (let controller of _controllers)
        controller.inputSource == e.inputSource &&
          ((e.controller = controller), controller.events.fire(_this.SELECT_START, e));
  }
  function onSelectEnd(e) {
    if (_this.enabled)
      for (let controller of _controllers)
        controller.inputSource == e.inputSource &&
          ((e.controller = controller), controller.events.fire(_this.SELECT_END, e));
  }
  ((this.SELECT_START = "select_start"),
    (this.SELECT_END = "select_end"),
    (this.NATIVE = "native"),
    (this.BUTTON = "vr_button"),
    (this.JOYSTICK = "vr_joystick"),
    (this.CHANGE = "vr_input_change"),
    (async function () {
      (await Hydra.ready(),
        (function addHandlers() {
          _this.events.sub(XRDeviceManager.SESSION_START, setup);
        })(),
        (_this.enabled = !0));
    })(),
    this.get("controllers", (_) => _controllers),
    (this.setControllerConfig = function (config) {
      _controller = config;
      for (let controller of _controllers) controller.applyControllerConfig(config);
    }),
    (this.ready = function () {
      return _this.wait("isSetup");
    }),
    (this.getHandType = function () {
      return _this.isSetupHands ? "real" : "fake";
    }),
    (this.handsReady = function () {
      return Promise.race([_this.wait("isSetupHands"), _this.wait("isSetupFakeHands")]);
    }),
    (this.getHand = function (type) {
      return _this.isSetupHands ? _hands[type] : _fakeHands[type];
    }),
    (this.setHandColor = function (handedness, color) {
      ((_handColors[handedness] = color),
        _this.isSetupHands
          ? _hands[handedness].setColor(color)
          : _fakeHands[handedness].setColor(color));
    }),
    (this.setBeamColor = async function (color) {
      await _this.ready();
      for (let controller of _controllers) controller.setBeamColor(color);
    }),
    (this.setControllerObject = function (Class) {
      _this.setControllerConfig({ body: Class });
    }));
}, "static"),
