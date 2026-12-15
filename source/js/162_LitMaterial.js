Class(function LitMaterial(_mesh, _shader, _group, _input) {
  ((_shader.receiveLight = !0),
    (_shader.receiveShadow = !0),
    _shader.addUniforms({
      tMap: { value: Utils3D.getTexture("assets/images/_scenelayout/black.jpg") },
    }));
}),
