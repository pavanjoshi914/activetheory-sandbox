Class(function VRInputControllerBody() {
  Inherit(this, Object3D);
  const _this = this;
  !(async function () {
    let geom = await GeomThread.loadGeometry(Assets.getPath("~assets/geometry/hand_indexed.bin")),
      shader = _this.initClass(Shader, "VRInputControllerDefault", {
        uAlpha: { value: 0.5 },
        transparent: !0,
        depthWrite: !1,
        side: Shader.DOUBLE_SIDE,
      }),
      mesh = new Mesh(geom, shader);
    (_this.group.add(mesh), (_this.mesh = mesh), (mesh.renderOrder = 9999));
  })();
}),
