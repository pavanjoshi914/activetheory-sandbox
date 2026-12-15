Class(function Utils3D() {
  const _this = this;
  var _emptyTexture,
    _q,
    _v3,
    _v3b,
    _v3c,
    _m4,
    _v4,
    _supportsKtx1,
    _textures = {},
    _restorable = {},
    _dominantColors = {};
  function getTexture(key, params, loadTexture) {
    if (!Device.graphics.webgl && !window.AURA) {
      let texture = params.isTexture3D ? new Texture3D() : new Texture();
      return (
        (texture.promise = Promise.resolve()),
        (texture.dimensions = params.isTexture3D
          ? { width: 0, height: 0, depth: 0 }
          : { width: 0, height: 0 }),
        texture
      );
    }
    let restorable = _restorable[key];
    if ((restorable && ((restorable = restorable.deref()), delete _restorable[key]), restorable))
      restorable.restore();
    else if (_textures[key]) _textures[key].exists++;
    else {
      let texture = params.isTexture3D ? new Texture3D() : new Texture();
      (params.isCubeLUT && (texture.isCubeLUT = !0),
        (texture.exists = 1),
        (texture.loaded = !1),
        (texture.promise = Promise.create()),
        (texture._destroy = texture.destroy),
        (texture.destroy = function (force) {
          (!force && (texture.forcePersist || --texture.exists > 0)) ||
            ((texture.exists || texture._image || texture._gl || _textures[key]) &&
              (delete _textures[key],
              delete _dominantColors[key],
              RenderCount.remove(
                `tex_${texture?.dimensions?.width}_${texture?.dimensions?.height}`,
              ),
              RenderCount.remove("tex_" + (texture.compressed ? "compressed" : "uncompressed")),
              (_restorable[key] = new WeakRef(this)),
              this._destroy()));
        }),
        (_textures[key] = texture),
        !1 === params.premultiplyAlpha && (texture.premultiplyAlpha = !1),
        _this.onTextureCreated && _this.onTextureCreated(texture));
      let doLoadTexture = async () => {
        try {
          (await loadTexture(texture),
            (texture.loaded = !0),
            (texture.needsReupload = !0),
            RenderCount.add(`tex_${texture.dimensions.width}_${texture.dimensions.height}`),
            RenderCount.add("tex_" + (texture.compressed ? "compressed" : "uncompressed")),
            texture.onload && (texture.onload(), (texture.onload = null)),
            texture.promise.resolve());
        } catch (e) {
          texture.promise.reject(e);
        }
      };
      (doLoadTexture(texture),
        (texture.restore = function () {
          (delete _restorable[key],
            texture.exists++,
            _textures[key] ||
              ((texture.promise = Promise.create()),
              (texture.loaded = texture.needsReupload = !1),
              (_textures[key] = texture),
              texture.dominantColors &&
                !_dominantColors[key] &&
                (_dominantColors[key] = texture.dominantColors),
              doLoadTexture(texture)));
        }));
    }
    return _textures[key];
  }
  function loadTextureSource(texture, path, params) {
    let promise = Promise.create();
    return (
      ImageDecoder.decode(path, params)
        .then((imgBmp) => {
          ((imgBmp.crossOrigin = "anonymous"),
            (texture.dimensions = { width: imgBmp.width, height: imgBmp.height }),
            (texture.loaded = !0),
            (texture.needsReupload = !0),
            texture.compressed && !imgBmp.compressedData && (texture.compressed = !1),
            World.RENDERER.type === Renderer.WEBGL2 ||
              Math.isPowerOf2(imgBmp.width, imgBmp.height) ||
              ((texture.minFilter = Texture.LINEAR), (texture.generateMipmaps = !1)),
            promise.resolve(imgBmp));
        })
        .catch((e) => {
          promise.reject(e);
        }),
      promise
    );
  }
  function parseTexturePath(path) {
    if (path.includes("://")) {
      let guard = path.split("://");
      ((guard[1] = guard[1].replace(/\/\//g, "/")), (path = guard.join("://")));
    } else path = path.replace(/\/\//g, "/");
    let compressed, compressedIdentifier, cacheBust;
    if (
      (({
        compressed: compressed,
        compressedIdentifier: compressedIdentifier,
        path: path,
      } = parseCompressed(path)),
      window.URLSearchParams)
    ) {
      if (path.includes("?")) {
        let [withoutQuery, query] = path.split("?"),
          params = new URLSearchParams(query);
        for (const [key, value] of params.entries()) {
          let check = key;
          (key.includes("-compressedKtx") &&
            (check = key.substring(0, key.indexOf("-compressedKtx"))),
            Number.isInteger(Number(check)) &&
              Number(check) > 0 &&
              "" === value &&
              (params.delete(key),
              check !== key && compressed && (withoutQuery += compressedIdentifier),
              (cacheBust = !0)));
        }
        cacheBust &&
          ((path = withoutQuery), (query = params.toString()), query && (path += "?" + query));
      }
    } else path.includes("?") && ((cacheBust = !0), (path = path.split("?")[0]));
    Hydra.LOCAL || (cacheBust = !1);
    let imgPath = path;
    return (
      cacheBust && (imgPath += (imgPath.includes("?") ? "&" : "?") + Date.now()),
      compressed && !imgPath.includes("compressed") && (imgPath += compressedIdentifier),
      { plainPath: path, imgPath: imgPath, compressed: compressed }
    );
  }
  function parseCompressed(path) {
    let compressedIdentifier = /-compressedKtx2?/.exec(path)?.[0],
      compressed = !1;
    compressedIdentifier &&
      (Utils.query("noKtx") ||
        (compressedIdentifier.endsWith("2")
          ? "undefined" != typeof Ktx2Transcoder && (compressed = "ktx2")
          : (compressed = "ktx1")),
      (path = path.replace(compressedIdentifier, "")));
    let requiresKtx = !1;
    return (
      /\.ktx2(?:\?|#|$)/.test(path) &&
        ((compressed = "ktx2"), (compressedIdentifier = ""), (requiresKtx = !0)),
      {
        compressed: compressed,
        compressedIdentifier: compressedIdentifier,
        path: path,
        requiresKtx: requiresKtx,
      }
    );
  }
  function splitCubemapPath(url) {
    let path = url.replace(/-compressedKtx2?/, "").split(/[#?]/)[0],
      match = /(\d+)(?!.*\d+)/.exec(path);
    if (!match) throw new Error("Cubemap texture path must include a numeric pattern");
    let prefix = url.substring(0, match.index),
      pattern = match[1];
    return {
      prefix: prefix,
      pattern: pattern,
      suffix: url.substring(match.index + pattern.length),
      start: +pattern,
    };
  }
  function getCubemapFacePaths(pathinfo) {
    let padChar,
      { prefix: prefix, pattern: pattern, suffix: suffix, start: start } = pathinfo;
    return (
      pattern.length > String(start).length && (padChar = pattern.charAt(0)),
      Array.from(Array(6).keys(), (i) => {
        let n = String(start + i);
        return (padChar && (n = n.padStart(pattern.length, padChar)), `${prefix}${n}${suffix}`);
      })
    );
  }
  async function doFindDominantColors(texOrImageOrPath, numColors) {
    let image;
    if (texOrImageOrPath.isTexture)
      if (texOrImageOrPath.image) {
        if (
          texOrImageOrPath.image.compressedData &&
          0 === texOrImageOrPath.image.compressedData.length
        ) {
          let { path: path, ...params } = texOrImageOrPath.decodeParams;
          ((params.hintUsingPixelData = !0), (image = await ImageDecoder.decode(path, params)));
        }
      } else image = texOrImageOrPath.src;
    return (
      (image = image || texOrImageOrPath.image || texOrImageOrPath),
      "string" == typeof image && (image = await Assets.decodeImage(image)),
      ImageDecoder.parseColors(image, numColors)
    );
  }
  ((window.Vec2 = window.Vector2),
    (window.Vec3 = window.Vector3),
    (this.localDebug = window.Hydra && Hydra.LOCAL),
    (async function () {
      await Hydra.ready();
      let threads = Thread.shared(!0);
      for (let i = 0; i < threads.array.length; i++) _this.loadEngineOnThread(threads.array[i]);
    })(),
    (this.decompose = function (local, world) {
      (local.decomposeCache ||
        (local.decomposeCache = {
          position: new Vector3(),
          quaternion: new Quaternion(),
          scale: new Vector3(),
        }),
        local.decomposeDirty &&
          (local.matrixWorld.decompose(
            local.decomposeCache.position,
            local.decomposeCache.quaternion,
            local.decomposeCache.scale,
          ),
          (local.decomposeDirty = !1)),
        world.position.copy(local.decomposeCache.position),
        world.quaternion.copy(local.decomposeCache.quaternion),
        world.scale.copy(local.decomposeCache.scale));
    }),
    (this.createDebug = function (size = 1, color) {
      return new Mesh(new IcosahedronGeometry(size, 1), _this.getTestShader(color));
    }),
    (this.getTestShader = function (color) {
      return color
        ? new Shader("ColorMaterial", {
            color: { value: color instanceof Color ? color : new Color(color) },
            alpha: { value: 1 },
          })
        : new Shader("TestMaterial");
    }),
    (this.createMultiRT = function (
      width,
      height,
      type,
      format,
      multisample = !1,
      samplesAmount = 4,
    ) {
      let rt = new MultiRenderTarget(width, height, {
        minFilter: Texture.LINEAR,
        magFilter: Texture.LINEAR,
        format: format || Texture.RGBFormat,
        type: type,
        multisample: multisample,
        samplesAmount: samplesAmount,
      });
      return ((rt.texture.generateMipmaps = !1), rt);
    }),
    (this.createRT = function (width, height, type, format, multisample = !1, samplesAmount = 4) {
      let rt = new RenderTarget(width, height, {
        minFilter: Texture.LINEAR,
        magFilter: Texture.LINEAR,
        format: format || Texture.RGBFormat,
        type: type,
        multisample: multisample,
        samplesAmount: samplesAmount,
      });
      return ((rt.texture.generateMipmaps = !1), rt);
    }),
    (this.getFloatType = function () {
      return "android" == Device.system.os ? Texture.FLOAT : Texture.HALF_FLOAT;
    }),
    (this.findNuke = function (obj) {
      if (!obj) return;
      let p = obj.parent;
      for (; p;) {
        if (p.nuke) return p.nuke;
        p = p.parent;
      }
      for (p = obj.parent; p;) {
        if (p.nuke) return p.nuke;
        p = p.group ? p.group._parent : p.parent || p._parent;
      }
      for (p = obj._parent; p;) {
        if (p.nuke) return p.nuke;
        p = p._parent;
      }
      return World.NUKE;
    }),
    (this.getTexture = function (path, params = {}) {
      let {
          imgPath: imgPath,
          plainPath: plainPath,
          compressed: compressed,
        } = parseTexturePath(path),
        texture = getTexture(plainPath, params, async (texture) => {
          ((texture.compressed = compressed),
            (texture.format = plainPath.match(/\.jpe?g/)
              ? Texture.RGBFormat
              : Texture.RGBAFormat),
            (texture.src = plainPath),
            (texture.decodeParams = { path: imgPath, ...params }));
          let imgBmp = await loadTextureSource(texture, imgPath, params);
          ((texture.image = imgBmp),
            imgBmp.sizes && 1 === imgBmp.sizes.length && (texture.minFilter = Texture.LINEAR),
            (texture.onUpdate = function () {
              (!params.preserveData && imgBmp.close && (imgBmp.close(), (texture.image = null)),
                (texture.onUpdate = null));
            }));
        });
      return (
        texture.promise.then(
          (_) => {
            (params.findDominantColors &&
              "number" === (params.findDominantColors, !1) &&
              (params.findDominantColors = 4),
              params.findDominantColors &&
                _this.findDominantColors(texture, params.findDominantColors));
          },
          () => {},
        ),
        texture
      );
    }),
    (this.getCubeLUT = function (path, params) {
      let { imgPath: imgPath, plainPath: plainPath } = parseTexturePath(path);
      return (
        (params = { ...params, isTexture3D: !0, isCubeLUT: !0 }),
        getTexture(plainPath, params, async (texture) => {
          let { imgBmp: imgBmp, cubesize: cubesize } = await (function loadCubeLUTSource(
            path,
            params,
          ) {
            let promise = Promise.create(),
              {
                compressed: compressed,
                compressedIdentifier: compressedIdentifier,
                newpath: newpath,
                requiresKtx: requiresKtx,
              } = parseCompressed(path);
            return (
              compressed
                ? ImageDecoder.decode(path, params)
                    .then((result) => {
                      promise.resolve({
                        imgBmp: result.compressedData[0],
                        cubesize: result.width,
                      });
                    })
                    .catch((e) => {
                      promise.reject(e);
                    })
                : ImageDecoder.decodeCubeLUT(path, params).then((result) => {
                    promise.resolve({ imgBmp: result.imgBmp, cubesize: result.cubesize });
                  }),
              promise
            );
          })(imgPath, params);
          ((texture.format = Texture.RGBAFormat),
            (texture.image = imgBmp),
            (texture.src = plainPath),
            (texture.minFilter = texture.magFilter = Texture.LINEAR),
            (texture.type = Texture.UNSIGNED_BYTE),
            (texture.width = texture.height = texture.depth = cubesize),
            (texture.dimensions = { width: cubesize, height: cubesize, depth: cubesize }),
            (texture.generateMipmaps = !1),
            (texture.onUpdate = function () {
              (!params.preserveData && imgBmp.close && (imgBmp.close(), (texture.image = null)),
                (texture.onUpdate = null));
            }));
        })
      );
    }),
    (this.getCubeTexture = function (paths, params = {}) {
      let parsed = (paths = (function getCubePaths(url) {
        if (Array.isArray(url)) return url;
        let {
          compressed: compressed,
          compressedIdentifier: compressedIdentifier,
          path: path,
          requiresKtx: requiresKtx,
        } = parseCompressed(url);
        if (requiresKtx) return [path];
        "ktx1" === compressed &&
          (void 0 === _supportsKtx1 &&
            (_supportsKtx1 = !!(
              Renderer.extensions.s3tc ||
              Renderer.extensions.etc1 ||
              Renderer.extensions.pvrtc ||
              Renderer.extensions.astc
            )),
          _supportsKtx1 || (compressed = !1));
        !compressed && compressedIdentifier && (url = url.replace(compressedIdentifier, ""));
        let info = splitCubemapPath(url);
        if (compressed) return [`${info.prefix}${info.suffix}`];
        return getCubemapFacePaths(info);
      })(paths)).map(parseTexturePath);
      return getTexture(
        `cube:${parsed.map(({ plainPath: plainPath }) => plainPath).join("|")}`,
        params,
        async (texture) => {
          ((texture.cube = await Promise.all(
            parsed.map(
              ({ imgPath: imgPath, compressed: compressed }) => (
                (texture.compressed = compressed),
                (texture.format = imgPath.match(/\.jpe?g/)
                  ? Texture.RGBFormat
                  : Texture.RGBAFormat),
                loadTextureSource(texture, imgPath, params)
              ),
            ),
          )),
            texture.compressed ||
              1 !== texture.cube.length ||
              (texture.cube = [...Array(6).keys()].map((_) => texture.cube[0])),
            texture.compressed &&
              1 === texture.cube[0].sizes.length &&
              (texture.minFilter = Texture.LINEAR),
            (texture.onUpdate = function () {
              (params.preserveData ||
                texture.cube.forEach((imgBmp, i) => {
                  imgBmp.close && (imgBmp.close(), (texture.cube[i] = null));
                }),
                (texture.onUpdate = null));
            }));
        },
      );
    }),
    (this.splitCubemapPath = splitCubemapPath),
    (this.getCubemapFacePaths = getCubemapFacePaths),
    (this.getLookupTexture = function (path) {
      let texture = _this.getTexture(path);
      return (
        (texture.minFilter = texture.magFilter = Texture.NEAREST),
        (texture.generateMipmaps = !1),
        texture
      );
    }),
    (this.clearTextureCache = function (path, force) {
      if (path) {
        let key = parseTexturePath(path).plainPath,
          cached = _textures[key];
        (cached
          ? (cached.destroy(force), delete _textures[key], delete _restorable[key])
          : _restorable[key] && delete _restorable[key],
          delete _dominantColors[key]);
      } else {
        for (let key in _textures) _textures[key].destroy(force);
        ((_textures = {}), (_dominantColors = {}));
      }
    }),
    (this.makeDataTexturePowerOf2 = function (texture, itemSize) {
      let [maxDimension, minDimension] = [texture.width, texture.height].sort();
      maxDimension = Math.ceilPowerOf2(maxDimension);
      const totalLength = maxDimension * maxDimension * itemSize,
        remainder = [];
      let j;
      for (let i = 0; i < totalLength - texture.data.length; i++)
        ((j = i % texture.data.length), remainder.push(texture.data[j]));
      const totalData = new Float32Array(totalLength);
      (totalData.set(texture.data),
        totalData.set(remainder, texture.data.length),
        (texture.data = totalData),
        (texture.width = texture.height = maxDimension),
        (texture.powerOfTwoScale = minDimension / maxDimension));
    }),
    (this.loadCurve = function (obj) {
      "string" == typeof obj && ((obj = Assets.JSON[obj]).curves = obj.curves[0]);
      let data = obj.curves,
        points = [];
      for (let j = 0; j < data.length; j += 3)
        points.push(new Vector3(data[j + 0], data[j + 1], data[j + 2]));
      if ("undefined" == typeof CatmullRomCurve) throw "loadCurve requires curve3d module";
      return new CatmullRomCurve(points);
    }),
    (this.getEmptyTexture = function () {
      return (_emptyTexture || (_emptyTexture = new Texture()), _emptyTexture);
    }),
    (this.getRepeatTexture = function (src, scale) {
      let texture = _this.getTexture(src, scale);
      return (
        texture.promise.then((_) => {
          Math.isPowerOf2(texture.dimensions.width, texture.dimensions.height) ||
            console.warn(`getRepeatTexture :: ${src} not power of two!`);
        }),
        (texture.wrapS = texture.wrapT = Texture.REPEAT),
        texture
      );
    }),
    (this.findTexturesByPath = function (path) {
      let array = [];
      for (let key in _textures) key.includes(path) && array.push(_textures[key]);
      return array;
    }),
    (this.getHeightFromCamera = function (camera, dist) {
      ((camera = camera.camera || camera), dist || (dist = camera.position.length()));
      let fov = camera.fov;
      return 2 * dist * Math.tan(0.5 * Math.radians(fov));
    }),
    (this.getWidthFromCamera = function (camera, dist) {
      camera = camera.camera || camera;
      return _this.getHeightFromCamera(camera, dist) * camera.aspect;
    }),
    (this.getPositionFromCameraSize = function (camera, size) {
      camera = camera.camera || camera;
      let fov = Math.radians(camera.fov);
      return Math.abs(size / Math.sin(fov / 2));
    }),
    (this.loadEngineOnThread = function (thread) {
      ([
        "Base3D",
        "CameraBase3D",
        "Mesh",
        "OrthographicCamera",
        "PerspectiveCamera",
        "Geometry",
        "GeometryAttribute",
        "Points",
        "Scene",
        "BoxGeometry",
        "CylinderGeometry",
        "PlaneGeometry",
        "PolyhedronGeometry",
        "IcosahedronGeometry",
        "SphereGeometry",
        "Box2",
        "Box3",
        "Face3",
        "Color",
        "ColorLAB",
        "ColorHSL",
        "Cylindrical",
        "Euler",
        "Frustum",
        "Line3",
        "Matrix3",
        "Matrix4",
        "Plane",
        "Quaternion",
        "Ray",
        "Sphere",
        "Spherical",
        "Triangle",
        "Vector2",
        "Vector3",
        "Vector4",
        "RayManager",
        "Vector3D",
        "Group",
      ].forEach((name) => {
        thread.importES6Class(name);
      }),
        thread.importCode(`Class(${zUtils3D.constructor.toString()}, 'static')`));
    }),
    (this.billboard = function (mesh, camera = World.CAMERA) {
      (_q || (_q = new Quaternion()),
        _q.copy(camera.quaternion),
        mesh.customRotation && mesh.quaternion.multiply(mesh.customRotation),
        mesh._parent && _q.premultiply(mesh._parent.getWorldQuaternion().inverse()),
        mesh.quaternion.copy(_q));
    }),
    (this.billboardYAxis = function (mesh, camera = World.CAMERA) {
      (_q || (_q = new Quaternion()), _q.copy(camera.quaternion));
      let angle = Math.atan2(_q.y, _q.w) + Math.PI;
      ((angle = -angle),
        _q.set(0, Math.sin(angle), 0, Math.cos(angle)),
        mesh.customRotation && mesh.quaternion.multiply(mesh.customRotation),
        mesh._parent && _q.premultiply(mesh._parent.getWorldQuaternion().inverse()),
        mesh.quaternion.copy(_q));
    }),
    (this.positionInFrontOfCamera = function (
      object,
      distance,
      alpha = 1,
      camera = World.CAMERA,
    ) {
      (_v3 || (_v3 = new Vector3()),
        _v3b || (_v3b = new Vector3()),
        _m4 || (_m4 = new Matrix4()),
        _q || (_q = new Quaternion()));
      let cameraPosition = _v3b,
        cameraQuaternion = _q;
      (camera.updateMatrixWorld(),
        camera.matrixWorld.decompose(cameraPosition, cameraQuaternion, _v3),
        _v3.set(0, 0, -distance).applyQuaternion(cameraQuaternion).add(cameraPosition),
        _m4.lookAt(cameraPosition, _v3, object.up),
        _q.setFromRotationMatrix(_m4),
        object.position.lerp(_v3, alpha),
        object.quaternion.slerp(_q, alpha));
    }),
    (this.getSignedQuaternionAngleToPlane = function (quaternion, direction, planeNormal, axis) {
      _v3c || (_v3c = new Vector3());
      let vector = _v3c.copy(direction).applyQuaternion(quaternion);
      return _this.getSignedAngleToPlane(vector, planeNormal, axis);
    }),
    (this.getSignedAngleToPlane = function (vector, planeNormal, axis) {
      (_v3 || (_v3 = new Vector3()), _v3b || (_v3b = new Vector3()));
      let projected = _v3.copy(vector).projectOnPlane(planeNormal).normalize();
      if (0 === projected.length()) return Math.PI / 2;
      axis
        ? (vector = _v3b.copy(vector).projectOnPlane(axis).normalize())
        : (axis = _v3b.crossVectors(projected, planeNormal));
      let dot = vector.dot(projected),
        det = axis.dot(projected.cross(vector));
      return Math.atan2(det, dot);
    }),
    (this.getQuad = function () {
      let geom = new Geometry(),
        position = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
        uv = new Float32Array([0, 0, 2, 0, 0, 2]);
      return (
        geom.addAttribute("position", new GeometryAttribute(position, 3)),
        geom.addAttribute("uv", new GeometryAttribute(uv, 2)),
        geom
      );
    }),
    (this.findParentCamera = function (group) {
      let parent = group.parent;
      for (; parent;) {
        if (parent.nuke) return parent.nuke.camera;
        parent = parent.parent;
      }
      return World.CAMERA;
    }),
    (this.cameraIntrinsicsToObject = function (camera, object) {
      ((object.fov = camera.fov),
        (object.aspect = camera.aspect),
        (object.near = camera.near),
        (object.far = camera.far),
        object.p || ((object.p = []), (object.q = []), (object.projectionMatrix = [])),
        camera.getWorldPosition().toArray(object.p),
        camera.getWorldQuaternion().toArray(object.q),
        camera.projectionMatrix.toArray(object.projectionMatrix),
        (object.width = Stage.width),
        (object.height = Stage.height));
    }),
    (this.createFXLayer = function (name, nuke = World.NUKE, options) {
      let layer = new FXLayer(nuke, options);
      return ((layer.name = name), layer);
    }),
    (this.ensureAttributes = function (mesh) {
      const vs = Shaders.getShader(mesh.shader.vsName + ".vs"),
        attrib_regex = /attribute (\w+) (\w+);/g,
        attribs = mesh.geometry.attributes,
        firstCount = attribs[Object.keys(attribs)[0]].count;
      let attrib;
      for (; null !== (attrib = attrib_regex.exec(vs));) {
        const name = attrib[2];
        if (name && !attribs[name]) {
          const size = parseInt(attrib[1][attrib[1].length - 1]) || 1;
          (mesh.geometry.addAttribute(
            name,
            new GeometryAttribute(new Float32Array(size * firstCount), size),
          ),
            (mesh.geometry.needsUpdate = !0));
        }
      }
    }),
    (this.findDominantColors = function (texOrImageOrPath, numColors = 4) {
      let path;
      if (
        ((path =
          "string" == typeof texOrImageOrPath
            ? texOrImageOrPath
            : texOrImageOrPath.src ||
              texOrImageOrPath.path ||
              texOrImageOrPath.image?.src ||
              texOrImageOrPath.image?.path),
        !path)
      )
        throw new Error("Couldn’t find image asset path");
      let { plainPath: plainPath } = parseTexturePath(path),
        colors = _dominantColors[plainPath];
      if (colors)
        if (colors.promise) {
          if (colors.numColors >= numColors) return colors.promise;
        } else if (colors.length >= numColors) return colors;
      return (
        (colors = {
          promise: doFindDominantColors(texOrImageOrPath, numColors),
          numColors: numColors,
        }),
        (_dominantColors[plainPath] = colors),
        (async () => {
          try {
            let result = await colors.promise;
            _dominantColors[plainPath] === colors &&
              ((_dominantColors[plainPath] = result),
              texOrImageOrPath.isTexture && (texOrImageOrPath.dominantColors = result),
              _textures[plainPath] && (_textures[plainPath].dominantColors = result));
          } catch (e) {
            _dominantColors[plainPath] === colors && delete _dominantColors[plainPath];
          }
        })(),
        colors.promise
      );
    }),
    (this.renderToTexture3D = function (texture, shader) {
      if (void 0 === texture._renderTargets) {
        let depth = texture.depth / 4;
        texture._renderTargets = [];
        let offset = 0;
        for (let i = 0; i < depth; i++) {
          offset = 4 * i;
          let renderTarget = new RenderTarget(texture.width, texture.height);
          ((renderTarget.texture = texture),
            (renderTarget.indices = [offset, offset + 1, offset + 2, offset + 3]),
            texture._renderTargets.push(renderTarget));
        }
        let mesh = new Mesh(World.QUAD, shader);
        texture._meshFor3D = mesh;
      }
      try {
        (_v4 || (_v4 = new Vector4()),
          texture._renderTargets.forEach((rt) => {
            (shader.set("indices", _v4.set(...rt.indices)),
              World.RENDERER.renderSingle(texture._meshFor3D, World.CAMERA, rt));
          }));
      } catch (e) {
        console.warn(
          "the 3d texture can not be updated correctly, the shader requires the indices uniform to be declared",
        );
      }
    }),
    (this.cloneTransform = function (object, target = new Base3D()) {
      if (!target || !target.position || !target.position.copy)
        throw new Error("Target of cloneTransform must be a Base3D.");
      let group = object.group || object;
      return (
        target.position.copy(group.position),
        target.scale.copy(group.scale),
        target.quaternion.copy(group.quaternion),
        target
      );
    }),
    (this.cloneUniforms = function (object, target = {}) {
      let shader = object.shader || object,
        uniforms = shader.uniforms || shader;
      if (uniforms && !uniforms.group) {
        let origin = {};
        for (let key in uniforms) {
          let value = uniforms[key].value,
            ignoreUIL = uniforms[key].ignoreUIL || null === value;
          (!ignoreUIL && value.clone && (value = value.clone()),
            (origin[key] = { type: uniforms[key].type, value: value, ignoreUIL: ignoreUIL }));
        }
        return Object.assign(target.shader || target, origin);
      }
    }));
}, "static"),
window.WebGLRenderingContext &&
  (function () {
    "use strict";
    var e = {};
    function r(r, t) {
      var i;
      ((e[r] = !0),
        void 0 !== t &&
          ((i = t), window.console && window.console.error && window.console.error(i)));
    }
    var t = function e(r) {
      var t = r.gl;
      ((this.ext = r),
        (this.isAlive = !0),
        (this.hasBeenBound = !1),
        (this.elementArrayBuffer = null),
        (this.attribs = new Array(r.maxVertexAttribs)));
      for (var i = 0; i < this.attribs.length; i++) {
        var a = new e.VertexAttrib(t);
        this.attribs[i] = a;
      }
      this.maxAttrib = 0;
    };
    (t.VertexAttrib = function (e) {
      ((this.enabled = !1),
        (this.buffer = null),
        (this.size = 4),
        (this.type = e.FLOAT),
        (this.normalized = !1),
        (this.stride = 16),
        (this.offset = 0),
        (this.cached = ""),
        this.recache());
    }).prototype.recache = function () {
      this.cached = [this.size, this.type, this.normalized, this.stride, this.offset].join(":");
    };
    var i = function (r) {
      var t,
        i,
        a = this;
      ((this.gl = r),
        (i = (t = r).getError),
        (t.getError = function () {
          do {
            (r = i.apply(t)) != t.NO_ERROR && (e[r] = !0);
          } while (r != t.NO_ERROR);
          for (var r in e) if (e[r]) return (delete e[r], parseInt(r));
          return t.NO_ERROR;
        }));
      var n = (this.original = {
        getParameter: r.getParameter,
        enableVertexAttribArray: r.enableVertexAttribArray,
        disableVertexAttribArray: r.disableVertexAttribArray,
        bindBuffer: r.bindBuffer,
        getVertexAttrib: r.getVertexAttrib,
        vertexAttribPointer: r.vertexAttribPointer,
      });
      ((r.getParameter = function (e) {
        return e == a.VERTEX_ARRAY_BINDING_OES
          ? a.currentVertexArrayObject == a.defaultVertexArrayObject
            ? null
            : a.currentVertexArrayObject
          : n.getParameter.apply(this, arguments);
      }),
        (r.enableVertexAttribArray = function (e) {
          var r = a.currentVertexArrayObject;
          return (
            (r.maxAttrib = Math.max(r.maxAttrib, e)),
            (r.attribs[e].enabled = !0),
            n.enableVertexAttribArray.apply(this, arguments)
          );
        }),
        (r.disableVertexAttribArray = function (e) {
          var r = a.currentVertexArrayObject;
          return (
            (r.maxAttrib = Math.max(r.maxAttrib, e)),
            (r.attribs[e].enabled = !1),
            n.disableVertexAttribArray.apply(this, arguments)
          );
        }),
        (r.bindBuffer = function (e, t) {
          switch (e) {
            case r.ARRAY_BUFFER:
              a.currentArrayBuffer = t;
              break;
            case r.ELEMENT_ARRAY_BUFFER:
              a.currentVertexArrayObject.elementArrayBuffer = t;
          }
          return n.bindBuffer.apply(this, arguments);
        }),
        (r.getVertexAttrib = function (e, t) {
          var i = a.currentVertexArrayObject.attribs[e];
          switch (t) {
            case r.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING:
              return i.buffer;
            case r.VERTEX_ATTRIB_ARRAY_ENABLED:
              return i.enabled;
            case r.VERTEX_ATTRIB_ARRAY_SIZE:
              return i.size;
            case r.VERTEX_ATTRIB_ARRAY_STRIDE:
              return i.stride;
            case r.VERTEX_ATTRIB_ARRAY_TYPE:
              return i.type;
            case r.VERTEX_ATTRIB_ARRAY_NORMALIZED:
              return i.normalized;
            default:
              return n.getVertexAttrib.apply(this, arguments);
          }
        }),
        (r.vertexAttribPointer = function (e, r, t, i, s, A) {
          var o = a.currentVertexArrayObject;
          o.maxAttrib = Math.max(o.maxAttrib, e);
          var c = o.attribs[e];
          return (
            (c.buffer = a.currentArrayBuffer),
            (c.size = r),
            (c.type = t),
            (c.normalized = i),
            (c.stride = s),
            (c.offset = A),
            c.recache(),
            n.vertexAttribPointer.apply(this, arguments)
          );
        }),
        r.instrumentExtension && r.instrumentExtension(this, "OES_vertex_array_object"),
        r.canvas.addEventListener(
          "webglcontextrestored",
          function () {
            (window.console &&
              window.console.log &&
              window.console.log("OESVertexArrayObject emulation library context restored"),
              a.reset_());
          },
          !0,
        ),
        this.reset_());
    };
    ((i.prototype.VERTEX_ARRAY_BINDING_OES = 34229),
      (i.prototype.reset_ = function () {
        if (void 0 !== this.vertexArrayObjects)
          for (var e = 0; e < this.vertexArrayObjects.length; ++e)
            this.vertexArrayObjects.isAlive = !1;
        var r = this.gl;
        ((this.maxVertexAttribs = r.getParameter(r.MAX_VERTEX_ATTRIBS)),
          (this.defaultVertexArrayObject = new t(this)),
          (this.currentVertexArrayObject = null),
          (this.currentArrayBuffer = null),
          (this.vertexArrayObjects = [this.defaultVertexArrayObject]),
          this.bindVertexArrayOES(null));
      }),
      (i.prototype.createVertexArrayOES = function () {
        var e = new t(this);
        return (this.vertexArrayObjects.push(e), e);
      }),
      (i.prototype.deleteVertexArrayOES = function (e) {
        ((e.isAlive = !1),
          this.vertexArrayObjects.splice(this.vertexArrayObjects.indexOf(e), 1),
          this.currentVertexArrayObject == e && this.bindVertexArrayOES(null));
      }),
      (i.prototype.isVertexArrayOES = function (e) {
        return !!(e && e instanceof t && e.hasBeenBound && e.ext == this);
      }),
      (i.prototype.bindVertexArrayOES = function (e) {
        var t = this.gl;
        if (!e || e.isAlive) {
          var i = this.original,
            a = this.currentVertexArrayObject;
          ((this.currentVertexArrayObject = e || this.defaultVertexArrayObject),
            (this.currentVertexArrayObject.hasBeenBound = !0));
          var n = this.currentVertexArrayObject;
          if (a != n) {
            (a && n.elementArrayBuffer == a.elementArrayBuffer) ||
              i.bindBuffer.call(t, t.ELEMENT_ARRAY_BUFFER, n.elementArrayBuffer);
            for (
              var s = this.currentArrayBuffer,
                A = Math.max(a ? a.maxAttrib : 0, n.maxAttrib),
                o = 0;
              o <= A;
              o++
            ) {
              var c = n.attribs[o],
                b = a ? a.attribs[o] : null;
              if (
                ((a && c.enabled == b.enabled) ||
                  (c.enabled
                    ? i.enableVertexAttribArray.call(t, o)
                    : i.disableVertexAttribArray.call(t, o)),
                c.enabled)
              ) {
                var u = !1;
                ((a && c.buffer == b.buffer) ||
                  (s != c.buffer &&
                    (i.bindBuffer.call(t, t.ARRAY_BUFFER, c.buffer), (s = c.buffer)),
                  (u = !0)),
                  (u || c.cached != b.cached) &&
                    i.vertexAttribPointer.call(
                      t,
                      o,
                      c.size,
                      c.type,
                      c.normalized,
                      c.stride,
                      c.offset,
                    ));
              }
            }
            this.currentArrayBuffer != s &&
              i.bindBuffer.call(t, t.ARRAY_BUFFER, this.currentArrayBuffer);
          }
        } else r(t.INVALID_OPERATION, "bindVertexArrayOES: attempt to bind deleted arrayObject");
      }),
      (function () {
        var e = WebGLRenderingContext.prototype.getSupportedExtensions;
        WebGLRenderingContext.prototype.getSupportedExtensions = function () {
          var r = e.call(this) || [];
          return (
            r.indexOf("OES_vertex_array_object") < 0 && r.push("OES_vertex_array_object"),
            r
          );
        };
        var r = WebGLRenderingContext.prototype.getExtension;
        WebGLRenderingContext.prototype.getExtension = function (e) {
          return (
            r.call(this, e) ||
            ("OES_vertex_array_object" !== e
              ? null
              : (this.__OESVertexArrayObject ||
                  (console.log("Setup OES_vertex_array_object polyfill"),
                  (this.__OESVertexArrayObject = new i(this))),
                this.__OESVertexArrayObject))
          );
        };
      })());
  })(),
