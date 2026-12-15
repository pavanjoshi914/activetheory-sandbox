Class(function ShadowLight(_input, _group) {
  Inherit(this, Object3D);
  const _this = this;
  var _light, _timer;
  (!(async function () {
    (((_light = new BaseLight()).prefix = _input.prefix),
      _this.add(_light),
      (_light.silentShadow = ShadowLight.LOCKED),
      (_this.light = _light));
    let scene,
      p = _this.parent.group._parent;
    for (; p;)
      (p instanceof Scene && p._lightingData && (_light._lightingData = p._lightingData),
        (p = p._parent));
    ((_light.castShadow = !0),
      ShadowUIL.add(_light, _group).setLabel("Shadows"),
      ShadowLight.LOCKED ||
        (_this.startRender((_) => {}),
        _this.flag("waitStarted", Render.TIME),
        await _this.wait(
          () => (
            (scene = (function findScene() {
              let p = _this.group._parent;
              for (; p;) {
                if (p instanceof Scene) return p;
                p = p._parent;
              }
            })()),
            !scene &&
              !_this.flag("warned") &&
              Render.TIME - _this.flag("waitStarted") > 2e3 &&
              (console.warn("ShadowLight has no parent scene after 2000ms"),
              _this.flag("warned", !0)),
            scene &&
              _this.flag("warned") &&
              console.log(
                `False alarm, ShadowLight got parent scene after ${Render.TIME - _this.flag("waitStarted")}ms`,
              ),
            scene
          ),
        ),
        (scene.hasShadowLight = !0),
        scene.bindSceneChange((_) => {
          _light.static &&
            ((_light.shadow.frozen = !1),
            clearTimeout(_timer),
            (_timer = _this.delayedCall((_) => (_light.shadow.frozen = !0), 250)));
        })));
  })(),
    (this.onVisible = async function () {
      (await defer(),
        _light.static &&
          ((_light.shadow.frozen = !1),
          clearTimeout(_timer),
          (_timer = _this.delayedCall((_) => (_light.shadow.frozen = !0), 250))));
    }),
    (this.onDestroy = function () {
      _light.destroy();
    }));
}),
