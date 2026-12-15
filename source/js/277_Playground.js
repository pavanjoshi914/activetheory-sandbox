Class(function Playground() {
  Inherit(this, Component);
  const _this = this;
  let _view, _isRT;
  const USING_XR = Device.system.xr.vr;
  async function initXR() {
    let app = App.toString();
    (app.includes("_this.initClass(XRConfig") &&
      ((app = app.split("_this.initClass(XRConfig,")[1].split(");")[0]),
      _this.initClass(XRConfig, eval(app))),
      USING_XR
        ? waitForInteraction()
        : (await World.instance().init(),
          initView(),
          Stage.add(World.ELEMENT),
          initDoubleClick()));
  }
  async function waitForInteraction() {
    World.instance().initXR(RenderManager.WEBVR).then(initView);
    let click = async (e) => {
      (e && e.isLeaveEvent) ||
        (_this.events.unsub(Mouse.input, Interaction.END, click),
        await XRDeviceManager.startSession());
    };
    window.AURA ? click() : _this.events.sub(Mouse.input, Interaction.END, click);
  }
  function initDoubleClick() {
    _this.lastClick = performance.now();
    Stage.bind("click", function () {
      (performance.now() - _this.lastClick < 180 && onDoubleClick(),
        (_this.lastClick = performance.now()));
    });
  }
  function onDoubleClick() {
    let camera = _isRT ? _view.nuke.camera : World.NUKE.camera,
      scene = _isRT ? _view.scene : World.SCENE,
      raycaster = Raycaster.find(camera),
      objs = [];
    scene.traverse((obj) => {
      objs.push(obj);
    });
    let intersects = raycaster.checkHit(objs, Mouse),
      found = !1;
    intersects.forEach((element) => {
      if (found) return;
      const uilGraph = element?.object?.uilGraph;
      uilGraph && ((found = !0), uilGraph?.find?.(element?.object?.uilName)?.focus?.());
    });
  }
  async function addUIToWorldScene(uiGroup) {
    USING_XR ? await RenderManager.scheduleOne(RenderManager.EYE_RENDER) : await defer();
    let group = new Group(),
      v3 = new Vector3(),
      distance = USING_XR ? 1.5 : 2;
    return (
      v3.set(0, 0, -distance).applyQuaternion(World.CAMERA.quaternion),
      group.position.copy(World.CAMERA.position).add(v3),
      group.lookAt(World.CAMERA.position),
      group.add(uiGroup),
      World.SCENE.add(group),
      group
    );
  }
  async function initGLUIView(element) {
    if (USING_XR) {
      (await addUIToWorldScene(element.group)).scale.setScalar(1 / 1024);
    } else GLUI.Stage.add(element);
  }
  async function initUI3DView(ui3d) {
    USING_XR
      ? (await addUIToWorldScene(ui3d.$gluiObject.group), (ui3d.$gluiObject.depthTest = !1))
      : Device.mobile
        ? initGLUIView(ui3d.root)
        : (GLUI.Scene.add(ui3d.$gluiObject), await addUIToWorldScene(ui3d.$gluiObject.anchor));
  }
  async function initView() {
    let request = Global.PLAYGROUND.split("/")[0],
      view = window["Playground" + request] || window[request] || null;
    if (!view) throw `No Playground class ${request} found.`;
    if (
      ((_view = view.instance ? view.instance() : _this.initClass(view)),
      _view.element
        ? _view.element.mesh
          ? await initGLUIView(_view.element)
          : Stage.add(_view.element)
        : _view.root && _view.$gluiObject && (await initUI3DView(_view)),
      _view.rt && _view.scene && _view.nuke && !_view.isVrWorldMode && !_view.isVrSceneMode)
    )
      if (request.includes("Figma")) {
        let dimensions = _view.dimensions,
          $obj = $gl(dimensions[0], dimensions[1], _view.rt.texture);
        (($obj.x = 40),
          ($obj.y = 40),
          "portrait" === Utils.query("orientation") && (($obj.scale = 0.5), ($obj.y = -300)),
          GLUI.Stage.add($obj));
      } else {
        let shader = _this.initClass(Shader, "ScreenQuad", { tMap: { value: _view } }),
          mesh = new Mesh(World.QUAD, shader);
        ((mesh.frustumCulled = !1), World.SCENE.add(mesh), (_isRT = !0));
      }
    else World.SCENE.add(_view.group || _view.mesh || _view.object3D || new Group());
    (initCameraHelper(_view.nuke || World.NUKE), Dev.expose("view", _view));
  }
  function initCameraHelper(nuke) {
    let orbitCamera = new PerspectiveCamera(30, Stage.width / Stage.height, 0.1, 1e3);
    orbitCamera.position.z = 6;
    let lastCamera,
      timer0,
      timer1,
      timer2,
      wasdCamera = orbitCamera.clone();
    _this.onResize((_) => {
      ((orbitCamera.aspect = wasdCamera.aspect = Stage.width / Stage.height),
        orbitCamera.updateProjectionMatrix(),
        wasdCamera.updateProjectionMatrix());
    });
    let orbit = new DebugControls(orbitCamera, World.ELEMENT.div),
      wasd = new WASDControls(wasdCamera, World.ELEMENT.div);
    ((orbit.enabled = !1),
      (wasd.enabled = !1),
      _this.startRender((_) => {
        (orbit.update(), wasd.update());
      }),
      (_this.orbitControls = orbit),
      (_this.wasdControls = wasd));
    const clearTimers = (_) => {
        (clearTimeout(timer0), clearTimeout(timer1), clearTimeout(timer2));
      },
      goToOrbit = (_) => {
        ((orbit.enabled = !0),
          (wasd.enabled = !1),
          nuke.camera != wasdCamera && nuke.camera != orbitCamera && (lastCamera = nuke.camera),
          (nuke.camera = orbitCamera),
          AppState.set("playground_camera_active", nuke.camera),
          (_this.activeControls = orbit),
          clearTimers());
      };
    (Utils.query("orbit") &&
      (goToOrbit(),
      (timer0 = _this.delayedCall(goToOrbit, 500)),
      (timer1 = _this.delayedCall(goToOrbit, 1e3)),
      (timer2 = _this.delayedCall(goToOrbit, 3e3))),
      _this.events.sub(Keyboard.DOWN, (_) => {
        document.activeElement.tagName.toLowerCase().includes(["textarea", "input"]) ||
          (Keyboard.pressing.includes("!") &&
            ((orbit.enabled = !1),
            (wasd.enabled = !1),
            lastCamera && (nuke.camera = lastCamera),
            AppState.set("playground_camera_active", !1),
            clearTimers()),
          Keyboard.pressing.includes("@") && goToOrbit(),
          Keyboard.pressing.includes("#") &&
            ((wasd.enabled = !0),
            (orbit.enabled = !1),
            nuke.camera != wasdCamera && nuke.camera != orbitCamera && (lastCamera = nuke.camera),
            (nuke.camera = wasdCamera),
            AppState.set("playground_camera_active", nuke.camera),
            (_this.activeControls = wasd),
            clearTimers()));
      }));
  }
  !(async function () {
    (await UILStorage.ready(),
      (Global.PLAYGROUND = Utils.query("p")),
      AppState.set("Global/playground", Global.PLAYGROUND),
      initXR());
  })();
}, "singleton"),
