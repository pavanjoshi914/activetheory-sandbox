  Class(function GLUICornerPin($obj) {
    Inherit(this, Component);
    const _this = this;
    var _geom, _vertices, _last;
    function loop() {
      ((_vertices[0] = _this.tl.x),
        (_vertices[1] = -_this.tl.y),
        (_vertices[3] = _vertices[9] = _this.bl.x),
        (_vertices[4] = _vertices[10] = -_this.bl.y),
        (_vertices[6] = _vertices[15] = _this.tr.x),
        (_vertices[7] = _vertices[16] = -_this.tr.y),
        (_vertices[12] = _this.br.x),
        (_vertices[13] = -_this.br.y),
        (function dirty() {
          let a = _vertices,
            b = _last;
          for (let i = a.length - 1; i > -1; i--) if (a[i] != b[i]) return !0;
          return !1;
        })() && (_geom.attributes.position.needsUpdate = !0),
        _last.set(_vertices));
    }
    ((this.tl = new Vector2(0, 0)),
      (this.tr = new Vector2($obj.width, 0)),
      (this.bl = new Vector2(0, $obj.height)),
      (this.br = new Vector2($obj.width, $obj.height)),
      (function initGeometry() {
        ((_geom = $obj.mesh.geometry.toNonIndexed()),
          $obj.useGeometry(_geom),
          $obj.mesh.scale.set(1, 1, 1),
          (_vertices = _geom.attributes.position.array),
          (_last = new Float32Array(_vertices)));
      })(),
      _this.startRender(loop),
      (this.update = function () {
        (this.tl.set(0, 0),
          this.tr.set($obj.width, 0),
          this.bl.set(0, $obj.height),
          this.br.set($obj.width, $obj.height));
      }),
      (this.tween = function (type, val, time, ease, delay) {
        return (
          (val = val instanceof Vector2 ? val : new Vector2(val.x, val.y)),
          tween(_this[type], val, time, ease, delay)
        );
      }));
  }));
class GLUIObject {
  constructor(width, height, map, customCompile) {
    let shader = (this.textureShader = new Shader("GLUIObject", {
      tMap: { value: null },
      uAlpha: { type: "f", value: 1 },
      transparent: !0,
      depthTest: !1,
      customCompile: customCompile,
    }));
    ((shader.persists = !0),
      map || (shader.visible = !1),
      (this.usingMap = null != map && "empty" != map && "" != map),
      (this.tMap = shader.uniforms.tMap),
      (this.group = new Group()),
      (this.alpha = 1),
      (this._x = 0),
      (this._y = 0),
      (this._z = 0),
      (this._scaleX = 1),
      (this._scaleY = 1),
      (this._scale = 1),
      (this._rotation = 0),
      (this.multiTween = !0),
      (this.children = []),
      (this.dimensions = new Vector3(width, height, 1)),
      (this._shader = shader),
      (this.mesh = new Mesh(GLUIObject.getGeometry("2d"), shader)),
      (this.mesh.glui = this),
      this.group.add(this.mesh),
      (shader.mesh = this.mesh),
      window.GLSEO && GLSEO.objectNode(this),
      this.bg(
        "string" == typeof map
          ? map.includes(["#", "0x"])
            ? map
            : "empty" === map || "" === map
              ? null
              : Utils3D.getTexture(map, { premultiplyAlpha: !1 })
          : map,
      ));
    const _this = this;
    ((this.mesh.onBeforeRender = (_) => {
      if (!_this.mesh.determineVisible() && _this.firstRender) return;
      let alpha = _this.getAlpha();
      if (
        (_this.mesh.shader.uniforms.uAlpha && (_this.mesh.shader.uniforms.uAlpha.value = alpha),
        _this.usingMap)
      )
        if (alpha < 0.001) {
          if (
            ((_this.mesh.neverRender = !0),
            (_this.mesh.shader.visible = !1),
            !_this.isDirty && _this.firstRender)
          )
            return;
        } else ((_this.mesh.neverRender = !1), (_this.mesh.shader.visible = !0));
      if (!_this.isDirty && _this.firstRender) return;
      (RenderStats.active &&
        RenderStats.update(
          "GLUIObject",
          1,
          _this.mesh.shader.vsName + "|" + _this.mesh.shader.fsName,
          _this.mesh,
        ),
        (_this.group.position.x = _this._x),
        (_this.group.position.y = _this._3d ? _this._y : -_this._y),
        (_this.group.position.z = _this._z),
        1 != _this.scale &&
          ((_this.group.position.x += (_this.dimensions.x - _this.dimensions.x * _this.scale) / 2),
          (_this.group.position.y -= (_this.dimensions.y - _this.dimensions.y * _this.scale) / 2)));
      _this.mesh.shader;
      if (_this.calcMask) {
        let v = _this.isMasked;
        (v.copy(v.origin), _this.group.localToWorld(v), (v.z = v.width), (v.w = v.height));
      }
      (map
        ? _this.corners ||
          (_this.mesh.scale.set(1, 1, 1).multiply(_this.dimensions),
          (_this.group.scale.x = _this._scaleX * _this._scale),
          (_this.group.scale.y = _this._scaleY * _this._scale))
        : _this.group.scale.set(_this._scaleX * _this._scale, _this._scaleY * _this._scale, 1),
        _this._3d
          ? _this.anchor && _this.anchor._parent
            ? (_this.anchor.position.copy(_this.group.position),
              _this.anchor.scale.copy(_this.group.scale),
              _this.anchor.quaternion.setFromEuler(_this._rotation),
              (_this.anchor.isDirty = !0))
            : (_this.group.quaternion.setFromEuler(_this._rotation), (_this.group.matrixDirty = !0))
          : (_this.group.rotation.z = Math.radians(_this._rotation)),
        _this.firstRender ||
          (_this.group.updateMatrixWorld(!0),
          (_this.firstRender = !0),
          _this.onMountedHook && _this.onMountedHook()),
        (_this.isDirty = !1));
    }),
      (_this.isDirty = !0));
  }
  get width() {
    return this.dimensions.x;
  }
  set width(w) {
    let dirty = Math.abs(this.dimensions.x - w) > Base3D.DIRTY_EPSILON;
    ((this.dimensions.x = w),
      dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get height() {
    return this.dimensions.y;
  }
  set height(h) {
    let dirty = Math.abs(this.dimensions.y - h) > Base3D.DIRTY_EPSILON;
    ((this.dimensions.y = h),
      dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get x() {
    return this._x;
  }
  set x(v) {
    let dirty = Math.abs(this._x - v) > Base3D.DIRTY_EPSILON;
    ((this._x = v), dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get y() {
    return this._y;
  }
  set y(v) {
    let dirty = Math.abs(this._y - v) > Base3D.DIRTY_EPSILON;
    ((this._y = v), dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get z() {
    return this._z;
  }
  set z(v) {
    let dirty = Math.abs(this._z - v) > Base3D.DIRTY_EPSILON;
    ((this._z = v), dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get scale() {
    return this._scale;
  }
  set scale(v) {
    let dirty = Math.abs(this._scale - v) > Base3D.DIRTY_EPSILON;
    ((this._scale = v),
      dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get scaleX() {
    return this._scaleX;
  }
  set scaleX(v) {
    let dirty = Math.abs(this._scaleX - v) > Base3D.DIRTY_EPSILON;
    ((this._scaleX = v),
      dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get scaleY() {
    return this._scaleY;
  }
  set scaleY(v) {
    let dirty = Math.abs(this._scaleY - v) > Base3D.DIRTY_EPSILON;
    ((this._scaleY = v),
      dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  get rotation() {
    return this._rotation;
  }
  set rotation(v) {
    let dirty = Math.abs(this._rotation - v) > Base3D.DIRTY_EPSILON;
    ((this._rotation = v),
      dirty && ((this.isDirty = !0), this.__internalDirty && this.__internalDirty()));
  }
  style(props) {
    for (let prop in props) void 0 !== this[prop] && (this[prop] = props[prop]);
    return this;
  }
  size(w, h) {
    return ((this.width = w), (this.height = h), this.corners && this.corners.update(), this);
  }
  add($obj) {
    return (
      $obj?.parent?.children?.remove($obj),
      ($obj.parent = this),
      this.group.add($obj.group),
      this.children.push($obj),
      this.isMasked && $obj.mask(this.isMasked, this.maskShader),
      this._3d && !$obj._3d && $obj.enable3D(),
      this.deferred &&
        ($obj.deferRender(!0), $obj.anchor && this.anchor && this.anchor.add($obj.anchor)),
      this
    );
  }
  interact(over, click, camera = World.CAMERA, url, label, options) {
    "string" == typeof camera &&
      ((options = label), (label = url), (url = camera), (camera = World.CAMERA));
    const bubble = (e, fn) => {
      e.stopPropagation = function () {
        e._stopProp = !0;
      };
      let parent = this._parent;
      for (; parent;) {
        if (e._stopProp) return;
        (parent[fn]?.(e), (parent = parent.parent));
      }
    };
    if (
      ((this._onOver = (e) => {
        (bubble(e, "_onChildHover"), over(e));
      }),
      (this._onClick = (e) => {
        (bubble(e, "_onChildClick"), click(e));
      }),
      (this._interactCamera = camera),
      over ? this.interaction.add(this, camera) : this.interaction.remove(this, camera),
      "string" == typeof url && "string" == typeof label)
    ) {
      const _this = this;
      defer((_) => {
        (!_this.seo && window.GLSEO && GLSEO.objectNode(_this),
          _this.seo && _this.seo.aLink && _this.seo.aLink(url, label, options));
      });
    }
    return this;
  }
  clearInteract() {
    return (
      this._onOver &&
        (this.interaction.remove(this, this._interactCamera),
        (this._onClick = GLUIObject.noop),
        (this._onOver = GLUIObject.noop)),
      this.seo && this.seo.unlink(),
      this
    );
  }
  remove(param) {
    (param &&
      console.warn("GLUIObject.remove removes ITSELF from its parent. use removeChild instead"),
      this.children.slice().forEach((child) => {
        child.remove ? child.remove() : child.destroy && child.destroy();
      }),
      this.clearInteract(),
      this.parent &&
        (this.parent.children ? this.parent.children?.remove(this) : GLUI.Stage.remove(this)),
      this.mesh._parent
        ? this.group._parent?.remove(this.group)
        : this._3d
          ? GLUI.Scene.remove(this)
          : GLUI.Stage.remove(this));
    let textureShader = this.textureShader;
    for (let key in textureShader.uniforms) {
      let uniform = textureShader.uniforms[key];
      uniform && uniform.value && uniform.value.destroy && uniform.value.destroy();
    }
  }
  create(width, height, map, customCompile) {
    let $obj = $gl(width, height, map, customCompile);
    return (this.add($obj), this._3d && $obj.enable3D(), $obj);
  }
  removeChild(obj) {
    return (this.group.remove(obj.group), this);
  }
  tween(obj, time, ease, delay) {
    return tween(this, obj, time, ease, delay);
  }
  enable3D(style2d) {
    ((this._3d = !0),
      (this.mesh.geometry = GLUIObject.getGeometry(style2d ? "2d" : "3d")),
      (this.mesh.shader.depthTest = !0),
      (this._rotation = new Euler()),
      this.anchor || (this.anchor = new Group()),
      (this.anchor.onMatrixDirty = (_) => {
        _this.isDirty = !0;
      }));
    const _this = this;
    return (
      _this._rotation.onChange((_) => {
        _this.isDirty = !0;
      }),
      this
    );
  }
  loaded() {
    return !0;
  }
  setZ(z) {
    return ((this.mesh.renderOrder = z), this);
  }
  bg(path) {
    if (void 0 !== path)
      return (
        "string" == typeof path
          ? path.length <= 10 && (path.startsWith("0x") || path.startsWith("#"))
            ? (this.colorShader ||
                (this.colorShader = new Shader("GLUIColor", {
                  transparent: !0,
                  uAlpha: { type: "f", value: 1 },
                  uColor: { value: new Color(path) },
                })),
              this.colorShader.set("uColor", new Color(path)),
              this._shader.uniforms.uColor || this.useShader(this.colorShader))
            : ((this.textureShader.uniforms.tMap.value = Utils3D.getTexture(path, {
                premultiplyAlpha: !1,
              })),
              this._shader.uniforms.tMap || this.useShader(this.textureShader))
          : (this._shader.uniforms.tMap || this.useShader(this.textureShader),
            (this._shader.uniforms.tMap.value = path)),
        this
      );
  }
  show() {
    return (
      (this.group.matrixDirty = !0),
      (this.mesh.matrixDirty = !0),
      (this.group.visible = !0),
      this.anchor && (this.anchor.visible = !0),
      this
    );
  }
  hide() {
    return ((this.group.visible = !1), this.anchor && (this.anchor.visible = !1), this);
  }
  useShader(shader) {
    return (
      shader &&
        (shader != this.textureShader &&
          shader != this.colorShader &&
          ((shader.uniforms.tMap = this.mesh.shader.uniforms.tMap),
          (shader.uniforms.uAlpha = this.mesh.shader.uniforms.uAlpha)),
        this._3d || (shader.depthTest = !1),
        (shader.transparent = !0)),
      (this._shader = shader),
      (this.mesh.shader = shader || this._shader),
      (shader.mesh = this.mesh),
      this
    );
  }
  depthTest(bool) {
    this.mesh.shader.depthTest = bool;
  }
  childInteract(hover, click) {
    ((this._onChildHover = hover), (this._onChildClick = click));
  }
  useGeometry(geom) {
    return ((this.mesh.geometry = geom), this);
  }
  updateMap(src) {
    this._shader.uniforms.tMap.value = "string" == typeof src ? Utils3D.getTexture(src) : src;
  }
  async mask(obj, shader) {
    await defer();
    let dimensions = {},
      p = this._parent;
    for (; p;)
      (p.stageLayoutCapture &&
        ((dimensions.width = p.stageLayoutCapture.width),
        (dimensions.height = p.stageLayoutCapture.height)),
        (p = p._parent));
    (dimensions.width || ((dimensions.width = Stage.width), (dimensions.height = Stage.height)),
      obj.group.updateMatrixWorld(!0),
      obj.mesh.onBeforeRender());
    let box = new Box3().setFromObject(obj.mesh),
      minX = box.min.x / dimensions.width,
      minY = box.max.y / dimensions.height,
      maxX = box.max.x / dimensions.width,
      maxY = -box.min.y / dimensions.height;
    (this.shader &&
      (this.useShader(shader),
      this.shader.addUniforms({ uMaskValues: { value: new Vector4(minX, minY, maxX, maxY) } })),
      obj.hide(),
      this.group.traverse((o) => {
        o.glui && o.glui != this && o.glui.mask(obj, shader);
      }));
  }
  deferRender(parent) {
    ((this.deferred = !0), parent || ((this.anchor = new Group()), GLUI.Scene.addDeferred(this)));
  }
  clearTween() {
    return (
      this._mathTweens &&
        this._mathTweens.forEach((t) => {
          t.tween.stop();
        }),
      this
    );
  }
  createCorners() {
    this.corners = new GLUICornerPin(this);
  }
  getAlpha() {
    if (this._gluiParent) {
      let alpha = this._gluiParent.getAlpha();
      return ((this.alpha = alpha), alpha);
    }
    let alpha = this.alpha,
      $parent = this.parent;
    for (; $parent;) ((alpha *= $parent.alpha), ($parent = $parent.parent));
    return alpha;
  }
  get shader() {
    return this._shader;
  }
  _divFocus() {
    (this._onOver && this._onOver({ action: "over", object: this }),
      this.onDivFocus && this.onDivFocus());
  }
  _divBlur() {
    (this._onOver && this._onOver({ action: "out", object: this }),
      this.onDivBlur && this.onDivBlur());
  }
  _divSelect() {
    (this._onClick && this._onClick({ action: "click", object: this }),
      this.onDivSelect && this.onDivSelect());
  }
  get _parent() {
    return this.parent;
  }
  get interaction() {
    return (this._3d ? GLUI.Scene : GLUI.Stage).interaction;
  }
  forceUpdate() {
    ((this.firstRender = !1), this.mesh.onBeforeRender());
  }
}
!(function () {
  var _geom2d, _geom3d;
  ((GLUIObject.getGeometry = function (type) {
    return "2d" == type
      ? (_geom2d ||
          (_geom2d = new PlaneGeometry(1, 1)).applyMatrix(
            new Matrix4().makeTranslation(0.5, -0.5, 0),
          ),
        _geom2d)
      : (_geom3d || (_geom3d = World.PLANE), _geom3d);
  }),
    (GLUIObject.clear = function () {
      _geom2d = _geom3d = null;
    }),
    (GLUIObject.noop = (_) => {}));
})();
class GLUIText {
  constructor(text, fontName, fontSize, options = {}, customCompile) {
    ((options.font = fontName || options.font),
      (options.text = text),
      (options.seoText = options.seoText ?? text),
      (options.width = options.width),
      (options.align = options.align || "left"),
      (options.size = fontSize || options.size),
      (options.lineHeight = options.lineHeight),
      (options.letterSpacing = options.letterSpacing),
      (options.wordSpacing = options.wordSpacing),
      (options.wordBreak = options.wordBreak),
      (options.langBreak = options.langBreak),
      (options.indent = options.indent),
      (options.color = new Color(options.color)),
      (options.customCompile = customCompile),
      (this.text = new GLText(options)),
      (this.group = new Group()),
      (this.group.asyncPromise = this.text.text.fontLoaded),
      (this.alpha = 1),
      (this._x = 0),
      (this._y = 0),
      (this._z = 0),
      (this._scaleX = 1),
      (this._scaleY = 1),
      (this._scale = 1),
      (this._rotation = 0),
      (this.multiTween = !0));
    const _this = this;
    (text &&
      defer((_) => {
        !_this.seo &&
          options.seoText &&
          _this.seoText(options.seoText, this._seoSortOrder ?? options.seoSortOrder);
      }),
      this.text.ready().then((_) => {
        let mesh = _this.text.mesh;
        ((mesh.glui = _this),
          (mesh.shader.visible = !1),
          (_this.mesh = mesh),
          _this.group.add(mesh),
          _this._3d && !_this._style2d && _this.text.centerY(),
          _this._3d || (_this.text.mesh.shader.depthTest = !1),
          (mesh.shader.mesh = mesh),
          (mesh.onBeforeRender = (_) => {
            if (!mesh.determineVisible() && _this.firstRender) return;
            let alpha = _this.getAlpha();
            if (
              (mesh.shader.uniforms.uAlpha && (mesh.shader.uniforms.uAlpha.value = alpha),
              alpha < 0.001)
            ) {
              if (
                ((mesh.shader.visible = !1),
                (mesh.neverRender = !0),
                !_this.isDirty && _this.firstRender)
              )
                return;
            } else ((mesh.neverRender = !1), (mesh.shader.visible = !0));
            (!_this.isDirty && _this.firstRender) ||
              (RenderStats.active &&
                RenderStats.update(
                  "GLUIText",
                  1,
                  mesh.shader.vsName + "|" + mesh.shader.fsName,
                  mesh,
                ),
              (_this.group.position.x = _this._x),
              (_this.group.position.y = _this._3d ? _this._y : -_this._y),
              (_this.group.position.z = _this._z),
              _this.group.scale.set(_this._scaleX * _this._scale, _this._scaleY * _this._scale, 1),
              _this._3d
                ? _this.anchor && _this.anchor._parent
                  ? (_this.anchor.position.copy(_this.group.position),
                    _this.anchor.scale.copy(_this.group.scale),
                    _this.anchor.quaternion.setFromEuler(_this._rotation))
                  : _this.group.quaternion.setFromEuler(_this._rotation)
                : (_this.group.rotation.z = Math.radians(_this._rotation)),
              _this.firstRender ||
                (_this.group.updateMatrixWorld(!0),
                (_this.firstRender = !0),
                (mesh.shader.visible = !0)),
              _this.onInternalUpdate && _this.onInternalUpdate(),
              (_this.isDirty = !1));
          }));
      }));
  }
  get x() {
    return this._x;
  }
  set x(v) {
    (Math.abs(this._x - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0), (this._x = v));
  }
  get y() {
    return this._y;
  }
  set y(v) {
    (Math.abs(this._y - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0), (this._y = v));
  }
  get z() {
    return this._z;
  }
  set z(v) {
    (Math.abs(this._z - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0), (this._z = v));
  }
  get scale() {
    return this._scale;
  }
  set scale(v) {
    (Math.abs(this._scale - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0), (this._scale = v));
  }
  get scaleX() {
    return this._scaleX;
  }
  set scaleX(v) {
    (Math.abs(this._scaleX - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0), (this._scaleX = v));
  }
  get scaleY() {
    return this._scaleY;
  }
  set scaleY(v) {
    (Math.abs(this._scaleY - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0), (this._scaleY = v));
  }
  get rotation() {
    return this._rotation;
  }
  set rotation(v) {
    (Math.abs(this._rotation - v) > Base3D.DIRTY_EPSILON && (this.isDirty = !0),
      (this._rotation = v));
  }
  get dimensions() {
    return (
      this._dimensions || (this._dimensions = {}),
      this.text &&
        this.text.geometry &&
        !this._dimensions.max &&
        ((this._dimensions = this.text.geometry.boundingBox),
        (this._dimensions.width = Math.abs(this._dimensions.min.x - this._dimensions.max.x)),
        (this._dimensions.height = Math.abs(this._dimensions.min.y - this._dimensions.max.y))),
      this._dimensions
    );
  }
  interact(over, click, camera = World.CAMERA, seoLink, options) {
    ("string" == typeof camera &&
      ((options = seoLink), (seoLink = camera), (camera = World.CAMERA)),
      (this._onOver = over),
      (this._onClick = click),
      (this._interactCamera = camera));
    let stage = this._3d ? GLUI.Scene : GLUI.Stage;
    const _this = this;
    return (
      _this.text.ready().then((_) => {
        if (over) {
          if (
            (_this.text.geometry.boundingBox || _this.text.geometry.computeBoundingBox(),
            !_this.hitArea)
          ) {
            let bb = _this.text.geometry.boundingBox,
              shader = Utils3D.getTestShader();
            if (
              ((shader.visible = !1),
              (_this.hitArea = new Mesh(World.PLANE, shader)),
              (_this.hitArea.glui = _this),
              _this.hitArea.scale.set(
                Math.abs(bb.min.x) + Math.abs(bb.max.x),
                Math.abs(bb.min.y) + Math.abs(bb.max.y),
                1,
              ),
              (_this._3d && !_this._style2d) ||
                (_this.hitArea.position.x = (bb.max.x - bb.min.x) / 2),
              (_this.hitArea.position.y = (bb.min.y - bb.max.y) / 2),
              _this._3d)
            )
              switch (_this.text.getData().align) {
                case "center":
                  _this.hitArea.position.x = 0;
                  break;
                case "right":
                  _this.hitArea.position.x = (bb.min.x - bb.max.x) / 2;
              }
            else
              switch (_this.text.getData().align) {
                case "center":
                  _this.hitArea.position.x = 0;
                  break;
                case "right":
                  _this.hitArea.position.x = -(bb.max.x - bb.min.x) / 2;
              }
            _this.text.mesh.add(_this.hitArea);
          }
          stage.interaction.add(_this.hitArea, camera);
        } else stage.interaction.remove(_this.hitArea, camera);
      }),
      defer((_) => {
        seoLink && _this.seo && _this.seo.aLink && _this.seo.aLink(seoLink, options);
      }),
      this
    );
  }
  clearInteract() {
    if (this._onOver) {
      ((this._3d ? GLUI.Scene : GLUI.Stage).interaction.remove(this.hitArea, this._interactCamera),
        (this._onClick = GLUIObject.noop),
        (this._onOver = GLUIObject.noop));
    }
    return this;
  }
  remove(param) {
    param &&
      console.warn("GLUIObject.remove removes ITSELF from its parent. use removeChild instead");
    let stage = this._3d ? GLUI.Scene : GLUI.Stage;
    (this.mesh && this.mesh.parent ? this.group.parent.remove(this.group) : stage.remove(this),
      this.hitArea && stage.interaction.remove(this.hitArea, this._interactCamera),
      this.text && this.text.destroy && this.text.destroy(),
      Utils.nullObject(this.mesh),
      Utils.nullObject(this));
  }
  tween(obj, time, ease, delay) {
    return tween(this, obj, time, ease, delay);
  }
  enable3D(style2d) {
    ((this._3d = !0), (this._style2d = style2d), (this._rotation = new Euler()));
    const _this = this;
    return (
      _this._rotation.onChange((_) => {
        _this.isDirty = !0;
      }),
      _this.text.ready().then((_) => {
        _this.text.mesh.shader.depthTest = !0;
      }),
      this.anchor || (this.anchor = new Group()),
      (this.anchor.onMatrixDirty = (_) => {
        _this.isDirty = !0;
      }),
      (_this.isDirty = !0),
      this
    );
  }
  depthTest(bool) {
    const _this = this;
    return (
      _this.text.ready().then((_) => {
        _this.text.mesh.shader.depthTest = bool;
      }),
      this
    );
  }
  setZ(z) {
    const _this = this;
    return (
      _this.text.ready().then((_) => {
        _this.text.mesh.renderOrder = z;
      }),
      this
    );
  }
  height() {
    return this.mesh ? this.text.height : 0;
  }
  async setText(text, options) {
    if (text && ((text = text.toString()), !1 !== options?.seoText)) {
      let seoText = options?.seoText;
      ((seoText = seoText && "boolean" != typeof seoText ? seoText.toString() : text),
        this.seoText(seoText, options?.seoSortOrder));
    }
    return (
      await this.text.ready(),
      await this.text.setText(text, options),
      (this._dimensions = null),
      this
    );
  }
  seoText(text, sortOrder = this._seoSortOrder) {
    window.GLSEO && (GLSEO.textNode(this, text, sortOrder), delete this._seoSortOrder);
  }
  get seoSortOrder() {
    return this.seo ? this.seo.sortOrder : this._seoSortOrder;
  }
  set seoSortOrder(sortOrder) {
    this.seo ? GLSEO.textNode(this, this.seo.text(), sortOrder) : (this._seoSortOrder = sortOrder);
  }
  getTextString() {
    return this.text.string;
  }
  setColor(color) {
    const _this = this;
    return (_this.text.ready().then((_) => _this.text.setColor(color)), this);
  }
  tweenColor(color, time, ease, delay) {
    const _this = this;
    return (_this.text.ready().then((_) => _this.text.tweenColor(color, time, ease, delay)), this);
  }
  async resize(options) {
    (await this.text.ready(), await this.text.resize(options), (this._dimensions = null));
  }
  show() {
    return (
      this.text.ready().then((_) => {
        ((this.text.mesh.visible = !0), this.text.mesh.updateMatrixWorld(!0));
      }),
      this
    );
  }
  async mask(obj, shader) {
    await defer();
    let dimensions = {},
      p = this._parent;
    for (; p;)
      (p.stageLayoutCapture &&
        ((dimensions.width = p.stageLayoutCapture.width),
        (dimensions.height = p.stageLayoutCapture.height)),
        (p = p._parent));
    (dimensions.width || ((dimensions.width = Stage.width), (dimensions.height = Stage.height)),
      obj.group.updateMatrixWorld(!0),
      obj.mesh.onBeforeRender());
    let box = new Box3().setFromObject(obj.mesh),
      minX = box.min.x / dimensions.width,
      minY = box.max.y / dimensions.height,
      maxX = box.max.x / dimensions.width,
      maxY = -box.min.y / dimensions.height;
    (this.shader &&
      (this.useShader(shader),
      this.shader.addUniforms({ uMaskValues: { value: new Vector4(minX, minY, maxX, maxY) } })),
      obj.hide(),
      this.group.traverse((o) => {
        o.glui && o.glui != this && o.glui.mask(obj, shader);
      }));
  }
  hide() {
    const _this = this;
    return (_this.text.ready().then((_) => (_this.text.mesh.visible = !1)), this);
  }
  loaded() {
    return this.text.ready();
  }
  length() {
    return this.text.charLength;
  }
  deferRender(parent) {
    ((this.deferred = !0),
      parent || (this.anchor || (this.anchor = new Group()), GLUI.Scene.addDeferred(this)));
  }
  getAlpha() {
    if (this._gluiParent) {
      let alpha = this._gluiParent.getAlpha();
      return ((this.alpha = alpha), alpha);
    }
    let alpha = this.alpha,
      $parent = this.parent;
    for (; $parent;) ((alpha *= $parent.alpha), ($parent = $parent.parent));
    return alpha;
  }
  size() {}
  upload() {
    const _this = this;
    return (_this.text.ready().then((_) => _this.text.mesh.upload()), this);
  }
  _divFocus() {
    (this._onOver && this._onOver({ action: "over", object: this }),
      this.onDivFocus && this.onDivFocus());
  }
  _divBlur() {
    (this._onOver && this._onOver({ action: "out", object: this }),
      this.onDivBlur && this.onDivBlur());
  }
  _divSelect() {
    (this._onClick && this._onClick({ action: "click", object: this }),
      this.onDivBlurSelect && this.onDivSelect());
  }
  get _parent() {
    return this.parent;
  }
  async useShader(shader) {
    (await this.text.ready(),
      (shader.uniforms.tMap = this.text.shader.uniforms.tMap),
      (shader.uniforms.uAlpha = this.text.shader.uniforms.uAlpha),
      (shader.uniforms.uColor = this.text.shader.uniforms.uColor),
      (shader.transparent = !0),
      (!this._3d || this._3d || this.parent) && (shader.depthTest = !1),
      (this.text.mesh.shader = shader || this.text.shader),
      (this.text.shader = shader),
      (this.text.mesh.shader.mesh = this.text.mesh));
  }
}
(Class(function GLUIStage() {
  Inherit(this, Component);
  const _this = this;
  var _scene = new Scene(),
    _camera = new OrthographicCamera(1, 1, 1, 1, 0.1, 1);
  function resizeHandler() {
    ((_camera.left = Stage.width / -2),
      (_camera.right = Stage.width / 2),
      (_camera.top = Stage.height / 2),
      (_camera.bottom = Stage.height / -2),
      (_camera.near = 0.01),
      (_camera.far = 1e3),
      _camera.updateProjectionMatrix(),
      (_camera.position.x = Stage.width / 2),
      (_camera.position.y = -Stage.height / 2));
  }
  ((this.interaction = new GLUIStageInteraction2D(_camera, _scene, Stage)),
    (this.alpha = 1),
    (this.scene = _scene),
    (_scene.disableAutoSort = !0),
    (_camera.position.z = 1),
    (function addListeners() {
      _this.events.sub(Events.RESIZE, resizeHandler);
    })(),
    resizeHandler(),
    (this.add = function ($obj) {
      (($obj.parent = _this), _scene.add($obj.group || $obj.mesh));
    }),
    (this.remove = function ($obj) {
      (($obj.parent = null), _scene.remove($obj.group));
    }),
    (this.clear = function () {
      (_scene.traverse((obj) => {
        obj.geometry && obj.shader && obj.destroy();
      }),
        (_scene.children.length = _scene.childrenLength = 0));
    }),
    (this.renderToRT = function (scene, rt) {
      let clearAlpha;
      rt &&
        rt.fxscene &&
        rt.fxscene.clearAlpha > -1 &&
        ((clearAlpha = World.RENDERER.getClearAlpha()), World.RENDERER.setClearAlpha(0));
      let autoClear = World.RENDERER.autoClear;
      ((World.RENDERER.autoClear = !1),
        World.RENDERER.render(scene, _camera, rt),
        (World.RENDERER.autoClear = autoClear),
        clearAlpha && World.RENDERER.setClearAlpha(clearAlpha));
    }),
    this.get("camera", () => _camera),
    (this.resize = resizeHandler),
    (this.render = function loop() {
      if (!_scene.children.length) return;
      let clear = World.RENDERER.autoClear;
      ((World.RENDERER.autoClear = !1),
        World.RENDERER.render(_scene, _camera, null, !0),
        (World.RENDERER.autoClear = clear));
    }),
    (this.renderDirect = (callback) => {
      _scene.children.length &&
        (_scene.traverse((obj) => {
          obj.shader && (obj.shader.depthTest = !1);
        }),
        callback(_scene, _camera));
    }));
}),
