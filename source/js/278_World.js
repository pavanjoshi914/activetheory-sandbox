Class(
  function World() {
    Inherit(this, Component);
    const _this = this;
    var _renderer, _scene, _camera, _nuke, _controls;
    World.DPR = Tests.getDPR();
    var _type = RenderManager.NORMAL;
    async function init() {
      World.PLANE ||
        (await (async function initWorld() {
          ((World.PLANE = new PlaneGeometry(1, 1)),
            (World.PLANEHI = new PlaneGeometry(1, 1, 100, 50)),
            (World.QUAD = Utils3D.getQuad()),
            (World.BOX = new BoxGeometry(1, 1, 1)),
            (World.BOXHI = new BoxGeometry(1, 1, 1, 10, 10, 10)),
            (World.SPHERE = new SphereGeometry(1, 16, 16)),
            (World.TUBE = new CylinderGeometry(0.1, 0.1, 20, 10, 100)));
          let options = { powerPreference: "high-performance" };
          Tests.enableWorldNukeMSAA() &&
            ((options.samplesAmount = Tests.msaaSamples() || void 0),
            (options.multisample = !!options.samplesAmount));
          (RenderManager.initialize(_type, options),
            (_renderer = RenderManager.gl),
            (_scene = RenderManager.scene),
            (_camera = RenderManager.camera.worldCamera),
            (_nuke = RenderManager.nuke),
            (_renderer.shadows = !1),
            (Nuke.recyclePingPong = !0),
            Tests.renderFXAA() && _nuke.add(new FXAA()));
          ((World.SCENE = _scene),
            (World.RENDERER = _renderer),
            (World.ELEMENT = $(_renderer.domElement)),
            (World.CAMERA = _camera),
            (World.NUKE = _nuke));
        })(),
        _renderer &&
          (RenderManager.type == RenderManager.NORMAL &&
            (Camera.instance(_camera), (Render.capFPS = Tests.capFPS())),
          (function initControls() {
            if (!window.DebugControls) return;
            const renderTypeNormal = RenderManager.type === RenderManager.NORMAL;
            if (!Utils.query("orbit")) {
              let camera = new BaseCamera();
              return (camera.group.position.set(0, 0, 6), void camera.lock());
            }
            const Controls = Utils.query("wasd") ? WASDControls : DebugControls;
            ((_controls = new Controls(_camera, World.ELEMENT.div)),
              renderTypeNormal
                ? (_controls.target = new Vector3(0, 0, 0))
                : (_controls.enabled = !1));
            ((World.CONTROLS = _controls), (World.CAMERA.position.z = 6));
          })(),
          (function addHandlers() {
            _this.events.sub(Events.RESIZE, resize);
          })(),
          Utils.query("uilOnly") || Render.onDrawFrame(loop)));
    }
    function resize() {
      (_renderer.setSize(Stage.width, Stage.height),
        (_camera.aspect = Stage.width / Stage.height),
        _camera.updateProjectionMatrix());
    }
    function loop(t, delta) {
      (_controls && _controls.enabled && _controls.update(), RenderManager.render());
    }
    ((this.initXR = async function (type, startImmersive = !0) {
      ((_type = type), await init());
    }),
      (this.init = function () {
        return init();
      }),
      (this.ready = function () {
        return _this.wait((_) => !!World.NUKE);
      }));
  },
  function () {
    var _instance;
    World.instance = function () {
      return (_instance || (_instance = new World()), _instance);
    };
  },
),
