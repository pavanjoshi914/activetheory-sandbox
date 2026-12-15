Class(function UI3DLayer(_input, _group, _id) {
  Inherit(this, Object3D);
  const _this = this;
  var _config, _obj;
  function completeShader(shader) {
    let transparent = _input.get("transparent"),
      depthWrite = _input.get("depthWrite"),
      depthTest = _input.get("depthTest"),
      blending = _input.get("blending"),
      castShadow = _input.get("castShadow"),
      side = _input.get("side"),
      receiveShadow = _input.get("receiveShadow"),
      renderOrder = _input.getNumber("renderOrder");
    ("boolean" == typeof depthWrite && (shader.depthWrite = shader.mesh.depthWrite = depthWrite),
      "boolean" == typeof depthTest && (shader.depthTest = shader.mesh.depthTest = depthTest),
      "boolean" == typeof transparent && (shader.transparent = transparent),
      "boolean" == typeof castShadow && (shader.mesh.castShadow = castShadow),
      "boolean" == typeof receiveShadow && (shader.receiveShadow = receiveShadow),
      "number" == typeof renderOrder && (shader.mesh.renderOrder = renderOrder),
      blending && (shader.blending = blending),
      side && (shader.side = side));
  }
  ((function () {
    ((_config = InputUIL.create(_input.prefix + "ui3d", _group)),
      _config.add("class"),
      _config.add("visibilityTest"),
      _config.addToggle("retina"),
      _config.setLabel("Config"));
    let testString = _config.get("visibilityTest");
    if (testString && testString.length && !eval(testString)) return;
    let className = _config.get("class");
    if (!className || 0 == _input.get("visible")) return;
    let wildcard = _input.get("wildcard");
    if (!window[className]) throw `UI3DLayer :: ${className} doesn't exist!`;
    let obj = _this.initClass(window[className], {
      data: wildcard,
      uil: { input: _input, group: _group, id: _id },
    });
    if (!obj.$gluiObject)
      throw `UI3DLayer :: ${className} not instance of UI3D (or create() hasn't been called)`;
    (completeShader(obj.$gluiObject.shader),
      GLUIUtils.setRetinaMode(
        obj.$gluiObject,
        _config.get("retina") || UI3DLayer.overrideRetina,
        _this,
      ),
      GLUIUtils.isRetinaMode(obj.$gluiObject)
        ? _this.flag("retina", !0)
        : obj.$gluiObject.enable3D(),
      (_obj = obj));
  })(),
    (_this.getObject = function () {
      return _obj;
    }),
    (this.onDestroy = function () {
      _this.flag("retina") && GLUI.Scene.remove(_obj.$gluiObject);
    }),
    _this.get("renderOrder", () => _obj?.$gluiObject.shader.mesh.renderOrder),
    _this.set("renderOrder", (renderOrder) => {
      _obj && (_obj.$gluiObject.shader.mesh.renderOrder = renderOrder);
    }));
}),
