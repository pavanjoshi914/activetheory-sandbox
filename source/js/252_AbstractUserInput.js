Class(function AbstractUserInput() {
  Inherit(this, Component);
  const _this = this;
  var _downTime;
  ((this.position = new Vector3()),
    (this.quaternion = new Quaternion()),
    (this.plane2D = new Vector2()),
    (this.isDown = !1),
    (this.directionVec = new Vector3()),
    (this.velocity = new VelocityTracker(_this.position)),
    this.velocity.start(),
    (this.down = function () {
      ((_this.isDown = !0), _this.events.fire(UserInput.DOWN), (_downTime = Render.TIME));
    }),
    (this.up = function () {
      ((_this.isDown = !1),
        Render.TIME - _downTime < 500 && _this.click(),
        _this.events.fire(UserInput.UP));
    }),
    (this.click = function () {
      _this.events.fire(UserInput.CLICK);
    }));
}),
