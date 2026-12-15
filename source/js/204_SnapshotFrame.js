Class(function SnapshotFrame(_texture, _options = {}) {
  Inherit(this, FXScene);
  const _this = this;
  var _mesh;
  if (_texture.isAppState) {
    let params = _texture;
    (((_options = params).nuke = _this.parent.nuke || params.nuke),
      ("string" == typeof (_texture = params.texture) || _texture instanceof String) &&
        (_texture = _this.parent[_texture.trim().split(".").slice(-1)]));
  } else
    (_options.nuke ||
      !_texture.nuke ||
      _texture instanceof FXLayer ||
      (_options.nuke = _texture.nuke),
      _options.nuke || (_options.nuke = World.NUKE));
  function loop() {
    World.RENDERER.renderSingle(_mesh, _this.nuke.camera, _this.rt);
  }
  !(function () {
    (_options.uniforms || (_options.uniforms = {}),
      _this.create(_options.nuke, _options),
      (_this.preventRender = !0));
    let shader = _this.initClass(Shader, _options?.shaderName || "SnapshotFrame", {
      tMap: { value: _texture },
      ..._options.uniforms,
      depthWrite: !1,
    });
    ((_this.shader = shader),
      ((_mesh = new Mesh(World.QUAD, shader)).frustumCulled = !1),
      _this.startRender(loop, _options.nuke));
  })();
}),
