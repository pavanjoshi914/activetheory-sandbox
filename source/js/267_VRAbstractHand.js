Class(
  function VRAbstractHand() {
    Inherit(this, Object3D);
    const _this = this;
    ((this.pointer = new Vector3()), (this.isAbstractHand = !0));
    var _targetColor = new Color();
    const PHYSICAL_SYNC = !!window.PhysicalSync;
    function loop() {
      if ((PHYSICAL_SYNC && PhysicalSync.realignObject(_this.group), _this.thumb)) {
        for (let i = _this.tips.length - 1; i > -1; i--) _this.tips[i].update();
        _this.pointer.set(0, 0, -1).applyQuaternion(_this.index.quaternion);
        let distance = _this.thumb.position.distanceTo(_this.index.position);
        _this.flag("pinching") && distance > 0.025
          ? (_this.flag("pinching", !1),
            _this.events.fire(VRInputHand.PINCH, { action: "end", hand: _this }))
          : !_this.flag("pinching") &&
            distance <= 0.015 &&
            (_this.flag("pinching", !0),
            _this.events.fire(VRInputHand.PINCH, { action: "start", hand: _this }));
      }
      _this.index && _this.pointer.set(0, 0, -1).applyQuaternion(_this.index.quaternion);
    }
    (!(function createBody() {
      ((_this.body = Utils3D.createDebug(0.07)), (_this.body.shader.neverRender = !0));
      let velocity = new VelocityTracker(_this.body.position);
      (velocity.start(), (_this.velocity = velocity.value));
    })(),
      (function initShader() {
        ((_this.shader = VRAbstractHand.shader
          ? VRAbstractHand.shader.clone()
          : _this.initClass(Shader, "VRHand", {
              transparent: !0,
              uColor: { value: new Color("#ffffff") },
              uStatic: { value: 0 },
            })),
          (_this.shader.uniforms.uColor = { value: new Color() }));
      })(),
      _this.startRender(loop),
      (_this.setColor = function (colorHex) {
        (_targetColor.set(colorHex), _this.shader.uniforms.uColor.value.lerp(_targetColor, 0.07));
      }),
      (_this.setShader = function (shader) {
        _this.shader = shader;
      }));
  },
  (_) => {
    VRAbstractHand.useShader = function (shader) {
      VRAbstractHand.shader = shader;
    };
  },
),
