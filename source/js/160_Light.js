Class(
  function Light(_input, _group) {
    Inherit(this, Object3D);
    const _this = this;
    var _config,
      _folder,
      _debug,
      prefix = `L_${_input.prefix}`,
      _light = (this.light = new BaseLight());
    function loop() {
      (_light.position.copy(_this.group.position), _light.rotation.copy(_this.group.rotation));
    }
    function initNumber(key) {
      let initValue = UILStorage.get(`${prefix}${key}`) || _light[key];
      if (_folder) {
        let number = new UILControlNumber(`${prefix}${key}`, {
          label: key,
          value: initValue,
          step: 0.05,
        });
        (number.onChange((e) => {
          ((_light[key] = e),
            _this.events.fire(Light.UPDATE, { prefix: prefix, key: key, val: e, group: _this }));
        }),
          number.onFinishChange((e) => UILStorage.set(`${prefix}${key}`, e)),
          _folder.add(number));
      }
      _light[key] = initValue;
    }
    function update(e) {
      e.prefix == prefix &&
        e.group != _this &&
        (e.color ? _light[e.key].set(e.val) : (_light[e.key] = e.val));
    }
    (!(function () {
      (!(async function initConfig() {
        ((_config = InputUIL.create(prefix + "_config", _group)).setLabel("Config"),
          _config.addSelect("type", [
            { label: "Null", value: "-1" },
            { label: "Directional", value: "0" },
            { label: "Point", value: "1" },
            { label: "Spot", value: "2" },
            { label: "Area", value: "3" },
          ]),
          await defer());
        let setup = (_) => {
          ((_light.properties.w = _config.getNumber("type") + 1),
            _group &&
              Utils.query("debugLight") &&
              (_debug && _debug.destroy(),
              (_debug = _this.initClass(
                LightDebug,
                _config.getNumber("type"),
                _light,
                _folder,
              ))));
        };
        (setup(),
          (function initSpecificUIL(type) {
            switch (type) {
              case 0:
                break;
              case 2:
                ((_light.radius = 1),
                  (_light.feather = 0),
                  _light.rotation.set(0, Math.radians(90), 0),
                  initNumber("radius"),
                  initNumber("feather"),
                  _light.data.set(
                    _light.rotation.z,
                    _light.rotation.y,
                    _light.rotation.x,
                    _light.radius,
                  ),
                  (_light.data2.x = _light.feather),
                  _group &&
                    _this.startRender((_) => {
                      ((_light.data2.x = _light.feather),
                        _light.data.set(
                          _light.rotation.z,
                          _light.rotation.y,
                          _light.rotation.x,
                          _light.radius,
                        ));
                    }));
                break;
              case 3:
                ((_light._overridePos = new Vector3()),
                  (_light.width = 1),
                  (_light.height = 1),
                  (_light.roughness = 0.5),
                  (_light.isAreaLight = !0),
                  initNumber("width"),
                  initNumber("height"),
                  initNumber("roughness"));
                let pos = new Vector3(),
                  matrix4 = new Matrix4(),
                  matrix42 = new Matrix4(),
                  halfWidth = new Vector3(),
                  halfHeight = new Vector3(),
                  camera = World.CAMERA,
                  p = _this.group._parent;
                for (; p;)
                  (p instanceof Scene && p.nuke && (camera = p.nuke.camera), (p = p._parent));
                let updateProperties = (_) => {
                  (_light.updateMatrixWorld(!0),
                    pos.setFromMatrixPosition(_light.matrixWorld),
                    pos.applyMatrix4(camera.matrixWorldInverse),
                    (_light.data.x = pos.x),
                    (_light.data.y = pos.y),
                    (_light.data.z = pos.z),
                    (_light.data.w = _light.roughness),
                    matrix42.identity(),
                    matrix4.copy(_light.matrixWorld),
                    matrix4.premultiply(camera.matrixWorldInverse),
                    matrix42.extractRotation(matrix4),
                    halfWidth.set(0.5 * _light.width, 0, 0),
                    halfHeight.set(0, 0.5 * _light.height, 0),
                    halfWidth.applyMatrix4(matrix42),
                    halfHeight.applyMatrix4(matrix42),
                    (_light.data2.x = halfWidth.x),
                    (_light.data2.y = halfWidth.y),
                    (_light.data2.z = halfWidth.z),
                    (_light.data3.x = halfHeight.x),
                    (_light.data3.y = halfHeight.y),
                    (_light.data3.z = halfHeight.z));
                };
                RenderManager.type == RenderManager.WEBVR
                  ? _this.startRender((e) => {
                      ((camera = e.camera), updateProperties());
                    }, RenderManager.EYE_RENDER)
                  : _this.startRender(updateProperties);
            }
          })(_config.getNumber("type")),
          (_config.onUpdate = setup));
      })(),
        _group &&
          ((_folder = (function createFolder() {
            if (!UIL.sidebar) return null;
            let folder = new UILFolder(prefix, { label: "Params", closed: !0 });
            return (_group.add(folder), folder);
          })()),
          (function addListeners() {
            _this.events.sub(Light.UPDATE, update);
          })()),
        initNumber("intensity"),
        initNumber("distance"),
        initNumber("bounce"),
        (function initColor(key) {
          let initValue = UILStorage.get(`${prefix}${key}`);
          if (_folder) {
            let color = new UILControlColor(`${prefix}${key}`, { label: key, value: initValue });
            (color.onChange((e) => {
              (_light[key].set(e),
                _this.events.fire(Light.UPDATE, {
                  prefix: prefix,
                  key: key,
                  val: e,
                  color: !0,
                  group: _this,
                }));
            }),
              color.onFinishChange((e) => UILStorage.set(`${prefix}${key}`, e)),
              _folder.add(color));
          }
          initValue && _light[key].set(initValue);
        })("color"));
      let p = _this.parent.group._parent;
      for (; p;)
        (p instanceof Scene && p._lightingData && (_light._lightingData = p._lightingData),
          (p = p._parent));
      (Lighting.add(_light), _this.startRender(loop));
    })(),
      (this.onDestroy = function () {
        _light.destroy();
      }),
      (this.setColor = function (color) {
        _light.color.copy(color);
      }));
  },
  (_) => {
    Light.UPDATE = "light_update";
  },
),
