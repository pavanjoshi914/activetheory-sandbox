Class(function FragCompositor() {
  Inherit(this, Component);
  const _this = this;
  this._initCompositor = function (obj) {
    ((_this.shader = _this.initClass(Shader, obj.shader, _this.parent[obj.uniforms.slice(1)])),
      (_this.basicShader = _this.initClass(
        Shader,
        obj.basicShader || "ScreenQuad",
        _this.parent[obj.uniforms.slice(1)],
      )),
      (_this.compositor = _this.initClass(FXSceneCompositor, _this.shader, {
        basicShader: _this.basicShader,
      })),
      RenderManager.type == RenderManager.NORMAL &&
        (obj.scene || World.SCENE).add(_this.compositor.mesh));
  };
}),
