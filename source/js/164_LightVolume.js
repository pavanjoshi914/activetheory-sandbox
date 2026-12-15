Class(
  function LightVolume(_input, _group) {
    Inherit(this, Object3D);
    const _this = this;
    var _data;
    (!(function initInput() {
      ((_data = InputUIL.create(`Light_${_input.prefix}`, _group)).setLabel("Light Config"),
        _data.add("layers", 5),
        _data.addToggle("sphere"));
    })(),
      (function initGeometry() {
        let sphere = _data.get("sphere"),
          layers = _data.getNumber("layers"),
          geom = sphere ? LightVolume.getSphereGeometry(layers) : LightVolume.getGeometry(layers),
          billboard = _input.get("billboard"),
          shader = _this.initClass(Shader, "LightVolume", {
            unique: _input.prefix,
            tMap: { value: Utils3D.getTexture("assets/images/_lightvolume/light.jpg") },
            tMask: {
              value: Utils3D.getRepeatTexture("assets/images/_lightvolume/light-mask.jpg"),
            },
            uScale: { value: 1 },
            uSeparation: { value: 0.1 },
            uAlpha: { value: 1 },
            uMaskScale: { value: 1 },
            uRotateSpeed: { value: 1 },
            uRotateTexture: { value: 0 },
            uNoiseScale: { value: 0 },
            uNoiseSpeed: { value: 0 },
            uNoiseRange: { value: 0 },
            uOffset: { value: 0 },
            uScrollX: { value: 1 },
            uScrollY: { value: 1 },
            uHueShift: { value: 0 },
            uDPR: { value: World.DPR },
            uNoiseMin: { value: 1 },
            uColor: { value: new Color() },
            transparent: !0,
            depthWrite: !1,
            blending: Shader.ADDITIVE_BLENDING,
            side: _input.get("side"),
          });
        ShaderUIL.add(shader, _group).setLabel("Shader");
        let mesh = new Mesh(geom, shader);
        ((mesh.frustumCulled = !1),
          _this.add(mesh),
          (_this.shader = shader),
          (_this.mesh = mesh));
        let renderOrder = _input.getNumber("renderOrder");
        ("number" != typeof renderOrder ||
          isNaN(renderOrder) ||
          (mesh.renderOrder = _this.parent.baseRenderOrder + renderOrder),
          !1 === _input.get("depthTest") && (shader.depthTest = !1),
          billboard &&
            JSON.parse(billboard) &&
            _this.startRender((_) => Utils3D.billboard(mesh)));
      })(),
      this.set("dpr", (v) => {
        _this.shader.set("uDPR", v);
      }),
      this.set("noise", (v) => {
        _this.shader.set("uNoiseMin", v);
      }),
      this.set("needsUpdate", (v) => {
        _this.shader.ubo && (_this.shader.ubo.needsUpdate = !0);
      }));
  },
  (_) => {
    var _quad,
      _sphere,
      _geom = {};
    ((LightVolume.getGeometry = function (layers) {
      if ((_quad || (_quad = new PlaneGeometry(1, 1).toNonIndexed()), !_geom[layers])) {
        let geom = new Geometry();
        for (let key in _quad.attributes) geom.addAttribute(key, _quad.attributes[key]);
        let offset = new Float32Array(3 * layers),
          attribs = new Float32Array(4 * layers);
        for (let i = 0; i < layers; i++)
          ((offset[3 * i + 2] = i),
            (attribs[4 * i + 0] = Math.random(0, 1, 5)),
            (attribs[4 * i + 1] = Math.random(0, 1, 5)),
            (attribs[4 * i + 2] = Math.random(0, 1, 5)),
            (attribs[4 * i + 3] = Math.random(0, 1, 5)));
        (geom.addAttribute("offset", new GeometryAttribute(offset, 3, 1)),
          geom.addAttribute("attribs", new GeometryAttribute(attribs, 4, 1)),
          (_geom[layers] = geom));
      }
      return _geom[layers];
    }),
      (LightVolume.getSphereGeometry = function (layers) {
        if (
          (_sphere || (_sphere = new SphereGeometry(1, 32, 32).toNonIndexed()),
          !_geom[`sphere_${layers}`])
        ) {
          let geom = new Geometry();
          for (let key in _sphere.attributes) geom.addAttribute(key, _sphere.attributes[key]);
          let offset = new Float32Array(3 * layers),
            attribs = new Float32Array(4 * layers);
          for (let i = 0; i < layers; i++)
            ((offset[3 * i + 2] = i),
              (attribs[4 * i + 0] = Math.random(0, 1, 5)),
              (attribs[4 * i + 1] = Math.random(0, 1, 5)),
              (attribs[4 * i + 2] = Math.random(0, 1, 5)),
              (attribs[4 * i + 3] = Math.random(0, 1, 5)));
          (geom.addAttribute("offset", new GeometryAttribute(offset, 3, 1)),
            geom.addAttribute("attribs", new GeometryAttribute(attribs, 4, 1)),
            (_geom[`sphere_${layers}`] = geom));
        }
        return _geom[`sphere_${layers}`];
      }));
  },
),
