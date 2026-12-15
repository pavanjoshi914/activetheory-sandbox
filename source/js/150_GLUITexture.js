Class(
  function GLUITexture(_layout, _w, _h, _rtPool, _strict) {
    Inherit(this, Component);
    const _this = this;
    var _rt,
      _camera,
      _hitCamera,
      _interaction,
      _ray,
      _needsRender,
      _rendered,
      _hitEvt,
      _usingFingers,
      $glObj,
      _needsRenderCount = 0,
      _needsRenderTimerCount = 0,
      _scene = new Scene(),
      _mouse = new Vector2(),
      _stage = new Vector2(),
      _v3 = new Vector3(),
      _enabled = !0,
      _width = _w,
      _height = _h,
      _cacheHits = [];
    function loop() {
      _enabled && ((_this.manualRender && !_needsRender && 0 == _needsRenderCount) || render());
    }
    function render() {
      let clearAlpha = World.RENDERER.getClearAlpha(),
        autoClear = World.RENDERER.autoClear;
      _this.disableClear && (World.RENDERER.autoClear = !1);
      let clearColor = World.RENDERER.getClearColor().getHex();
      (clearColor > 0 ? World.RENDERER.setClearColor(0, 0) : World.RENDERER.setClearAlpha(0),
        World.RENDERER.render(_scene, _camera, _rt),
        clearColor > 0
          ? World.RENDERER.setClearColor(clearColor, clearAlpha)
          : World.RENDERER.setClearAlpha(clearAlpha),
        _this.disableClear && (World.RENDERER.autoClear = autoClear),
        _needsRenderCount > 0 && (_needsRenderCount -= 1),
        (_rendered = !0));
    }
    function noop() {}
    function hitUpdate(hit) {
      let x = hit.uv.x * _width,
        y = (1 - hit.uv.y) * _height;
      ((_usingFingers = hit.usingFinger),
        (_this.isHitting = !0),
        _mouse.set(x, y),
        _enabled &&
          _interaction &&
          (hit.usingFinger
            ? _interaction.testWithFinger(_mouse, hit.distance)
            : _interaction.testWith(_mouse)));
    }
    function missUpdate() {
      ((_this.isHitting = !1),
        _mouse.set(9999, 9999),
        _interaction &&
          (_usingFingers
            ? _interaction.testWithFinger(_mouse, 9999)
            : _interaction.testWith(_mouse)));
    }
    function raycastMove(e) {
      _ray || (_ray = _this.initClass(Raycaster, _hitCamera));
      let hit,
        input = Interaction3D.find(_hitCamera).input;
      if (Array.isArray(input.obj)) {
        _cacheHits.length = 0;
        for (let i = 0; i < input.obj.length; i++) {
          let obj = input.obj[i];
          _v3.set(0, 0, -1).applyQuaternion(obj.quaternion);
          let hit = _ray.checkFromValues($glObj.mesh, obj.position, _v3)[0];
          hit && _cacheHits.push(hit);
        }
        (_cacheHits.sort((a, b) => a.distance - b.distance), (hit = _cacheHits[0]));
      } else
        "2d" == input.type
          ? (hit = _ray.checkHit($glObj.mesh, input.position, input.rect || Stage)[0])
          : (_v3.set(0, 0, -1).applyQuaternion(input.quaternion),
            (hit = _ray.checkFromValues($glObj.mesh, input.position, _v3)[0]));
      (_hitEvt || (_hitEvt = { normal: new Vector2(), tilt: new Vector2(), pos: new Vector2() }),
        hit
          ? (_hitEvt.normal.set(hit.uv.x, 1 - hit.uv.y),
            _hitEvt.tilt.set(
              Math.range(_hitEvt.normal.x, 0, 1, -1, 1),
              Math.range(_hitEvt.normal.y, 0, 1, -1, 1),
            ),
            _hitEvt.pos.set(_hitEvt.normal.x * _width, _hitEvt.normal.y * _height),
            (_hitEvt.hit = hit),
            _this.onDragMove && _this.onDragMove(_hitEvt))
          : _this.onDragMove && _this.onDragMove(null));
    }
    function flipNeedsRender() {
      if (!(--_needsRenderTimerCount > 0))
        return _needsRender && !_rendered ? scheduleFlipNeedsRender() : void (_needsRender = !1);
    }
    function scheduleFlipNeedsRender(time = 1) {
      ((_needsRenderTimerCount += 1), Timer.create(flipNeedsRender, time));
    }
    function doCheckObjectHit(object, callback) {
      if (_this._invisible) return;
      let hit = callback(Interaction3D.find(_hitCamera));
      if (hit) {
        let x = hit.uv.x * _width,
          y = (1 - hit.uv.y) * _height;
        return _interaction.checkObjectHit(object, { x: x, y: y });
      }
    }
    ((this.disableClear = !1),
      (function () {
        ("number" == typeof _layout &&
          ((_strict = _rtPool),
          (_rtPool = _h),
          (_h = _w),
          (_w = _layout),
          (_layout = { element: $gl() })),
          (_width = _w),
          (_height = _h),
          "boolean" == typeof _rtPool && ((_strict = _rtPool), (_rtPool = null)));
        let dpr = _strict ? 1 : RenderManager.DPR;
        (_rtPool
          ? (_this.rt = _rtPool.nullRT)
          : ((_rt = Utils3D.createRT(_width * dpr, _height * dpr, null, Texture.RGBAFormat)),
            (_this.rt = _rt)),
          (_this.root = _layout.element),
          (_this.root.stageLayoutCapture = _this),
          _scene.add(_layout.element.group),
          (_camera = new OrthographicCamera()).setViewport(_width, _height),
          (_camera.position.z = 1),
          (_camera.position.x = _width / 2),
          (_camera.position.y = -_height / 2),
          (_scene.disableAutoSort = !0),
          _stage.set(_width, _height),
          (function findHitCamera() {
            let p = _this.parent;
            for (; p;) {
              if (((_hitCamera = p.nuke?.camera), _hitCamera)) return;
              p = p.parent;
            }
            _hitCamera = World.CAMERA;
          })(),
          (_interaction = _this.initClass(GLUIStageInteraction2D, _camera, _scene, _stage, !0)),
          _this.startRender(loop, RenderManager.AFTER_LOOPS));
      })(),
      (this.onVisible = function () {
        _rtPool && (_rt = _this.rt = _rtPool.getRT());
      }),
      (this.onInvisible = function () {
        _rtPool && _rtPool.putRT(_rt);
      }),
      (this.setSize = function (width, height) {
        ((_width = width),
          (_height = height),
          _camera.setViewport(_width, _height),
          (_camera.position.z = 1),
          (_camera.position.x = _width / 2),
          (_camera.position.y = -_height / 2),
          _stage.set(width, height));
      }),
      (this.render = function () {
        render();
      }),
      this.get("object3d", () => $glObj),
      this.set("object3d", (gl) => {
        (gl.mesh || (gl = { mesh: gl }),
          (($glObj = gl).mesh.onHitUpdate = hitUpdate),
          ($glObj.mesh.onMissUpdate = missUpdate),
          _hitCamera && Interaction3D.find(_hitCamera).add($glObj.mesh, noop, noop));
      }),
      this.get("camera", () => _camera),
      this.set("hitCamera", (camera) => {
        camera != _hitCamera &&
          ($glObj && Interaction3D.find(_hitCamera).remove($glObj.mesh),
          (_hitCamera = camera),
          $glObj && Interaction3D.find(_hitCamera).add($glObj.mesh, noop, noop),
          _ray && (_ray.camera = _hitCamera));
      }),
      this.set("enabled", (v) => {
        ((_interaction._disabled = !v), (_enabled = v));
      }),
      this.get("enabled", (_) => _enabled),
      this.set("mouseEnabled", (v) => {
        v
          ? ((_interaction._disabled = !1),
            ($glObj.mesh.onHitUpdate = hitUpdate),
            ($glObj.mesh.onMissUpdate = missUpdate),
            _hitCamera && Interaction3D.find(_hitCamera).add($glObj.mesh, noop, noop))
          : ((_interaction._disabled = !0),
            $glObj &&
              (_hitCamera && Interaction3D.find(_hitCamera).remove($glObj.mesh),
              delete $glObj.mesh.onHitUpdate,
              delete $glObj.mesh.onMissUpdate));
      }),
      this.set("layout", (layout) => {
        (_layout && _scene.remove(_layout.element.group),
          _scene.add(layout.element.group),
          (_layout = layout));
      }),
      this.get("layout", (_) => _layout),
      this.get("scene", (_) => _scene),
      this.get("width", (_) => _width),
      this.get("height", (_) => _height),
      (this.onVisible = function () {
        (_rtPool && (_rt = _this.rt = _rtPool.getRT()), (_this.needsRenderCount = 10));
      }),
      (this.onInvisible = function () {
        _rtPool &&
          _this.rt != _rtPool.nullRT &&
          (_rtPool.putRT(_this.rt), (_rt = _this.rt = _rtPool.nullRT));
      }),
      (this.onDestroy = function () {
        (_rtPool ? _this.onInvisible() : _this.rt.destroy(),
          $glObj &&
            (Interaction3D.find(_hitCamera).remove($glObj.mesh),
            delete $glObj.mesh.onHitUpdate,
            delete $glObj.mesh.onMissUpdate));
      }),
      (this.bindMove = function () {
        _this.startRender(raycastMove);
      }),
      (this.unbindMove = function () {
        _this.stopRender(raycastMove);
      }),
      this.get("needsRender", () => _needsRender),
      this.set("needsRender", (value) => {
        ((_needsRender = !0),
          (_rendered = !1),
          scheduleFlipNeedsRender("number" == typeof value ? value : 1e3));
      }),
      this.get("needsRenderCount", () => _needsRenderCount),
      this.set("needsRenderCount", (value) => {
        _needsRenderCount = Math.max(_needsRenderCount, value);
      }),
      (_this.checkObjectHit = function (object, mouse) {
        return doCheckObjectHit(object, (interaction) =>
          interaction.checkObjectHit($glObj.mesh, mouse),
        );
      }),
      (_this.checkObjectFromValues = function (object, origin, direction) {
        return doCheckObjectHit(object, (interaction) =>
          interaction.checkObjectFromValues($glObj.mesh, origin, direction),
        );
      }),
      (_this.getObjectHitLocalCoords = function (v, object, mouse) {
        return (
          Interaction3D.find(_hitCamera).getObjectHitLocalCoords(v, $glObj.mesh, mouse),
          (mouse = { x: (0.5 + v.x) * _width, y: (0.5 - v.y) * _height }),
          _interaction.getObjectHitLocalCoords(v, object.mesh, mouse)
        );
      }));
  },
  (_) => {
    GLUITexture.createRTPool = function (width, height, strict) {
      let pool = RTPool.instance().clone({ format: Texture.RGBAFormat }),
        dpr = strict ? 1 : RenderManager.DPR;
      return (pool.setSize(width * dpr, height * dpr), pool);
    };
  },
),
