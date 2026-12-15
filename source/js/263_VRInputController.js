Class(function VRInputController(_type, _config) {
  Inherit(this, Object3D);
  const _this = this;
  var _body,
    _beam,
    _point,
    _hitPositionRequested,
    _beamRequested,
    _grip = new Matrix4(),
    _target = new Matrix4(),
    _q = new Quaternion(),
    _v3 = new Vector3(),
    _haptics = {},
    _buttons = {},
    _joystick = { x: 0, y: 0 };
  ((this.isVrController = !0), (this.pointer = new Vector3()));
  const PHYSICAL_SYNC = !!window.PhysicalSync;
  function initBody() {
    _body = _this.initClass(_config.body, { controller: _this, type: _type });
  }
  function loop() {
    (_grip.decompose(_this.group.position, _this.group.quaternion, _this.group.scale),
      _this.group.updateMatrixWorld(!0),
      _this.group.getWorldPosition(_this.group.worldPos),
      _this.group.getWorldQuaternion(_this.group.worldQuat),
      _this.pointer.set(0, 0, -1).applyQuaternion(_this.group.worldQuat),
      PHYSICAL_SYNC && PhysicalSync.realignObject(_this.group));
  }
  function beforeRender() {
    (_config.enableHitHaptics &&
      _hitPositionRequested &&
      !_point.group.visible &&
      _this.triggerHaptics(0.4, 30),
      _beam && (_beam.group.visible = _beamRequested),
      _point && (_point.group.visible = _hitPositionRequested),
      (_beamRequested = !1),
      (_hitPositionRequested = !1));
  }
  function getButtonLabel(i) {
    let label;
    switch (i) {
      case 0:
        label = "trigger";
        break;
      case 1:
        label = "side_trigger";
        break;
      case 2:
        label = "touch_pad";
        break;
      case 3:
        label = "joy_click";
        break;
      case 4:
        label = "a";
        break;
      case 5:
        label = "b";
    }
    return label;
  }
  (!(function () {
    (!(function initConfig() {
      _config || (_config = {});
      _config.body || (_config.body = VRInputControllerBody);
      _config.beam || (_config.beam = VRInputControllerBeam);
      _config.point || (_config.point = VRInputControllerPoint);
    })(),
      initBody(),
      (function initBeam() {
        (_beam = _this.initClass(_config.beam)).group.visible = !1;
      })());
    let velocity = new VelocityTracker(_this.group.position);
    (velocity.start(),
      (_this.velocity = velocity.value),
      Interaction3D.useInput(_this),
      RenderManager.camera.wrapper.add(_this.group),
      _this.startRender(loop),
      _this.startRender(beforeRender, RenderManager.BEFORE_RENDER));
  })(),
    this.get("target", (_) => _target),
    this.set("target", (m) => _target.fromArray(m)),
    this.get("grip", (_) => _grip),
    this.set("grip", (m) => _grip.fromArray(m)),
    this.get("color", (_) => _beam.color),
    this.set("color", (c) => {
      _beam.color = c;
    }),
    this.get("body", (_) => _body.mesh),
    this.get("handedness", (_) => _this.inputSource.handedness),
    (this.setHitPosition = function (hit) {
      _point &&
        _point.group &&
        hit &&
        hit.point &&
        (_point.group.position.copy(hit.point),
        _v3.copy(hit.face.normal),
        hit.object.getWorldQuaternion(_q),
        _v3.applyQuaternion(_q),
        _v3.add(hit.point),
        _point.group.lookAt(_v3),
        (_hitPositionRequested = !0));
    }),
    (this.applyControllerConfig = function (config) {
      ((_config = config),
        _body && (_this.group.remove(_body.group), _body.destroy(), (_body = null)),
        initBody());
    }),
    (this.processGamepad = function (gamepad) {
      gamepad.buttons.forEach((b, i) => {
        b.pressed
          ? _buttons[i] ||
            ((_buttons[i] = !0),
            _this.events.fire(VRInput.BUTTON, {
              pressed: !0,
              label: getButtonLabel(i),
              controller: _this,
            }))
          : _buttons[i] &&
            ((_buttons[i] = !1),
            _this.events.fire(VRInput.BUTTON, {
              pressed: !1,
              label: getButtonLabel(i),
              controller: _this,
            }));
      });
      let joyX = gamepad.axes[2],
        joyY = gamepad.axes[3];
      ((joyX == _joystick.x && joyY == _joystick.y) ||
        ((_joystick.x = joyX),
        (_joystick.y = joyY),
        (_joystick.controller = _this),
        _this.events.fire(VRInput.JOYSTICK, _joystick)),
        1 == _haptics.needsUpdate &&
          gamepad.hapticActuators &&
          gamepad.hapticActuators.length &&
          ((_haptics.needsUpdate = !1),
          gamepad.hapticActuators[0].pulse(_haptics.strength, _haptics.time)));
    }),
    (this.onDestroy = function () {
      (RenderManager.camera.wrapper.remove(_this.group), World.SCENE.remove(_point.group));
    }),
    (this.setBeamColor = function (color) {
      _beam && (_beam.color = color);
    }),
    (this.showBeam = function () {
      _beam && (_beamRequested = !0);
    }),
    (this.hideBeam = function () {}),
    (this.triggerHaptics = function (strength, time) {
      if ("number" != typeof strength || "number" != typeof time)
        throw "triggerHaptics requires (strength, time)";
      ((_haptics.strength = strength), (_haptics.time = time), (_haptics.needsUpdate = !0));
    }));
}),
