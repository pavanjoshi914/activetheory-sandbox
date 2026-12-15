  Class(function GazeCamera(_input, _group) {
    Inherit(this, BaseCamera);
    const _this = this;
    var _strength = { v: 1 },
      _cacheObj = {},
      _move = new Vector3(),
      _position = new Vector3(),
      _wobble = new Vector3(),
      _rotation = 0,
      _wobbleAngle = Math.radians(Math.rand(0, 360)),
      _innerGroup = new Group(),
      _viewportFocusOffset = new Vector3(),
      _hasViewportFocusOffset = !1,
      _manualRender = !1,
      _quaternion = new Quaternion(),
      _useCustomMove = !1,
      _prevMoveX = 0;
    const V3_ZERO = new Vector3(0);
    function loop() {
      _hasViewportFocusOffset && _this.camera.position.sub(_viewportFocusOffset);
      let moveX = 0,
        moveY = 0;
      (_useCustomMove
        ? ((moveX = Math.clamp(_this.customMove.x, -1, 1)),
          (moveY = Math.clamp(_this.customMove.y, -1, 1)))
        : _this.useAccelerometer && Mobile.Accelerometer && Mobile.Accelerometer.connected
          ? ((moveX = Math.range(Mobile.Accelerometer.x, -2, 2, -1, 1, !0)), (moveY = 0))
          : ((moveX = Math.range(Mouse.x, 0, Stage.width, -1, 1, !0)),
            (moveY = Math.range(Mouse.y, 0, Stage.height, -1, 1, !0))),
        (_move.x = _this.position.x + moveX * _strength.v * _this.moveXY.x * _this.strength),
        (_move.y = _this.position.y + moveY * _strength.v * _this.moveXY.y * _this.strength));
      let deltaX = moveX - _prevMoveX;
      _prevMoveX = moveX;
      let rotateStrength = Math.range(Math.abs(deltaX) / Stage.width, 0, 0.02, 0, 1, !0);
      if (
        ((_rotation = Math.lerp(
          Math.radians(_this.deltaRotate) * rotateStrength * Math.sign(deltaX),
          _rotation,
          0.02 * _this.deltaLerp * _strength.v,
        )),
        (_innerGroup.rotation.z = Math.lerp(
          _rotation,
          _innerGroup.rotation.z,
          0.07 * _this.deltaLerp,
        )),
        (_move.z = _this.position.z),
        _position.lerp(_move, _this.lerpSpeed2),
        (_position.z += _this.zoomOffset),
        _this.camera.position.lerp(_position, _this.lerpSpeed),
        _this.camera.lookAt(_this.lookAt),
        (Math.abs(_this.cameraRotation.x) > Base3D.DIRTY_EPSILON ||
          Math.abs(_this.cameraRotation.y) > Base3D.DIRTY_EPSILON ||
          Math.abs(_this.cameraRotation.z) > Base3D.DIRTY_EPSILON) &&
          (_quaternion.setFromEuler(_this.cameraRotation),
          _this.camera.quaternion.multiply(_quaternion)),
        (function focusViewport() {
          let nextHasViewportFocusOffset =
            Math.abs(_this.viewportFocus.x) > 1e-4 || Math.abs(_this.viewportFocus.y) > 1e-4;
          nextHasViewportFocusOffset !== _hasViewportFocusOffset &&
            (nextHasViewportFocusOffset || _viewportFocusOffset.setScalar(0),
            (_hasViewportFocusOffset = nextHasViewportFocusOffset));
          if (!_hasViewportFocusOffset) return;
          let localCamera = _cacheObj,
            camera = _this.camera;
          camera.matrixDirty && camera.updateMatrix();
          ((localCamera.matrixWorld = camera.matrix),
            (localCamera.projectionMatrix = camera.projectionMatrix),
            _viewportFocusOffset.copy(_this.lookAt).project(localCamera),
            isFinite(_viewportFocusOffset.x) || _viewportFocusOffset.set(0, 0, 0));
          ((_viewportFocusOffset.x -= _this.viewportFocus.x),
            (_viewportFocusOffset.y -= _this.viewportFocus.y),
            _viewportFocusOffset.unproject(localCamera),
            _viewportFocusOffset.sub(_this.lookAt),
            _this.camera.position.add(_viewportFocusOffset));
        })(),
        _this.wobbleStrength > 0)
      ) {
        let t = Render.TIME;
        ((_wobble.x =
          Math.cos(_wobbleAngle + t * (75e-5 * _this.wobbleSpeed)) *
          (_wobbleAngle + 200 * Math.sin(t * (95e-5 * _this.wobbleSpeed)))),
          (_wobble.y =
            Math.sin(Math.asin(Math.cos(_wobbleAngle + t * (85e-5 * _this.wobbleSpeed)))) *
            (150 * Math.sin(_wobbleAngle + t * (75e-5 * _this.wobbleSpeed)))),
          (_wobble.x *= 2 * Math.sin(_wobbleAngle + t * (75e-5 * _this.wobbleSpeed))),
          (_wobble.y *= 1.75 * Math.cos(_wobbleAngle + t * (65e-5 * _this.wobbleSpeed))),
          (_wobble.x *= 1.1 * Math.cos(_wobbleAngle + t * (75e-5 * _this.wobbleSpeed))),
          (_wobble.y *= 1.15 * Math.sin(_wobbleAngle + t * (25e-5 * _this.wobbleSpeed))),
          (_wobble.z = Math.sin(_wobbleAngle + 0.0025 * _wobble.x) * (100 * _this.wobbleZ)),
          _wobble.multiplyScalar(0.001 * _this.wobbleStrength * _strength.v),
          _innerGroup.position.lerp(_wobble, 0.07),
          _this.flag("hasWobble", !0));
      } else
        _this.flag("hasWobble") &&
          (_innerGroup.position.lerp(V3_ZERO, 0.07),
          _innerGroup.position.length() < 0.001 &&
            (_innerGroup.position.set(0, 0, 0), _this.flag("hasWobble", !1)));
    }
    ((this.strength = 1),
      (this.moveXY = new Vector2(4, 4)),
      (this.position = new (function Position() {
        Inherit(this, Component);
        var _x = 0,
          _y = 0,
          _z = 0;
        (this.get("x", (_) => _x),
          this.get("y", (_) => _y),
          this.get("z", (_) => _z),
          this.set("x", (x) => {
            _x = x;
          }),
          this.set("y", (y) => {
            _y = y;
          }),
          this.set("z", (z) => {
            ((_z = z), (_move.z = _z), _this.camera.position.copy(_move), _position.copy(_move));
          }),
          (this.set = function (x, y, z, noCopy) {
            ((_x = x),
              (_y = y),
              (_z = z),
              (_move.z = z),
              noCopy || _this.camera.position.copy(_move),
              _position.copy(_move));
          }),
          (this.toArray = function () {
            return [_x, _y, _z];
          }),
          (this.fromArray = function (array) {
            ((_x = array[0]),
              (_y = array[1]),
              (_z = array[2]),
              _move.set(_x, _y, _z),
              _this.camera.position.copy(_move),
              _position.copy(_move));
          }),
          (this.copy = function (vec) {
            ((_x = vec.x),
              (_y = vec.y),
              (_z = vec.z),
              _move.set(_x, _y, _z),
              _this.camera.position.copy(_move),
              _position.copy(_move));
          }));
      })()),
      (this.lerpSpeed = 0.05),
      (this.lerpSpeed2 = 1),
      (this.lookAt = new Vector3(0, 0, 0)),
      (this.cameraRotation = new Euler()),
      (this.viewportFocus = new Vector2(0, 0)),
      (this.deltaRotate = 0),
      (this.deltaLerp = 1),
      (this.wobbleSpeed = 1),
      (this.wobbleStrength = 0),
      (this.wobbleZ = 1),
      (this.zoomOffset = 0),
      (function () {
        if (_input) {
          _this.prefix = _input.prefix;
          let cameraUIL = CameraUIL.add(_this, _group);
          (cameraUIL.setLabel("Camera"), (_this.group._cameraUIL = cameraUIL));
        }
        (_this.startRender(loop), _innerGroup.add(_this.camera), _this.group.add(_innerGroup));
      })(),
      (this.orbit = function (time = 1e3, ease = "easeInOutSine") {
        return tween(_strength, { v: 1 }, time, ease);
      }),
      (this.still = function (time = 300, ease = "easeInOutSine") {
        return tween(_strength, { v: 0 }, time, ease);
      }));
    var _v1 = new Vector3(),
      _v2 = new Vector3(),
      _v3 = new Vector3();
    ((this.move = function (vec) {
      let moveDiff = _v1.subVectors(_move, _this.position),
        positionDiff = _v2.subVectors(_move, _position),
        cameraPosDiff = _v3.subVectors(_this.camera.position, _position);
      (_this.position.set(vec.x, vec.y, vec.z, !0),
        _move.copy(vec).add(moveDiff),
        _position.copy(_move).add(positionDiff),
        _this.camera.position.copy(_position).add(cameraPosDiff));
    }),
      this.get("manualRender", () => _manualRender),
      this.set("manualRender", (value) => {
        (value = !!value) !== _manualRender &&
          ((_manualRender = value) ? _this.stopRender(loop) : _this.startRender(loop));
      }),
      this.get("useCustomMove", () => _useCustomMove),
      this.set("useCustomMove", (value) => {
        value
          ? ((_useCustomMove = !0), _this.customMove || (_this.customMove = new Vector2()))
          : (_useCustomMove = !1);
      }),
      (this.update = function () {
        (_manualRender ||
          !Hydra.LOCAL ||
          _this.flag("manualRenderWarned") ||
          (console.warn("Set manualRender to true if using GazeCamera.update()"),
          _this.flag("manualRenderWarned", !0)),
          loop());
      }));
  }));
class Base3D {
  constructor() {
    ((this.position = new Vector3D()),
      (this.rotation = new Euler()),
      (this.quaternion = new Quaternion()),
      (this.scale = new Vector3D(1, 1, 1)),
      (this._parent = null),
      (this.up = new Vector3(0, 1, 0)),
      (this.isObject3D = !0),
      (this.children = []),
      (this.childrenLength = 0),
      (this.modelViewMatrix = new Matrix4()),
      (this.normalMatrix = new Matrix3()),
      (this.matrix = new Matrix4()),
      (this.matrixWorld = new Matrix4()),
      (this.matrixAutoUpdate = !0),
      (this.matrixWorldNeedsUpdate = !1),
      (this.matrixDirty = !0),
      (this.decomposeDirty = !0),
      (this.visible = !0),
      (this.hidden = !1),
      (this.castShadow = !1),
      (this.frustumCulled = !0),
      (this.occlusionCulled = !1),
      (this._renderOrder = 0),
      (this.worldPos = new Vector3()),
      (this.worldQuat = new Quaternion()));
    const _this = this;
    (this.quaternion.onChange((_) => {
      ((_this.matrixDirty = !0),
        (_this.decomposeDirty = !0),
        _this.onMatrixDirty && _this.onMatrixDirty(),
        _this.rotation.setFromQuaternion(_this.quaternion, void 0, !1));
    }),
      this.rotation.onChange((_) => {
        ((_this.matrixDirty = !0),
          (_this.decomposeDirty = !0),
          _this.onMatrixDirty && _this.onMatrixDirty(),
          _this.quaternion.setFromEuler(_this.rotation, !1));
      }),
      this.scale.onChange((_) => {
        ((_this.matrixDirty = !0),
          (_this.decomposeDirty = !0),
          _this.onMatrixDirty && _this.onMatrixDirty());
      }),
      this.position.onChange((_) => {
        ((_this.matrixDirty = !0),
          (_this.decomposeDirty = !0),
          _this.onMatrixDirty && _this.onMatrixDirty());
      }));
  }
  get renderOrder() {
    return this._renderOrder;
  }
  set renderOrder(value) {
    this._renderOrder = value;
    let p = this._parent;
    for (; p;) (p instanceof Scene && (p.displayNeedsUpdate = !0), (p = p._parent));
    for (let i = 0; i < this.children.length; i++) this.children[i].renderOrder += value;
  }
  applyMatrix(matrix) {
    return (
      this.matrix.multiplyMatrices(matrix, this.matrix),
      this.matrix.decompose(this.position, this.quaternion, this.scale),
      this
    );
  }
  applyQuaternion(q) {
    return (this.quaternion.premultiply(q), this);
  }
  setRotationFromAxisAngle(axis, angle) {
    this.quaternion.setFromAxisAngle(axis, angle);
  }
  setRotationFromMatrix(m) {
    this.quaternion.setFromRotationMatrix(m);
  }
  setRotationFromQuaternion(q) {
    this.quaternion.copy(q);
  }
  localToWorld(v) {
    return v.applyMatrix4(this.matrixWorld);
  }
  worldToLocal(v) {
    let m1 = this.M1 || new Matrix4();
    return ((this.M1 = m1), v.applyMatrix4(m1.getInverse(this.matrixWorld)));
  }
  lookAt(x, y, z) {
    let m1 = this.M1 || new Matrix4();
    this.M1 = m1;
    let v = this.V1 || new Vector3();
    ((this.V1 = v),
      x.isVector3 ? v.copy(x) : v.set(x, y, z),
      this.isCamera ? m1.lookAt(this.position, v, this.up) : m1.lookAt(v, this.position, this.up),
      this.quaternion.setFromRotationMatrix(m1));
  }
  add(object) {
    if (arguments.length > 1) {
      for (let i = 0; i < arguments.length; i++) this.add(arguments[i]);
      return this;
    }
    if (object === this) return this;
    if (object && object.isScene) throw "You can't add a scene to a group";
    if (
      (object && object.isObject3D
        ? (null !== object._parent && object._parent.remove(object),
          (object._parent = this),
          this.children.push(object),
          (this.childrenLength = this.children.length))
        : console.error("Object is not instance of Object3D", object),
      this.isScene)
    )
      this.displayNeedsUpdate = !0;
    else {
      let p = this._parent;
      for (; p;) (p instanceof Scene && (p.displayNeedsUpdate = !0), (p = p._parent));
    }
    return this;
  }
  attach(object) {
    this.updateMatrixWorld(!0);
    let m1 = this.M1 || new Matrix4();
    this.M1 = m1;
    const worldInverse = this.M1.getInverse(this.matrixWorld);
    (null !== object._parent &&
      (object._parent.updateMatrixWorld(!0), worldInverse.multiply(object._parent.matrixWorld)),
      object.applyMatrix(worldInverse),
      this.add(object),
      object.updateMatrixWorld(!0));
  }
  remove(object) {
    if (arguments.length > 1) {
      for (let i = 0; i < arguments.length; i++) this.remove(arguments[i]);
      return this;
    }
    if (this.isScene) this.displayNeedsUpdate = !0;
    else {
      let p = this._parent;
      for (; p;) (p instanceof Scene && (p.displayNeedsUpdate = !0), (p = p._parent));
    }
    (this.children.remove(object), (this.childrenLength = this.children.length));
  }
  getWorldPosition(target, sleep) {
    let v = this.V1 || new Vector3();
    ((this.V1 = v), target || (target = v), sleep || this.updateMatrixWorld());
    let el = this.matrixWorld.elements;
    return ((target.x = el[12]), (target.y = el[13]), (target.z = el[14]), target);
  }
  getWorldScale(target) {
    let v = this.V1S || new Vector3();
    this.V1S = v;
    let v2 = this.V12 || new Vector3();
    this.V2 = v2;
    let q = this.Q1 || new Quaternion();
    return (
      (this.Q1 = q),
      target || (target = v2),
      this.updateMatrixWorld(),
      this.matrixWorld.decompose(v, q, target),
      target
    );
  }
  getWorldQuaternion(target) {
    let v = this.V1Q || new Vector3();
    this.V1Q = v;
    let q = this.Q1 || new Quaternion();
    return (
      (this.Q1 = q),
      target || (target = q),
      this.updateMatrixWorld(),
      this.matrixWorld.decompose(v, target, v),
      target
    );
  }
  traverse(callback) {
    callback(this);
    let children = this.children;
    for (let i = 0; i < children.length; i++) children[i].traverse(callback);
  }
  updateMatrix() {
    !1 !== this.matrixAutoUpdate &&
      (this.matrix.compose(this.position, this.quaternion, this.scale),
      (this.matrixWorldNeedsUpdate = !0));
  }
  updateMatrixWorld(force) {
    if (!1 === this.matrixAutoUpdate) return;
    if (!force && !this.determineVisible()) return;
    ((this.determineDirty() || force) && !0 === this.matrixAutoUpdate && this.updateMatrix(),
      (!0 !== this.matrixWorldNeedsUpdate && !0 !== force) ||
        (null === this._parent || this.determineNoTransform()
          ? this.matrixWorld.copy(this.matrix)
          : (this.matrixWorld.multiplyMatrices(this._parent.matrixWorld, this.matrix),
            RenderStats.active && RenderStats.update("updateMatrixWorld")),
        (this.decomposeDirty = !0),
        (this.matrixWorldNeedsUpdate = !1)));
    const children = this.children;
    for (let i = this.childrenLength - 1; i > -1; i--) children[i].updateMatrixWorld(force);
    this.matrixDirty = !1;
  }
  clone(recursive) {
    new this.constructor().copy(this, recursive);
  }
  copy(source, recursive) {
    if (
      ((this.name = source.name),
      this.up.copy(source.up),
      this.position.copy(source.position),
      this.quaternion.copy(source.quaternion),
      this.scale.copy(source.scale),
      this.matrix.copy(source.matrix),
      this.matrixWorld.copy(source.matrixWorld),
      (this.matrixAutoUpdate = source.matrixAutoUpdate),
      (this.matrixWorldNeedsUpdate = source.matrixWorldNeedsUpdate),
      (this.visible = source.visible),
      (this.castShadow = source.castShadow),
      (this.receiveShadow = source.receiveShadow),
      (this.frustumCulled = source.frustumCulled),
      (this.renderOrder = source.renderOrder),
      !0 === recursive)
    )
      for (let i = 0; i < source.children.length; i++) {
        let child = source.children[i];
        this.add(child.clone());
      }
    return this;
  }
  render() {}
  determineVisible() {
    if (!this.visible || this.hidden) return !1;
    let p = this._parent;
    for (; p;) {
      if (!p.visible || p.hidden) return !1;
      p = p._parent;
    }
    return !0;
  }
  determineDirty() {
    let p = this._parent;
    for (; p;) {
      if (p.matrixDirty) return !0;
      p = p._parent;
    }
    return this.matrixDirty;
  }
  determineNoTransform() {
    return this._parent
      ? this._parent.determineNoTransform() && this.matrix.isIdentity()
      : this.matrix.isIdentity();
  }
  translateX(distance) {
    (this.xAxis || (this.xAxis = new Vector3(1, 0, 0)), this.translateOnAxis(this.xAxis, distance));
  }
  translateY(distance) {
    (this.yAxis || (this.yAxis = new Vector3(0, 1, 0)), this.translateOnAxis(this.yAxis, distance));
  }
  translateZ(distance) {
    (this.zAxis || (this.zAxis = new Vector3(0, 0, 1)), this.translateOnAxis(this.zAxis, distance));
  }
  translateOnAxis(axis, distance) {
    let v = this.V1 || new Vector3();
    return (
      (this.V1 = v),
      v.copy(axis).applyQuaternion(this.quaternion),
      this.position.add(v.multiplyScalar(distance)),
      this
    );
  }
  upload() {
    (this.shader &&
      (this.shader.upload(this, this.geometry),
      this.shader.shadow && this.shader.shadow.upload(this, this.geometry)),
      this.geometry && this.geometry.upload(this, this.shader));
  }
  destroy() {
    (this.geometry && this.geometry.destroy && this.geometry.destroy(this),
      this.shader && this.shader.destroy && this.shader.destroy(this),
      this.hitDestroy && this.hitDestroy(),
      this._gl && this._gl.ubo && this._gl.ubo.destroy(),
      this._gl && this._gl.vao && this._gl.vao.destroy(),
      this._gl && (this._gl = null),
      this._parent && this._parent.remove(this),
      this.parent && this.parent.__destroyChild && this.parent.__destroyChild(this.__id));
  }
}
((Base3D.DIRTY_EPSILON = 1e-4),
