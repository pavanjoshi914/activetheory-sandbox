Class(
  function UserInputGazeSelector() {
    Inherit(this, Component);
    const _this = this;
    var _over,
      _mesh,
      _shader,
      _wrapper,
      _objects = [],
      _test = [],
      _v3 = new Vector3(),
      _raycaster = Raycaster.find(World.CAMERA),
      _mouse = new Vector2(),
      lastDistance = 2;
    ((this.prevent = !1), (this.snapToPosition = !1), (this.trackingTime = 1500));
    const renderSlot =
      RenderManager.type === RenderManager.NORMAL ? Camera.instance() : RenderManager.EYE_RENDER;
    function startTracking() {
      _this.tracking ||
        _shader.uniforms.uVisible.value < 0.5 ||
        ((_this.tracking = !0),
        (_this.finishedTracking = !1),
        _over && (_over.__hasTracked = !0),
        _this.events.fire(UserInputGazeSelector.TRACKING_STARTED, { object: _over }),
        _this.startRender(track, renderSlot),
        _shader.tween("uAlpha", 0.9, _this.trackingTime / 3, "easeOutSine"),
        _shader.tween("uAlpha2", 0.25, _this.trackingTime / 3, "easeOutSine"),
        _shader.set("uTime", 0),
        _shader.tween("uTime", 1, _this.trackingTime, "easeInOutSine"),
        (_this.timeout = _this.delayedCall((_) => {
          ((_this.finishedTracking = !0),
            stopTracking(),
            _this.animateOut(),
            _over && _over.__gazeClick && _over.__gazeClick({ action: "click", mesh: _over }));
        }, _this.trackingTime)));
    }
    function stopTracking() {
      _this.tracking &&
        ((_this.tracking = !1),
        _this.events.fire(UserInputGazeSelector.TRACKING_STOPPED, {
          object: _over,
          finished: _this.finishedTracking,
        }),
        _this.stopRender(track, renderSlot),
        _this.timeout && clearTimeout(_this.timeout),
        _shader.tween("uAlpha", 0.2, 500, "linear"),
        _shader.tween("uAlpha2", 0.8, 500, "linear"),
        _this.finishedTracking || _shader.tween("uTime", 0, 1e3, "easeOutSine"));
    }
    function positionSelector() {
      Utils3D.positionInFrontOfCamera(_wrapper, lastDistance);
    }
    function track() {
      if (!_over) return;
      _v3.set(0, 0, -1).applyQuaternion(World.CAMERA.quaternion);
      let [hit] = _raycaster.checkFromValues(_over, World.CAMERA.position, _v3);
      hit &&
        RenderManager.type == RenderManager.VR &&
        _this.snapToPosition &&
        (_wrapper.position.copy(hit.point),
        (lastDistance = hit.point.distanceTo(World.CAMERA.position)),
        _wrapper.lookAt(World.CAMERA.position));
    }
    function loop() {
      if ((_mouse.lerp(Mouse.tilt, 0.1), positionSelector(), !_objects.length || _this.prevent))
        return;
      _test.length = 0;
      for (let i = _objects.length - 1; i > -1; i--) {
        let obj = _objects[i];
        obj.determineVisible() && _test.push(obj);
      }
      _v3.set(0, 0, -1).applyQuaternion(World.CAMERA.quaternion);
      let [hit] = _raycaster.checkFromValues(_test, World.CAMERA.position, _v3);
      if (hit)
        if (_over)
          !_over ||
            _over.__hasTracked ||
            _over.__preventTrack ||
            (_over.__gazeHover && _over.__gazeHover({ action: "over", mesh: hit.object }),
            startTracking());
        else {
          if ((((_over = hit.object).__hasTracked = !1), _over.__preventTrack)) return;
          (_over.__gazeHover && _over.__gazeHover({ action: "over", mesh: hit.object }),
            startTracking());
        }
      else
        _over &&
          (_over.__gazeHover && _over.__gazeHover({ action: "out" }),
          (_over.__hasTracked = !1),
          (_over = null),
          stopTracking());
    }
    (!(function initMesh() {
      ((_wrapper = new Group()),
        World.SCENE.add(_wrapper),
        (_shader = _this.initClass(Shader, "GazeSelector", {
          uColor: { value: new Color(Colors.grey[0]) },
          uTime: { value: 0 },
          uAlpha: { value: 0 },
          uAlpha2: { value: 0.8 },
          uVisible: { value: 0 },
          transparent: !0,
          depthWrite: !1,
          depthTest: !1,
          blending: Shader.ADDITIVE_BLENDING,
        })),
        (_this.mesh = _mesh = new Mesh(World.PLANE, _shader)),
        _mesh.scale.setScalar(Device.mobile.phone ? 1.25 : 0.9),
        _wrapper.add(_mesh),
        (_wrapper.renderOrder = 9999),
        positionSelector());
    })(),
      (this.bind = function (obj, hover, click) {
        _objects.some((el) => el.id === obj.id) ||
          ((obj.__gazeHover = hover),
          (obj.__gazeClick = click),
          _objects.push(obj),
          _this.animateIn());
      }),
      (this.unbind = function (obj) {
        if (!obj) return;
        let lengthBefore = _objects.length;
        ((_objects = _objects.filter((el) => el.id !== obj.id)),
          _over &&
            _over.id === obj.id &&
            (_over.__gazeHover && _over.__gazeHover({ action: "out" }),
            (_over.__hasTracked = !1),
            (_over = null),
            stopTracking()),
          lengthBefore && 0 === _objects.length && _this.isVisible && _this.animateOut());
      }),
      (_this.reset = function () {
        (_shader.set("uTime", 0),
          _shader.tween("uAlpha", 0.2, 2e3, "easeInOutSine"),
          _shader.tween("uAlpha2", 0.8, 2e3, "easeInOutSine"),
          (lastDistance = 2));
      }),
      (_this.animateIn = function () {
        return (
          (_this.isVisible = !0),
          _this.startRender(loop, renderSlot),
          (_this.finishedTracking = !1),
          _shader.tween("uVisible", 1, 2e3, "easeInOutSine"),
          (_wrapper.scale.x = _wrapper.scale.y = 1.2),
          tween(_wrapper.scale, { x: 1, y: 1 }, 2e3, "easeInOutCubic").promise()
        );
      }),
      (_this.animateOut = async function () {
        ((_this.isVisible = !1),
          _shader.tween("uTime", 0, 10, "easeOutSine"),
          await _shader.tween("uVisible", 0, 1e3, "easeOutSine").promise(),
          _this.stopRender(loop, renderSlot),
          _over &&
            (_over.__gazeHover && _over.__gazeHover({ action: "out" }),
            (_over.__hasTracked = !1),
            (_over = null)),
          stopTracking());
      }),
      (this.getMesh = function () {
        return _mesh;
      }),
      Dev.expose("gazeObjects", () => _objects));
  },
  "singleton",
  () => {
    ((UserInputGazeSelector.TRACKING_STARTED = "gaze_selector_tracking_started"),
      (UserInputGazeSelector.TRACKING_STOPPED = "gaze_selector_tracking_stopped"));
  },
),
