Class(function Container() {
  Inherit(this, Element);
  const _this = this,
    $this = this.element,
    USING_XR = !1;
  var _app = _this.initClass(App);
  !(async function () {
    (AppState.set("Global/playground", !1),
      (function initHTML() {
        (Stage.add($this), $this.css({ position: "static" }));
      })(),
      (async function loadView() {
        let loader = _this.initClass(
          AssetLoader,
          Assets.list().filter(_app.loaderData.assets.split(",").map((f) => f.trim())),
        );
        _this.initClass(window[_app.loaderData.fragment], { loader: loader });
        (loader.loadModules(),
          await Initializer3D.createWorld(),
          await CMSData.ready(),
          AppState.set("Global/loadComplete", !0),
          (async function loadComplete() {
            USING_XR
              ? (_app.xrLandingData && Stage.add(_this.initClass(window[_app.xrLandingData])),
                (async function waitForInteraction() {
                  await World.instance().initXR(RenderManager.WEBVR);
                  let ref = _this.initClass(window[_app.entryPointData]);
                  ref.group && World.SCENE.add(ref.group);
                  let click = async (e) => {
                    (e && e.isLeaveEvent) ||
                      (await XRDeviceManager.startSession(), Stage.unbind("touchend", click));
                  };
                  window.AURA ? click() : Stage.bind("touchend", click);
                })())
              : (await World.instance().init(),
                _this.initClass(window[_app.entryPointData]),
                $this.add(World.ELEMENT));
          })());
      })());
  })();
}, "singleton"),
