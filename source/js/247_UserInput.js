Class(function UserInput() {
  Inherit(this, Component);
  const _this = this;
  var _vr, _gazeSelector, _manager;
  function updateState() {
    for (let i = 0; i < _this.inputs.length; i++)
      _this.inputs[i].updateVRState && _this.inputs[i].updateVRState(_this.inputs);
  }
  ((this.inputs = []),
    (this.DOWN = "user_input_down"),
    (this.UP = "user_input_up"),
    (this.CLICK = "user_input_click"),
    (this.pointerDistanceFromCamera = 1),
    (this.camera = null),
    (async function () {
      (await Hydra.ready(),
        await Hydra.ready(),
        await RenderManager.initialized,
        (_this.camera = World.CAMERA),
        (_manager = _this.initClass(UserInputPositionManager)),
        window.UserInputBody && (_this.body = _this.initClass(UserInputBody)),
        RenderManager.type != RenderManager.VR
          ? (_this.inputs.push(_this.initClass(UserInputMouseTouch)),
            _this.flag("loaded", !0),
            _manager.initPointer())
          : ((_vr = !0),
            _manager.initVR(),
            VRInput.ready().then((_) => {
              (VRInput.controllers.forEach((controller) => {
                _this.inputs.push(
                  _this.initClass(UserInputVRController, controller, "controller"),
                );
              }),
                _this.inputs.forEach((inp) => (inp.active = !inp.handedness)),
                _this.flag("loaded", !0),
                updateState(),
                _manager.update("controller"));
            }),
            VRInput.handsReady().then((_) => {
              (_this.inputs.push(
                _this.initClass(UserInputVRController, VRInput.getHand("left"), "hand"),
              ),
                _this.inputs.push(
                  _this.initClass(UserInputVRController, VRInput.getHand("right"), "hand"),
                ),
                _this.flag("loaded", !0),
                updateState(),
                _manager.update("hand"),
                _this.inputs.forEach((inp) => (inp.active = inp.handedness)),
                _this.events.sub(VRInput.CHANGE, (type) => {
                  _manager.update("controllers" == type ? "controller" : "hand");
                  let left = VRInput.getHand("left");
                  for (let i = 0; i < _this.inputs.length; i++)
                    if (_this.inputs[i].controller == left) return;
                  (_this.inputs.push(
                    _this.initClass(UserInputVRController, VRInput.getHand("left"), "hand"),
                  ),
                    _this.inputs.push(
                      _this.initClass(UserInputVRController, VRInput.getHand("right"), "hand"),
                    ),
                    updateState(),
                    _this.inputs.forEach(
                      (inp) => (inp.active = "hands" == type ? inp.handedness : !inp.handedness),
                    ));
                }));
            })));
    })(),
    (this.bindClick = async function (obj, hover, click) {
      (await _this.ready(), _this.inputs.forEach((inp) => inp.bindClick(obj, hover, click)));
    }),
    (this.unbindClick = async function (obj) {
      (await _this.ready(), _this.inputs.forEach((inp) => inp.unbindClick(obj)));
    }),
    (this.bindGaze = async function (obj, hover, click) {
      _vr
        ? (_gazeSelector || (_gazeSelector = UserInputGazeSelector.instance()),
          _gazeSelector.bind(obj, hover, click))
        : _this.bindClick(obj, hover, click);
    }),
    (this.unbindGaze = function (obj) {
      _gazeSelector && _gazeSelector.unbind(obj);
    }),
    (this.getGaze = function () {
      return (_gazeSelector || (_gazeSelector = UserInputGazeSelector.instance()), _gazeSelector);
    }),
    (this.bindProximity = async function (obj, hover, click) {
      (await _this.ready(), _this.inputs.forEach((inp) => inp.bindProximity(obj, hover, click)));
    }),
    (this.unbindProximity = async function (obj) {
      (await _this.ready(), _this.inputs.forEach((inp) => inp.unbindProximity(obj)));
    }),
    (this.alignToPlane = async function (mesh) {
      (await _this.ready(), _this.inputs.forEach((inp) => inp.alignToPlane(mesh)));
    }),
    (this.ready = function () {
      return _this.wait("loaded");
    }),
    (this.getGazeMesh = function () {
      return (
        _gazeSelector || (_gazeSelector = UserInputGazeSelector.instance()),
        _gazeSelector.mesh
      );
    }),
    (this.resetGaze = function (animateIn = !1) {
      _gazeSelector &&
        (_gazeSelector.reset(),
        animateIn && !_gazeSelector.isVisible && _gazeSelector.animateIn());
    }));
}, "static"),
