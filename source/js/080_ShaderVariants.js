  Class(function ShaderVariants(_params = {}) {
    const _this = this;
    var _target,
      _destination,
      _map = {};
    const LERP = _params.lerp || 0.07;
    function generate(key, shaderOrUniforms) {
      let uniforms,
        prefix =
          shaderOrUniforms.UILPrefix?.split("/")[0] ||
          _this.parent.uilInput?.prefix ||
          Utils.getConstructorName(_this.parent);
      ((prefix += "_shaderVariants_" + key),
        (uniforms =
          Array.isArray(shaderOrUniforms) || shaderOrUniforms.uniforms
            ? shaderOrUniforms.uniforms
            : shaderOrUniforms));
      let newUniforms = {};
      for (let key in uniforms) {
        let uni = uniforms[key];
        ("string" == typeof uni.value && (uni.value = Number(uni.value)),
          uni.ignoreVariants || uni.ignoreUIL || (newUniforms[key] = uniforms[key]));
      }
      let uilFolder = _this.parent.uilFolder;
      return (
        uilFolder || (uilFolder = shaderOrUniforms.mesh?.__uilGroup),
        [newUniforms, prefix, uilFolder]
      );
    }
    (_this.parent.startRender(function loop() {
      _destination && ShaderUIL.lerpShader(_destination, _target, LERP);
    }),
      (_this.parent.createShaderOverride = function createShaderOverride(key, inUniforms, active) {
        if (inUniforms.uniforms)
          throw "Using an entire shader for createShaderOverride is not what you want. Just pass in the uniforms that are meant to be overriden.";
        let [uniforms, prefix, uilFolder] = generate(key, inUniforms),
          shader = ShaderUIL.createOverride(prefix, uniforms, null, null, !active);
        (ShaderUIL.add(shader, uilFolder).setLabel(`Shader: ${key}`),
          active &&
            _this.parent.startRender((_) => {
              ShaderUIL.lerpShader(shader, uniforms, 1);
            }));
      }),
      (_this.parent.createShaderVariant = function createShaderVariant(key, shaderOrUniforms) {
        let [uniforms, prefix, uilFolder] = generate(key, shaderOrUniforms),
          shader = ShaderUIL.createOverride(prefix, uniforms, null, null, !0);
        (ShaderUIL.add(shader, uilFolder).setLabel(`Shader: ${key}`),
          (_map[key] = shader),
          _target || (_target = shader),
          _destination ||
            (_destination = ShaderUIL.createOverride(
              "OverrideDestination" + Utils.uuid(),
              uniforms,
              null,
              null,
            )));
      }),
      (_this.parent.setShaderVariant = function setShaderVariant(key) {
        if (!(_target = _map[key])) throw `No Shader variant ${key}`;
      }));
  }));
class Texture {
  constructor(img) {
    ((this.magFilter = Texture.LINEAR),
      (this.minFilter = Texture.LINEAR_MIPMAP),
      (this.format = Texture.RGBAFormat),
      (this.wrapS = this.wrapT = Texture.CLAMP_TO_EDGE),
      (this._image = img),
      (this.needsUpdate = !0),
      (this.generateMipmaps = !0),
      (this.anisotropy = 1),
      (this.type = Texture.UNSIGNED_BYTE),
      (this.isTexture = !0),
      img && img.onCreateTexture && img.onCreateTexture(this));
  }
  set image(img) {
    ((this._image = img), img && img.onCreateTexture && img.onCreateTexture(this));
  }
  get image() {
    return this._image;
  }
  upload() {
    this._gl || Texture.renderer.upload(this);
  }
  destroy() {
    (Texture.renderer.destroy(this), (this._image = null));
  }
  clone() {
    let texture = new Texture(this.img);
    return (
      (texture.format = this.format),
      (texture.type = this.type),
      (texture.anisotropy = this.anisotropy),
      (texture.wrapS = this.wrapS),
      (texture.wrapT = this.wrapT),
      (texture.generateMipmaps = this.generateMipmaps),
      (texture.minFilter = this.minFilter),
      (texture.magFilter = this.magFilter),
      texture
    );
  }
}
class DataTexture extends Texture {
  constructor(data, width, height, format, type, filter = null) {
    (super(),
      format && (this.format = format),
      (this.width = width),
      (this.height = height),
      (this.data = data),
      (this.minFilter = this.magFilter = filter || Texture.NEAREST),
      (this.generateMipmaps = !1),
      (this.type = type || Texture.FLOAT),
      (this.isDataTexture = !0),
      (this.destroyDataAfterUpload = !1));
  }
  uploadAsync() {
    return Texture.renderer.uploadAsync(this);
  }
}
class Texture3D extends Texture {
  constructor(image, width, height, depth, format, type, filter = null) {
    (super(),
      (this.format = format || Texture.RGBAFormat),
      (this.width = width),
      (this.height = height),
      (this.depth = depth),
      (this.image = image),
      (this.minFilter = this.magFilter = filter || Texture.LINEAR),
      (this.wrapS = this.wrapT = this.wrapR = Texture.CLAMP_TO_EDGE),
      (this.generateMipmaps = !1),
      (this.type = type || Texture.FLOAT),
      (this.isTexture3D = !0));
  }
}
((Texture.NEAREST = "texture_nearest"),
  (Texture.CLAMP_TO_EDGE = "texture_clamp"),
  (Texture.REPEAT = "texture_repeat"),
  (Texture.MIRROR_REPEAT = "texture_mirror_repeat"),
  (Texture.LINEAR = "texture_linear"),
  (Texture.LINEAR_MIPMAP = "texture_linear_mip"),
  (Texture.LINEAR_MIPMAP_NEAREST = "texture_linear_mip_nearest"),
  (Texture.NEAREST_MIPMAP = "texture_nearest_mip"),
  (Texture.RFormat = "texture_rFormat"),
  (Texture.RGFormat = "texture_rgFormat"),
  (Texture.RGBFormat = "texture_rgbFormat"),
  (Texture.RGBAFormat = "texture_rgbaFormat"),
  (Texture.UNSIGNED_BYTE = "texture_unsigned_byte"),
  (Texture.DEPTH = "texture_depth"),
  (Texture.FLOAT = "texture_float"),
  (Texture.HALF_FLOAT = "texture_half_float"),
  (Texture.UNSIGNED_INTEGER = "texture_unsigned_integer"),
  (Texture.INTEGER = "texture_integer"),
  Module(function GLSLOptimizer() {
    this.exports = function (code) {
      return (function unrollLoops(string) {
        return string.replace(
          /#pragma unroll_loop[\s]+?for \(int i \= (\d+)\; i < (\d+)\; i\+\+\) \{([\s\S]+?)(?=\})\}/g,
          function replace(match, start, end, snippet) {
            let unroll = "";
            for (let i = parseInt(start); i < parseInt(end); i++)
              unroll += snippet.replace(/\[i\]/g, "[" + i + "]");
            return unroll;
          },
        );
      })(code);
    };
  }),
  Module(function GLTypes() {
    function getFormat(texture) {
      let _gl = Renderer.context,
        integer = texture.type === Texture.UNSIGNED_INTEGER || texture.type === Texture.INTEGER;
      switch (texture.format) {
        case Texture.RGBAFormat:
          return integer ? _gl.RGBA_INTEGER : _gl.RGBA;
        case Texture.RGBFormat:
          return integer ? _gl.RGB_INTEGER : _gl.RGB;
        case Texture.RGFormat:
          return integer ? _gl.RG_INTEGER : _gl.RG;
        case Texture.RFormat:
          return integer ? _gl.RED_INTEGER : _gl.RED;
      }
    }
    function getInternalFormat(texture) {
      let _gl = Renderer.context;
      if (Renderer.type !== Renderer.WEBGL2)
        return texture.format === Texture.RGBAFormat ? _gl.RGBA : _gl.RGB;
      switch (texture.format) {
        case Texture.RGBAFormat:
          switch (texture.type) {
            case Texture.FLOAT:
              return _gl.RGBA32F;
            case Texture.HALF_FLOAT:
              return _gl.RGBA16F;
            case Texture.UNSIGNED_INTEGER:
              return _gl.RGBA32UI;
            case Texture.INTEGER:
              return _gl.RGBA32I;
            case Texture.UNSIGNED_BYTE:
              return _gl.RGBA8;
          }
          break;
        case Texture.RGBFormat:
          switch (texture.type) {
            case Texture.FLOAT:
              return _gl.RGB32F;
            case Texture.HALF_FLOAT:
              return _gl.RGB16F;
            case Texture.UNSIGNED_INTEGER:
              return _gl.RGB32UI;
            case Texture.INTEGER:
              return _gl.RGB32I;
            case Texture.UNSIGNED_BYTE:
              return _gl.RGB8;
          }
          break;
        case Texture.RGFormat:
          switch (texture.type) {
            case Texture.FLOAT:
              return _gl.RG32F;
            case Texture.HALF_FLOAT:
              return _gl.RG16F;
            case Texture.UNSIGNED_INTEGER:
              return _gl.RG32UI;
            case Texture.INTEGER:
              return _gl.RG32I;
            case Texture.UNSIGNED_BYTE:
              return _gl.RG8;
          }
          break;
        case Texture.RFormat:
          switch (texture.type) {
            case Texture.FLOAT:
              return _gl.R32F;
            case Texture.HALF_FLOAT:
              return _gl.R16F;
            case Texture.UNSIGNED_INTEGER:
              return _gl.R32UI;
            case Texture.INTEGER:
              return _gl.R32I;
            case Texture.UNSIGNED_BYTE:
              return _gl.R8;
          }
      }
    }
    function getType(texture) {
      let _gl = Renderer.context;
      switch (texture.type) {
        case Texture.FLOAT:
          return _gl.FLOAT;
        case Texture.HALF_FLOAT:
          return Renderer.type == Renderer.WEBGL2
            ? _gl.HALF_FLOAT
            : Renderer.extensions.halfFloat.HALF_FLOAT_OES;
        case Texture.UNSIGNED_INTEGER:
          return _gl.UNSIGNED_INT;
        case Texture.INTEGER:
          return _gl.INT;
        default:
          return _gl.UNSIGNED_BYTE;
      }
    }
    this.exports = {
      getFormat: getFormat,
      getInternalFormat: getInternalFormat,
      getProperty: function getProperty(property) {
        let _gl = Renderer.context;
        switch (property) {
          case Texture.NEAREST:
            return _gl.NEAREST;
          case Texture.LINEAR:
            return _gl.LINEAR;
          case Texture.LINEAR_MIPMAP:
            return _gl.LINEAR_MIPMAP_LINEAR;
          case Texture.NEAREST_MIPMAP:
            return _gl.NEAREST_MIPMAP_LINEAR;
          case Texture.LINEAR_MIPMAP_NEAREST:
            return _gl.LINEAR_MIPMAP_NEAREST;
          case Texture.CLAMP_TO_EDGE:
            return _gl.CLAMP_TO_EDGE;
          case Texture.REPEAT:
            return _gl.REPEAT;
          case Texture.MIRROR_REPEAT:
            return _gl.MIRRORED_REPEAT;
        }
      },
      getType: getType,
      getFloatParams: function getFloatParams(texture) {
        return {
          internalformat: getInternalFormat(texture),
          format: getFormat(texture),
          type: getType(texture),
        };
      },
      getGLTypeForTypedArray: function getGLTypeForTypedArray(typedArray) {
        let _gl = Renderer.context;
        return typedArray instanceof Float32Array
          ? _gl.FLOAT
          : typedArray instanceof Int32Array
            ? _gl.INT
            : typedArray instanceof Uint32Array
              ? _gl.UNSIGNED_INT
              : typedArray instanceof Int16Array
                ? _gl.SHORT
                : typedArray instanceof Uint16Array
                  ? _gl.UNSIGNED_SHORT
                  : typedArray instanceof Int8Array
                    ? _gl.BYTE
                    : typedArray instanceof Uint8Array || typedArray instanceof Uint8ClampedArray
                      ? _gl.UNSIGNED_BYTE
                      : _gl.FLOAT;
      },
    };
  }),
