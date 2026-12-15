Class(function UserInputMouseTouch() {
  Inherit(this, AbstractUserInput);
  const _this = this;
  var _plane,
    _hoverMeshes = [],
    _activeHover = null;
  function loop() {
    if (
      World.CAMERA &&
      (_this.position.copy(
        ScreenProjection.find(_this.parent.camera).unproject(
          Mouse,
          _this.parent.pointerDistanceFromCamera,
        ),
      ),
      (_this.position.velocity = _this.velocity.value),
      _hoverMeshes.length &&
        (function performHoverCheck() {
          let [newHover] = Raycaster.find(World.CAMERA).checkHit(_hoverMeshes);
          newHover
            ? _activeHover
              ? newHover.object !== _activeHover.object &&
                (_activeHover.object.__uiHover({
                  action: "out",
                  hit: _activeHover,
                  mesh: _activeHover.object,
                }),
                newHover.object.__uiHover({
                  action: "over",
                  newHover: newHover,
                  mesh: newHover.object,
                }),
                (_activeHover = newHover))
              : (newHover.object.__uiHover({
                  action: "over",
                  newHover: newHover,
                  mesh: newHover.object,
                }),
                (_activeHover = newHover))
            : _activeHover &&
              (_activeHover.object.__uiHover({
                action: "out",
                hit: _activeHover,
                mesh: _activeHover.object,
              }),
              (_activeHover = null));
        })(),
      _plane)
    ) {
      let [hit] = Raycaster.find(World.CAMERA).checkHit(_plane, Mouse);
      hit
        ? ((_this.plane2D.x = Math.range(hit.uv.x, 0, 1, -1, 1)),
          (_this.plane2D.y = Math.range(hit.uv.y, 0, 1, -1, 1)))
        : ((_this.plane2D.x = -10), (_this.plane2D.y = -10));
    }
  }
  function touchStart(e) {
    _this.down();
  }
  function touchMove(e) {}
  function touchEnd(e) {
    _this.up();
  }
  ((this.activeInput = !0),
    _this.startRender(loop, 24),
    (function addListeners() {
      (_this.events.sub(Mouse.input, Interaction.START, touchStart),
        _this.events.sub(Mouse.input, Interaction.MOVE, touchMove),
        _this.events.sub(Mouse.input, Interaction.END, touchEnd));
    })(),
    (this.bindClick = function (obj, hover, click) {
      (hover && ((obj.__uiHover = hover), _hoverMeshes.push(obj)),
        click && Interaction3D.find(World.CAMERA).add(obj, null, click),
        (obj.hitDestroy = () => this.unbindClick(obj)));
    }),
    (this.unbindClick = function (obj) {
      (_hoverMeshes.remove(obj), Interaction3D.find(World.CAMERA).remove(obj));
    }),
    (this.bindProximity = function (obj, hover, click) {
      this.bindClick(obj, hover, click);
    }),
    (this.unbindProximity = function (obj) {
      this.unbindClick(obj);
    }),
    (this.alignToPlane = function (mesh) {
      _plane = mesh;
    }));
}),
