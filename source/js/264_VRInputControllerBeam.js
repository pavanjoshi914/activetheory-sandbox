Class(
  function VRInputControllerBeam() {
    Inherit(this, Object3D);
    const _this = this;
    var _geom, _shader, _mesh, _color;
    (!(function initGeom() {
      _geom = new CylinderGeometry(0.005, 0, 2);
    })(),
      (function initShader() {
        ((_color = VRInputControllerBeam.getColor()),
          (_shader = _this.initClass(Shader, "VRInputControllerBeam", {
            uColor: { value: new Color(_color) },
            transparent: !0,
          })));
      })(),
      (function initMesh() {
        (_mesh = new Mesh(_geom, _shader)).renderOrder = 9999;
      })(),
      (function position() {
        ((_this.group.rotation.x = 0.5 * Math.PI),
          (_this.group.position.z = -1),
          _this.group.add(_mesh));
      })(),
      this.set("color", function (color) {
        (VRInputControllerBeam.setColor(color),
          _shader.set("uColor", new Color(color)),
          (_color = color));
      }),
      this.get("color", function () {
        return _color;
      }));
  },
  (_) => {
    var _color = "#ffffff";
    ((VRInputControllerBeam.setColor = function (color) {
      return (_color = color);
    }),
      (VRInputControllerBeam.getColor = function () {
        return _color;
      }));
  },
),
