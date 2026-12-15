  Class(function Lighting() {
    Inherit(this, Component);
    const _this = this;
    var _activeScene,
      _scenes = {};
    function loop() {
      if ((decomposeLights(_activeScene.lights), _this.UBO)) {
        let shader = _activeScene.shaders.start();
        shader &&
          (updateArrays(shader),
          _activeScene.ubo.created ? _activeScene.ubo.update() : createUBO(shader.uniforms));
      } else {
        let shader = _activeScene.shaders.start();
        for (; shader;) (updateArrays(shader), (shader = _activeScene.shaders.next()));
      }
    }
    function createUBO(uniforms) {
      uniforms.lightPos &&
        ((_activeScene.ubo.created = !0),
        _activeScene.ubo.push(uniforms.lightPos),
        _activeScene.ubo.push(uniforms.lightColor),
        _activeScene.ubo.push(uniforms.lightData),
        _activeScene.ubo.push(uniforms.lightData2),
        _activeScene.ubo.push(uniforms.lightData3),
        _activeScene.ubo.push(uniforms.lightProperties),
        _activeScene.ubo.upload());
    }
    function decomposeLights(lights) {
      for (let i = lights.length - 1; i > -1; i--) {
        let light = lights[i];
        (light._decomposedTime && Render.TIME - light._decomposedTime < 8) ||
          ((light._decomposedTime = Render.TIME),
          light._parent || light.updateMatrixWorld(),
          light._world || (light._world = new Vector3()),
          light.lockToLocal
            ? light._world.copy(light.position)
            : light.getWorldPosition(light._world));
      }
    }
    function updateArrays(shader) {
      let lighting = shader.__lighting;
      ((lighting.position.length = 0),
        (lighting.color.length = 0),
        (lighting.data.length = 0),
        (lighting.data2.length = 0),
        (lighting.data3.length = 0),
        (lighting.properties.length = 0));
      for (let i = 0; i < _activeScene.lights.length; i++) {
        let light = _activeScene.lights[i];
        (light._world || decomposeLights(_activeScene.lights),
          lighting.position.push(light._world.x, light._world.y, light._world.z, 0),
          lighting.color.push(light.color.r, light.color.g, light.color.b, 0),
          lighting.data.push(light.data.x, light.data.y, light.data.z, light.data.w),
          lighting.data2.push(light.data2.x, light.data2.y, light.data2.z, light.data2.w),
          lighting.data3.push(light.data3.x, light.data3.y, light.data3.z, light.data3.w),
          lighting.properties.push(
            light.properties.x,
            light.properties.y,
            light.properties.z,
            light.properties.w,
          ));
      }
    }
    function findParentScene(obj3d) {
      if (!obj3d) return _activeScene;
      if (obj3d._lightingData) return obj3d._lightingData;
      let scene,
        p = obj3d._parent;
      for (; p;)
        (p instanceof Scene && p._lightingData && (scene = p._lightingData), (p = p._parent));
      return (scene || (scene = _activeScene), scene);
    }
    ((this.fallbackAreaToPoint = !1),
      (this.scenes = _scenes),
      (async function () {
        (await Hydra.ready(), _this.createScene("default"), _this.useScene("default"));
      })(),
      (this.createScene = function (name, scene) {
        if (_scenes[name]) return this;
        let obj = {
          lights: [],
          renderShadows: [],
          ubo: new (window.Metal ? MetalUBO : UBO)(2),
          shaders: new LinkedList(),
          name: name,
        };
        return (scene && (scene._lightingData = obj), (_scenes[name] = obj), this);
      }),
      (this.useScene = function (name) {
        if (!(_activeScene = _scenes[name])) throw `Scene ${name} not found`;
        return (loop(), this);
      }),
      (this.destroyScene = function (name) {
        delete _scenes[name];
      }),
      (this.push = this.add =
        function (light) {
          ((_this.UBO =
            Renderer.UBO && !(window.AURA || RenderManager.type == RenderManager.WEBVR)),
            window.Metal && (_this.UBO = !0));
          let scene = findParentScene(light);
          (scene.lights.push(light),
            light.isAreaLight && (scene.hasAreaLight = !0),
            _this.startedLoop ||
              ((_this.startedLoop = !0),
              RenderManager.type == RenderManager.WEBVR
                ? _this.startRender(loop, World.NUKE)
                : Render.onDrawFrame(loop)));
        }),
      (this.remove = function (light) {
        _activeScene.lights.remove(light);
      }),
      (this.getLighting = function (shader, force) {
        if (shader.__lighting && !force) return shader.__lighting;
        let scene = findParentScene(shader.mesh);
        (scene.shaders.push(shader),
          window.AreaLightUtil && scene.hasAreaLight && AreaLightUtil.append(shader));
        let lighting = (shader.__lighting = {
          position: [],
          color: [],
          data: [],
          data2: [],
          data3: [],
          properties: [],
        });
        if (!scene.lights.length) return shader.__lighting;
        let lightUBO = _this.UBO;
        return (
          (shader.uniforms.lightPos = {
            type: "v4v",
            value: lighting.position,
            ignoreUIL: !0,
            lightUBO: lightUBO,
            components: 4,
            metalIgnore: !0,
          }),
          (shader.uniforms.lightColor = {
            type: "v4v",
            value: lighting.color,
            ignoreUIL: !0,
            lightUBO: lightUBO,
            components: 4,
            metalIgnore: !0,
          }),
          (shader.uniforms.lightData = {
            type: "v4v",
            value: lighting.data,
            ignoreUIL: !0,
            lightUBO: lightUBO,
            components: 4,
            metalIgnore: !0,
          }),
          (shader.uniforms.lightData2 = {
            type: "v4v",
            value: lighting.data2,
            ignoreUIL: !0,
            lightUBO: lightUBO,
            components: 4,
            metalIgnore: !0,
          }),
          (shader.uniforms.lightData3 = {
            type: "v4v",
            value: lighting.data3,
            ignoreUIL: !0,
            lightUBO: lightUBO,
            components: 4,
            metalIgnore: !0,
          }),
          (shader.uniforms.lightProperties = {
            type: "v4v",
            value: lighting.properties,
            ignoreUIL: !0,
            lightUBO: lightUBO,
            components: 4,
            metalIgnore: !0,
          }),
          updateArrays(shader),
          _this.UBO && !_activeScene.ubo.created && createUBO(shader.uniforms),
          shader.__lighting
        );
      }),
      (this.destroyShader = function (shader) {
        findParentScene(shader.mesh);
        _activeScene.shaders.remove(shader);
      }),
      (this.sort = function (callback) {
        _activeScene.lights.sort(callback);
      }),
      (this.addToShadowGroup = function (light) {
        findParentScene(light).renderShadows.push(light);
      }),
      (this.removeFromShadowGroup = function (light) {
        findParentScene(light);
        _activeScene.renderShadows.remove(light);
      }),
      (this.getShadowLights = function () {
        return _activeScene.renderShadows;
      }),
      (this.getShadowCount = function () {
        return _activeScene.renderShadows.length;
      }),
      (this.initShadowShader = function (object, mesh) {
        let scene,
          shader = object.shader || object;
        if (shader.mesh) {
          let p = shader.mesh._parent;
          for (; p;)
            (p instanceof Scene && p._lightingData && (scene = p._lightingData), (p = p._parent));
        }
        if (
          (scene || (scene = _activeScene),
          !World.RENDERER.shadows || 0 == scene.renderShadows.length)
        )
          return "";
        shader._gl || shader.upload();
        let vsName = shader.vsName,
          fsName = "ShadowDepth";
        (shader.customShadowShader && (fsName = shader.customShadowShader),
          (shader.shadow = new Shader(vsName, fsName, {
            receiveLight: shader.receiveLight,
            UILPrefix: shader.UILPrefix,
            precision: "high",
            customCompile: vsName + " " + fsName,
          })),
          shader.vertexShader && (shader.shadow.vertexShader = shader.vertexShader),
          shader.restoreVS && (shader.shadow.vertexShader = shader.restoreVS),
          shader.customCompile && (shader.shadow.customCompile = shader.customCompile + "_shadow"),
          shader.defines &&
            ((shader.shadow.defines = shader.defines), shader.shadow.resetProgram()),
          (shader.shadow.lights = shader.lights),
          (shader.shadow.isShadow = !0),
          shader.copyUniformsTo(shader.shadow, !0),
          shader.shadow.upload());
      }),
      (this.getShadowUniforms = function (shader) {
        let scene;
        if (shader.mesh) {
          let p = shader.mesh._parent;
          for (; p;)
            (p instanceof Scene && p._lightingData && (scene = p._lightingData), (p = p._parent));
        }
        return (
          scene || (scene = _activeScene),
          World.RENDERER.shadows && 0 != scene.renderShadows.length
            ? [
                `\n#define SHADOW_MAPS ${scene.renderShadows.length}`,
                World.RENDERER.shadows == Renderer.SHADOWS_LOW ? "#define SHADOWS_LOW" : "",
                World.RENDERER.shadows == Renderer.SHADOWS_MED ? "#define SHADOWS_MED" : "",
                World.RENDERER.shadows == Renderer.SHADOWS_HIGH ? "#define SHADOWS_HIGH" : "",
                `uniform sampler2D shadowMap[${scene.renderShadows.length}];`,
                `uniform mat4 shadowMatrix[${scene.renderShadows.length}];`,
                `uniform vec3 shadowLightPos[${scene.renderShadows.length}];`,
                `uniform float shadowSize[${scene.renderShadows.length}];`,
              ].join("\n")
            : ""
        );
      }),
      (this.bindUBO = function (shader) {
        _activeScene.ubo.created && _activeScene.ubo.bind(shader, "lights");
      }),
      (this.fallbackAreaToPointTest = function () {
        return _this.fallbackAreaToPoint;
      }),
      this.get("activeScene", (_) => _activeScene),
      (this.renderShadowsAllowLight = function (object, light) {
        if (!object._renderShadowsAllowLights) {
          let allowed = new WeakMap();
          object._renderShadowsAllowLights = allowed;
          let prevOnBeforeRenderShadow = object.onBeforeRenderShadow;
          object.onBeforeRenderShadow = function (renderLight) {
            let result =
              prevOnBeforeRenderShadow && prevOnBeforeRenderShadow.apply(this, arguments);
            return !allowed.has(renderLight) || result;
          };
        }
        object._renderShadowsAllowLights.set(light.light || light, !0);
      }));
  }, "static"));
class Shadow {
  constructor(light) {
    ((this.light = light),
      (this.camera = new PerspectiveCamera(60, 1, 0.1, 50)),
      (this.target = new Vector3()),
      (this.rt = new RenderTarget(1024, 1024)),
      this.rt.createDepthTexture(),
      (this.enabled = !0),
      (this._size = 1024),
      (this._fov = 60),
      (this._far = 50),
      (this._near = 0.1),
      light.add(this.camera));
  }
  destroy() {
    this.rt.destroy();
  }
  set fov(value) {
    ((this._fov = value),
      (this.camera.fov = value),
      this.camera.updateProjectionMatrix(),
      -1 == value && (this.camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 50)));
  }
  get fov() {
    return this._fov;
  }
  set area(value) {
    ((this._area = value),
      (this.camera.left = -value),
      (this.camera.right = value),
      (this.camera.top = value),
      (this.camera.bottom = -value),
      this.camera.updateProjectionMatrix());
  }
  get area() {
    return this._area;
  }
  set far(value) {
    ((this._far = value), (this.camera.far = value), this.camera.updateProjectionMatrix());
  }
  get far() {
    return this._far;
  }
  set near(value) {
    ((this._near = value), (this.camera.near = value), this.camera.updateProjectionMatrix());
  }
  get near() {
    return this._near;
  }
  set size(value) {
    ((this._size = value), this.rt.setSize(value, value));
  }
  get size() {
    return this._size;
  }
}
class Box2 {
  constructor(min, max) {
    ((this.min = void 0 !== min ? min : new Vector2(1 / 0, 1 / 0)),
      (this.max = void 0 !== max ? max : new Vector2(-1 / 0, -1 / 0)));
  }
  set(min, max) {
    return (this.min.copy(min), this.max.copy(max), this);
  }
  setFromPoints(points) {
    this.makeEmpty();
    for (let i = 0, il = points.length; i < il; i++) this.expandByPoint(points[i]);
    return this;
  }
  setFromCenterAndSize(center, size) {
    let v1 = this.V1 || new Vector2();
    this.V1 = v1;
    let halfSize = v1.copy(size).multiplyScalar(0.5);
    return (this.min.copy(center).sub(halfSize), this.max.copy(center).add(halfSize), this);
  }
  clone() {
    return new Box2().copy(this);
  }
  copy(box) {
    return (this.min.copy(box.min), this.max.copy(box.max), this);
  }
  makeEmpty() {
    return ((this.min.x = this.min.y = 1 / 0), (this.max.x = this.max.y = -1 / 0), this);
  }
  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y;
  }
  getCenter(target) {
    return this.isEmpty()
      ? target.set(0, 0)
      : target.addVectors(this.min, this.max).multiplyScalar(0.5);
  }
  getSize(target) {
    return this.isEmpty() ? target.set(0, 0) : target.subVectors(this.max, this.min);
  }
  expandByPoint(point) {
    return (this.min.min(point), this.max.max(point), this);
  }
  expandByVector(vector) {
    return (this.min.sub(vector), this.max.add(vector), this);
  }
  expandByScalar(scalar) {
    return (this.min.addScalar(-scalar), this.max.addScalar(scalar), this);
  }
  containsPoint(point) {
    return !(
      point.x < this.min.x ||
      point.x > this.max.x ||
      point.y < this.min.y ||
      point.y > this.max.y
    );
  }
  containsBox(box) {
    return (
      this.min.x <= box.min.x &&
      box.max.x <= this.max.x &&
      this.min.y <= box.min.y &&
      box.max.y <= this.max.y
    );
  }
  getParameter(point, target) {
    return target.set(
      (point.x - this.min.x) / (this.max.x - this.min.x),
      (point.y - this.min.y) / (this.max.y - this.min.y),
    );
  }
  intersectsBox(box) {
    return !(
      box.max.x < this.min.x ||
      box.min.x > this.max.x ||
      box.max.y < this.min.y ||
      box.min.y > this.max.y
    );
  }
  clampPoint(point, target) {
    return target.copy(point).clamp(this.min, this.max);
  }
  distanceToPoint(point) {
    let v1 = this.V1 || new Vector2();
    return ((this.V1 = v1), v1.copy(point).clamp(this.min, this.max).sub(point).length());
  }
  intersect(box) {
    return (this.min.max(box.min), this.max.min(box.max), this);
  }
  union(box) {
    return (this.min.min(box.min), this.max.max(box.max), this);
  }
  translate(offset) {
    return (this.min.add(offset), this.max.add(offset), this);
  }
  equals(box) {
    return box.min.equals(this.min) && box.max.equals(this.max);
  }
}
class Box3 {
  constructor(min, max) {
    ((this.min = void 0 !== min ? min : new Vector3(1 / 0, 1 / 0, 1 / 0)),
      (this.max = void 0 !== max ? max : new Vector3(-1 / 0, -1 / 0, -1 / 0)));
  }
  set(min, max) {
    return (this.min.copy(min), this.max.copy(max), this);
  }
  setFromArray(array) {
    let minX = 1 / 0,
      minY = 1 / 0,
      minZ = 1 / 0,
      maxX = -1 / 0,
      maxY = -1 / 0,
      maxZ = -1 / 0;
    for (let i = 0, l = array.length; i < l; i += 3) {
      let x = array[i],
        y = array[i + 1],
        z = array[i + 2];
      (x < minX && (minX = x),
        y < minY && (minY = y),
        z < minZ && (minZ = z),
        x > maxX && (maxX = x),
        y > maxY && (maxY = y),
        z > maxZ && (maxZ = z));
    }
    return (this.min.set(minX, minY, minZ), this.max.set(maxX, maxY, maxZ), this);
  }
  setFromBufferAttribute(attribute) {
    let minX = 1 / 0,
      minY = 1 / 0,
      minZ = 1 / 0,
      maxX = -1 / 0,
      maxY = -1 / 0,
      maxZ = -1 / 0;
    for (let i = 0, l = attribute.count; i < l; i++) {
      let x = attribute.array[3 * i + 0],
        y = attribute.array[3 * i + 1],
        z = attribute.array[3 * i + 2];
      (x < minX && (minX = x),
        y < minY && (minY = y),
        z < minZ && (minZ = z),
        x > maxX && (maxX = x),
        y > maxY && (maxY = y),
        z > maxZ && (maxZ = z));
    }
    return (this.min.set(minX, minY, minZ), this.max.set(maxX, maxY, maxZ), this);
  }
  setFromPoints(points) {
    this.makeEmpty();
    for (let i = 0, il = points.length; i < il; i++) this.expandByPoint(points[i]);
    return this;
  }
  setFromCenterAndSize(center, size) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    let halfSize = v1.copy(size).multiplyScalar(0.5);
    return (this.min.copy(center).sub(halfSize), this.max.copy(center).add(halfSize), this);
  }
  setFromObject(object) {
    return (this.makeEmpty(), this.expandByObject(object));
  }
  clone() {
    return new Box3().copy(this);
  }
  copy(box) {
    return (this.min.copy(box.min), this.max.copy(box.max), this);
  }
  makeEmpty() {
    return (
      (this.min.x = this.min.y = this.min.z = 1 / 0),
      (this.max.x = this.max.y = this.max.z = -1 / 0),
      this
    );
  }
  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
  }
  getCenter(target) {
    return this.isEmpty()
      ? target.set(0, 0, 0)
      : target.addVectors(this.min, this.max).multiplyScalar(0.5);
  }
  getSize(target) {
    return this.isEmpty() ? target.set(0, 0, 0) : target.subVectors(this.max, this.min);
  }
  expandByPoint(point) {
    return (this.min.min(point), this.max.max(point), this);
  }
  expandByVector(vector) {
    return (this.min.sub(vector), this.max.add(vector), this);
  }
  expandByScalar(scalar) {
    return (this.min.addScalar(-scalar), this.max.addScalar(scalar), this);
  }
  expandByObject(object, local, onlyvisible) {
    let scope,
      i,
      l,
      v1 = this.V1 || new Vector3();
    return (
      (this.V1 = v1),
      (scope = this),
      object.updateMatrixWorld(!0),
      object.traverse((node) => {
        if (onlyvisible && !node.visible) return;
        if (node.isGizmo) return;
        let geometry = node.geometry;
        if (!geometry) return;
        let attribute = geometry.attributes.position;
        if (void 0 !== attribute)
          for (i = 0, l = attribute.count; i < l; i++)
            (v1
              .fromBufferAttribute(attribute, i)
              .applyMatrix4(local ? node.matrix : node.matrixWorld),
              scope.expandByPoint(v1));
      }),
      this
    );
  }
  containsPoint(point) {
    return !(
      point.x < this.min.x ||
      point.x > this.max.x ||
      point.y < this.min.y ||
      point.y > this.max.y ||
      point.z < this.min.z ||
      point.z > this.max.z
    );
  }
  containsBox(box) {
    return (
      this.min.x <= box.min.x &&
      box.max.x <= this.max.x &&
      this.min.y <= box.min.y &&
      box.max.y <= this.max.y &&
      this.min.z <= box.min.z &&
      box.max.z <= this.max.z
    );
  }
  getParameter(point, target) {
    return target.set(
      (point.x - this.min.x) / (this.max.x - this.min.x),
      (point.y - this.min.y) / (this.max.y - this.min.y),
      (point.z - this.min.z) / (this.max.z - this.min.z),
    );
  }
  intersectsBox(box) {
    return !(
      box.max.x < this.min.x ||
      box.min.x > this.max.x ||
      box.max.y < this.min.y ||
      box.min.y > this.max.y ||
      box.max.z < this.min.z ||
      box.min.z > this.max.z
    );
  }
  intersectsSphere(sphere) {
    let closestPoint = this.V1 || new Vector3();
    return (
      (this.V1 = closestPoint),
      this.clampPoint(sphere.center, closestPoint),
      closestPoint.distanceToSquared(sphere.center) <= sphere.radius * sphere.radius
    );
  }
  intersectsPlane(plane) {
    let min, max;
    return (
      plane.normal.x > 0
        ? ((min = plane.normal.x * this.min.x), (max = plane.normal.x * this.max.x))
        : ((min = plane.normal.x * this.max.x), (max = plane.normal.x * this.min.x)),
      plane.normal.y > 0
        ? ((min += plane.normal.y * this.min.y), (max += plane.normal.y * this.max.y))
        : ((min += plane.normal.y * this.max.y), (max += plane.normal.y * this.min.y)),
      plane.normal.z > 0
        ? ((min += plane.normal.z * this.min.z), (max += plane.normal.z * this.max.z))
        : ((min += plane.normal.z * this.max.z), (max += plane.normal.z * this.min.z)),
      min <= plane.constant && max >= plane.constant
    );
  }
  intersectsTriangle(triangle) {
    let v0 = this.V0 || new Vector3();
    this.V0 = v0;
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    let v2 = this.V2 || new Vector3();
    this.V2 = v2;
    let f0 = this.F0 || new Vector3();
    this.F0 = f0;
    let f1 = this.F1 || new Vector3();
    this.F1 = f1;
    let f2 = this.F2 || new Vector3();
    this.F2 = f2;
    let testAxis = this.V3 || new Vector3();
    this.V3 = testAxis;
    let center = this.V4 || new Vector3();
    this.V4 = center;
    let extents = this.V5 || new Vector3();
    this.V5 = extents;
    let triangleNormal = this.V6 || new Vector3();
    function satForAxes(axes) {
      let i, j;
      for (i = 0, j = axes.length - 3; i <= j; i += 3) {
        testAxis.fromArray(axes, i);
        let r =
            extents.x * Math.abs(testAxis.x) +
            extents.y * Math.abs(testAxis.y) +
            extents.z * Math.abs(testAxis.z),
          p0 = v0.dot(testAxis),
          p1 = v1.dot(testAxis),
          p2 = v2.dot(testAxis);
        if (Math.max(-Math.max(p0, p1, p2), Math.min(p0, p1, p2)) > r) return !1;
      }
      return !0;
    }
    if (((this.V6 = triangleNormal), this.isEmpty())) return !1;
    (this.getCenter(center),
      extents.subVectors(this.max, center),
      v0.subVectors(triangle.a, center),
      v1.subVectors(triangle.b, center),
      v2.subVectors(triangle.c, center),
      f0.subVectors(v1, v0),
      f1.subVectors(v2, v1),
      f2.subVectors(v0, v2));
    let axes = [
      0,
      -f0.z,
      f0.y,
      0,
      -f1.z,
      f1.y,
      0,
      -f2.z,
      f2.y,
      f0.z,
      0,
      -f0.x,
      f1.z,
      0,
      -f1.x,
      f2.z,
      0,
      -f2.x,
      -f0.y,
      f0.x,
      0,
      -f1.y,
      f1.x,
      0,
      -f2.y,
      f2.x,
      0,
    ];
    return (
      !!satForAxes(axes) &&
      ((axes = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
      !!satForAxes(axes) &&
        (triangleNormal.crossVectors(f0, f1),
        (axes = [triangleNormal.x, triangleNormal.y, triangleNormal.z]),
        satForAxes(axes)))
    );
  }
  clampPoint(point, target) {
    return target.copy(point).clamp(this.min, this.max);
  }
  distanceToPoint(point) {
    let v1 = this.V1 || new Vector3();
    return ((this.V1 = v1), v1.copy(point).clamp(this.min, this.max).sub(point).length());
  }
  getBoundingSphere(target = new Sphere()) {
    let v1 = this.V1 || new Vector3();
    return (
      (this.V1 = v1),
      this.getCenter(target.center),
      (target.radius = 0.5 * this.getSize(v1).length()),
      target
    );
  }
  intersect(box) {
    return (this.min.max(box.min), this.max.min(box.max), this.isEmpty() && this.makeEmpty(), this);
  }
  union(box) {
    return (this.min.min(box.min), this.max.max(box.max), this);
  }
  applyMatrix4(matrix) {
    if (this.isEmpty()) return this;
    let m = matrix.elements,
      xax = m[0] * this.min.x,
      xay = m[1] * this.min.x,
      xaz = m[2] * this.min.x,
      xbx = m[0] * this.max.x,
      xby = m[1] * this.max.x,
      xbz = m[2] * this.max.x,
      yax = m[4] * this.min.y,
      yay = m[5] * this.min.y,
      yaz = m[6] * this.min.y,
      ybx = m[4] * this.max.y,
      yby = m[5] * this.max.y,
      ybz = m[6] * this.max.y,
      zax = m[8] * this.min.z,
      zay = m[9] * this.min.z,
      zaz = m[10] * this.min.z,
      zbx = m[8] * this.max.z,
      zby = m[9] * this.max.z,
      zbz = m[10] * this.max.z;
    return (
      (this.min.x = Math.min(xax, xbx) + Math.min(yax, ybx) + Math.min(zax, zbx) + m[12]),
      (this.min.y = Math.min(xay, xby) + Math.min(yay, yby) + Math.min(zay, zby) + m[13]),
      (this.min.z = Math.min(xaz, xbz) + Math.min(yaz, ybz) + Math.min(zaz, zbz) + m[14]),
      (this.max.x = Math.max(xax, xbx) + Math.max(yax, ybx) + Math.max(zax, zbx) + m[12]),
      (this.max.y = Math.max(xay, xby) + Math.max(yay, yby) + Math.max(zay, zby) + m[13]),
      (this.max.z = Math.max(xaz, xbz) + Math.max(yaz, ybz) + Math.max(zaz, zbz) + m[14]),
      this
    );
  }
  translate(offset) {
    return (this.min.add(offset), this.max.add(offset), this);
  }
  equals(box) {
    return box.min.equals(this.min) && box.max.equals(this.max);
  }
  setFromBufferAttribute(attribute) {
    let minX = 1 / 0,
      minY = 1 / 0,
      minZ = 1 / 0,
      maxX = -1 / 0,
      maxY = -1 / 0,
      maxZ = -1 / 0;
    for (let i = 0, l = attribute.count; i < l; i++) {
      let x = attribute.array[3 * i + 0],
        y = attribute.array[3 * i + 1],
        z = attribute.array[3 * i + 2];
      (x < minX && (minX = x),
        y < minY && (minY = y),
        z < minZ && (minZ = z),
        x > maxX && (maxX = x),
        y > maxY && (maxY = y),
        z > maxZ && (maxZ = z));
    }
    return (this.min.set(minX, minY, minZ), this.max.set(maxX, maxY, maxZ), this);
  }
}
class Color {
  constructor(r, g, b) {
    return null == r && null == g && null == b
      ? this.setRGB(1, 1, 1)
      : void 0 === g && void 0 === b
        ? this.set(r)
        : void this.setRGB(r, g, b);
  }
  set(value) {
    return (
      value && value instanceof Color
        ? this.copy(value)
        : "number" == typeof value
          ? this.setHex(value)
          : "string" == typeof value && this.setStyle(value),
      this
    );
  }
  setScalar(scalar) {
    return ((this.r = scalar), (this.g = scalar), (this.b = scalar), this);
  }
  setHex(hex) {
    return (
      (hex = Math.floor(hex)),
      (this.r = ((hex >> 16) & 255) / 255),
      (this.g = ((hex >> 8) & 255) / 255),
      (this.b = (255 & hex) / 255),
      this
    );
  }
  setStyle(string) {
    return this.setHex(Number(string.replace("#", "0x")));
  }
  setRGB(r, g, b) {
    return ((this.r = r), (this.g = g), (this.b = b), this);
  }
  setHSL(h, s, l) {
    return h instanceof ColorHSL
      ? h.getRGB(this)
      : this.target
        ? void this.target.setHSL(h, s, l).getRGB(this)
        : (this.target = new ColorHSL(h, s, l));
  }
  clone() {
    return new Color(this.r, this.g, this.b);
  }
  copy(color) {
    return ((this.r = color.r), (this.g = color.g), (this.b = color.b), this);
  }
  copyGammaToLinear(color, gammaFactor) {
    return (
      void 0 === gammaFactor && (gammaFactor = 2),
      (this.r = Math.pow(color.r, gammaFactor)),
      (this.g = Math.pow(color.g, gammaFactor)),
      (this.b = Math.pow(color.b, gammaFactor)),
      this
    );
  }
  copyLinearToGamma(color, gammaFactor) {
    void 0 === gammaFactor && (gammaFactor = 2);
    let safeInverse = gammaFactor > 0 ? 1 / gammaFactor : 1;
    return (
      (this.r = Math.pow(color.r, safeInverse)),
      (this.g = Math.pow(color.g, safeInverse)),
      (this.b = Math.pow(color.b, safeInverse)),
      this
    );
  }
  convertGammaToLinear(gammaFactor) {
    return (this.copyGammaToLinear(this, gammaFactor), this);
  }
  convertLinearToGamma(gammaFactor) {
    return (this.copyLinearToGamma(this, gammaFactor), this);
  }
  getHex() {
    return ((255 * this.r) << 16) ^ ((255 * this.g) << 8) ^ ((255 * this.b) << 0);
  }
  getHexString() {
    return "#" + ("000000" + this.getHex().toString(16)).slice(-6);
  }
  getHSL() {
    return this.target
      ? this.target.setRGB(this.r, this.g, this.b)
      : (this.target = new ColorHSL(this));
  }
  tween(color, time, ease, delay) {
    const _this = this;
    (_this.tweenObj || (_this.tweenObj = { v: 0 }), (_this.tweenObj.v = 0));
    let clone = this.clone();
    return TweenManager.tween(_this.tweenObj, { v: 1 }, time, ease, delay).onUpdate((_) => {
      _this.copy(clone).lerp(color, _this.tweenObj.v);
    });
  }
  offsetHSL(h, s, l) {
    return (
      this.target ? this.target.setRGB(this.r, this.g, this.b) : (this.target = new ColorHSL(this)),
      (this.target.h += h),
      (this.target.s += s),
      (this.target.l += l),
      this.target.getRGB(this)
    );
  }
  add(color) {
    return ((this.r += color.r), (this.g += color.g), (this.b += color.b), this);
  }
  addColors(color1, color2) {
    return (
      (this.r = color1.r + color2.r),
      (this.g = color1.g + color2.g),
      (this.b = color1.b + color2.b),
      this
    );
  }
  addScalar(s) {
    return ((this.r += s), (this.g += s), (this.b += s), this);
  }
  sub(color) {
    return (
      (this.r = Math.max(0, this.r - color.r)),
      (this.g = Math.max(0, this.g - color.g)),
      (this.b = Math.max(0, this.b - color.b)),
      this
    );
  }
  multiply(color) {
    return ((this.r *= color.r), (this.g *= color.g), (this.b *= color.b), this);
  }
  multiplyScalar(s) {
    return ((this.r *= s), (this.g *= s), (this.b *= s), this);
  }
  invert() {
    return ((this.r = 1 - this.r), (this.g = 1 - this.g), (this.b = 1 - this.b), this);
  }
  lerp(color, alpha, hz) {
    return (
      (this.r = Math.lerp(color.r, this.r, alpha, hz)),
      (this.g = Math.lerp(color.g, this.g, alpha, hz)),
      (this.b = Math.lerp(color.b, this.b, alpha, hz)),
      this
    );
  }
  equals(c) {
    return c.r === this.r && c.g === this.g && c.b === this.b;
  }
  fromArray(array, offset) {
    return (
      void 0 === offset && (offset = 0),
      (this.r = array[offset]),
      (this.g = array[offset + 1]),
      (this.b = array[offset + 2]),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = this.r),
      (array[offset + 1] = this.g),
      (array[offset + 2] = this.b),
      array
    );
  }
  toRGBA(alpha = 1) {
    return `rgba(${Math.floor(255 * this.r)}, ${Math.floor(255 * this.g)}, ${Math.floor(255 * this.b)}, ${alpha})`;
  }
}
class ColorHSL {
  constructor(h, s, l) {
    return void 0 === h && void 0 === s && void 0 === l
      ? this.setHSL(0, 0, 1)
      : void 0 === s && void 0 === l
        ? this.set(h)
        : void this.setHSL(h, s, l);
  }
  copy(colorHSL) {
    return ((this.h = colorHSL.h), (this.s = colorHSL.s), (this.l = colorHSL.l), this);
  }
  getRGB(target = new Color()) {
    function hue2rgb(p, q, t) {
      return (
        t < 0 && (t += 1),
        t > 1 && (t -= 1),
        t < 1 / 6
          ? p + 6 * (q - p) * t
          : t < 0.5
            ? q
            : t < 2 / 3
              ? p + 6 * (q - p) * (2 / 3 - t)
              : p
      );
    }
    let h = Math.euclideanModulo(this.h, 1),
      s = Math.clamp(this.s, 0, 1),
      l = Math.clamp(this.l, 0, 1);
    if (0 === s) target.r = target.g = target.b = l;
    else {
      let p = l <= 0.5 ? l * (1 + s) : l + s - l * s,
        q = 2 * l - p;
      ((target.r = hue2rgb(q, p, h + 1 / 3)),
        (target.g = hue2rgb(q, p, h)),
        (target.b = hue2rgb(q, p, h - 1 / 3)));
    }
    return target;
  }
  set(value) {
    return (
      value && value instanceof ColorHSL
        ? this.copy(value)
        : value && value instanceof Color
          ? this.setRGB(value.r, value.g, value.b)
          : "number" == typeof value
            ? this.setHex(value)
            : "string" == typeof value && this.setStyle(value),
      this
    );
  }
  setHex(hex) {
    const r = (((hex = Math.floor(hex)) >> 16) & 255) / 255,
      g = ((hex >> 8) & 255) / 255,
      b = (255 & hex) / 255;
    return this.setRGB(r, g, b);
  }
  setStyle(string) {
    return this.setHex(Number(string.replace("#", "0x")));
  }
  setRGB(r, g, b) {
    let hue,
      saturation,
      max = Math.max(r, g, b),
      min = Math.min(r, g, b),
      lightness = (min + max) / 2;
    if (min === max) ((hue = 0), (saturation = 0));
    else {
      let delta = max - min;
      switch (
        ((saturation = lightness <= 0.5 ? delta / (max + min) : delta / (2 - max - min)), max)
      ) {
        case r:
          hue = (g - b) / delta + (g < b ? 6 : 0);
          break;
        case g:
          hue = (b - r) / delta + 2;
          break;
        case b:
          hue = (r - g) / delta + 4;
      }
      hue /= 6;
    }
    return ((this.h = hue), (this.s = saturation), (this.l = lightness), this);
  }
  setHSL(h, s, l) {
    return ((this.h = h), (this.s = s), (this.l = l), this);
  }
}
class ColorLAB {
  constructor(l, a, b) {
    return void 0 === l && void 0 === a && void 0 === b
      ? this.setLAB(100, 0, 0)
      : void 0 === a && void 0 === b
        ? this.set(l)
        : void this.setLAB(l, a, b);
  }
  copy(colorLAB) {
    return ((this.l = colorLAB.l), (this.a = colorLAB.a), (this.b = colorLAB.b), this);
  }
  deltaECIE94(colorLAB) {
    var deltaL = this.l - colorLAB.l,
      deltaA = this.a - colorLAB.a,
      deltaB = this.b - colorLAB.b,
      c1 = Math.sqrt(this.a * this.a + this.b * this.b),
      deltaC = c1 - Math.sqrt(colorLAB.a * colorLAB.a + colorLAB.b * colorLAB.b),
      deltaH = deltaA * deltaA + deltaB * deltaB - deltaC * deltaC,
      deltaLKlsl = deltaL / 1,
      deltaCkcsc = deltaC / (1 + 0.045 * c1),
      deltaHkhsh = (deltaH = deltaH < 0 ? 0 : Math.sqrt(deltaH)) / (1 + 0.015 * c1),
      i = deltaLKlsl * deltaLKlsl + deltaCkcsc * deltaCkcsc + deltaHkhsh * deltaHkhsh;
    return i < 0 ? 0 : Math.sqrt(i);
  }
  getRGB(target = new Color()) {
    let y = (this.l + 16) / 116,
      x = this.a / 500 + y,
      z = y - this.b / 200;
    return (
      (x = 0.95047 * (x * x * x > 0.008856 ? x * x * x : (x - 16 / 116) / 7.787)),
      (y = y * y * y > 0.008856 ? y * y * y : (y - 16 / 116) / 7.787),
      (z = 1.08883 * (z * z * z > 0.008856 ? z * z * z : (z - 16 / 116) / 7.787)),
      (target.r = 3.2406 * x + -1.5372 * y + -0.4986 * z),
      (target.g = -0.9689 * x + 1.8758 * y + 0.0415 * z),
      (target.b = 0.0557 * x + -0.204 * y + 1.057 * z),
      (target.r = Math.clamp(
        target.r > 0.0031308 ? 1.055 * Math.pow(target.r, 1 / 2.4) - 0.055 : 12.92 * target.r,
      )),
      (target.g = Math.clamp(
        target.g > 0.0031308 ? 1.055 * Math.pow(target.g, 1 / 2.4) - 0.055 : 12.92 * target.g,
      )),
      (target.b = Math.clamp(
        target.b > 0.0031308 ? 1.055 * Math.pow(target.b, 1 / 2.4) - 0.055 : 12.92 * target.b,
      )),
      target
    );
  }
  set(value) {
    return (
      value && value instanceof ColorLAB
        ? this.copy(value)
        : value && value instanceof Color
          ? this.setRGB(value.r, value.g, value.b)
          : "number" == typeof value
            ? this.setHex(value)
            : "string" == typeof value && this.setStyle(value),
      this
    );
  }
  setHex(hex) {
    const r = (((hex = Math.floor(hex)) >> 16) & 255) / 255,
      g = ((hex >> 8) & 255) / 255,
      b = (255 & hex) / 255;
    return this.setRGB(r, g, b);
  }
  setStyle(string) {
    return this.setHex(Number(string.replace("#", "0x")));
  }
  setRGB(r, g, b) {
    let x, y, z;
    return (
      (x =
        (0.4124 * (r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92) +
          0.3576 * (g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92) +
          0.1805 * (b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92)) /
        0.95047),
      (y = 0.2126 * r + 0.7152 * g + 0.0722 * b),
      (z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883),
      (x = x > 0.008856 ? Math.pow(x, 1 / 3) : 7.787 * x + 16 / 116),
      (y = y > 0.008856 ? Math.pow(y, 1 / 3) : 7.787 * y + 16 / 116),
      (z = z > 0.008856 ? Math.pow(z, 1 / 3) : 7.787 * z + 16 / 116),
      (this.l = 116 * y - 16),
      (this.a = 500 * (x - y)),
      (this.b = 200 * (y - z)),
      this
    );
  }
  setLAB(l, a, b) {
    return ((this.l = l), (this.a = a), (this.b = b), this);
  }
}
class Cylindrical {
  constructor(radius = 1, theta = 0, y = 0) {
    ((this.radius = radius), (this.theta = theta), (this.y = y));
  }
  set(radius, theta, y) {
    return ((this.radius = radius), (this.theta = theta), (this.y = y), this);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(other) {
    return ((this.radius = other.radius), (this.theta = other.theta), (this.y = other.y), this);
  }
  setFromVector3(vec3) {
    return (
      (this.radius = Math.sqrt(vec3.x * vec3.x + vec3.z * vec3.z)),
      (this.theta = Math.atan2(vec3.x, vec3.z)),
      (this.y = vec3.y),
      this
    );
  }
}
class Euler {
  constructor(x, y, z, order) {
    ((this._x = x || 0),
      (this._y = y || 0),
      (this._z = z || 0),
      (this._order = order || "XYZ"),
      (this.isEuler = !0));
  }
  get x() {
    return this._x;
  }
  set x(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Euler::NaN");
    let dirty = Math.abs(this._x - v) > Base3D.DIRTY_EPSILON;
    ((this._x = v), dirty && this.onChangeCallback());
  }
  get y() {
    return this._y;
  }
  set y(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Euler::NaN");
    let dirty = Math.abs(this._y - v) > Base3D.DIRTY_EPSILON;
    ((this._y = v), dirty && this.onChangeCallback());
  }
  get z() {
    return this._z;
  }
  set z(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Euler::NaN");
    let dirty = Math.abs(this._z - v) > Base3D.DIRTY_EPSILON;
    ((this._z = v), dirty && this.onChangeCallback());
  }
  set order(value) {
    ((this._order = value), this.onChangeCallback());
  }
  get order() {
    return this._order;
  }
  set(x, y, z, order) {
    return (
      (this._x = x),
      (this._y = y),
      (this._z = z),
      (this._order = order || this._order),
      this.onChangeCallback(),
      this
    );
  }
  clone() {
    return new Euler(this._x, this._y, this._z, this._order);
  }
  copy(euler) {
    return (
      (this._x = euler.x),
      (this._y = euler.y),
      (this._z = euler.z),
      euler._order && (this._order = euler._order),
      this.onChangeCallback(),
      this
    );
  }
  setFromRotationMatrix(m, order, update) {
    let clamp = Math.clamp,
      te = m.elements,
      m11 = te[0],
      m12 = te[4],
      m13 = te[8],
      m21 = te[1],
      m22 = te[5],
      m23 = te[9],
      m31 = te[2],
      m32 = te[6],
      m33 = te[10];
    return (
      "XYZ" === (order = order || this._order)
        ? ((this._y = Math.asin(clamp(m13, -1, 1))),
          Math.abs(m13) < 1 - Base3D.DIRTY_EPSILON
            ? ((this._x = Math.atan2(-m23, m33)), (this._z = Math.atan2(-m12, m11)))
            : ((this._x = Math.atan2(m32, m22)), (this._z = 0)))
        : "YXZ" === order
          ? ((this._x = Math.asin(-clamp(m23, -1, 1))),
            Math.abs(m23) < 1 - Base3D.DIRTY_EPSILON
              ? ((this._y = Math.atan2(m13, m33)), (this._z = Math.atan2(m21, m22)))
              : ((this._y = Math.atan2(-m31, m11)), (this._z = 0)))
          : "ZXY" === order
            ? ((this._x = Math.asin(clamp(m32, -1, 1))),
              Math.abs(m32) < 1 - Base3D.DIRTY_EPSILON
                ? ((this._y = Math.atan2(-m31, m33)), (this._z = Math.atan2(-m12, m22)))
                : ((this._y = 0), (this._z = Math.atan2(m21, m11))))
            : "ZYX" === order
              ? ((this._y = Math.asin(-clamp(m31, -1, 1))),
                Math.abs(m31) < 1 - Base3D.DIRTY_EPSILON
                  ? ((this._x = Math.atan2(m32, m33)), (this._z = Math.atan2(m21, m11)))
                  : ((this._x = 0), (this._z = Math.atan2(-m12, m22))))
              : "YZX" === order
                ? ((this._z = Math.asin(clamp(m21, -1, 1))),
                  Math.abs(m21) < 1 - Base3D.DIRTY_EPSILON
                    ? ((this._x = Math.atan2(-m23, m22)), (this._y = Math.atan2(-m31, m11)))
                    : ((this._x = 0), (this._y = Math.atan2(m13, m33))))
                : "XZY" === order &&
                  ((this._z = Math.asin(-clamp(m12, -1, 1))),
                  Math.abs(m12) < 1 - Base3D.DIRTY_EPSILON
                    ? ((this._x = Math.atan2(m32, m22)), (this._y = Math.atan2(m13, m11)))
                    : ((this._x = Math.atan2(-m23, m33)), (this._y = 0))),
      (this._order = order),
      !1 !== update && this.onChangeCallback(),
      this
    );
  }
  setFromQuaternion(q, order, update) {
    let matrix = this.M1 || new Matrix4();
    return (
      (this.M1 = matrix),
      matrix.makeRotationFromQuaternion(q),
      this.setFromRotationMatrix(matrix, order, update)
    );
  }
  setFromVector3(v, order) {
    return this.set(v.x, v.y, v.z, order || this._order);
  }
  reorder(newOrder) {
    let q = this.Q1 || new Quaternion();
    return ((this.Q1 = q), q.setFromEuler(this), this.setFromQuaternion(q, newOrder));
  }
  lerp(euler, alpha) {
    ((this._x += (euler._x - this._x) * alpha),
      (this._y += (euler._y - this._y) * alpha),
      (this._z += (euler._z - this._z) * alpha),
      this.onChangeCallback());
  }
  equals(euler) {
    return (
      euler._x === this._x &&
      euler._y === this._y &&
      euler._z === this._z &&
      euler._order === this._order
    );
  }
  fromArray(array) {
    return (
      (this._x = array[0]),
      (this._y = array[1]),
      (this._z = array[2]),
      void 0 !== array[3] && (this._order = array[3]),
      this.onChangeCallback(),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = this._x),
      (array[offset + 1] = this._y),
      (array[offset + 2] = this._z),
      (array[offset + 3] = this._order),
      array
    );
  }
  toVector3(optionalResult) {
    return optionalResult
      ? optionalResult.set(this._x, this._y, this._z)
      : new Vector3(this._x, this._y, this._z);
  }
  onChange(callback) {
    this.onChangeCallback = callback;
  }
  onChangeCallback() {}
}
((Euler.DefaultOrder = "XYZ"), (Euler.RotationOrders = ["XYZ", "YZX", "ZXY", "XZY", "YXZ", "ZYX"]));
class Frustum {
  constructor(p0, p1, p2, p3, p4, p5) {
    this.planes = [
      void 0 !== p0 ? p0 : new Plane(),
      void 0 !== p1 ? p1 : new Plane(),
      void 0 !== p2 ? p2 : new Plane(),
      void 0 !== p3 ? p3 : new Plane(),
      void 0 !== p4 ? p4 : new Plane(),
      void 0 !== p5 ? p5 : new Plane(),
    ];
  }
  set(p0, p1, p2, p3, p4, p5) {
    let planes = this.planes;
    return (
      planes[0].copy(p0),
      planes[1].copy(p1),
      planes[2].copy(p2),
      planes[3].copy(p3),
      planes[4].copy(p4),
      planes[5].copy(p5),
      this
    );
  }
  clone() {
    return new Frustum().copy(this);
  }
  copy(frustum) {
    let planes = this.planes;
    for (let i = 0; i < 6; i++) planes[i].copy(frustum.planes[i]);
    return this;
  }
  setFromMatrix(m) {
    let planes = this.planes,
      me = m.elements,
      me0 = me[0],
      me1 = me[1],
      me2 = me[2],
      me3 = me[3],
      me4 = me[4],
      me5 = me[5],
      me6 = me[6],
      me7 = me[7],
      me8 = me[8],
      me9 = me[9],
      me10 = me[10],
      me11 = me[11],
      me12 = me[12],
      me13 = me[13],
      me14 = me[14],
      me15 = me[15];
    return (
      planes[0].setComponents(me3 - me0, me7 - me4, me11 - me8, me15 - me12).normalize(),
      planes[1].setComponents(me3 + me0, me7 + me4, me11 + me8, me15 + me12).normalize(),
      planes[2].setComponents(me3 + me1, me7 + me5, me11 + me9, me15 + me13).normalize(),
      planes[3].setComponents(me3 - me1, me7 - me5, me11 - me9, me15 - me13).normalize(),
      planes[4].setComponents(me3 - me2, me7 - me6, me11 - me10, me15 - me14).normalize(),
      planes[5].setComponents(me3 + me2, me7 + me6, me11 + me10, me15 + me14).normalize(),
      this
    );
  }
  setFromCamera(camera) {
    let matrix = this.M1 || new Matrix4();
    return (
      (this.M1 = matrix),
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      this.setFromMatrix(matrix)
    );
  }
  intersectsObject(object, setAsBoolean = !0) {
    let sphere = this.S1 || new Sphere();
    this.S1 = sphere;
    let geometry = object.geometry;
    return (
      !!geometry &&
      (null === geometry.boundingSphere && geometry.computeBoundingSphere(),
      sphere.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld),
      this.intersectsSphere(sphere, setAsBoolean))
    );
  }
  intersectsSphere(sphere, setAsBoolean = !0) {
    let planes = this.planes,
      center = sphere.center,
      negRadius = -sphere.radius,
      insides = 0;
    for (let i = 0; i < 6; i++) {
      let distance = planes[i].distanceToPoint(center);
      if (distance < negRadius) return !setAsBoolean && -1;
      !setAsBoolean && distance >= 0 && insides++;
    }
    return !!setAsBoolean || (6 === insides ? 1 : 0);
  }
  intersectsBox(box) {
    let p1 = this.V1 || new Vector3(),
      p2 = this.V2 || new Vector3();
    ((this.V1 = p1), (this.V2 = p2));
    let planes = this.planes;
    for (let i = 0; i < 6; i++) {
      let plane = planes[i];
      ((p1.x = plane.normal.x > 0 ? box.min.x : box.max.x),
        (p2.x = plane.normal.x > 0 ? box.max.x : box.min.x),
        (p1.y = plane.normal.y > 0 ? box.min.y : box.max.y),
        (p2.y = plane.normal.y > 0 ? box.max.y : box.min.y),
        (p1.z = plane.normal.z > 0 ? box.min.z : box.max.z),
        (p2.z = plane.normal.z > 0 ? box.max.z : box.min.z));
      let d1 = plane.distanceToPoint(p1),
        d2 = plane.distanceToPoint(p2);
      if (d1 < 0 && d2 < 0) return !1;
    }
    return !0;
  }
  containsPoint(point) {
    let planes = this.planes;
    for (let i = 0; i < 6; i++) if (planes[i].distanceToPoint(point) < 0) return !1;
    return !0;
  }
}
class Line3 {
  constructor(start = new Vector3(), end = new Vector3()) {
    ((this.start = start), (this.end = end));
  }
  set(start, end) {
    return (this.start.copy(start), this.end.copy(end), this);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(line) {
    return (this.start.copy(line.start), this.end.copy(line.end), this);
  }
  getCenter(target = new Vector3()) {
    return target.addVectors(this.start, this.end).multiplyScalar(0.5);
  }
  delta(target = new Vector3()) {
    return target.subVectors(this.end, this.start);
  }
  distanceSq() {
    return this.start.distanceToSquared(this.end);
  }
  distance() {
    return this.start.distanceTo(this.end);
  }
  at(t, target = new Vector3()) {
    return this.delta(target).multiplyScalar(t).add(this.start);
  }
  closestPointToPointParameter(point, clampToLine) {
    let startP = this.V1 || new Vector3(),
      startEnd = this.V2 || new Vector3();
    ((this.V1 = startP),
      (this.V2 = startEnd),
      startP.subVectors(point, this.start),
      startEnd.subVectors(this.end, this.start));
    let startEnd2 = startEnd.dot(startEnd),
      t = startEnd.dot(startP) / startEnd2;
    return (clampToLine && (t = Math.clamp(t, 0, 1)), t);
  }
  closestPointToPoint(point, clampToLine, target = new Vector3()) {
    let t = this.closestPointToPointParameter(point, clampToLine);
    return this.delta(target).multiplyScalar(t).add(this.start);
  }
  applyMatrix4(matrix) {
    return (this.start.applyMatrix4(matrix), this.end.applyMatrix4(matrix), this);
  }
  equals(line) {
    return line.start.equals(this.start) && line.end.equals(this.end);
  }
}
class Matrix3 {
  constructor() {
    this.elements = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  }
  set(n11, n12, n13, n21, n22, n23, n31, n32, n33) {
    let te = this.elements;
    return (
      (te[0] = n11),
      (te[1] = n21),
      (te[2] = n31),
      (te[3] = n12),
      (te[4] = n22),
      (te[5] = n32),
      (te[6] = n13),
      (te[7] = n23),
      (te[8] = n33),
      this
    );
  }
  identity() {
    return (this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this);
  }
  clone() {
    return new Matrix3().fromArray(this.elements);
  }
  copy(m) {
    let te = this.elements,
      me = m.elements;
    return (
      (te[0] = me[0]),
      (te[1] = me[1]),
      (te[2] = me[2]),
      (te[3] = me[3]),
      (te[4] = me[4]),
      (te[5] = me[5]),
      (te[6] = me[6]),
      (te[7] = me[7]),
      (te[8] = me[8]),
      this
    );
  }
  setFromMatrix4(m) {
    let me = m.elements;
    return (this.set(me[0], me[4], me[8], me[1], me[5], me[9], me[2], me[6], me[10]), this);
  }
  multiply(m) {
    return this.multiplyMatrices(this, m);
  }
  premultiply(m) {
    return this.multiplyMatrices(m, this);
  }
  multiplyMatrices(a, b) {
    let ae = a.elements,
      be = b.elements,
      te = this.elements,
      a11 = ae[0],
      a12 = ae[3],
      a13 = ae[6],
      a21 = ae[1],
      a22 = ae[4],
      a23 = ae[7],
      a31 = ae[2],
      a32 = ae[5],
      a33 = ae[8],
      b11 = be[0],
      b12 = be[3],
      b13 = be[6],
      b21 = be[1],
      b22 = be[4],
      b23 = be[7],
      b31 = be[2],
      b32 = be[5],
      b33 = be[8];
    return (
      (te[0] = a11 * b11 + a12 * b21 + a13 * b31),
      (te[3] = a11 * b12 + a12 * b22 + a13 * b32),
      (te[6] = a11 * b13 + a12 * b23 + a13 * b33),
      (te[1] = a21 * b11 + a22 * b21 + a23 * b31),
      (te[4] = a21 * b12 + a22 * b22 + a23 * b32),
      (te[7] = a21 * b13 + a22 * b23 + a23 * b33),
      (te[2] = a31 * b11 + a32 * b21 + a33 * b31),
      (te[5] = a31 * b12 + a32 * b22 + a33 * b32),
      (te[8] = a31 * b13 + a32 * b23 + a33 * b33),
      this
    );
  }
  multiplyScalar(s) {
    let te = this.elements;
    return (
      (te[0] *= s),
      (te[3] *= s),
      (te[6] *= s),
      (te[1] *= s),
      (te[4] *= s),
      (te[7] *= s),
      (te[2] *= s),
      (te[5] *= s),
      (te[8] *= s),
      this
    );
  }
  determinant() {
    let te = this.elements,
      a = te[0],
      b = te[1],
      c = te[2],
      d = te[3],
      e = te[4],
      f = te[5],
      g = te[6],
      h = te[7],
      i = te[8];
    return a * e * i - a * f * h - b * d * i + b * f * g + c * d * h - c * e * g;
  }
  getInverse(matrix, throwOnDegenerate) {
    let me = matrix.elements,
      te = this.elements,
      n11 = me[0],
      n21 = me[1],
      n31 = me[2],
      n12 = me[3],
      n22 = me[4],
      n32 = me[5],
      n13 = me[6],
      n23 = me[7],
      n33 = me[8],
      t11 = n33 * n22 - n32 * n23,
      t12 = n32 * n13 - n33 * n12,
      t13 = n23 * n12 - n22 * n13,
      det = n11 * t11 + n21 * t12 + n31 * t13;
    if (0 === det) {
      if (!0 === throwOnDegenerate)
        throw new Error(".getInverse() can't invert matrix, determinant is 0");
      return this.identity();
    }
    let detInv = 1 / det;
    return (
      (te[0] = t11 * detInv),
      (te[1] = (n31 * n23 - n33 * n21) * detInv),
      (te[2] = (n32 * n21 - n31 * n22) * detInv),
      (te[3] = t12 * detInv),
      (te[4] = (n33 * n11 - n31 * n13) * detInv),
      (te[5] = (n31 * n12 - n32 * n11) * detInv),
      (te[6] = t13 * detInv),
      (te[7] = (n21 * n13 - n23 * n11) * detInv),
      (te[8] = (n22 * n11 - n21 * n12) * detInv),
      this
    );
  }
  transpose() {
    let tmp,
      m = this.elements;
    return (
      (tmp = m[1]),
      (m[1] = m[3]),
      (m[3] = tmp),
      (tmp = m[2]),
      (m[2] = m[6]),
      (m[6] = tmp),
      (tmp = m[5]),
      (m[5] = m[7]),
      (m[7] = tmp),
      this
    );
  }
  getNormalMatrix(matrix4) {
    return this.setFromMatrix4(matrix4).getInverse(this).transpose();
  }
  setUvTransform(tx, ty, sx, sy, rotation, cx, cy) {
    let c = Math.cos(rotation),
      s = Math.sin(rotation);
    this.set(
      sx * c,
      sx * s,
      -sx * (c * cx + s * cy) + cx + tx,
      -sy * s,
      sy * c,
      -sy * (-s * cx + c * cy) + cy + ty,
      0,
      0,
      1,
    );
  }
  scale(sx, sy) {
    let te = this.elements;
    return (
      (te[0] *= sx),
      (te[3] *= sx),
      (te[6] *= sx),
      (te[1] *= sy),
      (te[4] *= sy),
      (te[7] *= sy),
      this
    );
  }
  rotate(theta) {
    let c = Math.cos(theta),
      s = Math.sin(theta),
      te = this.elements,
      a11 = te[0],
      a12 = te[3],
      a13 = te[6],
      a21 = te[1],
      a22 = te[4],
      a23 = te[7];
    return (
      (te[0] = c * a11 + s * a21),
      (te[3] = c * a12 + s * a22),
      (te[6] = c * a13 + s * a23),
      (te[1] = -s * a11 + c * a21),
      (te[4] = -s * a12 + c * a22),
      (te[7] = -s * a13 + c * a23),
      this
    );
  }
  translate(tx, ty) {
    let te = this.elements;
    return (
      (te[0] += tx * te[2]),
      (te[3] += tx * te[5]),
      (te[6] += tx * te[8]),
      (te[1] += ty * te[2]),
      (te[4] += ty * te[5]),
      (te[7] += ty * te[8]),
      this
    );
  }
  equals(matrix) {
    let te = this.elements,
      me = matrix.elements;
    for (let i = 0; i < 9; i++) if (te[i] !== me[i]) return !1;
    return !0;
  }
  fromArray(array, offset) {
    void 0 === offset && (offset = 0);
    for (let i = 0; i < 9; i++) this.elements[i] = array[i + offset];
    return this;
  }
  toArray(array, offset) {
    (void 0 === array && (array = []), void 0 === offset && (offset = 0));
    let te = this.elements;
    return (
      (array[offset] = te[0]),
      (array[offset + 1] = te[1]),
      (array[offset + 2] = te[2]),
      (array[offset + 3] = te[3]),
      (array[offset + 4] = te[4]),
      (array[offset + 5] = te[5]),
      (array[offset + 6] = te[6]),
      (array[offset + 7] = te[7]),
      (array[offset + 8] = te[8]),
      array
    );
  }
  applyToBufferAttribute(attribute) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    for (let i = 0, l = attribute.count; i < l; i++)
      ((v1.x = attribute.array[3 * i + 0]),
        (v1.y = attribute.array[3 * i + 1]),
        (v1.z = attribute.array[3 * i + 2]),
        v1.applyMatrix3(this),
        (attribute.array[3 * i + 0] = v1.x),
        (attribute.array[3 * i + 1] = v1.y),
        (attribute.array[3 * i + 2] = v1.z));
    return attribute;
  }
}
class Matrix4 {
  constructor() {
    Matrix4.allocate
      ? Matrix4.allocate(this)
      : (this.elements = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  }
  set(n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44) {
    let te = this.elements;
    return (
      (te[0] = n11),
      (te[4] = n12),
      (te[8] = n13),
      (te[12] = n14),
      (te[1] = n21),
      (te[5] = n22),
      (te[9] = n23),
      (te[13] = n24),
      (te[2] = n31),
      (te[6] = n32),
      (te[10] = n33),
      (te[14] = n34),
      (te[3] = n41),
      (te[7] = n42),
      (te[11] = n43),
      (te[15] = n44),
      this
    );
  }
  identity() {
    return (this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
  }
  clone() {
    return new Matrix4().fromArray(this.elements);
  }
  copy(m) {
    let te = this.elements,
      me = m.elements;
    return (
      (te[0] = me[0]),
      (te[1] = me[1]),
      (te[2] = me[2]),
      (te[3] = me[3]),
      (te[4] = me[4]),
      (te[5] = me[5]),
      (te[6] = me[6]),
      (te[7] = me[7]),
      (te[8] = me[8]),
      (te[9] = me[9]),
      (te[10] = me[10]),
      (te[11] = me[11]),
      (te[12] = me[12]),
      (te[13] = me[13]),
      (te[14] = me[14]),
      (te[15] = me[15]),
      this
    );
  }
  copyPosition(m) {
    let te = this.elements,
      me = m.elements;
    return ((te[12] = me[12]), (te[13] = me[13]), (te[14] = me[14]), this);
  }
  extractBasis(xAxis, yAxis, zAxis) {
    return (
      xAxis.setFromMatrixColumn(this, 0),
      yAxis.setFromMatrixColumn(this, 1),
      zAxis.setFromMatrixColumn(this, 2),
      this
    );
  }
  makeBasis(xAxis, yAxis, zAxis) {
    return (
      this.set(
        xAxis.x,
        yAxis.x,
        zAxis.x,
        0,
        xAxis.y,
        yAxis.y,
        zAxis.y,
        0,
        xAxis.z,
        yAxis.z,
        zAxis.z,
        0,
        0,
        0,
        0,
        1,
      ),
      this
    );
  }
  extractRotation(m) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    let te = this.elements,
      me = m.elements,
      scaleX = 1 / v1.setFromMatrixColumn(m, 0).length(),
      scaleY = 1 / v1.setFromMatrixColumn(m, 1).length(),
      scaleZ = 1 / v1.setFromMatrixColumn(m, 2).length();
    return (
      (te[0] = me[0] * scaleX),
      (te[1] = me[1] * scaleX),
      (te[2] = me[2] * scaleX),
      (te[4] = me[4] * scaleY),
      (te[5] = me[5] * scaleY),
      (te[6] = me[6] * scaleY),
      (te[8] = me[8] * scaleZ),
      (te[9] = me[9] * scaleZ),
      (te[10] = me[10] * scaleZ),
      this
    );
  }
  makeRotationFromEuler(euler) {
    let te = this.elements,
      x = euler.x,
      y = euler.y,
      z = euler.z,
      a = Math.cos(x),
      b = Math.sin(x),
      c = Math.cos(y),
      d = Math.sin(y),
      e = Math.cos(z),
      f = Math.sin(z);
    if ("XYZ" === euler.order) {
      let ae = a * e,
        af = a * f,
        be = b * e,
        bf = b * f;
      ((te[0] = c * e),
        (te[4] = -c * f),
        (te[8] = d),
        (te[1] = af + be * d),
        (te[5] = ae - bf * d),
        (te[9] = -b * c),
        (te[2] = bf - ae * d),
        (te[6] = be + af * d),
        (te[10] = a * c));
    } else if ("YXZ" === euler.order) {
      let ce = c * e,
        cf = c * f,
        de = d * e,
        df = d * f;
      ((te[0] = ce + df * b),
        (te[4] = de * b - cf),
        (te[8] = a * d),
        (te[1] = a * f),
        (te[5] = a * e),
        (te[9] = -b),
        (te[2] = cf * b - de),
        (te[6] = df + ce * b),
        (te[10] = a * c));
    } else if ("ZXY" === euler.order) {
      let ce = c * e,
        cf = c * f,
        de = d * e,
        df = d * f;
      ((te[0] = ce - df * b),
        (te[4] = -a * f),
        (te[8] = de + cf * b),
        (te[1] = cf + de * b),
        (te[5] = a * e),
        (te[9] = df - ce * b),
        (te[2] = -a * d),
        (te[6] = b),
        (te[10] = a * c));
    } else if ("ZYX" === euler.order) {
      let ae = a * e,
        af = a * f,
        be = b * e,
        bf = b * f;
      ((te[0] = c * e),
        (te[4] = be * d - af),
        (te[8] = ae * d + bf),
        (te[1] = c * f),
        (te[5] = bf * d + ae),
        (te[9] = af * d - be),
        (te[2] = -d),
        (te[6] = b * c),
        (te[10] = a * c));
    } else if ("YZX" === euler.order) {
      let ac = a * c,
        ad = a * d,
        bc = b * c,
        bd = b * d;
      ((te[0] = c * e),
        (te[4] = bd - ac * f),
        (te[8] = bc * f + ad),
        (te[1] = f),
        (te[5] = a * e),
        (te[9] = -b * e),
        (te[2] = -d * e),
        (te[6] = ad * f + bc),
        (te[10] = ac - bd * f));
    } else if ("XZY" === euler.order) {
      let ac = a * c,
        ad = a * d,
        bc = b * c,
        bd = b * d;
      ((te[0] = c * e),
        (te[4] = -f),
        (te[8] = d * e),
        (te[1] = ac * f + bd),
        (te[5] = a * e),
        (te[9] = ad * f - bc),
        (te[2] = bc * f - ad),
        (te[6] = b * e),
        (te[10] = bd * f + ac));
    }
    return (
      (te[3] = 0),
      (te[7] = 0),
      (te[11] = 0),
      (te[12] = 0),
      (te[13] = 0),
      (te[14] = 0),
      (te[15] = 1),
      this
    );
  }
  makeRotationFromQuaternion(q) {
    let te = this.elements,
      x = q._x,
      y = q._y,
      z = q._z,
      w = q._w,
      x2 = x + x,
      y2 = y + y,
      z2 = z + z,
      xx = x * x2,
      xy = x * y2,
      xz = x * z2,
      yy = y * y2,
      yz = y * z2,
      zz = z * z2,
      wx = w * x2,
      wy = w * y2,
      wz = w * z2;
    return (
      (te[0] = 1 - (yy + zz)),
      (te[4] = xy - wz),
      (te[8] = xz + wy),
      (te[1] = xy + wz),
      (te[5] = 1 - (xx + zz)),
      (te[9] = yz - wx),
      (te[2] = xz - wy),
      (te[6] = yz + wx),
      (te[10] = 1 - (xx + yy)),
      (te[3] = 0),
      (te[7] = 0),
      (te[11] = 0),
      (te[12] = 0),
      (te[13] = 0),
      (te[14] = 0),
      (te[15] = 1),
      this
    );
  }
  lookAt(eye, target, up) {
    let x = this.V1 || new Vector3(),
      y = this.V2 || new Vector3(),
      z = this.V3 || new Vector3();
    ((this.V1 = x), (this.V2 = y), (this.V3 = z));
    let te = this.elements;
    return (
      z.subVectors(eye, target),
      0 === z.lengthSq() && (z.z = 1),
      z.normalize(),
      x.crossVectors(up, z),
      0 === x.lengthSq() &&
        (1 === Math.abs(up.z) ? (z.x += 1e-4) : (z.z += 1e-4),
        z.normalize(),
        x.crossVectors(up, z)),
      x.normalize(),
      y.crossVectors(z, x),
      (te[0] = x.x),
      (te[4] = y.x),
      (te[8] = z.x),
      (te[1] = x.y),
      (te[5] = y.y),
      (te[9] = z.y),
      (te[2] = x.z),
      (te[6] = y.z),
      (te[10] = z.z),
      this
    );
  }
  multiply(m) {
    return this.multiplyMatrices(this, m);
  }
  premultiply(m) {
    return this.multiplyMatrices(m, this);
  }
  multiplyMatrices(ae, be) {
    if (MatrixWasm.multiply) return (MatrixWasm.multiply(ae, be, this), this);
    let a = ae.elements,
      b = be.elements,
      out = this.elements,
      a00 = a[0],
      a01 = a[1],
      a02 = a[2],
      a03 = a[3],
      a10 = a[4],
      a11 = a[5],
      a12 = a[6],
      a13 = a[7],
      a20 = a[8],
      a21 = a[9],
      a22 = a[10],
      a23 = a[11],
      a30 = a[12],
      a31 = a[13],
      a32 = a[14],
      a33 = a[15],
      b0 = b[0],
      b1 = b[1],
      b2 = b[2],
      b3 = b[3];
    return (
      (out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30),
      (out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31),
      (out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32),
      (out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33),
      (b0 = b[4]),
      (b1 = b[5]),
      (b2 = b[6]),
      (b3 = b[7]),
      (out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30),
      (out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31),
      (out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32),
      (out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33),
      (b0 = b[8]),
      (b1 = b[9]),
      (b2 = b[10]),
      (b3 = b[11]),
      (out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30),
      (out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31),
      (out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32),
      (out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33),
      (b0 = b[12]),
      (b1 = b[13]),
      (b2 = b[14]),
      (b3 = b[15]),
      (out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30),
      (out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31),
      (out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32),
      (out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33),
      this
    );
  }
  multiplyScalar(s) {
    let te = this.elements;
    return (
      (te[0] *= s),
      (te[4] *= s),
      (te[8] *= s),
      (te[12] *= s),
      (te[1] *= s),
      (te[5] *= s),
      (te[9] *= s),
      (te[13] *= s),
      (te[2] *= s),
      (te[6] *= s),
      (te[10] *= s),
      (te[14] *= s),
      (te[3] *= s),
      (te[7] *= s),
      (te[11] *= s),
      (te[15] *= s),
      this
    );
  }
  determinant() {
    let te = this.elements,
      n11 = te[0],
      n12 = te[4],
      n13 = te[8],
      n14 = te[12],
      n21 = te[1],
      n22 = te[5],
      n23 = te[9],
      n24 = te[13],
      n31 = te[2],
      n32 = te[6],
      n33 = te[10],
      n34 = te[14];
    return (
      te[3] *
        (+n14 * n23 * n32 -
          n13 * n24 * n32 -
          n14 * n22 * n33 +
          n12 * n24 * n33 +
          n13 * n22 * n34 -
          n12 * n23 * n34) +
      te[7] *
        (+n11 * n23 * n34 -
          n11 * n24 * n33 +
          n14 * n21 * n33 -
          n13 * n21 * n34 +
          n13 * n24 * n31 -
          n14 * n23 * n31) +
      te[11] *
        (+n11 * n24 * n32 -
          n11 * n22 * n34 -
          n14 * n21 * n32 +
          n12 * n21 * n34 +
          n14 * n22 * n31 -
          n12 * n24 * n31) +
      te[15] *
        (-n13 * n22 * n31 -
          n11 * n23 * n32 +
          n11 * n22 * n33 +
          n13 * n21 * n32 -
          n12 * n21 * n33 +
          n12 * n23 * n31)
    );
  }
  transpose() {
    let tmp,
      te = this.elements;
    return (
      (tmp = te[1]),
      (te[1] = te[4]),
      (te[4] = tmp),
      (tmp = te[2]),
      (te[2] = te[8]),
      (te[8] = tmp),
      (tmp = te[6]),
      (te[6] = te[9]),
      (te[9] = tmp),
      (tmp = te[3]),
      (te[3] = te[12]),
      (te[12] = tmp),
      (tmp = te[7]),
      (te[7] = te[13]),
      (te[13] = tmp),
      (tmp = te[11]),
      (te[11] = te[14]),
      (te[14] = tmp),
      this
    );
  }
  setPosition(v) {
    let te = this.elements;
    return ((te[12] = v.x), (te[13] = v.y), (te[14] = v.z), this);
  }
  getInverse(m, throwOnDegenerate) {
    if (MatrixWasm.getInverse) return (MatrixWasm.getInverse(this, m), this);
    let te = this.elements,
      me = m.elements,
      n11 = me[0],
      n21 = me[1],
      n31 = me[2],
      n41 = me[3],
      n12 = me[4],
      n22 = me[5],
      n32 = me[6],
      n42 = me[7],
      n13 = me[8],
      n23 = me[9],
      n33 = me[10],
      n43 = me[11],
      n14 = me[12],
      n24 = me[13],
      n34 = me[14],
      n44 = me[15],
      t11 =
        n23 * n34 * n42 -
        n24 * n33 * n42 +
        n24 * n32 * n43 -
        n22 * n34 * n43 -
        n23 * n32 * n44 +
        n22 * n33 * n44,
      t12 =
        n14 * n33 * n42 -
        n13 * n34 * n42 -
        n14 * n32 * n43 +
        n12 * n34 * n43 +
        n13 * n32 * n44 -
        n12 * n33 * n44,
      t13 =
        n13 * n24 * n42 -
        n14 * n23 * n42 +
        n14 * n22 * n43 -
        n12 * n24 * n43 -
        n13 * n22 * n44 +
        n12 * n23 * n44,
      t14 =
        n14 * n23 * n32 -
        n13 * n24 * n32 -
        n14 * n22 * n33 +
        n12 * n24 * n33 +
        n13 * n22 * n34 -
        n12 * n23 * n34,
      det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
    if (0 === det)
      return (
        (te[0] = te[5] = te[10] = te[15] = 1),
        (te[1] =
          te[2] =
          te[3] =
          te[4] =
          te[6] =
          te[7] =
          te[8] =
          te[9] =
          te[11] =
          te[12] =
          te[13] =
          te[14] =
            0),
        this
      );
    let detInv = 1 / det;
    return (
      (te[0] = t11 * detInv),
      (te[1] =
        (n24 * n33 * n41 -
          n23 * n34 * n41 -
          n24 * n31 * n43 +
          n21 * n34 * n43 +
          n23 * n31 * n44 -
          n21 * n33 * n44) *
        detInv),
      (te[2] =
        (n22 * n34 * n41 -
          n24 * n32 * n41 +
          n24 * n31 * n42 -
          n21 * n34 * n42 -
          n22 * n31 * n44 +
          n21 * n32 * n44) *
        detInv),
      (te[3] =
        (n23 * n32 * n41 -
          n22 * n33 * n41 -
          n23 * n31 * n42 +
          n21 * n33 * n42 +
          n22 * n31 * n43 -
          n21 * n32 * n43) *
        detInv),
      (te[4] = t12 * detInv),
      (te[5] =
        (n13 * n34 * n41 -
          n14 * n33 * n41 +
          n14 * n31 * n43 -
          n11 * n34 * n43 -
          n13 * n31 * n44 +
          n11 * n33 * n44) *
        detInv),
      (te[6] =
        (n14 * n32 * n41 -
          n12 * n34 * n41 -
          n14 * n31 * n42 +
          n11 * n34 * n42 +
          n12 * n31 * n44 -
          n11 * n32 * n44) *
        detInv),
      (te[7] =
        (n12 * n33 * n41 -
          n13 * n32 * n41 +
          n13 * n31 * n42 -
          n11 * n33 * n42 -
          n12 * n31 * n43 +
          n11 * n32 * n43) *
        detInv),
      (te[8] = t13 * detInv),
      (te[9] =
        (n14 * n23 * n41 -
          n13 * n24 * n41 -
          n14 * n21 * n43 +
          n11 * n24 * n43 +
          n13 * n21 * n44 -
          n11 * n23 * n44) *
        detInv),
      (te[10] =
        (n12 * n24 * n41 -
          n14 * n22 * n41 +
          n14 * n21 * n42 -
          n11 * n24 * n42 -
          n12 * n21 * n44 +
          n11 * n22 * n44) *
        detInv),
      (te[11] =
        (n13 * n22 * n41 -
          n12 * n23 * n41 -
          n13 * n21 * n42 +
          n11 * n23 * n42 +
          n12 * n21 * n43 -
          n11 * n22 * n43) *
        detInv),
      (te[12] = t14 * detInv),
      (te[13] =
        (n13 * n24 * n31 -
          n14 * n23 * n31 +
          n14 * n21 * n33 -
          n11 * n24 * n33 -
          n13 * n21 * n34 +
          n11 * n23 * n34) *
        detInv),
      (te[14] =
        (n14 * n22 * n31 -
          n12 * n24 * n31 -
          n14 * n21 * n32 +
          n11 * n24 * n32 +
          n12 * n21 * n34 -
          n11 * n22 * n34) *
        detInv),
      (te[15] =
        (n12 * n23 * n31 -
          n13 * n22 * n31 +
          n13 * n21 * n32 -
          n11 * n23 * n32 -
          n12 * n21 * n33 +
          n11 * n22 * n33) *
        detInv),
      this
    );
  }
  invert() {
    const te = this.elements,
      n11 = te[0],
      n21 = te[1],
      n31 = te[2],
      n41 = te[3],
      n12 = te[4],
      n22 = te[5],
      n32 = te[6],
      n42 = te[7],
      n13 = te[8],
      n23 = te[9],
      n33 = te[10],
      n43 = te[11],
      n14 = te[12],
      n24 = te[13],
      n34 = te[14],
      n44 = te[15],
      t11 =
        n23 * n34 * n42 -
        n24 * n33 * n42 +
        n24 * n32 * n43 -
        n22 * n34 * n43 -
        n23 * n32 * n44 +
        n22 * n33 * n44,
      t12 =
        n14 * n33 * n42 -
        n13 * n34 * n42 -
        n14 * n32 * n43 +
        n12 * n34 * n43 +
        n13 * n32 * n44 -
        n12 * n33 * n44,
      t13 =
        n13 * n24 * n42 -
        n14 * n23 * n42 +
        n14 * n22 * n43 -
        n12 * n24 * n43 -
        n13 * n22 * n44 +
        n12 * n23 * n44,
      t14 =
        n14 * n23 * n32 -
        n13 * n24 * n32 -
        n14 * n22 * n33 +
        n12 * n24 * n33 +
        n13 * n22 * n34 -
        n12 * n23 * n34,
      det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
    if (0 === det) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const detInv = 1 / det;
    return (
      (te[0] = t11 * detInv),
      (te[1] =
        (n24 * n33 * n41 -
          n23 * n34 * n41 -
          n24 * n31 * n43 +
          n21 * n34 * n43 +
          n23 * n31 * n44 -
          n21 * n33 * n44) *
        detInv),
      (te[2] =
        (n22 * n34 * n41 -
          n24 * n32 * n41 +
          n24 * n31 * n42 -
          n21 * n34 * n42 -
          n22 * n31 * n44 +
          n21 * n32 * n44) *
        detInv),
      (te[3] =
        (n23 * n32 * n41 -
          n22 * n33 * n41 -
          n23 * n31 * n42 +
          n21 * n33 * n42 +
          n22 * n31 * n43 -
          n21 * n32 * n43) *
        detInv),
      (te[4] = t12 * detInv),
      (te[5] =
        (n13 * n34 * n41 -
          n14 * n33 * n41 +
          n14 * n31 * n43 -
          n11 * n34 * n43 -
          n13 * n31 * n44 +
          n11 * n33 * n44) *
        detInv),
      (te[6] =
        (n14 * n32 * n41 -
          n12 * n34 * n41 -
          n14 * n31 * n42 +
          n11 * n34 * n42 +
          n12 * n31 * n44 -
          n11 * n32 * n44) *
        detInv),
      (te[7] =
        (n12 * n33 * n41 -
          n13 * n32 * n41 +
          n13 * n31 * n42 -
          n11 * n33 * n42 -
          n12 * n31 * n43 +
          n11 * n32 * n43) *
        detInv),
      (te[8] = t13 * detInv),
      (te[9] =
        (n14 * n23 * n41 -
          n13 * n24 * n41 -
          n14 * n21 * n43 +
          n11 * n24 * n43 +
          n13 * n21 * n44 -
          n11 * n23 * n44) *
        detInv),
      (te[10] =
        (n12 * n24 * n41 -
          n14 * n22 * n41 +
          n14 * n21 * n42 -
          n11 * n24 * n42 -
          n12 * n21 * n44 +
          n11 * n22 * n44) *
        detInv),
      (te[11] =
        (n13 * n22 * n41 -
          n12 * n23 * n41 -
          n13 * n21 * n42 +
          n11 * n23 * n42 +
          n12 * n21 * n43 -
          n11 * n22 * n43) *
        detInv),
      (te[12] = t14 * detInv),
      (te[13] =
        (n13 * n24 * n31 -
          n14 * n23 * n31 +
          n14 * n21 * n33 -
          n11 * n24 * n33 -
          n13 * n21 * n34 +
          n11 * n23 * n34) *
        detInv),
      (te[14] =
        (n14 * n22 * n31 -
          n12 * n24 * n31 -
          n14 * n21 * n32 +
          n11 * n24 * n32 +
          n12 * n21 * n34 -
          n11 * n22 * n34) *
        detInv),
      (te[15] =
        (n12 * n23 * n31 -
          n13 * n22 * n31 +
          n13 * n21 * n32 -
          n11 * n23 * n32 -
          n12 * n21 * n33 +
          n11 * n22 * n33) *
        detInv),
      this
    );
  }
  scale(v) {
    let te = this.elements,
      x = v.x,
      y = v.y,
      z = v.z;
    return (
      (te[0] *= x),
      (te[4] *= y),
      (te[8] *= z),
      (te[1] *= x),
      (te[5] *= y),
      (te[9] *= z),
      (te[2] *= x),
      (te[6] *= y),
      (te[10] *= z),
      (te[3] *= x),
      (te[7] *= y),
      (te[11] *= z),
      this
    );
  }
  getMaxScaleOnAxis() {
    let te = this.elements,
      scaleXSq = te[0] * te[0] + te[1] * te[1] + te[2] * te[2],
      scaleYSq = te[4] * te[4] + te[5] * te[5] + te[6] * te[6],
      scaleZSq = te[8] * te[8] + te[9] * te[9] + te[10] * te[10];
    return Math.sqrt(Math.max(scaleXSq, scaleYSq, scaleZSq));
  }
  makeTranslation(x, y, z) {
    return (this.set(1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1), this);
  }
  makeRotationX(theta) {
    let c = Math.cos(theta),
      s = Math.sin(theta);
    return (this.set(1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1), this);
  }
  makeRotationY(theta) {
    let c = Math.cos(theta),
      s = Math.sin(theta);
    return (this.set(c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1), this);
  }
  makeRotationZ(theta) {
    let c = Math.cos(theta),
      s = Math.sin(theta);
    return (this.set(c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
  }
  makeRotationAxis(axis, angle) {
    let c = Math.cos(angle),
      s = Math.sin(angle),
      t = 1 - c,
      x = axis.x,
      y = axis.y,
      z = axis.z,
      tx = t * x,
      ty = t * y;
    return (
      this.set(
        tx * x + c,
        tx * y - s * z,
        tx * z + s * y,
        0,
        tx * y + s * z,
        ty * y + c,
        ty * z - s * x,
        0,
        tx * z - s * y,
        ty * z + s * x,
        t * z * z + c,
        0,
        0,
        0,
        0,
        1,
      ),
      this
    );
  }
  makeScale(x, y, z) {
    return (this.set(x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1), this);
  }
  makeShear(x, y, z) {
    return (this.set(1, y, z, 0, x, 1, z, 0, x, y, 1, 0, 0, 0, 0, 1), this);
  }
  compose(position, quaternion, scale) {
    return (
      this.makeRotationFromQuaternion(quaternion),
      this.scale(scale),
      this.setPosition(position),
      this
    );
  }
  decompose(position, quaternion, scale) {
    let vector = this.V1 || new Vector3();
    this.V1 = vector;
    let matrix = this.M1 || new Matrix4();
    this.M1 = matrix;
    let te = this.elements,
      sx = vector.set(te[0], te[1], te[2]).length(),
      sy = vector.set(te[4], te[5], te[6]).length(),
      sz = vector.set(te[8], te[9], te[10]).length();
    (this.determinant() < 0 && (sx = -sx),
      (position.x = te[12]),
      (position.y = te[13]),
      (position.z = te[14]),
      matrix.copy(this));
    let invSX = 1 / sx,
      invSY = 1 / sy,
      invSZ = 1 / sz;
    return (
      (matrix.elements[0] *= invSX),
      (matrix.elements[1] *= invSX),
      (matrix.elements[2] *= invSX),
      (matrix.elements[4] *= invSY),
      (matrix.elements[5] *= invSY),
      (matrix.elements[6] *= invSY),
      (matrix.elements[8] *= invSZ),
      (matrix.elements[9] *= invSZ),
      (matrix.elements[10] *= invSZ),
      quaternion.setFromRotationMatrix(matrix),
      (scale.x = sx),
      (scale.y = sy),
      (scale.z = sz),
      this
    );
  }
  makePerspective(left, right, top, bottom, near, far) {
    let te = this.elements,
      x = (2 * near) / (right - left),
      y = (2 * near) / (top - bottom),
      a = (right + left) / (right - left),
      b = (top + bottom) / (top - bottom),
      c = -(far + near) / (far - near),
      d = (-2 * far * near) / (far - near);
    return (
      (te[0] = x),
      (te[4] = 0),
      (te[8] = a),
      (te[12] = 0),
      (te[1] = 0),
      (te[5] = y),
      (te[9] = b),
      (te[13] = 0),
      (te[2] = 0),
      (te[6] = 0),
      (te[10] = c),
      (te[14] = d),
      (te[3] = 0),
      (te[7] = 0),
      (te[11] = -1),
      (te[15] = 0),
      this
    );
  }
  makeOrthographic(left, right, top, bottom, near, far) {
    let te = this.elements,
      w = 1 / (right - left),
      h = 1 / (top - bottom),
      p = 1 / (far - near),
      x = (right + left) * w,
      y = (top + bottom) * h,
      z = (far + near) * p;
    return (
      (te[0] = 2 * w),
      (te[4] = 0),
      (te[8] = 0),
      (te[12] = -x),
      (te[1] = 0),
      (te[5] = 2 * h),
      (te[9] = 0),
      (te[13] = -y),
      (te[2] = 0),
      (te[6] = 0),
      (te[10] = -2 * p),
      (te[14] = -z),
      (te[3] = 0),
      (te[7] = 0),
      (te[11] = 0),
      (te[15] = 1),
      this
    );
  }
  equals(matrix) {
    let te = this.elements,
      me = matrix.elements;
    return (
      te[0] == me[0] &&
      te[1] == me[1] &&
      te[2] == me[2] &&
      te[3] == me[3] &&
      te[4] == me[4] &&
      te[5] == me[5] &&
      te[6] == me[6] &&
      te[7] == me[7] &&
      te[8] == me[8] &&
      te[9] == me[9] &&
      te[10] == me[10] &&
      te[11] == me[11] &&
      te[12] == me[12] &&
      te[13] == me[13] &&
      te[14] == me[14] &&
      te[15] == me[15]
    );
  }
  fromArray(array, offset = 0) {
    let te = this.elements;
    return (
      (te[0] = array[0 + offset]),
      (te[1] = array[1 + offset]),
      (te[2] = array[2 + offset]),
      (te[3] = array[3 + offset]),
      (te[4] = array[4 + offset]),
      (te[5] = array[5 + offset]),
      (te[6] = array[6 + offset]),
      (te[7] = array[7 + offset]),
      (te[8] = array[8 + offset]),
      (te[9] = array[9 + offset]),
      (te[10] = array[10 + offset]),
      (te[11] = array[11 + offset]),
      (te[12] = array[12 + offset]),
      (te[13] = array[13 + offset]),
      (te[14] = array[14 + offset]),
      (te[15] = array[15 + offset]),
      this
    );
  }
  toArray(array, offset) {
    (void 0 === array && (array = []), void 0 === offset && (offset = 0));
    let te = this.elements;
    return (
      (array[offset] = te[0]),
      (array[offset + 1] = te[1]),
      (array[offset + 2] = te[2]),
      (array[offset + 3] = te[3]),
      (array[offset + 4] = te[4]),
      (array[offset + 5] = te[5]),
      (array[offset + 6] = te[6]),
      (array[offset + 7] = te[7]),
      (array[offset + 8] = te[8]),
      (array[offset + 9] = te[9]),
      (array[offset + 10] = te[10]),
      (array[offset + 11] = te[11]),
      (array[offset + 12] = te[12]),
      (array[offset + 13] = te[13]),
      (array[offset + 14] = te[14]),
      (array[offset + 15] = te[15]),
      array
    );
  }
  applyToBufferAttribute(attribute) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    for (let i = 0, l = attribute.count; i < l; i++)
      ((v1.x = attribute.array[3 * i + 0]),
        (v1.y = attribute.array[3 * i + 1]),
        (v1.z = attribute.array[3 * i + 2]),
        v1.applyMatrix4(this),
        (attribute.array[3 * i + 0] = v1.x),
        (attribute.array[3 * i + 1] = v1.y),
        (attribute.array[3 * i + 2] = v1.z));
    return attribute;
  }
  isIdentity() {
    let te = this.elements;
    return (
      1 == te[0] &&
      0 == te[1] &&
      0 == te[2] &&
      0 == te[3] &&
      0 == te[4] &&
      1 == te[5] &&
      0 == te[6] &&
      0 == te[7] &&
      0 == te[8] &&
      0 == te[9] &&
      1 == te[10] &&
      0 == te[11] &&
      0 == te[12] &&
      0 == te[13] &&
      0 == te[14] &&
      1 == te[15]
    );
  }
}
Matrix4.allocate = (ref) => {
  MatrixWasm.allocate(ref);
};
class Plane {
  constructor(normal, constant) {
    ((this.normal = void 0 !== normal ? normal : new Vector3(1, 0, 0)),
      (this.constant = void 0 !== constant ? constant : 0));
  }
  set(normal, constant) {
    return (this.normal.copy(normal), (this.constant = constant), this);
  }
  setComponents(x, y, z, w) {
    return (this.normal.set(x, y, z), (this.constant = w), this);
  }
  setFromNormalAndCoplanarPoint(normal, point) {
    return (this.normal.copy(normal), (this.constant = -point.dot(this.normal)), this);
  }
  setFromCoplanarPoints(a, b, c) {
    let v1 = this.V1 || new Vector3(),
      v2 = this.V2 || new Vector3();
    ((this.V1 = v1), (this.V2 = v2));
    var normal = v1.subVectors(c, b).cross(v2.subVectors(a, b)).normalize();
    return (this.setFromNormalAndCoplanarPoint(normal, a), this);
  }
  clone() {
    return new Plane().copy(this);
  }
  copy(plane) {
    return (this.normal.copy(plane.normal), (this.constant = plane.constant), this);
  }
  normalize() {
    var inverseNormalLength = 1 / this.normal.length();
    return (
      this.normal.multiplyScalar(inverseNormalLength),
      (this.constant *= inverseNormalLength),
      this
    );
  }
  negate() {
    return ((this.constant *= -1), this.normal.negate(), this);
  }
  distanceToPoint(point) {
    return this.normal.dot(point) + this.constant;
  }
  distanceToSphere(sphere) {
    return this.distanceToPoint(sphere.center) - sphere.radius;
  }
  projectPoint(point, target) {
    return target.copy(this.normal).multiplyScalar(-this.distanceToPoint(point)).add(point);
  }
  intersectLine(line, target) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    var direction = line.delta(v1),
      denominator = this.normal.dot(direction);
    if (0 === denominator)
      return 0 === this.distanceToPoint(line.start) ? target.copy(line.start) : void 0;
    var t = -(line.start.dot(this.normal) + this.constant) / denominator;
    return t < 0 || t > 1 ? void 0 : target.copy(direction).multiplyScalar(t).add(line.start);
  }
  intersectsLine(line) {
    var startSign = this.distanceToPoint(line.start),
      endSign = this.distanceToPoint(line.end);
    return (startSign < 0 && endSign > 0) || (endSign < 0 && startSign > 0);
  }
  intersectsBox(box) {
    return box.intersectsPlane(this);
  }
  intersectsSphere(sphere) {
    return sphere.intersectsPlane(this);
  }
  coplanarPoint(target) {
    return target.copy(this.normal).multiplyScalar(-this.constant);
  }
  applyMatrix4(matrix, optionalNormalMatrix) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    let m1 = this.M1 || new Matrix3();
    this.M1 = m1;
    var normalMatrix = optionalNormalMatrix || m1.getNormalMatrix(matrix),
      referencePoint = this.coplanarPoint(v1).applyMatrix4(matrix),
      normal = this.normal.applyMatrix3(normalMatrix).normalize();
    return ((this.constant = -referencePoint.dot(normal)), this);
  }
  translate(offset) {
    return ((this.constant -= offset.dot(this.normal)), this);
  }
  equals(plane) {
    return plane.normal.equals(this.normal) && plane.constant === this.constant;
  }
}
class Quaternion {
  constructor(x, y, z, w) {
    ((this._x = x || 0),
      (this._y = y || 0),
      (this._z = z || 0),
      (this._w = void 0 !== w ? w : 1),
      (this.isQuaternion = !0));
  }
  get x() {
    return this._x;
  }
  set x(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Quaternion::NaN");
    let dirty = Math.abs(this._x - v) > Base3D.DIRTY_EPSILON;
    ((this._x = v), dirty && this.onChangeCallback());
  }
  get y() {
    return this._y;
  }
  set y(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Quaternion::NaN");
    let dirty = Math.abs(this._y - v) > Base3D.DIRTY_EPSILON;
    ((this._y = v), dirty && this.onChangeCallback());
  }
  get z() {
    return this._z;
  }
  set z(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Quaternion::NaN");
    let dirty = Math.abs(this._z - v) > Base3D.DIRTY_EPSILON;
    ((this._z = v), dirty && this.onChangeCallback());
  }
  get w() {
    return this._w;
  }
  set w(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Quaternion::NaN");
    let dirty = Math.abs(this._w - v) > Base3D.DIRTY_EPSILON;
    ((this._w = v), dirty && this.onChangeCallback());
  }
  clone() {
    return new Quaternion(this._x, this._y, this._z, this._w);
  }
  copy(quaternion) {
    const abs = Math.abs;
    let dirty =
      abs(this._x - quaternion.x) > Base3D.DIRTY_EPSILON ||
      abs(this._y - quaternion.y) > Base3D.DIRTY_EPSILON ||
      abs(this._z - quaternion.z) > Base3D.DIRTY_EPSILON ||
      abs(this._w - quaternion.w) > Base3D.DIRTY_EPSILON;
    return (
      (this._x = quaternion.x),
      (this._y = quaternion.y),
      (this._z = quaternion.z),
      (this._w = quaternion.w),
      dirty && this.onChangeCallback(),
      this
    );
  }
  set(x, y, z, w) {
    const abs = Math.abs;
    let dirty =
      abs(this._x - x) > Base3D.DIRTY_EPSILON ||
      abs(this._y - y) > Base3D.DIRTY_EPSILON ||
      abs(this._z - z) > Base3D.DIRTY_EPSILON ||
      abs(this._w - w) > Base3D.DIRTY_EPSILON;
    ((this._x = x), (this._y = y), (this._z = z), (this._w = w), dirty && this.onChangeCallback());
  }
  setFromEuler(euler, update) {
    let x = euler._x,
      y = euler._y,
      z = euler._z,
      order = euler.order,
      cos = Math.cos,
      sin = Math.sin,
      c1 = cos(x / 2),
      c2 = cos(y / 2),
      c3 = cos(z / 2),
      s1 = sin(x / 2),
      s2 = sin(y / 2),
      s3 = sin(z / 2);
    return (
      "XYZ" === order
        ? ((this._x = s1 * c2 * c3 + c1 * s2 * s3),
          (this._y = c1 * s2 * c3 - s1 * c2 * s3),
          (this._z = c1 * c2 * s3 + s1 * s2 * c3),
          (this._w = c1 * c2 * c3 - s1 * s2 * s3))
        : "YXZ" === order
          ? ((this._x = s1 * c2 * c3 + c1 * s2 * s3),
            (this._y = c1 * s2 * c3 - s1 * c2 * s3),
            (this._z = c1 * c2 * s3 - s1 * s2 * c3),
            (this._w = c1 * c2 * c3 + s1 * s2 * s3))
          : "ZXY" === order
            ? ((this._x = s1 * c2 * c3 - c1 * s2 * s3),
              (this._y = c1 * s2 * c3 + s1 * c2 * s3),
              (this._z = c1 * c2 * s3 + s1 * s2 * c3),
              (this._w = c1 * c2 * c3 - s1 * s2 * s3))
            : "ZYX" === order
              ? ((this._x = s1 * c2 * c3 - c1 * s2 * s3),
                (this._y = c1 * s2 * c3 + s1 * c2 * s3),
                (this._z = c1 * c2 * s3 - s1 * s2 * c3),
                (this._w = c1 * c2 * c3 + s1 * s2 * s3))
              : "YZX" === order
                ? ((this._x = s1 * c2 * c3 + c1 * s2 * s3),
                  (this._y = c1 * s2 * c3 + s1 * c2 * s3),
                  (this._z = c1 * c2 * s3 - s1 * s2 * c3),
                  (this._w = c1 * c2 * c3 - s1 * s2 * s3))
                : "XZY" === order &&
                  ((this._x = s1 * c2 * c3 - c1 * s2 * s3),
                  (this._y = c1 * s2 * c3 - s1 * c2 * s3),
                  (this._z = c1 * c2 * s3 + s1 * s2 * c3),
                  (this._w = c1 * c2 * c3 + s1 * s2 * s3)),
      !1 !== update && this.onChangeCallback(),
      this
    );
  }
  setFromAxisAngle(axis, angle) {
    let halfAngle = angle / 2,
      s = Math.sin(halfAngle);
    return (
      (this._x = axis.x * s),
      (this._y = axis.y * s),
      (this._z = axis.z * s),
      (this._w = Math.cos(halfAngle)),
      this.onChangeCallback(),
      this
    );
  }
  setFromRotationMatrix(m) {
    let s,
      te = m.elements,
      m11 = te[0],
      m12 = te[4],
      m13 = te[8],
      m21 = te[1],
      m22 = te[5],
      m23 = te[9],
      m31 = te[2],
      m32 = te[6],
      m33 = te[10],
      trace = m11 + m22 + m33;
    return (
      trace > 0
        ? ((s = 0.5 / Math.sqrt(trace + 1)),
          (this._w = 0.25 / s),
          (this._x = (m32 - m23) * s),
          (this._y = (m13 - m31) * s),
          (this._z = (m21 - m12) * s))
        : m11 > m22 && m11 > m33
          ? ((s = 2 * Math.sqrt(1 + m11 - m22 - m33)),
            (this._w = (m32 - m23) / s),
            (this._x = 0.25 * s),
            (this._y = (m12 + m21) / s),
            (this._z = (m13 + m31) / s))
          : m22 > m33
            ? ((s = 2 * Math.sqrt(1 + m22 - m11 - m33)),
              (this._w = (m13 - m31) / s),
              (this._x = (m12 + m21) / s),
              (this._y = 0.25 * s),
              (this._z = (m23 + m32) / s))
            : ((s = 2 * Math.sqrt(1 + m33 - m11 - m22)),
              (this._w = (m21 - m12) / s),
              (this._x = (m13 + m31) / s),
              (this._y = (m23 + m32) / s),
              (this._z = 0.25 * s)),
      this.onChangeCallback(),
      this
    );
  }
  setFromUnitVectors(vFrom, vTo) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    let r = vFrom.dot(vTo) + 1;
    return (
      r < 1e-6
        ? ((r = 0),
          Math.abs(vFrom.x) > Math.abs(vFrom.z)
            ? v1.set(-vFrom.y, vFrom.x, 0)
            : v1.set(0, -vFrom.z, vFrom.y))
        : v1.crossVectors(vFrom, vTo),
      (this._x = v1.x),
      (this._y = v1.y),
      (this._z = v1.z),
      (this._w = r),
      this.normalize()
    );
  }
  inverse() {
    return this.conjugate();
  }
  conjugate() {
    return ((this._x *= -1), (this._y *= -1), (this._z *= -1), this.onChangeCallback(), this);
  }
  dot(v) {
    const w = void 0 === v._w ? 1 : v._w;
    return this._x * v._x + this._y * v._y + this._z * v._z + this._w * w;
  }
  lengthSq() {
    return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
  }
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
  }
  normalize() {
    let l = this.length();
    return (
      0 === l
        ? ((this._x = 0), (this._y = 0), (this._z = 0), (this._w = 1))
        : ((l = 1 / l),
          (this._x = this._x * l),
          (this._y = this._y * l),
          (this._z = this._z * l),
          (this._w = this._w * l)),
      this.onChangeCallback(),
      this
    );
  }
  multiply(q) {
    return this.multiplyQuaternions(this, q);
  }
  premultiply(q) {
    return this.multiplyQuaternions(q, this);
  }
  multiplyQuaternions(a, b) {
    let qax = a._x,
      qay = a._y,
      qaz = a._z,
      qaw = a._w,
      qbx = b._x,
      qby = b._y,
      qbz = b._z,
      qbw = b._w;
    return (
      (this._x = qax * qbw + qaw * qbx + qay * qbz - qaz * qby),
      (this._y = qay * qbw + qaw * qby + qaz * qbx - qax * qbz),
      (this._z = qaz * qbw + qaw * qbz + qax * qby - qay * qbx),
      (this._w = qaw * qbw - qax * qbx - qay * qby - qaz * qbz),
      this.onChangeCallback(),
      this
    );
  }
  slerp(qb, t, hz = !0) {
    if (0 === (t = hz ? Math.framerateNormalizeLerpAlpha(t) : Math.clamp(t))) return this;
    if (1 === t) return this.copy(qb);
    let x = this._x,
      y = this._y,
      z = this._z,
      w = this._w,
      cosHalfTheta = w * qb._w + x * qb._x + y * qb._y + z * qb._z;
    if (
      (cosHalfTheta < 0
        ? ((this._w = -qb._w),
          (this._x = -qb._x),
          (this._y = -qb._y),
          (this._z = -qb._z),
          (cosHalfTheta = -cosHalfTheta))
        : this.copy(qb),
      cosHalfTheta >= 1)
    )
      return ((this._w = w), (this._x = x), (this._y = y), (this._z = z), this);
    let sinHalfTheta = Math.sqrt(1 - cosHalfTheta * cosHalfTheta);
    if (Math.abs(sinHalfTheta) < 0.001)
      return (
        (this._w = 0.5 * (w + this._w)),
        (this._x = 0.5 * (x + this._x)),
        (this._y = 0.5 * (y + this._y)),
        (this._z = 0.5 * (z + this._z)),
        this
      );
    let halfTheta = Math.atan2(sinHalfTheta, cosHalfTheta),
      ratioA = Math.sin((1 - t) * halfTheta) / sinHalfTheta,
      ratioB = Math.sin(t * halfTheta) / sinHalfTheta;
    return (
      (this._w = w * ratioA + this._w * ratioB),
      (this._x = x * ratioA + this._x * ratioB),
      (this._y = y * ratioA + this._y * ratioB),
      (this._z = z * ratioA + this._z * ratioB),
      this.onChangeCallback(),
      this
    );
  }
  equals(quaternion) {
    return (
      quaternion._x === this._x &&
      quaternion._y === this._y &&
      quaternion._z === this._z &&
      quaternion._w === this._w
    );
  }
  fromArray(array, offset) {
    return (
      void 0 === offset && (offset = 0),
      (this._x = array[offset]),
      (this._y = array[offset + 1]),
      (this._z = array[offset + 2]),
      (this._w = array[offset + 3]),
      this.onChangeCallback(),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = this._x),
      (array[offset + 1] = this._y),
      (array[offset + 2] = this._z),
      (array[offset + 3] = this._w),
      array
    );
  }
  onChange(callback) {
    this.onChangeCallback = callback;
  }
  onChangeCallback() {}
}
class RayManager {
  constructor(origin, direction, near = 0, far = 1 / 0) {
    ((this.ray = new Ray(origin, direction)),
      (this.near = near),
      (this.far = far),
      (this.params = { Mesh: {}, Points: { threshold: 1 } }));
  }
  set(origin, direction) {
    return (this.ray.set(origin, direction), this);
  }
  setFromCamera(coords, camera) {
    camera.isPerspective
      ? (this.ray.origin.setFromMatrixPosition(camera.matrixWorld),
        this.ray.direction
          .set(coords.x, coords.y, 0.5)
          .unproject(camera)
          .sub(this.ray.origin)
          .normalize())
      : (this.ray.origin
          .set(coords.x, coords.y, (camera.near + camera.far) / (camera.near - camera.far))
          .unproject(camera),
        this.ray.direction.set(0, 0, -1).transformDirection(camera.matrixWorld));
  }
  _ascSort(a, b) {
    return a.distance - b.distance;
  }
  _intersectObject(object, raycaster, intersects, recursive, forceAllVisible) {
    if (
      (!1 !== object.visible || forceAllVisible) &&
      (object.raycast && object.raycast(raycaster, intersects), !0 === recursive)
    ) {
      let children = object.children;
      for (let i = 0, l = children.length; i < l; i++)
        this._intersectObject(children[i], raycaster, intersects, !0);
    }
  }
  intersectObject(object, recursive, optionalTarget, forceAllVisible) {
    let intersects = optionalTarget || [];
    return (
      this._intersectObject(object, this, intersects, recursive, forceAllVisible),
      intersects.sort(this._ascSort),
      intersects
    );
  }
  intersectObjects(objects, recursive, optionalTarget) {
    let intersects = optionalTarget || [];
    for (let i = 0, l = objects.length; i < l; i++)
      this._intersectObject(objects[i], this, intersects, recursive);
    return (intersects.sort(this._ascSort), intersects);
  }
}
class Ray {
  constructor(origin = new Vector3(), direction = new Vector3()) {
    ((this.origin = origin), (this.direction = direction));
  }
  set(origin, direction) {
    return (this.origin.copy(origin), this.direction.copy(direction), this);
  }
  clone() {
    return new Ray().copy(this);
  }
  copy(ray) {
    return (this.origin.copy(ray.origin), this.direction.copy(ray.direction), this);
  }
  at(t, target = new Vector3()) {
    return target.copy(this.direction).multiplyScalar(t).add(this.origin);
  }
  lookAt(v) {
    return (this.direction.copy(v).sub(this.origin).normalize(), this);
  }
  recast(t) {
    let v1 = this.V1 || new Vector3();
    ((this.V1 = v1), this.origin.copy(this.at(t, v1)));
  }
  closestPointToPoint(point, target = new Vector3()) {
    target.subVectors(point, this.origin);
    let directionDistance = target.dot(this.direction);
    return directionDistance < 0
      ? target.copy(this.origin)
      : target.copy(this.direction).multiplyScalar(directionDistance).add(this.origin);
  }
  distanceToPoint(point) {
    return Math.sqrt(this.distanceSqToPoint(point));
  }
  distanceSqToPoint(point) {
    let v1 = this.V1 || new Vector3();
    this.V1 = v1;
    let directionDistance = v1.subVectors(point, this.origin).dot(this.direction);
    return directionDistance < 0
      ? this.origin.distanceToSquared(point)
      : (v1.copy(this.direction).multiplyScalar(directionDistance).add(this.origin),
        v1.distanceToSquared(point));
  }
  distanceSqToSegment(v0, v1, optionalPointOnRay, optionalPointOnSegment) {
    let segCenter = this.V1 || new Vector3(),
      segDir = this.V2 || new Vector3(),
      diff = this.V3 || new Vector3();
    ((this.V1 = segCenter),
      (this.V2 = segDir),
      (this.V3 = diff),
      segCenter.copy(v0).add(v1).multiplyScalar(0.5),
      segDir.copy(v1).sub(v0).normalize(),
      diff.copy(this.origin).sub(segCenter));
    let s0,
      s1,
      sqrDist,
      extDet,
      segExtent = 0.5 * v0.distanceTo(v1),
      a01 = -this.direction.dot(segDir),
      b0 = diff.dot(this.direction),
      b1 = -diff.dot(segDir),
      c = diff.lengthSq(),
      det = Math.abs(1 - a01 * a01);
    if (det > 0)
      if (((s0 = a01 * b1 - b0), (s1 = a01 * b0 - b1), (extDet = segExtent * det), s0 >= 0))
        if (s1 >= -extDet)
          if (s1 <= extDet) {
            let invDet = 1 / det;
            ((s0 *= invDet),
              (s1 *= invDet),
              (sqrDist = s0 * (s0 + a01 * s1 + 2 * b0) + s1 * (a01 * s0 + s1 + 2 * b1) + c));
          } else
            ((s1 = segExtent),
              (s0 = Math.max(0, -(a01 * s1 + b0))),
              (sqrDist = -s0 * s0 + s1 * (s1 + 2 * b1) + c));
        else
          ((s1 = -segExtent),
            (s0 = Math.max(0, -(a01 * s1 + b0))),
            (sqrDist = -s0 * s0 + s1 * (s1 + 2 * b1) + c));
      else
        s1 <= -extDet
          ? ((s0 = Math.max(0, -(-a01 * segExtent + b0))),
            (s1 = s0 > 0 ? -segExtent : Math.min(Math.max(-segExtent, -b1), segExtent)),
            (sqrDist = -s0 * s0 + s1 * (s1 + 2 * b1) + c))
          : s1 <= extDet
            ? ((s0 = 0),
              (s1 = Math.min(Math.max(-segExtent, -b1), segExtent)),
              (sqrDist = s1 * (s1 + 2 * b1) + c))
            : ((s0 = Math.max(0, -(a01 * segExtent + b0))),
              (s1 = s0 > 0 ? segExtent : Math.min(Math.max(-segExtent, -b1), segExtent)),
              (sqrDist = -s0 * s0 + s1 * (s1 + 2 * b1) + c));
    else
      ((s1 = a01 > 0 ? -segExtent : segExtent),
        (s0 = Math.max(0, -(a01 * s1 + b0))),
        (sqrDist = -s0 * s0 + s1 * (s1 + 2 * b1) + c));
    return (
      optionalPointOnRay &&
        optionalPointOnRay.copy(this.direction).multiplyScalar(s0).add(this.origin),
      optionalPointOnSegment &&
        optionalPointOnSegment.copy(segDir).multiplyScalar(s1).add(segCenter),
      sqrDist
    );
  }
  intersectSphere(sphere, target) {
    let v1 = this.V1 || new Vector3();
    ((this.V1 = v1), v1.subVectors(sphere.center, this.origin));
    let tca = v1.dot(this.direction),
      d2 = v1.dot(v1) - tca * tca,
      radius2 = sphere.radius * sphere.radius;
    if (d2 > radius2) return null;
    let thc = Math.sqrt(radius2 - d2),
      t0 = tca - thc,
      t1 = tca + thc;
    return t0 < 0 && t1 < 0 ? null : t0 < 0 ? this.at(t1, target) : this.at(t0, target);
  }
  intersectsSphere(sphere) {
    return this.distanceSqToPoint(sphere.center) <= sphere.radius * sphere.radius;
  }
  distanceToPlane(plane) {
    let denominator = plane.normal.dot(this.direction);
    if (0 === denominator) return 0 === plane.distanceToPoint(this.origin) ? 0 : null;
    let t = -(this.origin.dot(plane.normal) + plane.constant) / denominator;
    return t >= 0 ? t : null;
  }
  intersectPlane(plane, target) {
    let t = this.distanceToPlane(plane);
    return null === t ? null : this.at(t, target);
  }
  intersectsPlane(plane) {
    let distToPoint = plane.distanceToPoint(this.origin);
    return 0 === distToPoint || plane.normal.dot(this.direction) * distToPoint < 0;
  }
  intersectBox(box, target) {
    let tmin,
      tmax,
      tymin,
      tymax,
      tzmin,
      tzmax,
      invdirx = 1 / this.direction.x,
      invdiry = 1 / this.direction.y,
      invdirz = 1 / this.direction.z,
      origin = this.origin;
    return (
      invdirx >= 0
        ? ((tmin = (box.min.x - origin.x) * invdirx), (tmax = (box.max.x - origin.x) * invdirx))
        : ((tmin = (box.max.x - origin.x) * invdirx), (tmax = (box.min.x - origin.x) * invdirx)),
      invdiry >= 0
        ? ((tymin = (box.min.y - origin.y) * invdiry), (tymax = (box.max.y - origin.y) * invdiry))
        : ((tymin = (box.max.y - origin.y) * invdiry), (tymax = (box.min.y - origin.y) * invdiry)),
      tmin > tymax || tymin > tmax
        ? null
        : ((tymin > tmin || tmin != tmin) && (tmin = tymin),
          (tymax < tmax || tmax != tmax) && (tmax = tymax),
          invdirz >= 0
            ? ((tzmin = (box.min.z - origin.z) * invdirz),
              (tzmax = (box.max.z - origin.z) * invdirz))
            : ((tzmin = (box.max.z - origin.z) * invdirz),
              (tzmax = (box.min.z - origin.z) * invdirz)),
          tmin > tzmax || tzmin > tmax
            ? null
            : ((tzmin > tmin || tmin != tmin) && (tmin = tzmin),
              (tzmax < tmax || tmax != tmax) && (tmax = tzmax),
              tmax < 0 ? null : this.at(tmin >= 0 ? tmin : tmax, target)))
    );
  }
  intersectsBox(box) {
    let v = this.V1 || new Vector3();
    return ((this.V1 = v), null !== this.intersectBox(box, v));
  }
  intersectsTriangle(a, b, c, backfaceCulling, target) {
    let diff = this.V1 || new Vector3(),
      edge1 = this.V2 || new Vector3(),
      edge2 = this.V3 || new Vector3(),
      normal = this.V4 || new Vector3();
    ((this.V1 = diff),
      (this.V2 = edge1),
      (this.V3 = edge2),
      (this.V4 = normal),
      edge1.subVectors(b, a),
      edge2.subVectors(c, a),
      normal.crossVectors(edge1, edge2));
    let sign,
      DdN = this.direction.dot(normal);
    if (DdN > 0) {
      if (backfaceCulling) return null;
      sign = 1;
    } else {
      if (!(DdN < 0)) return null;
      ((sign = -1), (DdN = -DdN));
    }
    diff.subVectors(this.origin, a);
    let DdQxE2 = sign * this.direction.dot(edge2.crossVectors(diff, edge2));
    if (DdQxE2 < 0) return null;
    let DdE1xQ = sign * this.direction.dot(edge1.cross(diff));
    if (DdE1xQ < 0) return null;
    if (DdQxE2 + DdE1xQ > DdN) return null;
    let QdN = -sign * diff.dot(normal);
    return QdN < 0 ? null : this.at(QdN / DdN, target);
  }
  applyMatrix4(matrix4) {
    return (this.origin.applyMatrix4(matrix4), this.direction.transformDirection(matrix4), this);
  }
  equals(ray) {
    return ray.origin.equals(this.origin) && ray.direction.equals(this.direction);
  }
}
class Sphere {
  constructor(center = new Vector3(), radius = 0) {
    ((this.center = center), (this.radius = radius));
  }
  set(center, radius) {
    return (this.center.copy(center), (this.radius = radius), this);
  }
  setFromPoints(points, optionalCenter) {
    let box = this.V1 || new Box3();
    this.V1 = box;
    let center = this.center;
    void 0 !== optionalCenter
      ? center.copy(optionalCenter)
      : box.setFromPoints(points).getCenter(center);
    let maxRadiusSq = 0;
    for (let i = 0, il = points.length; i < il; i++)
      maxRadiusSq = Math.max(maxRadiusSq, center.distanceToSquared(points[i]));
    return ((this.radius = Math.sqrt(maxRadiusSq)), this);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(sphere) {
    return (this.center.copy(sphere.center), (this.radius = sphere.radius), this);
  }
  empty() {
    return this.radius <= 0;
  }
  containsPoint(point) {
    return point.distanceToSquared(this.center) <= this.radius * this.radius;
  }
  distanceToPoint(point) {
    return point.distanceTo(this.center) - this.radius;
  }
  intersectsSphere(sphere) {
    let radiusSum = this.radius + sphere.radius;
    return sphere.center.distanceToSquared(this.center) <= radiusSum * radiusSum;
  }
  intersectsBox(box) {
    return box.intersectsSphere(this);
  }
  intersectsPlane(plane) {
    return Math.abs(plane.distanceToPoint(this.center)) <= this.radius;
  }
  clampPoint(point, target = new Vector3()) {
    let deltaLengthSq = this.center.distanceToSquared(point);
    return (
      target.copy(point),
      deltaLengthSq > this.radius * this.radius &&
        (target.sub(this.center).normalize(), target.multiplyScalar(this.radius).add(this.center)),
      target
    );
  }
  getBoundingBox(target = new Box3()) {
    return (target.set(this.center, this.center), target.expandByScalar(this.radius), target);
  }
  applyMatrix4(matrix) {
    return (
      this.center.applyMatrix4(matrix),
      (this.radius = this.radius * matrix.getMaxScaleOnAxis()),
      this
    );
  }
  translate(offset) {
    return (this.center.add(offset), this);
  }
  equals(sphere) {
    return sphere.center.equals(this.center) && sphere.radius === this.radius;
  }
}
class Spherical {
  constructor(radius = 1, phi = 0, theta = 0) {
    ((this.radius = radius), (this.phi = phi), (this.theta = theta));
  }
  set(radius, phi, theta) {
    return ((this.radius = radius), (this.phi = phi), (this.theta = theta), this);
  }
  clone() {
    return new Spherical().copy(this);
  }
  copy(other) {
    return ((this.radius = other.radius), (this.phi = other.phi), (this.theta = other.theta), this);
  }
  makeSafe() {
    return ((this.phi = Math.max(1e-6, Math.min(Math.PI - 1e-6, this.phi))), this);
  }
  setFromVector3(vec3) {
    return (
      (this.radius = vec3.length()),
      0 === this.radius
        ? ((this.theta = 0), (this.phi = 0))
        : ((this.theta = Math.atan2(vec3.x, vec3.z)),
          (this.phi = Math.acos(Math.clamp(vec3.y / this.radius, -1, 1)))),
      this
    );
  }
}
class Triangle {
  constructor(a = new Vector3(), b = new Vector3(), c = new Vector3()) {
    ((this.a = a), (this.b = b), (this.c = c));
  }
  set(a, b, c) {
    return (this.a.copy(a), this.b.copy(b), this.c.copy(c), this);
  }
  setFromPointsAndIndices(points, i0, i1, i2) {
    return (this.a.copy(points[i0]), this.b.copy(points[i1]), this.c.copy(points[i2]), this);
  }
  clone() {
    return new Triangle().copy(this);
  }
  copy(triangle) {
    return (this.a.copy(triangle.a), this.b.copy(triangle.b), this.c.copy(triangle.c), this);
  }
  getArea() {
    let v0 = this.V0 || new Vector3(),
      v1 = this.V1 || new Vector3();
    return (
      (this.V0 = v0),
      (this.V1 = v1),
      v0.subVectors(this.c, this.b),
      v1.subVectors(this.a, this.b),
      0.5 * v0.cross(v1).length()
    );
  }
  getMidpoint(target = new Vector3()) {
    return target
      .addVectors(this.a, this.b)
      .add(this.c)
      .multiplyScalar(1 / 3);
  }
  getNormal(target) {
    return Triangle.getNormal(this.a, this.b, this.c, target);
  }
  getPlane(target = new Vector3()) {
    return target.setFromCoplanarPoints(this.a, this.b, this.c);
  }
  getBarycoord(point, target) {
    return Triangle.getBarycoord(point, this.a, this.b, this.c, target);
  }
  containsPoint(point) {
    return Triangle.containsPoint(point, this.a, this.b, this.c);
  }
  intersectsBox(box) {
    return box.intersectsTriangle(this);
  }
  equals(triangle) {
    return triangle.a.equals(this.a) && triangle.b.equals(this.b) && triangle.c.equals(this.c);
  }
}
class Vector2 {
  constructor(x = 0, y = 0) {
    ((this.x = x), (this.y = y));
  }
  set(x, y) {
    return ((this.x = x), (this.y = y), this);
  }
  get width() {
    return this.x;
  }
  get height() {
    return this.y;
  }
  setScalar(s) {
    return ((this.x = this.y = s), this);
  }
  clone() {
    return new Vector2(this.x, this.y);
  }
  copy(v) {
    return ((this.x = v.x), (this.y = v.y), this);
  }
  add(v) {
    return ((this.x += v.x), (this.y += v.y), this);
  }
  addScalar(s) {
    return ((this.x += s), (this.y += s), this);
  }
  addVectors(a, b) {
    return ((this.x = a.x + b.x), (this.y = a.y + b.y), this);
  }
  addScaledVector(v, s) {
    return ((this.x += v.x * s), (this.y += v.y * s), this);
  }
  sub(v) {
    return ((this.x -= v.x), (this.y -= v.y), this);
  }
  subScalar(s) {
    return ((this.x -= s), (this.y -= s), this);
  }
  subVectors(a, b) {
    return ((this.x = a.x - b.x), (this.y = a.y - b.y), this);
  }
  multiply(v) {
    return ((this.x *= v.x), (this.y *= v.y), this);
  }
  multiplyScalar(scalar) {
    return ((this.x *= scalar), (this.y *= scalar), this);
  }
  divide(v) {
    return ((this.x /= v.x), (this.y /= v.y), this);
  }
  divideScalar(scalar) {
    return this.multiplyScalar(1 / scalar);
  }
  applyMatrix3(m) {
    let x = this.x,
      y = this.y,
      e = m.elements;
    return ((this.x = e[0] * x + e[3] * y + e[6]), (this.y = e[1] * x + e[4] * y + e[7]), this);
  }
  min(v) {
    return ((this.x = Math.min(this.x, v.x)), (this.y = Math.min(this.y, v.y)), this);
  }
  max(v) {
    return ((this.x = Math.max(this.x, v.x)), (this.y = Math.max(this.y, v.y)), this);
  }
  clamp(min, max) {
    return (
      (this.x = Math.max(min.x, Math.min(max.x, this.x))),
      (this.y = Math.max(min.y, Math.min(max.y, this.y))),
      this
    );
  }
  clampScalar(minVal, maxVal) {
    let min = new Vector2(),
      max = new Vector2();
    return (min.set(minVal, minVal), max.set(maxVal, maxVal), this.clamp(min, max));
  }
  clampLength(min, max) {
    let length = this.length();
    return this.divideScalar(length || 1).multiplyScalar(Math.max(min, Math.min(max, length)));
  }
  floor() {
    return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), this);
  }
  ceil() {
    return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), this);
  }
  round() {
    return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), this);
  }
  roundToZero() {
    return (
      (this.x = this.x < 0 ? Math.ceil(this.x) : Math.floor(this.x)),
      (this.y = this.y < 0 ? Math.ceil(this.y) : Math.floor(this.y)),
      this
    );
  }
  negate() {
    return ((this.x = -this.x), (this.y = -this.y), this);
  }
  dot(v) {
    return this.x * v.x + this.y * v.y;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  angle() {
    let angle = Math.atan2(this.y, this.x);
    return (angle < 0 && (angle += 2 * Math.PI), angle);
  }
  angleTo(a, b) {
    return (b || (b = this), Math.atan2(a.y - b.y, a.x - b.x));
  }
  distanceTo(v) {
    return Math.sqrt(this.distanceToSquared(v));
  }
  distanceToSquared(v) {
    let dx = this.x - v.x,
      dy = this.y - v.y;
    return dx * dx + dy * dy;
  }
  manhattanDistanceTo(v) {
    return Math.abs(this.x - v.x) + Math.abs(this.y - v.y);
  }
  setLength(length) {
    return this.normalize().multiplyScalar(length);
  }
  lerp(v, alpha, hz) {
    return (
      (this.x = Math.lerp(v.x, this.x, alpha, hz)),
      (this.y = Math.lerp(v.y, this.y, alpha, hz)),
      this
    );
  }
  lerpVectors(v1, v2, alpha) {
    return this.subVectors(v2, v1).multiplyScalar(alpha).add(v1);
  }
  equals(v) {
    return v.x === this.x && v.y === this.y;
  }
  setAngleRadius(a, r) {
    return ((this.x = Math.cos(a) * r), (this.y = Math.sin(a) * r), this);
  }
  addAngleRadius(a, r) {
    return ((this.x += Math.cos(a) * r), (this.y += Math.sin(a) * r), this);
  }
  fromArray(array, offset) {
    return (
      void 0 === offset && (offset = 0),
      (this.x = Number(array[offset])),
      (this.y = Number(array[offset + 1])),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = this.x),
      (array[offset + 1] = this.y),
      array
    );
  }
  rotateAround(center, angle) {
    let c = Math.cos(angle),
      s = Math.sin(angle),
      x = this.x - center.x,
      y = this.y - center.y;
    return ((this.x = x * c - y * s + center.x), (this.y = x * s + y * c + center.y), this);
  }
  fromBufferAttribute(attribute, index) {
    ((this.x = attribute.array[2 * index + 0]), (this.y = attribute.array[2 * index + 1]));
  }
}
class Vector3 {
  constructor(x, y, z) {
    ((this.x = x || 0), (this.y = y || 0), (this.z = z || 0));
  }
  set(x, y, z) {
    return ((this.x = x || 0), (this.y = y || 0), (this.z = z || 0), this);
  }
  setScalar(scalar) {
    return ((this.x = scalar), (this.y = scalar), (this.z = scalar), this);
  }
  clone() {
    return new Vector3(this.x, this.y, this.z);
  }
  copy(v) {
    return ((this.x = v.x), (this.y = v.y), (this.z = v.z), this);
  }
  add(v) {
    return ((this.x += v.x), (this.y += v.y), (this.z += v.z), this);
  }
  addScalar(s) {
    return ((this.x += s), (this.y += s), (this.z += s), this);
  }
  addVectors(a, b) {
    return ((this.x = a.x + b.x), (this.y = a.y + b.y), (this.z = a.z + b.z), this);
  }
  addScaledVector(v, s) {
    return ((this.x += v.x * s), (this.y += v.y * s), (this.z += v.z * s), this);
  }
  sub(v) {
    return ((this.x -= v.x), (this.y -= v.y), (this.z -= v.z), this);
  }
  subScalar(s) {
    return ((this.x -= s), (this.y -= s), (this.z -= s), this);
  }
  subVectors(a, b) {
    return ((this.x = a.x - b.x), (this.y = a.y - b.y), (this.z = a.z - b.z), this);
  }
  multiply(v) {
    return ((this.x *= v.x), (this.y *= v.y), (this.z *= v.z), this);
  }
  multiplyScalar(scalar) {
    return ((this.x *= scalar), (this.y *= scalar), (this.z *= scalar), this);
  }
  multiplyVectors(a, b) {
    return ((this.x = a.x * b.x), (this.y = a.y * b.y), (this.z = a.z * b.z), this);
  }
  applyEuler(euler) {
    let quaternion = this.Q1 || new Quaternion();
    return ((this.Q1 = quaternion), this.applyQuaternion(quaternion.setFromEuler(euler)));
  }
  applyAxisAngle(axis, angle) {
    let quaternion = this.Q1 || new Quaternion();
    return ((this.Q1 = quaternion), this.applyQuaternion(quaternion.setFromAxisAngle(axis, angle)));
  }
  applyMatrix3(m) {
    let x = this.x,
      y = this.y,
      z = this.z,
      e = m.elements;
    return (
      (this.x = e[0] * x + e[3] * y + e[6] * z),
      (this.y = e[1] * x + e[4] * y + e[7] * z),
      (this.z = e[2] * x + e[5] * y + e[8] * z),
      this
    );
  }
  applyMatrix4(m) {
    let x = this.x,
      y = this.y,
      z = this.z,
      e = m.elements,
      w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
    return (
      (this.x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w),
      (this.y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w),
      (this.z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w),
      this
    );
  }
  applyQuaternion(q) {
    let x = this.x,
      y = this.y,
      z = this.z,
      qx = q.x,
      qy = q.y,
      qz = q.z,
      qw = q.w;
    if (0 == qx && 0 == qy && 0 == qz && 1 == qw) return this;
    let ix = qw * x + qy * z - qz * y,
      iy = qw * y + qz * x - qx * z,
      iz = qw * z + qx * y - qy * x,
      iw = -qx * x - qy * y - qz * z;
    return (
      (this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy),
      (this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz),
      (this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx),
      this
    );
  }
  project(camera) {
    let matrix = this.M1 || new Matrix4();
    return (
      (this.M1 = matrix),
      matrix.multiplyMatrices(camera.projectionMatrix, matrix.getInverse(camera.matrixWorld)),
      this.applyMatrix4(matrix)
    );
  }
  unproject(camera) {
    let matrix = this.M1 || new Matrix4();
    return (
      (this.M1 = matrix),
      matrix.multiplyMatrices(camera.matrixWorld, matrix.getInverse(camera.projectionMatrix)),
      this.applyMatrix4(matrix)
    );
  }
  transformDirection(m) {
    let x = this.x,
      y = this.y,
      z = this.z,
      e = m.elements;
    return (
      (this.x = e[0] * x + e[4] * y + e[8] * z),
      (this.y = e[1] * x + e[5] * y + e[9] * z),
      (this.z = e[2] * x + e[6] * y + e[10] * z),
      this.normalize()
    );
  }
  divide(v) {
    return ((this.x /= v.x), (this.y /= v.y), (this.z /= v.z), this);
  }
  divideScalar(scalar) {
    return this.multiplyScalar(1 / scalar);
  }
  min(v) {
    return (
      (this.x = Math.min(this.x, v.x)),
      (this.y = Math.min(this.y, v.y)),
      (this.z = Math.min(this.z, v.z)),
      this
    );
  }
  max(v) {
    return (
      (this.x = Math.max(this.x, v.x)),
      (this.y = Math.max(this.y, v.y)),
      (this.z = Math.max(this.z, v.z)),
      this
    );
  }
  clamp(min, max) {
    return (
      (this.x = Math.max(min.x, Math.min(max.x, this.x))),
      (this.y = Math.max(min.y, Math.min(max.y, this.y))),
      (this.z = Math.max(min.z, Math.min(max.z, this.z))),
      this
    );
  }
  clampScalar(minVal, maxVal) {
    let min = new Vector3(),
      max = new Vector3();
    return (min.set(minVal, minVal, minVal), max.set(maxVal, maxVal, maxVal), this.clamp(min, max));
  }
  clampLength(min, max) {
    let length = this.length();
    return this.divideScalar(length || 1).multiplyScalar(Math.max(min, Math.min(max, length)));
  }
  floor() {
    return (
      (this.x = Math.floor(this.x)),
      (this.y = Math.floor(this.y)),
      (this.z = Math.floor(this.z)),
      this
    );
  }
  ceil() {
    return (
      (this.x = Math.ceil(this.x)),
      (this.y = Math.ceil(this.y)),
      (this.z = Math.ceil(this.z)),
      this
    );
  }
  round() {
    return (
      (this.x = Math.round(this.x)),
      (this.y = Math.round(this.y)),
      (this.z = Math.round(this.z)),
      this
    );
  }
  roundToZero() {
    return (
      (this.x = this.x < 0 ? Math.ceil(this.x) : Math.floor(this.x)),
      (this.y = this.y < 0 ? Math.ceil(this.y) : Math.floor(this.y)),
      (this.z = this.z < 0 ? Math.ceil(this.z) : Math.floor(this.z)),
      this
    );
  }
  negate() {
    return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), this);
  }
  dot(v) {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(length) {
    return this.normalize().multiplyScalar(length);
  }
  lerp(v, alpha, hz) {
    return (
      (this.x = Math.lerp(v.x, this.x, alpha, hz)),
      (this.y = Math.lerp(v.y, this.y, alpha, hz)),
      (this.z = Math.lerp(v.z, this.z, alpha, hz)),
      this
    );
  }
  lerpVectors(v1, v2, alpha) {
    return this.subVectors(v2, v1).multiplyScalar(alpha).add(v1);
  }
  cross(v) {
    return this.crossVectors(this, v);
  }
  crossVectors(a, b) {
    let ax = a.x,
      ay = a.y,
      az = a.z,
      bx = b.x,
      by = b.y,
      bz = b.z;
    return (
      (this.x = ay * bz - az * by),
      (this.y = az * bx - ax * bz),
      (this.z = ax * by - ay * bx),
      this
    );
  }
  projectOnVector(vector) {
    let scalar = vector.dot(this) / vector.lengthSq();
    return this.copy(vector).multiplyScalar(scalar);
  }
  projectOnPlane(planeNormal) {
    let v1 = this.V1 || new Vector3();
    return ((this.V1 = v1), v1.copy(this).projectOnVector(planeNormal), this.sub(v1));
  }
  reflect(normal) {
    let v1 = this.V1 || new Vector3();
    return ((this.V1 = v1), this.sub(v1.copy(normal).multiplyScalar(2 * this.dot(normal))));
  }
  angleTo(v) {
    let theta = this.dot(v) / Math.sqrt(this.lengthSq() * v.lengthSq());
    return Math.acos(Math.clamp(theta, -1, 1));
  }
  distanceTo(v) {
    return Math.sqrt(this.distanceToSquared(v));
  }
  distanceToSquared(v) {
    let dx = this.x - v.x,
      dy = this.y - v.y,
      dz = this.z - v.z;
    return dx * dx + dy * dy + dz * dz;
  }
  manhattanDistanceTo(v) {
    return Math.abs(this.x - v.x) + Math.abs(this.y - v.y) + Math.abs(this.z - v.z);
  }
  setFromCylindrical(c) {
    return (
      (this.x = c.radius * Math.sin(c.theta)),
      (this.y = c.y),
      (this.z = c.radius * Math.cos(c.theta)),
      this
    );
  }
  setFromMatrixPosition(m) {
    let e = m.elements;
    return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), this);
  }
  setFromMatrixScale(m) {
    let sx = this.setFromMatrixColumn(m, 0).length(),
      sy = this.setFromMatrixColumn(m, 1).length(),
      sz = this.setFromMatrixColumn(m, 2).length();
    return ((this.x = sx), (this.y = sy), (this.z = sz), this);
  }
  setFromMatrixColumn(m, index) {
    return this.fromArray(m.elements, 4 * index);
  }
  setAngleRadius(a, r, dir = "xy") {
    return ((this[dir[0]] = Math.cos(a) * r), (this[dir[1]] = Math.sin(a) * r), this);
  }
  addAngleRadius(a, r, dir = "xy") {
    return ((this[dir[0]] += Math.cos(a) * r), (this[dir[1]] += Math.sin(a) * r), this);
  }
  equals(v) {
    return v.x === this.x && v.y === this.y && v.z === this.z;
  }
  fromArray(array, offset) {
    return (
      void 0 === offset && (offset = 0),
      (this.x = Number(array[offset])),
      (this.y = Number(array[offset + 1])),
      (this.z = Number(array[offset + 2])),
      this
    );
  }
  setFromSpherical(s) {
    this.setFromSphericalCoords(s.radius, s.phi, s.theta);
  }
  setFromSphericalCoords(radius, phi, theta) {
    let sinPhiRadius = Math.sin(phi) * radius;
    return (
      (this.x = sinPhiRadius * Math.sin(theta)),
      (this.y = Math.cos(phi) * radius),
      (this.z = sinPhiRadius * Math.cos(theta)),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = this.x),
      (array[offset + 1] = this.y),
      (array[offset + 2] = this.z),
      array
    );
  }
  fromBufferAttribute(attribute, index) {
    return (
      (this.x = attribute.array[3 * index + 0]),
      (this.y = attribute.array[3 * index + 1]),
      (this.z = attribute.array[3 * index + 2]),
      this
    );
  }
}
class Vector3D {
  constructor(x, y, z) {
    ((this._x = x || 0), (this._y = y || 0), (this._z = z || 0));
  }
  get x() {
    return this._x;
  }
  set x(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Vector3D::NaN");
    let dirty = Math.abs(this._x - v) > Base3D.DIRTY_EPSILON;
    ((this._x = v), dirty && this.onChangeCallback());
  }
  get y() {
    return this._y;
  }
  set y(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Vector3D::NaN");
    let dirty = Math.abs(this._y - v) > Base3D.DIRTY_EPSILON;
    ((this._y = v), dirty && this.onChangeCallback());
  }
  get z() {
    return this._z;
  }
  set z(v) {
    if (zUtils3D.LOCAL && isNaN(v)) return console.trace("Vector3D::NaN");
    let dirty = Math.abs(this._z - v) > Base3D.DIRTY_EPSILON;
    ((this._z = v), dirty && this.onChangeCallback());
  }
  onChangeCallback() {}
  set(x = 0, y = 0, z = 0) {
    const abs = Math.abs;
    let dirty =
      abs(this._x - x) > Base3D.DIRTY_EPSILON ||
      abs(this._y - y) > Base3D.DIRTY_EPSILON ||
      abs(this._z - z) > Base3D.DIRTY_EPSILON;
    return ((this._x = x), (this._y = y), (this._z = z), dirty && this.onChangeCallback(), this);
  }
  setScalar(scalar) {
    const abs = Math.abs;
    let dirty =
      abs(this._x - scalar) > Base3D.DIRTY_EPSILON ||
      abs(this._y - scalar) > Base3D.DIRTY_EPSILON ||
      abs(this._z - scalar) > Base3D.DIRTY_EPSILON;
    return (
      (this._x = scalar),
      (this._y = scalar),
      (this._z = scalar),
      dirty && this.onChangeCallback(),
      this
    );
  }
  clone() {
    return new Vector3(this._x, this._y, this._z);
  }
  copy(v) {
    const abs = Math.abs;
    let dirty =
      abs(this._x - v.x) > Base3D.DIRTY_EPSILON ||
      abs(this._y - v.y) > Base3D.DIRTY_EPSILON ||
      abs(this._z - v.z) > Base3D.DIRTY_EPSILON;
    return (
      (this._x = v.x),
      (this._y = v.y),
      (this._z = v.z),
      dirty && this.onChangeCallback(),
      this
    );
  }
  add(v) {
    let nx = this._x + v.x,
      ny = this._y + v.y,
      nz = this._z + v.z;
    const abs = Math.abs;
    let dirty =
      abs(this._x - nx) > Base3D.DIRTY_EPSILON ||
      abs(this._y - ny) > Base3D.DIRTY_EPSILON ||
      abs(this._z - nz) > Base3D.DIRTY_EPSILON;
    return ((this._x = nx), (this._y = ny), (this._z = nz), dirty && this.onChangeCallback(), this);
  }
  addScalar(s) {
    let nx = this._x + s,
      ny = this._y + s,
      nz = this._z + s;
    const abs = Math.abs;
    let dirty =
      abs(this._x - nx) > Base3D.DIRTY_EPSILON ||
      abs(this._y - ny) > Base3D.DIRTY_EPSILON ||
      abs(this._z - nz) > Base3D.DIRTY_EPSILON;
    return ((this._x = nx), (this._y = ny), (this._z = nz), dirty && this.onChangeCallback(), this);
  }
  addVectors(a, b) {
    return (
      (this._x = a.x + b.x),
      (this._y = a.y + b.y),
      (this._z = a.z + b.z),
      this.onChangeCallback(),
      this
    );
  }
  addScaledVector(v) {
    return (
      (this._x += v.x * s),
      (this._y += v.y * s),
      (this._z += v.z * s),
      this.onChangeCallback(),
      this
    );
  }
  sub(v) {
    let nx = this._x - v.x,
      ny = this._y - v.y,
      nz = this._z - v.z;
    const abs = Math.abs;
    let dirty =
      abs(this._x - nx) > Base3D.DIRTY_EPSILON ||
      abs(this._y - ny) > Base3D.DIRTY_EPSILON ||
      abs(this._z - nz) > Base3D.DIRTY_EPSILON;
    return ((this._x = nx), (this._y = ny), (this._z = nz), dirty && this.onChangeCallback(), this);
  }
  subScalar(s) {
    let nx = this._x - s,
      ny = this._y - s,
      nz = this._z - s;
    const abs = Math.abs;
    let dirty =
      abs(this._x - nx) > Base3D.DIRTY_EPSILON ||
      abs(this._y - ny) > Base3D.DIRTY_EPSILON ||
      abs(this._z - nz) > Base3D.DIRTY_EPSILON;
    return ((this._x = nx), (this._y = ny), (this._z = nz), dirty && this.onChangeCallback(), this);
  }
  subVectors(a, b) {
    return (
      (this._x = a.x - b.x),
      (this._y = a.y - b.y),
      (this._z = a.z - b.z),
      this.onChangeCallback(),
      this
    );
  }
  multiply(v) {
    let nx = this._x * v.x,
      ny = this._y * v.y,
      nz = this._z * v.z;
    const abs = Math.abs;
    let dirty =
      abs(this._x - nx) > Base3D.DIRTY_EPSILON ||
      abs(this._y - ny) > Base3D.DIRTY_EPSILON ||
      abs(this._z - nz) > Base3D.DIRTY_EPSILON;
    return ((this._x = nx), (this._y = ny), (this._z = nz), dirty && this.onChangeCallback(), this);
  }
  multiplyScalar(scalar) {
    let nx = this._x * scalar,
      ny = this._y * scalar,
      nz = this._z * scalar;
    const abs = Math.abs;
    let dirty =
      abs(this._x - nx) > Base3D.DIRTY_EPSILON ||
      abs(this._y - ny) > Base3D.DIRTY_EPSILON ||
      abs(this._z - nz) > Base3D.DIRTY_EPSILON;
    return ((this._x = nx), (this._y = ny), (this._z = nz), dirty && this.onChangeCallback(), this);
  }
  multiplyVectors(a, b) {
    return (
      (this._x = a.x * b.x),
      (this._y = a.y * b.y),
      (this._z = a.z * b.z),
      this.onChangeCallback(),
      this
    );
  }
  applyEuler(euler) {
    let quaternion = this.Q1 || new Quaternion();
    return ((this.Q1 = quaternion), this.applyQuaternion(quaternion.setFromEuler(euler)));
  }
  applyAxisAngle(axis, angle) {
    let quaternion = this.Q1 || new Quaternion();
    return ((this.Q1 = quaternion), this.applyQuaternion(quaternion.setFromAxisAngle(axis, angle)));
  }
  applyMatrix3(m) {
    let x = this._x,
      y = this._y,
      z = this._z,
      e = m.elements;
    return (
      (this._x = e[0] * x + e[3] * y + e[6] * z),
      (this._y = e[1] * x + e[4] * y + e[7] * z),
      (this._z = e[2] * x + e[5] * y + e[8] * z),
      this.onChangeCallback(),
      this
    );
  }
  applyMatrix4(m) {
    let x = this._x,
      y = this._y,
      z = this._z,
      e = m.elements,
      w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
    return (
      (this._x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w),
      (this._y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w),
      (this._z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w),
      this.onChangeCallback(),
      this
    );
  }
  applyQuaternion(q) {
    let x = this._x,
      y = this._y,
      z = this._z,
      qx = q.x,
      qy = q.y,
      qz = q.z,
      qw = q.w,
      ix = qw * x + qy * z - qz * y,
      iy = qw * y + qz * x - qx * z,
      iz = qw * z + qx * y - qy * x,
      iw = -qx * x - qy * y - qz * z;
    return (
      (this._x = ix * qw + iw * -qx + iy * -qz - iz * -qy),
      (this._y = iy * qw + iw * -qy + iz * -qx - ix * -qz),
      (this._z = iz * qw + iw * -qz + ix * -qy - iy * -qx),
      this.onChangeCallback(),
      this
    );
  }
  project(camera) {
    let matrix = this.M1 || new Matrix4();
    return (
      (this.M1 = matrix),
      matrix.multiplyMatrices(camera.projectionMatrix, matrix.getInverse(camera.matrixWorld)),
      this.applyMatrix4(matrix)
    );
  }
  unproject(camera) {
    let matrix = this.M1 || new Matrix4();
    return (
      (this.M1 = matrix),
      matrix.multiplyMatrices(camera.matrixWorld, matrix.getInverse(camera.projectionMatrix)),
      this.applyMatrix4(matrix)
    );
  }
  transformDirection(m) {
    let x = this._x,
      y = this._y,
      z = this._z,
      e = m.elements;
    return (
      (this._x = e[0] * x + e[4] * y + e[8] * z),
      (this._y = e[1] * x + e[5] * y + e[9] * z),
      (this._z = e[2] * x + e[6] * y + e[10] * z),
      this.onChangeCallback(),
      this.normalize()
    );
  }
  divide(v) {
    return ((this._x /= v.x), (this._y /= v.y), (this._z /= v.z), this.onChangeCallback(), this);
  }
  divideScalar(scalar) {
    return this.multiplyScalar(1 / scalar);
  }
  min(v) {
    return (
      (this._x = Math.min(this._x, v.x)),
      (this._y = Math.min(this._y, v.y)),
      (this._z = Math.min(this._z, v.z)),
      this.onChangeCallback(),
      this
    );
  }
  max(v) {
    return (
      (this._x = Math.max(this._x, v.x)),
      (this._y = Math.max(this._y, v.y)),
      (this._z = Math.max(this._z, v.z)),
      this
    );
  }
  clamp(min, max) {
    return (
      (this._x = Math.max(min.x, Math.min(max.x, this._x))),
      (this._y = Math.max(min.y, Math.min(max.y, this._y))),
      (this._z = Math.max(min.z, Math.min(max.z, this._z))),
      this
    );
  }
  clampScalar(minVal, maxVal) {
    let min = new Vector3(),
      max = new Vector3();
    return (min.set(minVal, minVal, minVal), max.set(maxVal, maxVal, maxVal), this.clamp(min, max));
  }
  clampLength(min, max) {
    let length = this.length();
    return this.divideScalar(length || 1).multiplyScalar(Math.max(min, Math.min(max, length)));
  }
  floor() {
    return (
      (this._x = Math.floor(this._x)),
      (this._y = Math.floor(this._y)),
      (this._z = Math.floor(this._z)),
      this.onChangeCallback(),
      this
    );
  }
  ceil() {
    return (
      (this._x = Math.ceil(this._x)),
      (this._y = Math.ceil(this._y)),
      (this._z = Math.ceil(this._z)),
      this.onChangeCallback(),
      this
    );
  }
  round() {
    return (
      (this._x = Math.round(this._x)),
      (this._y = Math.round(this._y)),
      (this._z = Math.round(this._z)),
      this.onChangeCallback(),
      this
    );
  }
  roundToZero() {
    return (
      (this._x = this._x < 0 ? Math.ceil(this._x) : Math.floor(this._x)),
      (this._y = this._y < 0 ? Math.ceil(this._y) : Math.floor(this._y)),
      (this._z = this._z < 0 ? Math.ceil(this._z) : Math.floor(this._z)),
      this.onChangeCallback(),
      this
    );
  }
  negate() {
    return (
      (this._x = -this._x),
      (this._y = -this._y),
      (this._z = -this._z),
      this.onChangeCallback(),
      this
    );
  }
  dot(v) {
    return this._x * v.x + this._y * v.y + this._z * v.z;
  }
  lengthSq() {
    return this._x * this._x + this._y * this._y + this._z * this._z;
  }
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z);
  }
  manhattanLength() {
    return Math.abs(this._x) + Math.abs(this._y) + Math.abs(this._z);
  }
  normalize() {
    return (this.onChangeCallback(), this.divideScalar(this.length() || 1));
  }
  setLength(length) {
    return (this.onChangeCallback(), this.normalize().multiplyScalar(length));
  }
  lerp(v, alpha, hz) {
    return (
      (this._x = Math.lerp(v.x, this._x, alpha, hz)),
      (this._y = Math.lerp(v.y, this._y, alpha, hz)),
      (this._z = Math.lerp(v.z, this._z, alpha, hz)),
      this.onChangeCallback(),
      this
    );
  }
  lerpVectors(v1, v2, alpha) {
    return (this.onChangeCallback(), this.subVectors(v2, v1).multiplyScalar(alpha).add(v1));
  }
  cross(v) {
    return this.crossVectors(this, v);
  }
  crossVectors(a, b) {
    let ax = a.x,
      ay = a.y,
      az = a.z,
      bx = b.x,
      by = b.y,
      bz = b.z;
    return (
      (this._x = ay * bz - az * by),
      (this._y = az * bx - ax * bz),
      (this._z = ax * by - ay * bx),
      this.onChangeCallback(),
      this
    );
  }
  projectOnVector(vector) {
    let scalar = vector.dot(this) / vector.lengthSq();
    return this.copy(vector).multiplyScalar(scalar);
  }
  projectOnPlane(planeNormal) {
    let v1 = this.V1 || new Vector3();
    return (
      (this.V1 = v1),
      this.onChangeCallback(),
      v1.copy(this).projectOnVector(planeNormal),
      this.sub(v1)
    );
  }
  reflect(normal) {
    let v1 = this.V1 || new Vector3();
    return (
      (this.V1 = v1),
      this.onChangeCallback(),
      this.sub(v1.copy(normal).multiplyScalar(2 * this.dot(normal)))
    );
  }
  angleTo(v) {
    let theta = this.dot(v) / Math.sqrt(this.lengthSq() * v.lengthSq());
    return Math.acos(Math.clamp(theta, -1, 1));
  }
  distanceTo(v) {
    return Math.sqrt(this.distanceToSquared(v));
  }
  distanceToSquared(v) {
    let dx = this._x - v.x,
      dy = this._y - v.y,
      dz = this._z - v.z;
    return dx * dx + dy * dy + dz * dz;
  }
  manhattanDistanceTo(v) {
    return Math.abs(this._x - v.x) + Math.abs(this._y - v.y) + Math.abs(this._z - v.z);
  }
  setFromSpherical(s) {
    let sinPhiRadius = Math.sin(s.phi) * s.radius;
    return (
      (this._x = sinPhiRadius * Math.sin(s.theta)),
      (this._y = Math.cos(s.phi) * s.radius),
      (this._z = sinPhiRadius * Math.cos(s.theta)),
      this.onChangeCallback(),
      this
    );
  }
  setFromCylindrical(c) {
    return (
      (this._x = c.radius * Math.sin(c.theta)),
      (this._y = c.y),
      (this._z = c.radius * Math.cos(c.theta)),
      this.onChangeCallback(),
      this
    );
  }
  setFromMatrixPosition(m) {
    let e = m.elements;
    return ((this._x = e[12]), (this._y = e[13]), (this._z = e[14]), this.onChangeCallback(), this);
  }
  setFromMatrixScale(m) {
    let sx = this.setFromMatrixColumn(m, 0).length(),
      sy = this.setFromMatrixColumn(m, 1).length(),
      sz = this.setFromMatrixColumn(m, 2).length();
    return (this.onChangeCallback(), (this._x = sx), (this._y = sy), (this._z = sz), this);
  }
  setFromMatrixColumn(m, index) {
    return (this.onChangeCallback(), this.fromArray(m.elements, 4 * index));
  }
  equals(v) {
    return v.x === this._x && v.y === this._y && v.z === this._z;
  }
  fromArray(array, offset) {
    return (
      void 0 === offset && (offset = 0),
      (this._x = Number(array[offset])),
      (this._y = Number(array[offset + 1])),
      (this._z = Number(array[offset + 2])),
      this.onChangeCallback(),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = Number(this._x)),
      (array[offset + 1] = Number(this._y)),
      (array[offset + 2] = Number(this._z)),
      array
    );
  }
  fromBufferAttribute(attribute, index) {
    ((this._x = attribute.array[3 * index + 0]),
      (this._y = attribute.array[3 * index + 1]),
      (this._z = attribute.array[3 * index + 2]),
      this.onChangeCallback());
  }
  onChange(callback) {
    this.onChangeCallback = callback;
  }
  onChangeCallback() {}
}
class Vector4 {
  constructor(x = 0, y = 0, z = 0, w = 0) {
    ((this.x = x), (this.y = y), (this.z = z), (this.w = w));
  }
  multiplyScalar(s) {
    return ((this.x *= s), (this.y *= s), (this.z *= s), (this.w *= s), this);
  }
  set(x, y, z, w) {
    return ((this.x = x), (this.y = y), (this.z = z), (this.w = w), this);
  }
  copy(v) {
    return ((this.x = v.x), (this.y = v.y), (this.z = v.z), (this.w = v.w), this);
  }
  dot(v) {
    return this.x * v.x + this.y * v.y + this.z * v.z + this.w * v.w;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
  }
  equals(v) {
    return v.x === this.x && v.y === this.y && v.z === this.z && v.w === this.w;
  }
  lerp(v, alpha, hz) {
    return (
      (this.x = Math.lerp(v.x, this.x, alpha, hz)),
      (this.y = Math.lerp(v.y, this.y, alpha, hz)),
      (this.z = Math.lerp(v.z, this.z, alpha, hz)),
      (this.w = Math.lerp(v.w, this.w, alpha, hz)),
      this
    );
  }
  applyMatrix4(m) {
    let x = this.x,
      y = this.y,
      z = this.z,
      w = this.w,
      e = m.elements;
    return (
      (this.x = e[0] * x + e[4] * y + e[8] * z + e[12] * w),
      (this.y = e[1] * x + e[5] * y + e[9] * z + e[13] * w),
      (this.z = e[2] * x + e[6] * y + e[10] * z + e[14] * w),
      (this.w = e[3] * x + e[7] * y + e[11] * z + e[15] * w),
      this
    );
  }
  toArray(array, offset) {
    return (
      void 0 === array && (array = []),
      void 0 === offset && (offset = 0),
      (array[offset] = this.x),
      (array[offset + 1] = this.y),
      (array[offset + 2] = this.z),
      (array[offset + 3] = this.w),
      array
    );
  }
  fromArray(array, offset) {
    return (
      void 0 === offset && (offset = 0),
      (this.x = Number(array[offset])),
      (this.y = Number(array[offset + 1])),
      (this.z = Number(array[offset + 2])),
      (this.w = Number(array[offset + 3])),
      this
    );
  }
  set width(v) {
    this.z = v;
  }
  set height(v) {
    this.w = v;
  }
  get width() {
    return this.z;
  }
  get height() {
    return this.w;
  }
  clone() {
    return new Vector4(this.x, this.y, this.z, this.w);
  }
}
class Face3 {
  constructor(a, b, c, normal = new Vector3()) {
    ((this.a = a), (this.b = b), (this.c = c), (this.normal = normal));
  }
}
function NoGLPolyfill() {
  ((this.createQuery =
    this.activeTexture =
    this.attachShader =
    this.bindAttribLocation =
    this.bindBuffer =
    this.bindFramebuffer =
    this.bindRenderbuffer =
    this.bindTexture =
    this.blendColor =
    this.blendEquation =
    this.blendEquationSeparate =
    this.blendFunc =
    this.blendFuncSeparate =
    this.bufferData =
    this.bufferSubData =
    this.checkFramebufferStatus =
    this.clear =
    this.clearColor =
    this.clearDepthf =
    this.clearStencil =
    this.colorMask =
    this.compileShader =
    this.compressedTexImage2D =
    this.compressedTexSubImage2D =
    this.copyTexImage2D =
    this.copyTexSubImage2D =
    this.createProgram =
    this.createShader =
    this.cullFace =
    this.deleteBuffers =
    this.deleteFramebuffers =
    this.deleteProgram =
    this.deleteRenderbuffers =
    this.deleteShader =
    this.deleteTextures =
    this.depthFunc =
    this.depthMask =
    this.depthRangef =
    this.detachShader =
    this.disable =
    this.disableVertexAttribArray =
    this.drawArrays =
    this.drawElements =
    this.enable =
    this.enableVertexAttribArray =
    this.finish =
    this.flush =
    this.framebufferRenderbuffer =
    this.framebufferTexture2D =
    this.frontFace =
    this.generateMipmap =
    this.getActiveAttrib =
    this.getActiveUniform =
    this.getAttachedShaders =
    this.getAttribLocation =
    this.getBooleanv =
    this.getBufferParameteriv =
    this.getError =
    this.getFloatv =
    this.getFramebufferAttachmentParameteriv =
    this.getIntegerv =
    this.getProgramiv =
    this.getProgramInfoLog =
    this.getRenderbufferParameteriv =
    this.getShaderiv =
    this.getShaderInfoLog =
    this.getShaderPrecisionFormat =
    this.getShaderSource =
    this.getString =
    this.getTexParameterfv =
    this.getTexParameteriv =
    this.getUniformfv =
    this.getUniformiv =
    this.getUniformLocation =
    this.getVertexAttribfv =
    this.getVertexAttribiv =
    this.getVertexAttribPointerv =
    this.isBuffer =
    this.isEnabled =
    this.isFramebuffer =
    this.isProgram =
    this.isRenderbuffer =
    this.isShader =
    this.isTexture =
    this.lineWidth =
    this.linkProgram =
    this.pixelStorei =
    this.polygonOffset =
    this.readPixels =
    this.releaseShaderCompiler =
    this.renderbufferStorage =
    this.sampleCoverage =
    this.scissor =
    this.shaderBinary =
    this.shaderSource =
    this.stencilFunc =
    this.stencilFuncSeparate =
    this.stencilMask =
    this.stencilMaskSeparate =
    this.stencilOp =
    this.stencilOpSeparate =
    this.texParameterf =
    this.texParameterfv =
    this.texParameteri =
    this.texParameteriv =
    this.texSubImage2D =
    this.uniform1f =
    this.uniform1fv =
    this.uniform1i =
    this.uniform1iv =
    this.uniform2f =
    this.uniform2fv =
    this.uniform2i =
    this.uniform2iv =
    this.uniform3f =
    this.uniform3fv =
    this.uniform3i =
    this.uniform3iv =
    this.uniform4f =
    this.uniform4fv =
    this.uniform4i =
    this.uniform4iv =
    this.uniformMatrix2fv =
    this.uniformMatrix3fv =
    this.uniformMatrix4fv =
    this.useProgram =
    this.validateProgram =
    this.vertexAttrib1f =
    this.vertexAttrib1fv =
    this.vertexAttrib2f =
    this.vertexAttrib2fv =
    this.vertexAttrib3f =
    this.vertexAttrib3fv =
    this.vertexAttrib4f =
    this.vertexAttrib4fv =
    this.vertexAttribPointer =
    this.viewport =
    this.getParameter =
    this.getExtension =
    this.drawElementsInstanced =
    this.drawArraysInstanced =
    this.vertexAttribDivisor =
    this.getUniformBlockIndex =
    this.uniformBlockBinding =
    this.bindBufferBase =
    this.createVertexArray =
    this.bindVertexArray =
    this.deleteVertexArray =
    this.drawBuffers =
    this.blitFramebuffer =
    this.texImage2D =
    this.getContextAttributes =
    this.isContextLost =
    this.clearDepth =
    this.depthRange =
    this.createTexture =
    this.createBuffer =
    this.createFramebuffer =
    this.createRenderbuffer =
    this.deleteTexture =
    this.deleteBuffer =
    this.deleteFramebuffer =
    this.getBufferParameter =
    this.getRenderbufferParameter =
    this.getProgramParameter =
    this.getVertexAttribOffset =
    this.getFramebufferAttachmentParemeter =
    this.getUniform =
    this.getTexParameter =
    this.getShaderParameter =
    this.getSupportedExtensions =
    this.activeTexture =
    this.attachShader =
      (_) => {}),
    (this.getShaderParameter = this.getProgramParameter =
      function () {
        return !0;
      }));
}
(Class(function zUtils3D() {
  function createHelpers() {
    var diff, edge1, edge2, normal, v1, v0;
    ((Ray.prototype.intersectTriangle =
      ((diff = new Vector3()),
      (edge1 = new Vector3()),
      (edge2 = new Vector3()),
      (normal = new Vector3()),
      function intersectTriangle(a, b, c, backfaceCulling, target) {
        (edge1.subVectors(b, a), edge2.subVectors(c, a), normal.crossVectors(edge1, edge2));
        var sign,
          DdN = this.direction.dot(normal);
        if (DdN > 0) {
          if (backfaceCulling) return null;
          sign = 1;
        } else {
          if (!(DdN < 0)) return null;
          ((sign = -1), (DdN = -DdN));
        }
        diff.subVectors(this.origin, a);
        var DdQxE2 = sign * this.direction.dot(edge2.crossVectors(diff, edge2));
        if (DdQxE2 < 0) return null;
        var DdE1xQ = sign * this.direction.dot(edge1.cross(diff));
        if (DdE1xQ < 0) return null;
        if (DdQxE2 + DdE1xQ > DdN) return null;
        var QdN = -sign * diff.dot(normal);
        return QdN < 0 ? null : this.at(QdN / DdN, target);
      })),
      (Mesh.prototype.raycast = (function () {
        let inverseMatrix = new Matrix4(),
          ray = new Ray(),
          sphere = new Sphere(),
          vA = new Vector3(),
          vB = new Vector3(),
          vC = new Vector3(),
          uvA = (new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector2()),
          uvB = new Vector2(),
          uvC = new Vector2(),
          barycoord = new Vector3(),
          intersectionPoint = new Vector3(),
          intersectionPointWorld = new Vector3();
        function checkBufferGeometryIntersection(object, raycaster, ray, position, uv, a, b, c) {
          if (
            (vA.fromBufferAttribute(position, a),
            vB.fromBufferAttribute(position, b),
            vC.fromBufferAttribute(position, c),
            object.raycastLimit)
          ) {
            let { radiusSq: radiusSq, position: position } = object.raycastLimit;
            if (vA.distanceToSquared(position) > radiusSq) return;
          }
          let intersection = (function checkIntersection(
            object,
            shader,
            raycaster,
            ray,
            pA,
            pB,
            pC,
            point,
          ) {
            let intersect;
            if (
              ((intersect =
                shader.side === Shader.BACK_SIDE
                  ? ray.intersectTriangle(pC, pB, pA, !0, point)
                  : ray.intersectTriangle(pA, pB, pC, shader.side !== Shader.DOUBLE_SIDE, point)),
              null === intersect)
            )
              return null;
            (intersectionPointWorld.copy(point),
              intersectionPointWorld.applyMatrix4(object.matrixWorld));
            let distance = raycaster.ray.origin.distanceTo(intersectionPointWorld);
            return distance < raycaster.near || distance > raycaster.far
              ? null
              : { distance: distance, point: intersectionPointWorld.clone(), object: object };
          })(object, object.shader, raycaster, ray, vA, vB, vC, intersectionPoint);
          if (intersection) {
            uv &&
              (uvA.fromBufferAttribute(uv, a),
              uvB.fromBufferAttribute(uv, b),
              uvC.fromBufferAttribute(uv, c),
              (intersection.uv = (function uvIntersection(point, p1, p2, p3, uv1, uv2, uv3) {
                return (
                  Triangle.getBarycoord(point, p1, p2, p3, barycoord),
                  uv1.multiplyScalar(barycoord.x),
                  uv2.multiplyScalar(barycoord.y),
                  uv3.multiplyScalar(barycoord.z),
                  uv1.add(uv2).add(uv3),
                  uv1.clone()
                );
              })(intersectionPoint, vA, vB, vC, uvA, uvB, uvC)));
            let face = new Face3(a, b, c);
            (Triangle.getNormal(vA, vB, vC, face.normal), (intersection.face = face));
          }
          return intersection;
        }
        return function raycast(raycaster, intersects) {
          let intersection,
            a,
            b,
            c,
            geometry = this.geometry,
            shader = this.shader,
            matrixWorld = this.matrixWorld;
          if (void 0 === shader) return;
          if (
            (null === geometry.boundingSphere && geometry.computeBoundingSphere(),
            0 == this.scale.x)
          )
            return;
          if (this.staticRaycast) {
            if (
              (this.raySphere ||
                ((this.raySphere = new Sphere()),
                this.raySphere.copy(geometry.boundingSphere),
                this.raySphere.applyMatrix4(matrixWorld)),
              this.raycastNeedsUpdate &&
                (this.raySphere.copy(geometry.boundingSphere),
                this.raySphere.applyMatrix4(matrixWorld),
                (this.raycastNeedsUpdate = !1)),
              !1 === raycaster.ray.intersectsSphere(this.raySphere))
            )
              return;
          } else if (
            (sphere.copy(geometry.boundingSphere),
            sphere.applyMatrix4(matrixWorld),
            !1 === raycaster.ray.intersectsSphere(sphere))
          )
            return;
          if (
            (inverseMatrix.getInverse(matrixWorld),
            ray.copy(raycaster.ray).applyMatrix4(inverseMatrix),
            null !== geometry.boundingBox && !1 === ray.intersectsBox(geometry.boundingBox))
          )
            return;
          let i,
            l,
            index = geometry.index,
            position = geometry.attributes.position,
            uv = geometry.attributes.uv;
          if (null !== index)
            for (i = 0, l = index.length; i < l; i += 3)
              ((a = index[i]),
                (b = index[i + 1]),
                (c = index[i + 2]),
                (intersection = checkBufferGeometryIntersection(
                  this,
                  raycaster,
                  ray,
                  position,
                  uv,
                  a,
                  b,
                  c,
                )),
                intersection &&
                  ((intersection.faceIndex = Math.floor(i / 3)), intersects.push(intersection)));
          else if (void 0 !== position)
            for (i = 0, l = position.count; i < l; i += 3)
              ((a = i),
                (b = i + 1),
                (c = i + 2),
                (intersection = checkBufferGeometryIntersection(
                  this,
                  raycaster,
                  ray,
                  position,
                  uv,
                  a,
                  b,
                  c,
                )),
                intersection &&
                  ((intersection.faceIndex = Math.floor(i / 3)), intersects.push(intersection)));
        };
      })()),
      (Triangle.prototype.closestPointToPoint = (function () {
        let plane = new Plane(),
          edgeList = [new Line3(), new Line3(), new Line3()],
          projectedPoint = new Vector3(),
          closestPoint = new Vector3();
        return function closestPointToPoint(point, target = new Vector3()) {
          let minDistance = 1 / 0;
          if (
            (plane.setFromCoplanarPoints(this.a, this.b, this.c),
            plane.projectPoint(point, projectedPoint),
            !0 === this.containsPoint(projectedPoint))
          )
            target.copy(projectedPoint);
          else {
            (edgeList[0].set(this.a, this.b),
              edgeList[1].set(this.b, this.c),
              edgeList[2].set(this.c, this.a));
            for (let i = 0; i < edgeList.length; i++) {
              edgeList[i].closestPointToPoint(projectedPoint, !0, closestPoint);
              let distance = projectedPoint.distanceToSquared(closestPoint);
              distance < minDistance && ((minDistance = distance), target.copy(closestPoint));
            }
          }
          return target;
        };
      })()),
      (Points.prototype.raycast = (function () {
        let inverseMatrix = new Matrix4(),
          ray = new Ray(),
          sphere = new Sphere();
        return function raycast(raycaster, intersects) {
          let object = this,
            geometry = this.geometry,
            matrixWorld = this.matrixWorld,
            threshold = raycaster.params.Points.threshold;
          if (
            (null === geometry.boundingSphere && geometry.computeBoundingSphere(),
            sphere.copy(geometry.boundingSphere),
            sphere.applyMatrix4(matrixWorld),
            (sphere.radius += threshold),
            !1 === raycaster.ray.intersectsSphere(sphere))
          )
            return;
          (inverseMatrix.getInverse(matrixWorld),
            ray.copy(raycaster.ray).applyMatrix4(inverseMatrix));
          let localThreshold = threshold / ((this.scale.x + this.scale.y + this.scale.z) / 3),
            localThresholdSq = localThreshold * localThreshold,
            position = new Vector3(),
            intersectPoint = new Vector3();
          function testPoint(point, index) {
            let rayPointDistanceSq = ray.distanceSqToPoint(point);
            if (rayPointDistanceSq < localThresholdSq) {
              (ray.closestPointToPoint(point, intersectPoint),
                intersectPoint.applyMatrix4(matrixWorld));
              let distance = raycaster.ray.origin.distanceTo(intersectPoint);
              if (distance < raycaster.near || distance > raycaster.far) return;
              intersects.push({
                distance: distance,
                distanceToRay: Math.sqrt(rayPointDistanceSq),
                point: intersectPoint.clone(),
                index: index,
                face: null,
                object: object,
              });
            }
          }
          let index = geometry.index,
            positions = geometry.attributes.position.array;
          if (null !== index) {
            let indices = index.array;
            for (let i = 0, il = indices.length; i < il; i++) {
              let a = indices[i];
              (position.fromArray(positions, 3 * a), testPoint(position, a));
            }
          } else
            for (let i = 0, l = positions.length / 3; i < l; i++)
              (position.fromArray(positions, 3 * i), testPoint(position, i));
        };
      })()),
      Object.assign(Triangle, {
        getNormal:
          ((v0 = new Vector3()),
          function getNormal(a, b, c, target = new Vector3()) {
            (target.subVectors(c, b), v0.subVectors(a, b), target.cross(v0));
            var targetLengthSq = target.lengthSq();
            return targetLengthSq > 0
              ? target.multiplyScalar(1 / Math.sqrt(targetLengthSq))
              : target.set(0, 0, 0);
          }),
        getBarycoord: (function () {
          var v0 = new Vector3(),
            v1 = new Vector3(),
            v2 = new Vector3();
          return function getBarycoord(point, a, b, c, target = new Vector3()) {
            (v0.subVectors(c, a), v1.subVectors(b, a), v2.subVectors(point, a));
            var dot00 = v0.dot(v0),
              dot01 = v0.dot(v1),
              dot02 = v0.dot(v2),
              dot11 = v1.dot(v1),
              dot12 = v1.dot(v2),
              denom = dot00 * dot11 - dot01 * dot01;
            if (0 === denom) return target.set(-2, -1, -1);
            var invDenom = 1 / denom,
              u = (dot11 * dot02 - dot01 * dot12) * invDenom,
              v = (dot00 * dot12 - dot01 * dot02) * invDenom;
            return target.set(1 - u - v, v, u);
          };
        })(),
        getUV: (function () {
          let _v3 = new Vector3();
          return function getUV(point, p1, p2, p3, uv1, uv2, uv3, target) {
            return (
              this.getBarycoord(point, p1, p2, p3, _v3),
              target.set(0, 0),
              target.addScaledVector(uv1, _v3.x),
              target.addScaledVector(uv2, _v3.y),
              target.addScaledVector(uv3, _v3.z),
              target
            );
          };
        })(),
        containsPoint:
          ((v1 = new Vector3()),
          function containsPoint(point, a, b, c) {
            return (
              Triangle.getBarycoord(point, a, b, c, v1),
              v1.x >= 0 && v1.y >= 0 && v1.x + v1.y <= 1
            );
          }),
      }));
  }
  ((Math.euclideanModulo = function (n, m) {
    return ((n % m) + m) % m;
  }),
    (Math.isPowerOf2 = function (w, h) {
      let test = (value) => 0 == (value & (value - 1));
      return test(w) && test(h);
    }),
    (Math.floorPowerOf2 = function (value) {
      return Math.pow(2, Math.floor(Math.log(value) / Math.LN2));
    }),
    (Math.ceilPowerOf2 = function (value) {
      return Math.pow(2, Math.ceil(Math.log(value) / Math.LN2));
    }),
    (this.LOCAL = window.Hydra && Hydra.LOCAL),
    (Geometry.createAttributes = function (geom) {
      let attributes = {},
        handler = {
          set(target, property, value) {
            ((target[property] = value),
              (geom._attributeKeys.length = 0),
              (geom._attributeValues.length = 0));
            for (let key in attributes)
              (geom._attributeKeys.push(key), geom._attributeValues.push(attributes[key]));
            return !0;
          },
        };
      return (
        (geom._attributeKeys = []),
        (geom._attributeValues = []),
        new Proxy(attributes, handler)
      );
    }),
    (Geometry.TYPED_ARRAYS = {
      Int8Array: Int8Array,
      Uint8Array: Uint8Array,
      Uint8ClampedArray: Uint8ClampedArray,
      Int16Array: Int16Array,
      Uint16Array: Uint16Array,
      Int32Array: Int32Array,
      Uint32Array: Uint32Array,
      Float32Array: Float32Array,
      Float64Array: Float64Array,
    }),
    (Geometry.arrayNeedsUint32 = function (array) {
      for (let i = array.length - 1; i >= 0; --i) if (array[i] > 65535) return !0;
      return !1;
    }),
    (Geometry.TYPES = {
      SphereGeometry: SphereGeometry,
      IcosahedronGeometry: IcosahedronGeometry,
      BoxGeometry: BoxGeometry,
      PlaneGeometry: PlaneGeometry,
      CylinderGeometry: CylinderGeometry,
    }),
    (Matrix4.prototype.isMatrix4 = !0),
    (Matrix3.prototype.isMatrix3 = !0),
    (Vector3.prototype.isVector3 = !0),
    (Vector3D.prototype.isVector3 = !0),
    (Vector2.prototype.isVector2 = !0),
    (CameraBase3D.prototype.isCamera = !0),
    (PerspectiveCamera.prototype.isPerspective = !0),
    (Scene.FRONT_TO_BACK = "sort_front_to_back"),
    (Scene.FRONT_TO_BACK_BOUNDING = "sort_front_to_back_bounding"),
    window.THREAD &&
      (Shader = {
        FRONT_SIDE: "shader_front_side",
        BACK_SIDE: "shader_back_side",
        DOUBLE_SIDE: "shader_double_side",
      }),
    window.MatrixWasm ? MatrixWasm.ready().then(createHelpers) : createHelpers());
}, "static"),
