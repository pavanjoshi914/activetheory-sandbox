Class(function UserInputVRController(_controller, _type) {
  Inherit(this, AbstractUserInput);
  const _this = this;
  var _plane,
    _hoverMeshes = [],
    _activeHover = null,
    _proximity = [],
    _v3 = new Vector3();
  const ZERO = new Vector3();
  function initProximitySphere(obj) {
    let box = new Box3().setFromObject(obj);
    obj.__proximitySphere = box.getBoundingSphere();
  }
  function intersects(objA, objB) {
    return (
      objA.__proximitySphere || initProximitySphere(objA),
      objB.__proximitySphere || initProximitySphere(objB),
      objA.__proximitySphere.center.copy(objA.getWorldPosition()),
      objB.__proximitySphere.center.copy(objB.getWorldPosition()),
      objA.__proximitySphere.intersectsSphere(objB.__proximitySphere)
    );
  }
  function loop() {
    if (
      _controller.body &&
      _controller.body.getWorldPosition &&
      World.CAMERA &&
      !_controller.body.getWorldPosition().equals(ZERO) &&
      _controller.group.visible
    ) {
      if (
        (_v3.copy(_controller.pointer),
        _this.position.copy(_controller.group.position),
        _this.quaternion.copy(_controller.group.quaternion),
        _controller.isAbstractHand && _this.position.copy(_controller.body.position),
        _hoverMeshes.length &&
          (function performHoverCheck() {
            let [newHover] = Raycaster.checkFromValues(
              _hoverMeshes,
              World.CAMERA.position,
              _this.directionVec,
            );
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
        _proximity.length)
      )
        for (let i = _proximity.length - 1; i > -1; i--) {
          let mesh = _proximity[i];
          mesh.visible &&
            (_controller.isAbstractHand &&
              _controller.tips.forEach((t) => {
                t.body && intersects(t.body, mesh) && fireProximity(mesh, t.body);
              }),
            intersects(_controller.body, mesh) && fireProximity(mesh, _controller.body));
        }
      if (_plane) {
        let [hit] = Raycaster.find(World.CAMERA).checkFromValues(
          _plane,
          _controller.group.position,
          _v3,
        );
        hit
          ? ((_this.plane2D.x = Math.range(hit.uv.x, 0, 1, -1, 1)),
            (_this.plane2D.y = Math.range(hit.uv.y, 0, 1, -1, 1)))
          : ((_this.plane2D.x = -10), (_this.plane2D.y = -10));
      }
    }
  }
  function fireProximity(mesh, body) {
    Render.TIME - mesh.__uiFireTime < 500 ||
      ((mesh.__uiFireTime = Render.TIME),
      mesh.__uiClick &&
        mesh.__uiClick({
          action: "click",
          mesh: mesh,
          handedness: _controller.handedness,
          controller: _controller,
          hitBody: body,
        }));
  }
  function button(e) {
    World.CAMERA &&
      !_controller.body.getWorldPosition().equals(ZERO) &&
      _controller.group.visible &&
      "trigger" === e.label &&
      (e.pressed
        ? (_this.down(),
          _controller.isAbstractHand || Interaction3D.useInput(_controller),
          UserInput.inputs.forEach((inp) => (inp.activeInput = !1)),
          (_this.activeInput = !0))
        : (_this.up(),
          _activeHover &&
            _activeHover.object.__uiClick({
              action: "click",
              mesh: _activeHover.object,
              hit: _activeHover.hit,
            })));
  }
  ((this.controller = _controller),
    (this.type = _type),
    (function addListeners() {
      _this.events.sub(_controller, VRInput.BUTTON, button);
    })(),
    _this.startRender(loop, 24, World.NUKE),
    "right" !== _controller.handedness ||
      _controller.isAbstractHand ||
      (Interaction3D.useInput(_controller), (_this.activeInput = !0)),
    (_this.position.velocity = _this.velocity.value),
    (this.bindClick = function (obj, over, click) {
      ((obj.__uiHover = over),
        (obj.__uiClick = click),
        _hoverMeshes.push(obj),
        (obj.hitDestroy = (_) => _hoverMeshes.remove(obj)));
    }),
    (this.unbindClick = function (obj) {
      _hoverMeshes.remove(obj);
    }),
    (this.bindProximity = function (obj, over, click) {
      ((obj.__uiHover = over),
        (obj.__uiClick = click),
        _proximity.push(obj),
        (obj.hitDestroy = (_) => _proximity.remove(obj)));
    }),
    (this.unbindProximity = function (obj) {
      _proximity.remove(obj);
    }),
    (this.alignToPlane = function (plane) {
      _plane = plane;
    }),
    (this.setState = function (hoverMeshes, proximity) {
      ((_hoverMeshes = [...hoverMeshes]), (_proximity = [...proximity]));
    }),
    (this.updateVRState = function (array) {
      array.forEach((obj) => {
        obj.setState && obj != _this && obj.setState(_hoverMeshes, _proximity);
      });
    }),
    (this.getPosRelativeTo = function (head) {
      return (_v3.set(head.x, 0, head.z), _v3.add(_this.position), _v3);
    }),
    (this.triggerHaptics = function (strength, time) {
      _controller.triggerHaptics && _controller.triggerHaptics(strength, time);
    }));
}),
