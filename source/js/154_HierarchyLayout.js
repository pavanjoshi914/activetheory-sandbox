Class(function HierarchyLayout(_data, createObjects) {
  Inherit(this, Component);
  const _this = this;
  var _animation;
  (!(async function () {
    ((_animation = new HierarchyAnimation(_data, createObjects, !0)),
      (_this.group = _animation.group),
      (_animation.loop = !0),
      await _animation.ready(),
      _animation.update());
  })(),
    (this.ready = function () {
      return _animation.ready();
    }),
    this.set("scale", (s) => (_animation.scale = s)));
}),
