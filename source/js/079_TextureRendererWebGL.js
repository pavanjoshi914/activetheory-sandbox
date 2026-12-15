  Class(function TextureRendererWebGL(_gl) {
    const _this = this;
    var _state = {};
    const FLOAT_DATA = new Float32Array([0, 0, 0, 0]),
      UINT_DATA = new Uint32Array([0, 0, 0, 0]),
      INT_DATA = new Int32Array([0, 0, 0, 0]),
      DATA = new Uint8Array([0, 0, 0, 0]),
      {
        getFormat: getFormat,
        getProperty: getProperty,
        getType: getType,
        getFloatParams: getFloatParams,
        getInternalFormat: getInternalFormat,
      } = require("GLTypes");
    function setTextureParams(texture, textureType = _gl.TEXTURE_2D) {
      let format = getFormat(texture),
        internalFormat = getInternalFormat(texture),
        type = getType(texture),
        data = DATA;
      switch (texture.type) {
        case Texture.FLOAT:
          data = FLOAT_DATA;
          break;
        case Texture.UNSIGNED_INTEGER:
          data = UINT_DATA;
          break;
        case Texture.INTEGER:
          data = INT_DATA;
          break;
        case Texture.HALF_FLOAT:
          data = null;
      }
      (textureType != _gl.TEXTURE_2D ||
        texture.compressed ||
        _gl.texImage2D(textureType, 0, internalFormat, 1, 1, 0, format, type, data),
        _gl.texParameteri(textureType, _gl.TEXTURE_WRAP_S, getProperty(texture.wrapS)),
        _gl.texParameteri(textureType, _gl.TEXTURE_WRAP_T, getProperty(texture.wrapT)),
        _gl.texParameteri(textureType, _gl.TEXTURE_MAG_FILTER, getProperty(texture.magFilter)),
        _gl.texParameteri(textureType, _gl.TEXTURE_MIN_FILTER, getProperty(texture.minFilter)),
        texture.data || texture.format != Texture.RGBAFormat
          ? 1 == _state.premultiply &&
            (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), (_state.premultiply = !1))
          : !1 === texture.premultiplyAlpha
            ? (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), (_state.premultiply = !1))
            : (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), (_state.premultiply = !0)),
        texture.anisotropy > 1 &&
          _gl.texParameterf(
            textureType,
            Renderer.extensions.anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
            texture.anisotropy,
          ));
    }
    function updateDynamic(texture) {
      if (texture.isDataTexture) {
        if (
          (!0 === texture.flipY
            ? _state.flipY || (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !0), (_state.flipY = !0))
            : _state.flipY && (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !1), (_state.flipY = !1)),
          _state.premultiply &&
            (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), (_state.premultiply = !1)),
          !texture.glFormat)
        ) {
          let {
            internalformat: internalformat,
            format: format,
            type: type,
          } = getFloatParams(texture);
          ((texture.iformat = internalformat),
            (texture.glFormat = format),
            (texture.glType = type));
        }
        _gl.texSubImage2D(
          _gl.TEXTURE_2D,
          0,
          0,
          0,
          texture.width,
          texture.height,
          texture.glFormat,
          texture.glType,
          texture.data,
        );
      } else {
        (_state.flipY || (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !0), (_state.flipY = !0)),
          texture.format == Texture.RGBAFormat
            ? !1 === texture.premultiplyAlpha
              ? (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), (_state.premultiply = !1))
              : (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), (_state.premultiply = !0))
            : _state.premultiply &&
              (_gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), (_state.premultiply = !1)),
          texture.glFormat || (texture.glFormat = getFormat(texture)));
        try {
          _gl.texImage2D(
            _gl.TEXTURE_2D,
            0,
            texture.glFormat,
            texture.glFormat,
            getType(texture),
            texture.image,
          );
        } catch (e) {}
      }
    }
    ((this.draw = function (texture, loc, key, id) {
      if (
        ((void 0 === texture._gl || texture.needsReupload) && this.upload(texture),
        _gl.activeTexture(_gl[`TEXTURE${id}`]),
        texture.cube)
      )
        _gl.bindTexture(_gl.TEXTURE_CUBE_MAP, texture._gl);
      else if (texture.isTexture3D) _gl.bindTexture(_gl.TEXTURE_3D, texture._gl);
      else {
        let texType = texture.EXT_OES ? _gl.TEXTURE_EXTERNAL_OES : _gl.TEXTURE_2D;
        _gl.bindTexture(texType, texture._gl);
      }
      (_gl.uniform1i(loc, id),
        (texture.dynamic || texture.needsUpdate) && updateDynamic(texture),
        (texture.needsUpdate = !1));
    }),
      (this.upload = function (texture) {
        if (texture._gl && !texture.needsReupload && !texture.needsUpdate) return;
        let format = getFormat(texture);
        if (
          (Utils.query("debugUpload") && console.log("?debugUpload – upload texture", texture),
          texture.cube)
        ) {
          if (texture.compressed) {
            if (1 !== texture.cube.length)
              throw "Compressed cube texture requires 1 file with 6 faces";
          } else if (6 !== texture.cube.length) throw "Cube texture requires 6 images";
          return (function uploadCube(texture) {
            if (void 0 === texture._gl) {
              ((texture._gl = _gl.createTexture()),
                _gl.bindTexture(_gl.TEXTURE_CUBE_MAP, texture._gl));
              let needsFlipY = !0 === texture.flipY;
              (needsFlipY !== !!_state.flipY &&
                (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, needsFlipY), (_state.flipY = needsFlipY)),
                setTextureParams(texture, _gl.TEXTURE_CUBE_MAP));
            }
            let format = getFormat(texture);
            if (texture.compressed) {
              let image = texture.cube[0];
              for (let i = 0; i < image.compressedData.length; i++) {
                let size = image.sizes[i],
                  data = image.compressedData[i],
                  faceLength = data.length / 6;
                for (let j = 0; j < 6; j++)
                  if (image.uncompressed) {
                    let view = new Uint8Array(data.buffer, j * faceLength, faceLength);
                    _gl.texImage2D(
                      _gl.TEXTURE_CUBE_MAP_POSITIVE_X + j,
                      i,
                      _gl.RGBA,
                      size.width,
                      size.height,
                      0,
                      _gl.RGBA,
                      _gl.UNSIGNED_BYTE,
                      view,
                    );
                  } else {
                    let view = new DataView(data.buffer, j * faceLength, faceLength);
                    _gl.compressedTexImage2D(
                      _gl.TEXTURE_CUBE_MAP_POSITIVE_X + j,
                      i,
                      image.gliFormat,
                      size.width || size,
                      size.height || size,
                      0,
                      view,
                    );
                  }
              }
            } else {
              for (let i = 0; i < 6; i++)
                _gl.texImage2D(
                  _gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
                  0,
                  format,
                  format,
                  getType(texture),
                  texture.cube[i],
                );
              _gl.generateMipmap(_gl.TEXTURE_CUBE_MAP);
            }
            ((texture.needsUpdate = texture.needsReupload = !1),
              texture.onUpdate && texture.onUpdate());
          })(texture);
        }
        if (texture.isTexture3D)
          return (function uploadTexture3D(texture) {
            if (void 0 === texture._gl) {
              let format = getFormat(texture),
                internalFormat = getInternalFormat(texture),
                type = getType(texture);
              ((texture._gl = _gl.createTexture()),
                _gl.bindTexture(_gl.TEXTURE_3D, texture._gl),
                _gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !1),
                _gl.pixelStorei(_gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1),
                _gl.texParameteri(_gl.TEXTURE_3D, _gl.TEXTURE_WRAP_S, getProperty(texture.wrapS)),
                _gl.texParameteri(_gl.TEXTURE_3D, _gl.TEXTURE_WRAP_T, getProperty(texture.wrapT)),
                _gl.texParameteri(_gl.TEXTURE_3D, _gl.TEXTURE_WRAP_R, getProperty(texture.wrapR)),
                _gl.texParameteri(
                  _gl.TEXTURE_3D,
                  _gl.TEXTURE_MAG_FILTER,
                  getProperty(texture.magFilter),
                ),
                _gl.texParameteri(
                  _gl.TEXTURE_3D,
                  _gl.TEXTURE_MIN_FILTER,
                  getProperty(texture.minFilter),
                ),
                _gl.texImage3D(
                  _gl.TEXTURE_3D,
                  0,
                  internalFormat,
                  texture.width,
                  texture.height,
                  texture.depth,
                  0,
                  format,
                  type,
                  texture.image,
                ),
                (texture.needsUpdate = texture.needsReupload = !1),
                texture.onUpdate && texture.onUpdate());
            }
          })(texture);
        let texType = texture.EXT_OES ? _gl.TEXTURE_EXTERNAL_OES : _gl.TEXTURE_2D;
        if (
          (void 0 === texture._gl
            ? ((texture._gl = _gl.createTexture()),
              RenderCount.add("texture"),
              _gl.bindTexture(texType, texture._gl),
              setTextureParams(texture, texType))
            : _gl.bindTexture(texType, texture._gl),
          texture.isDataTexture || (texture.type && texture.type.includes("float")))
        ) {
          (!0 === texture.flipY
            ? _state.flipY || (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !0), (_state.flipY = !0))
            : _state.flipY && (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !1), (_state.flipY = !1)),
            _gl.pixelStorei(_gl.UNPACK_ALIGNMENT, 1));
          let {
            internalformat: internalformat,
            format: format,
            type: type,
          } = getFloatParams(texture);
          if ("ie" === Device.system.browser)
            try {
              _gl.texImage2D(
                _gl.TEXTURE_2D,
                0,
                internalformat,
                texture.width,
                texture.height,
                0,
                format,
                type,
                texture.distributeTextureData ? null : texture.data,
              );
            } catch (e) {
              console.log(e);
            }
          else
            _gl.texImage2D(
              _gl.TEXTURE_2D,
              0,
              internalformat,
              texture.width,
              texture.height,
              0,
              format,
              type,
              texture.distributeTextureData ? null : texture.data,
            );
          texture.destroyDataAfterUpload &&
            ((texture.data = null), delete texture.data, texture.onDataDestroyed?.());
        } else {
          let needsFlipY = !texture.compressed && !1 !== texture.flipY;
          if (
            (needsFlipY !== !!_state.flipY &&
              (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, needsFlipY), (_state.flipY = needsFlipY)),
            texture.image && texture.compressed)
          ) {
            let data = texture.image.compressedData;
            for (let i = 0; i < data.length; i++) {
              let size = texture.image.sizes[i];
              texture.image.uncompressed
                ? _gl.texImage2D(
                    _gl.TEXTURE_2D,
                    i,
                    _gl.RGBA,
                    size.width,
                    size.height,
                    0,
                    _gl.RGBA,
                    _gl.UNSIGNED_BYTE,
                    data[i],
                  )
                : _gl.compressedTexImage2D(
                    _gl.TEXTURE_2D,
                    i,
                    texture.image.gliFormat,
                    size.width || size,
                    size.height || size,
                    0,
                    data[i],
                  );
            }
            data.length = 0;
          } else if (texture.image && !(texture.image instanceof HTMLVideoElement))
            try {
              _gl.texImage2D(_gl.TEXTURE_2D, 0, format, format, getType(texture), texture.image);
            } catch (e) {
              console.log("error loading texture", e, texture.image);
            }
          texture.distributeTextureData || RenderCount.add("tex_upload", texture);
        }
        ((texture.image || texture.data) &&
          texture.generateMipmaps &&
          !texture.compressed &&
          _gl.generateMipmap(_gl.TEXTURE_2D),
          (texture.needsUpdate = texture.needsReupload = !1),
          texture.onUpdate && texture.onUpdate());
      }),
      (this.manualUpdateDynamic = function (texture) {
        ((void 0 === texture._gl || texture.needsReupload) && this.upload(texture),
          _gl.bindTexture(_gl.TEXTURE_2D, texture._gl),
          updateDynamic(texture));
      }),
      (this.uploadAsync = function (texture) {
        let { format: format, type: type } = getFloatParams(texture);
        if (texture._uploadAsyncPromise) return texture._uploadAsyncPromise;
        ((texture._uploadAsyncPromise = Promise.create()),
          RenderCount.add("tex_uploadAsync", texture),
          texture._gl || ((texture.distributeTextureData = !0), _this.upload(texture)));
        let pixelsPerChunk = texture.height / 4,
          dataPerChunk = texture.data.length / 4,
          i = 0,
          worker = new Render.Worker(function workerUploadAsync() {
            let pixelOffset = pixelsPerChunk * i,
              dataOffset = dataPerChunk * i,
              subarray = texture.data.subarray(dataOffset, dataOffset + dataPerChunk);
            (!0 === texture.flipY
              ? _state.flipY || (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !0), (_state.flipY = !0))
              : _state.flipY && (_gl.pixelStorei(_gl.UNPACK_FLIP_Y_WEBGL, !1), (_state.flipY = !1)),
              _gl.bindTexture(_gl.TEXTURE_2D, texture._gl),
              _gl.texSubImage2D(
                _gl.TEXTURE_2D,
                0,
                0,
                pixelOffset,
                texture.width,
                pixelsPerChunk,
                format,
                type,
                subarray,
              ),
              _gl.bindTexture(_gl.TEXTURE_2D, null),
              4 == ++i && (worker.stop(), texture._uploadAsyncPromise.resolve()));
          });
        return texture._uploadAsyncPromise;
      }),
      (this.destroy = function (texture) {
        (texture._gl &&
          (_gl.deleteTexture(texture._gl),
          RenderCount.remove("texture"),
          RenderCount.add("tex_destroy", texture)),
          texture.data && ((texture.data = null), delete texture.data),
          delete texture._gl);
      }));
  }));
class RenderTarget {
  constructor(width, height, options = {}) {
    ((this.width = width),
      (this.height = height),
      (this.options = options),
      (this.viewport = new Vector2(0, 0)),
      void 0 === options.minFilter && (options.minFilter = Texture.LINEAR),
      (this.stencil = "boolean" == typeof options.stencil && options.stencil),
      options.sharedRenderbuffer &&
        ((this.sharedRenderbuffer = !0),
        (this.clearDepth = "boolean" != typeof options.clearDepth || options.clearDepth),
        (this._depthBuffer = options.sharedRenderbuffer.rt._depthBuffer)),
      (this.texture = new Texture(null)),
      (this.texture.generateMipmaps = options.generateMipmaps),
      (this.texture.rt = this),
      (this.texture.width = width),
      (this.texture.height = height),
      (this.texture.minFilter = options.minFilter || Texture.LINEAR),
      (this.texture.magFilter = options.magFilter || Texture.LINEAR),
      (this.texture.wrapS = options.wrapS || Texture.CLAMP_TO_EDGE),
      (this.texture.wrapT = options.wrapT || Texture.CLAMP_TO_EDGE),
      (this.texture.format = options.format || Texture.RGBFormat),
      options.type && (this.texture.type = options.type),
      options.multisample &&
        (Renderer.type ? Renderer.type == Renderer.WEBGL2 : Device.graphics.webgl.webgl2) &&
        ((options.multisample = !1),
        (this.multisample = !0),
        (this._rtMultisample = new RenderTarget(width, height, options)),
        (this._rtMultisample.internalMultisample = !0),
        (this._rtMultisample.parent = this),
        (this._rtMultisample._samplesAmount =
          void 0 === options.samplesAmount ? 100 : options.samplesAmount)),
      (this.isRT = !0));
  }
  setSize(width, height) {
    ((this.width = width),
      (this.height = height),
      (this.texture.width = width),
      (this.texture.height = height),
      this.viewport.set(0, 0),
      RenderTarget.renderer.resize(this),
      !this.multisample ||
        (this._rtMultisample.width === width && this._rtMultisample.height === height) ||
        (this._rtMultisample.destroy(),
        (this._rtMultisample = new RenderTarget(width, height, this.options)),
        (this._rtMultisample.internalMultisample = !0),
        (this._rtMultisample.parent = this),
        (this._rtMultisample._samplesAmount =
          void 0 === this.options.samplesAmount ? 100 : this.options.samplesAmount)));
  }
  clone() {
    return new RenderTarget(this.width, this.height, { ...this.options }).copy(this);
  }
  copy(source) {
    ((this.width = source.width), (this.height = source.height));
    let options = { ...this.options };
    return (
      (this.options = options),
      this.viewport.copy(source.viewport),
      (this.stencil = source.stencil),
      source.sharedRenderbuffer &&
        ((this.sharedRenderbuffer = !0),
        (this.clearDepth = source.clearDepth),
        (this._depthBuffer = source._depthBuffer)),
      (this.texture = source.texture.clone()),
      source.multisample &&
        ((options.multisample = !1),
        (this.multisample = !0),
        (this._rtMultisample = new RenderTarget(this.width, this.height, options)),
        (this._rtMultisample.internalMultisample = !0),
        (this._rtMultisample.parent = this),
        (this._rtMultisample._samplesAmount = source._rtMultisample._samplesAmount)),
      this
    );
  }
  createDepthTexture() {
    return (
      (this.depth = new Texture(null)),
      (this.depth.generateMipmaps = !1),
      (this.depth.minFilter = Texture.NEAREST),
      (this.depth.magFilter = Texture.NEAREST),
      (this.depth.wrapS = Texture.CLAMP_TO_EDGE),
      (this.depth.wrapT = Texture.CLAMP_TO_EDGE),
      this._gl && RenderTarget.renderer.destroy(this),
      this.depth
    );
  }
  destroy() {
    RenderTarget.renderer.destroy(this);
  }
  upload() {
    (this._gl || RenderTarget.renderer.upload(this),
      this._rtMultisample && this._rtMultisample.upload());
  }
}
class MultiRenderTarget extends RenderTarget {
  constructor(width, height, options = {}) {
    (super(width, height, options), (this.multi = !0), (this.attachments = [this.texture]));
  }
}
class CubeRenderTarget extends RenderTarget {
  constructor(width, height, options = {}) {
    (super(width, height, options), (this.activeFace = 0), (this.cube = !0));
  }
}
(Class(
  function Shader(_vertexShader, _fragmentShader, _params, _onBeforeBuild, _postfix) {
    "object" == typeof _vertexShader &&
      ((_fragmentShader = _vertexShader.uniforms), (_vertexShader = _vertexShader.name));
    const _this = this;
    ((this.uniforms = Shader.createUniforms(this)),
      (this.side = Shader.FRONT_SIDE),
      (this.blending = Shader.NORMAL_BLENDING),
      (this.colorMask = Shader.COLOR_MASK_NONE),
      (this.polygonOffset = !1),
      (this.polygonOffsetFactor = 0),
      (this.polygonOffsetUnits = 1),
      (this.depthTest = !0),
      (this.depthWrite = !0),
      (this.ssReflections = _params?.ssReflections || !1),
      (this.depthFunc = Shader.DEPTH_FUNC_LESS),
      (this.stencilTest = !1),
      (this.stencilMask = !1),
      (this.wireframe = !1),
      (this.transparent = !1),
      (this.visible = !0),
      (this.persists = !1),
      (this.precision = "high"),
      (this.customCompile = _params?.customCompile || ""),
      (this.onBeforePrecompilePromise = Promise.create()),
      "string" != typeof _fragmentShader &&
        ((_params = _fragmentShader), (_fragmentShader = _vertexShader)),
      (_params = _params || {}),
      (_this.vsParam = _vertexShader),
      (_this.fsParam = _fragmentShader),
      (_this.params = _params),
      (_this.onBeforeBuild = _onBeforeBuild),
      (_this.vsName = _vertexShader),
      (_this.fsName = (_fragmentShader || _vertexShader) + (_postfix || "")),
      _params.vsName && ((_this.vsName = _params.vsName), delete _params.vsName),
      _params.precision && (_this.precision = _params.precision),
      _params.receiveShadow &&
        ((_this.receiveLight = !0), World.RENDERER.shadows && (_this.precision = "high")));
    let vs = _vertexShader,
      fs = _fragmentShader;
    (_params.uilFrom && ((vs = _params.uilFrom), (fs = _params.uilFrom), delete _params.uilFrom),
      (_this.UILPrefix =
        _params.UILPrefix || `${vs}/${fs}/${_params.unique ? _params.unique + "/" : ""}`),
      Shader.parseParams(_params, _this),
      Shader.renderer.findCachedProgram(_this) ||
        Shader.hasAlreadyPreProcessed(_this) ||
        Shader.runPreProcess(_this));
  },
  (_) => {
    function getLightingCode(_this) {
      if (
        (!_this.receiveShadow && Shader.shouldReceiveShadow(_this) && (_this.receiveShadow = !0),
        !_this.receiveLight || _this.isShadow)
      )
        return "";
      let numLights = Lighting.getLighting(_this).position.length / 4;
      return 0 == numLights
        ? Lighting.getShadowUniforms(_this)
        : [
            `#define NUM_LIGHTS ${numLights}`,
            "uniform lights {",
            `vec4 lightPos[${numLights}];`,
            `vec4 lightColor[${numLights}];`,
            `vec4 lightData[${numLights}];`,
            `vec4 lightData2[${numLights}];`,
            `vec4 lightData3[${numLights}];`,
            `vec4 lightProperties[${numLights}];`,
            "};",
          ].join("\n") + Lighting.getShadowUniforms(_this);
    }
    function setupssReflections(code, type, _this) {
      if ("vs" == type) {
        if (!code.includes("vec3 pos = position;"))
          throw `Shader ${_this.vsName} needs to have "vec3 pos = position;" in order for dynamic merging to work`;
        let vsDeferred =
            "\n            vPosDeferred = modelViewMatrix * vec4(pos, 1.);\n            vNormalDeferred = normalMatrix * normal;\n            vST = uv;\n            ",
          main = code.split("vec3 pos = position;");
        ((main[1] = "\n" + vsDeferred + main[1]), (code = main.join("vec3 pos = position;")));
      }
      return code;
    }
    ((Shader.FRONT_SIDE = "shader_front_side"),
      (Shader.BACK_SIDE = "shader_back_side"),
      (Shader.DOUBLE_SIDE = "shader_double_side"),
      (Shader.DOUBLE_SIDE_TRANSPARENCY = "shader_double_side_trasparency"),
      (Shader.ADDITIVE_BLENDING = "shader_additive_blending"),
      (Shader.NORMAL_BLENDING = "shader_normal_blending"),
      (Shader.PREMULTIPLIED_ALPHA_BLENDING = "shader_premultiplied_alpha_blending"),
      (Shader.ADDITIVE_COLOR_ALPHA = "shader_additive_color_alpha"),
      (Shader.REVERSE_PREMULTIPLIED_ALPHA_BLENDING = "shader_reverse_premultiplied_alpha_blending"),
      (Shader.MAX = "shader_max"),
      (Shader.MIN = "shader_min"),
      (Shader.CUSTOM_DEPTH = "shader_custom_depth"),
      (Shader.COLOR_MASK_RGB = "shader_colormask_rgb"),
      (Shader.COLOR_MASK_RGBA = "shader_colormask_rgba"),
      (Shader.COLOR_MASK_NONE = "shader_colormask_none"),
      (Shader.DEPTH_FUNC_NEVER = "shader_depth_func_never"),
      (Shader.DEPTH_FUNC_LESS = "shader_depth_func_less"),
      (Shader.DEPTH_FUNC_EQUAL = "shader_depth_func_equal"),
      (Shader.DEPTH_FUNC_LEQUAL = "shader_depth_func_lequal"),
      (Shader.DEPTH_FUNC_GREATER = "shader_depth_func_greater"),
      (Shader.DEPTH_FUNC_NOTEQUAL = "shader_depth_func_notequal"),
      (Shader.DEPTH_FUNC_GEQUAL = "shader_depth_func_gequal"),
      (Shader.DEPTH_FUNC_ALWAYS = "shader_depth_func_always"),
      (Shader.parseParams = function (_params, _this) {
        for (let key in _params)
          if ("receiveShadow" == key) _this.receiveShadow = _params[key];
          else if ("receiveLight" == key) _this.receiveLight = _params[key];
          else if (_params[key] && void 0 !== _params[key].value)
            window.UILStorage && UILStorage.hasData()
              ? ((_this.uniforms[key] =
                  UILStorage.parse(_this.UILPrefix + key, _params[key].value) || _params[key]),
                _params[key].ubo && (_this.uniforms[key].ubo = !0))
              : (_this.uniforms[key] = _params[key]);
          else {
            if ("unique" == key) continue;
            _this[key] = _params[key];
          }
      }),
      (Shader.runPreProcess = function (shader) {
        if (
          ((shader.vertexShader = Shader.process(
            Shaders.getShader(shader.vsParam + ".vs"),
            "vs",
            shader,
            shader.onBeforeBuild,
          )),
          (shader.fragmentShader = Shader.process(
            Shaders.getShader(shader.fsParam + ".fs"),
            "fs",
            shader,
            shader.onBeforeBuild,
          )),
          shader.vertexShader.includes("//js") && !window[shader.vsName])
        ) {
          let code = shader.vertexShader.split("\n"),
            adders = [];
          (code.forEach((line) => {
            if (line.includes("//js")) {
              let name = line.split(" ")[2].replace(";", ""),
                value = line.split("//js ")[1].replace(";", "");
              adders.push((obj) => {
                obj[name] = { value: eval(value) };
              });
            } else if (line.includes("sampler2D")) {
              let name = line.split(" ")[2].replace(";", "");
              if (name.includes("sampler")) return;
              adders.push((obj) => {
                ((obj[name] = { value: null }),
                  line.includes("repeat") && (obj[name].getTexture = Utils3D.getRepeatTexture));
              });
            }
          }),
            (window[shader.vsName] = function (_mesh, _shader) {
              let uniforms = {};
              (adders.forEach((addTo) => addTo(uniforms)), _shader.addUniforms(uniforms));
            }));
        }
      }),
      (Shader.process = function (code, type, _this, _onBeforeBuild) {
        const WEBGL2 = Renderer.type == Renderer.WEBGL2;
        if (!code) throw "No shader found! " + _this.vsName + " | " + _this.fsName;
        const externalOES =
            code.includes("samplerExternalOES") && window.AURA && "android" == Device.system.os,
          standardDeriv = !WEBGL2 && code.includes(["fwidth", "dFdx", "dFdy"]),
          drawBuffers =
            !WEBGL2 &&
            code.includes(["gl_FragData", "#drawbuffer"]) &&
            window.World &&
            World.NUKE.useDrawBuffers;
        let levelOfDetail =
          !WEBGL2 &&
          code.includes([
            "textureGrad",
            "textureProjGrad",
            "texture2DGrad",
            "textureCubeGrad",
            "texture2DProjGrad",
          ]);
        levelOfDetail ||
          WEBGL2 ||
          "fs" !== type ||
          (levelOfDetail = code.includes([
            "textureLod",
            "texture2DLod",
            "textureCubeLod",
            "texture2DProjLod",
          ]));
        const layoutsDefined = code.includes("layout") || _this.ssReflections;
        let header;
        if (
          ((header =
            "vs" == type
              ? [
                  "#version 300 es",
                  externalOES ? "#extension GL_OES_EGL_image_external_essl3 : require" : "",
                  levelOfDetail ? "#extension GL_EXT_shader_texture_lod : enable" : "",
                  `precision ${_this.precision}p float;`,
                  `precision ${_this.precision}p int;`,
                  WEBGL2 ? `precision ${_this.precision}p sampler3D;` : "",
                  WEBGL2 ? `precision ${_this.precision}p usampler2D;` : "",
                  WEBGL2 ? `precision ${_this.precision}p isampler2D;` : "",
                  "attribute vec2 uv;",
                  "attribute vec3 position;",
                  "attribute vec3 normal;",
                  "uniform mat3 normalMatrix;",
                  "uniform mat4 modelMatrix;",
                  "uniform mat4 modelViewMatrix;",
                  "uniform global {",
                  "mat4 projectionMatrix;",
                  "mat4 viewMatrix;",
                  "vec3 cameraPosition;",
                  "vec4 cameraQuaternion;",
                  "vec2 resolution;",
                  "float time;",
                  "float timeScale;",
                  "};",
                ].join("\n")
              : [
                  "#version 300 es",
                  externalOES ? "#extension GL_OES_EGL_image_external_essl3 : require" : "",
                  standardDeriv ? "#extension GL_OES_standard_derivatives : enable" : "",
                  drawBuffers ? "#extension GL_EXT_draw_buffers : require" : "",
                  levelOfDetail ? "#extension GL_EXT_shader_texture_lod : enable" : "",
                  `precision ${_this.precision}p float;`,
                  `precision ${_this.precision}p int;`,
                  WEBGL2 ? `precision ${_this.precision}p sampler3D;` : "",
                  WEBGL2 ? `precision ${_this.precision}p usampler2D;` : "",
                  WEBGL2 ? `precision ${_this.precision}p isampler2D;` : "",
                  "uniform mat3 normalMatrix;",
                  "uniform mat4 modelMatrix;",
                  "uniform mat4 modelViewMatrix;",
                  "uniform global {",
                  "mat4 projectionMatrix;",
                  "mat4 viewMatrix;",
                  "vec3 cameraPosition;",
                  "vec4 cameraQuaternion;",
                  "vec2 resolution;",
                  "float time;",
                  "float timeScale;",
                  "};",
                  layoutsDefined ? "" : "out vec4 FragColor;",
                ].join("\n")),
          (header += "\n__ACTIVE_THEORY_LIGHTS__\n\n"),
          window.AURA && (header += "#define AURA\n"),
          _this.defines && _this.defines.forEach((d) => (header += `#define ${d.toUpperCase()}\n`)),
          _onBeforeBuild && (code = _onBeforeBuild(code, type)),
          _this.ssReflections)
        ) {
          let GIVaryings = [
            "uniform float ssReflectivity;",
            "uniform float ssIORrefl;",
            "uniform float ssRougness;",
            "uniform float ssgiIntensity;",
            "uniform sampler2D tReflectivity;",
            "uniform sampler2D tRoughness;",
            "varying vec4 vPosDeferred;",
            "varying vec3 vNormalDeferred;",
            "varying vec2 vST;",
          ].join("\n");
          header += GIVaryings;
        }
        let split = code.split("\n");
        for (let i = split.length - 1; i > -1; i--) {
          let line = split[i];
          if (line.includes("uniform sampler2D")) {
            let name = line.split("sampler2D ")[1].replace(";", "").trim();
            _this.uniforms[name] || (_this.uniforms[name] = { value: null });
          }
        }
        if (((code = header + code), _this.ssReflections && "fs" == type)) {
          let buffersDeferred =
              "\n            float ssReflectionMap = texture(tReflectivity, vST).r;\n            float ssRougnessMap = texture(tRoughness, vST).r;\n            #drawbuffer PositionLayer gl_FragColor = vPosDeferred;\n            #drawbuffer NormalsLayer gl_FragColor = vec4(vNormalDeferred, 1.);\n            #drawbuffer ReflectivityLayer gl_FragColor = vec4(ssIORrefl, ssReflectivity * ssReflectionMap, ssRougness * ssRougnessMap, ssgiIntensity);\n            ",
            main = code.split("main() {");
          ((main[1] = "\n" + buffersDeferred + main[1]), (code = main.join("main() {")));
        }
        return code;
      }));
    const prototype = Shader.prototype;
    ((prototype.copyUniformsTo = function (shader, linked, ignore) {
      for (let key in this.uniforms)
        void 0 !== this.uniforms[key] &&
          ((ignore && ignore.includes?.(key)) ||
            (shader.uniforms[key] = linked
              ? this.uniforms[key]
              : { type: this.uniforms[key].type, value: this.uniforms[key].value }));
    }),
      (prototype.replicateUniformsTo = function (shader) {
        ((shader.uniforms = this.uniforms),
          (shader._uniformKeys = this._uniformKeys),
          (shader._uniformValues = this._uniformValues));
      }),
      (prototype.addUniforms = function (uniforms) {
        uniforms.UILPrefix && ((this.UILPrefix = uniforms.UILPrefix), delete uniforms.UILPrefix);
        for (let key in uniforms)
          (this.hotReloading && this.uniforms[key]) || (this.uniforms[key] = uniforms[key]);
      }),
      (prototype.draw = function (mesh, geom) {
        (this.receiveLight && !this.__lighting && Lighting.getLighting(this),
          Shader.renderer.draw(this, mesh, geom));
      }),
      (prototype.upload = function (mesh, geom) {
        (!this.receiveShadow && Shader.shouldReceiveShadow(this) && (this.receiveShadow = !0),
          Shader.renderer.upload(this, mesh, geom),
          this.receiveShadow && !this.shadow && Lighting.initShadowShader(this, mesh));
      }),
      (prototype.destroy = function () {
        (this.persists || (Shader.renderer.destroy(this), this.shadow && this.shadow.destroy()),
          this.receiveLight && Lighting.destroyShader(this));
      }),
      (prototype.onBeforeCompile = function (code, type) {
        const WEBGL2 = Renderer.type == Renderer.WEBGL2;
        "}" != (code = code.trim())[code.length - 1] && (code += "\n}");
        let p = this.mesh,
          scene = World.SCENE;
        for (; p;) (p instanceof Scene && (scene = p), (p = p._parent));
        (scene.nuke && scene.nuke.onBeforeShaderCompile
          ? scene.nuke.onBeforeShaderCompile(this.mesh)
          : this.onBeforePrecompilePromise.resolve(),
          this.receiveShadow && (this.receiveLight = !0));
        let varyings = [],
          uniforms = [];
        (this.ssReflections && (code = setupssReflections(code, type, this)),
          (code = code.split("\n")).forEach((line, index) => {
            ("fs" == type &&
              line.includes("#drawbuffer") &&
              (line.includes("#drawbuffer Color")
                ? (code[index] = line.replace("#drawbuffer Color", ""))
                : (code[index] = "")),
              line.includes("varying") && varyings.push(line.trim()),
              line.includes("uniform") && uniforms.push(line.trim()));
          }),
          (code = code.join("\n")));
        const process = function (array) {
          let replace,
            counts = [];
          (array.forEach((value) => {
            let count = 0;
            (array.forEach((v2) => {
              value == v2 && count++;
            }),
              count > 1 &&
                (replace || (replace = []),
                replace.includes(value) || (replace.push(value), counts.push(count))));
          }),
            replace &&
              replace.forEach((value, i) => {
                let count = counts[i];
                for (let j = 0; j < count - 1; j++) {
                  let index = code.lastIndexOf(value);
                  code = code.substring(0, index) + code.substring(index + value.length);
                }
              }));
        };
        (process(varyings),
          process(uniforms),
          "fs" == type &&
            (WEBGL2
              ? code.includes("gl_FragColor") && (code = code.replace(/gl_FragColor/g, "FragColor"))
              : code.includes("#applyShadow") && (code = code.replace("#applyShadow", ""))),
          (code = code.replace("__ACTIVE_THEORY_LIGHTS__", getLightingCode(this))),
          "fs" == type &&
            code.includes("SHADOW_MAPS") &&
            (code = require("GLSLOptimizer")(
              code.replaceAll("SHADOW_COUNT", Lighting.getShadowCount(this)),
            )),
          this.preCompile && (code = this.preCompile(code, type)));
        let converter = require("ShaderCode");
        return (code = WEBGL2
          ? converter.convertWebGL2(code, type)
          : converter.convertWebGL1(code, type));
      }),
      (prototype.set = function (key, value, ref) {
        let _this = ref || this;
        return _this.uniforms[key]
          ? (void 0 !== value &&
              (TweenManager.clearTween(_this.uniforms[key]),
              (_this.uniforms[key].value = value),
              _this.ubo && (_this.ubo.needsUpdate = !0)),
            _this.uniforms[key].value)
          : console.warn(`No key ${key} found on shader`, _this);
      }),
      (prototype.get = function (key, ref) {
        let _this = ref || this;
        return _this.uniforms[key] && _this.uniforms[key].value;
      }),
      (prototype.tween = function (key, value, time, ease, delay, callback, update, scaledTime) {
        return "number" == typeof value
          ? tween(
              this.uniforms[key],
              { value: value },
              time,
              ease,
              delay,
              callback,
              update,
              null,
              scaledTime,
            )
          : tween(
              this.uniforms[key].value,
              value,
              time,
              ease,
              delay,
              callback,
              update,
              null,
              scaledTime,
            );
      }),
      (prototype.clone = function (noShadows, postfix) {
        const _this = this;
        noShadows && (_this.params.receiveShadow = !1);
        let shader = new Shader(_this.vsParam, _this.fsParam, _this.params, null, postfix);
        for (let key in _this)
          key.includes(["vsName", "fsName", "uniforms", "_uniform", "_gl"]) ||
            "function" == typeof _this[key] ||
            (shader[key] = _this[key]);
        for (let key in _this.uniforms)
          shader.uniforms[key] = {
            type: _this.uniforms[key].type,
            value: _this.uniforms[key].value,
          };
        return shader;
      }),
      (prototype.resetProgram = function () {
        (this.destroy(),
          (this.vertexShader =
            this.restoreVS ||
            Shader.process(Shaders.getShader(this.vsName + ".vs"), "vs", this, this.onBeforeBuild)),
          (this.fragmentShader =
            this.restoreFS ||
            Shader.process(
              Shaders.getShader(this.fsName + ".fs"),
              "fs",
              this,
              this.onBeforeBuild,
            )));
      }));
    var _shaderShadowMap = {},
      _emptyShadowMap;
    Object.defineProperty(prototype, "receiveShadow", {
      set: function (v) {
        ((_shaderShadowMap[this.vsName + "_" + this.fsName] = v),
          (this._receiveShadow = v),
          v &&
            !this.uniforms.shadowMap &&
            (_emptyShadowMap || (_emptyShadowMap = [Utils3D.getEmptyTexture()]),
            (this.uniforms.shadowMap = { value: _emptyShadowMap })));
      },
      get: function () {
        return this._receiveShadow;
      },
    });
    let shaders = {};
    ((Shader.hasAlreadyPreProcessed = function (shader) {
      let key = shader.vsName + "_" + shader.vsName + "_" + shader.customCompile;
      return shaders[key];
    }),
      (Shader.registerPreProcess = function (shader) {
        let key = shader.vsName + "_" + shader.vsName + "_" + shader.customCompile;
        shaders[key] = !0;
      }),
      (Shader.shouldReceiveShadow = function (shader) {
        return _shaderShadowMap[shader.vsName + "_" + shader.fsName];
      }));
  },
),
  (Shader.createUniforms = function (shader) {
    let uniforms = {},
      handler = {
        set(target, property, value) {
          ((target[property] = value),
            (shader._uniformKeys.length = 0),
            (shader._uniformValues.length = 0));
          for (let key in uniforms)
            (shader._uniformKeys.push(key), shader._uniformValues.push(uniforms[key]));
          return !0;
        },
      };
    return ((shader._uniformValues = []), (shader._uniformKeys = []), new Proxy(uniforms, handler));
  }),
