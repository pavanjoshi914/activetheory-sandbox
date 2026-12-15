Class(
  function VRInputControllerPoint() {
    Inherit(this, Object3D);
    const _this = this;
    var _geom, _shader, _mesh, _color, _borderColor;
    (!(function initGeom() {
      ((_color = VRInputControllerPoint.getColor()),
        (_borderColor = VRInputControllerPoint.getBorderColor()),
        (_geom = World.PLANE));
    })(),
      (function initShader() {
        _shader = _this.initClass(Shader, "VRInputControllerPoint", {
          uColor: { value: new Color(_color) },
          uBorderColor: { value: new Color(_borderColor) },
          uAlpha: { value: 1 },
          depthTest: !1,
          transparent: !0,
        });
      })(),
      (function initMesh() {
        ((_mesh = new Mesh(_geom, _shader)).scale.setScalar(0.02),
          (_mesh.renderOrder = 1e4),
          (_this.group.visible = !1),
          _this.group.add(_mesh));
      })(),
      this.set("color", function (color) {
        (VRInputControllerPoint.setColor(color),
          _shader.set("uColor", new Color(color)),
          (_color = color));
      }),
      this.get("color", function () {
        return _color;
      }),
      this.set("borderColor", function (color) {
        (VRInputControllerPoint.setBorderColor(color),
          _shader.set("uBorderColor", new Color(color)),
          (_borderColor = color));
      }),
      this.get("borderColor", function () {
        return _borderColor;
      }));
  },
  (_) => {
    var _color = "#ffffff",
      _borderColor = "#000000";
    ((VRInputControllerPoint.setColor = function (color) {
      return (_color = color);
    }),
      (VRInputControllerPoint.getColor = function () {
        return _color;
      }),
      (VRInputControllerPoint.setBorderColor = function (color) {
        return (_borderColor = color);
      }),
      (VRInputControllerPoint.getBorderColor = function () {
        return _borderColor;
      }));
  },
),
