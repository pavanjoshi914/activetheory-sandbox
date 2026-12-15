  Class(function MatrixWasm() {
    const _this = this;
    let registry, wasmExports;
    window.FinalizationRegistry &&
      (registry = new FinalizationRegistry((heldValue) => {
        wasmExports.free_matrix(heldValue.ptr);
      }));
    let promise = Promise.create();
    (async function loadWasm() {
      try {
        const bytes = Uint8Array.from(
            atob(
              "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",
            ),
            (c) => c.charCodeAt(0),
          ),
          module = await WebAssembly.compile(bytes),
          memory = new WebAssembly.Memory({ initial: 5 });
        const moduleImports = {
            env: {
              memory: memory,
              emscripten_resize_heap: function emscripten_resize_heap(newSize) {
                const currentPages = memory.buffer.byteLength / 65536,
                  requiredPages = Math.ceil(newSize / 65536);
                if (!(requiredPages > currentPages)) return !1;
                {
                  const pagesToGrow = requiredPages - currentPages;
                  try {
                    return (
                      memory.grow(pagesToGrow),
                      (function onMemoryGrowth(newBuffer) {
                        (console.log("Memory grew!"), (currentBuffer = newBuffer));
                      })(memory.buffer),
                      !0
                    );
                  } catch (error) {
                    return (console.error("Failed to resize heap:", error), !1);
                  }
                }
              },
            },
          },
          instance = await WebAssembly.instantiate(module, moduleImports);
        let currentBuffer = memory.buffer;
        return instance.exports;
      } catch (e) {}
    })().then((exports) => {
      (promise.resolve(),
        exports &&
          ((wasmExports = exports),
          (_this.multiply = function (a, b, c) {
            (a.elements.ptr || _this.allocate(a),
              b.elements.ptr || _this.allocate(b),
              c.elements.ptr || _this.allocate(c),
              wasmExports.multiply_matrices(a.elements.ptr, b.elements.ptr, c.elements.ptr));
          }),
          (_this.getInverse = function (out, m) {
            (out.elements.ptr || _this.allocate(out),
              m.elements.ptr || _this.allocate(m),
              wasmExports.getInverse(out.elements.ptr, m.elements.ptr));
          })));
    });
    const _identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    ((_this.allocate = function (ref) {
      if (ref.elements?.ptr) return;
      if (!wasmExports) return void (ref.elements || (ref.elements = _identity.slice()));
      const ptr = wasmExports.allocate_matrix(),
        elements = new Float32Array(wasmExports.memory.buffer, ptr, 16);
      (elements.set(ref.elements || _identity, 0),
        (elements.ptr = ptr),
        (ref.elements = elements),
        registry?.register(ref, ref.elements));
    }),
      (_this.ready = function () {
        return promise;
      }));
  }, "static"),
  Module(function ShaderCode() {
    let textureExpression = /texture(2D|Cube)?(\w+)?\s*\(/g;
    function removeUBO(code, name) {
      let uniforms = code.split(`uniform ${name} {`)[1];
      ((uniforms = uniforms.split("};")[0]),
        (uniforms = uniforms.split("\n")),
        uniforms.forEach((u) => {
          (u = u.trim()).length && (code = code.replace(u, "uniform " + u));
        }));
      let split = code.split(`uniform ${name} {`);
      return (
        (split[1] = split[1].replace("};", "")),
        (code = (code = split.join("")).replace(`uniform ${name} {`, ""))
      );
    }
    this.exports = {
      convertWebGL1: function convertWebGL1(code, type) {
        return (
          (code = (code = code.replace("#version 300 es", "")).replace(
            "out vec4 FragColor;",
            "",
          )).includes("samplerExternalOES") &&
            (code = code.replace("samplerExternalOES", "sampler2D")),
          (code = code.replace(
            textureExpression,
            function (match, samplerType, suffix = "", offset, origCode) {
              if (!samplerType) {
                let name = origCode
                  .substring(offset + match.length)
                  .split(",", 1)[0]
                  ?.trim();
                (name && (samplerType = new RegExp(`sampler(\\w+)\\s+${name}`).exec(origCode)?.[1]),
                  samplerType || (samplerType = "2D"));
              }
              if (
                (suffix.endsWith("EXT") && (suffix = suffix.slice(0, -3)),
                "vs" === type && ["Lod", "ProjLod"].includes(suffix))
              )
                return `texture${samplerType}${suffix}(`;
              if (["Lod", "Grad", "ProjLod", "ProjGrad"].includes(suffix)) {
                if (Renderer.extensions.lod) return `texture${samplerType}${suffix}EXT(`;
                suffix.endsWith("Lod") && (suffix = suffix.slice(0, -3));
              }
              return `texture${samplerType}${suffix}(`;
            },
          )).includes("uniform global {") && (code = removeUBO(code, "global")),
          code.includes("uniform ubo {") && (code = removeUBO(code, "ubo")),
          code.includes("uniform lights {") && (code = removeUBO(code, "lights")),
          code
        );
      },
      convertWebGL2: function convertWebGL2(code, type) {
        return (
          !(code = (code =
            "vs" == type
              ? (code = code.replace(/attribute/g, "in")).replace(/varying/g, "out")
              : code.replace(/varying/g, "in")).replace(
            textureExpression,
            function (match, samplerType, suffix = "") {
              return (
                suffix.endsWith("EXT") && (suffix = suffix.slice(0, -3)),
                `texture${suffix}(`
              );
            },
          )).includes("samplerExternalOES") ||
            ("android" == Device.system.os && window.AURA) ||
            (code = code.replace("samplerExternalOES", "sampler2D")),
          Renderer.UBO
            ? (code.includes("uniform global {") &&
                (code = code.replace("uniform global", "layout(std140) uniform global")),
              code.includes("uniform ubo {") &&
                (code = code.replace("uniform ubo", "layout(std140) uniform ubo")),
              Lighting.UBO
                ? code.includes("uniform lights {") &&
                  (code = code.replace("uniform lights", "layout(std140) uniform lights"))
                : code.includes("uniform lights {") && (code = removeUBO(code, "lights")))
            : (code.includes("uniform global {") && (code = removeUBO(code, "global")),
              code.includes("uniform ubo {") && (code = removeUBO(code, "ubo")),
              code.includes("uniform lights {") && (code = removeUBO(code, "lights"))),
          code
        );
      },
    };
  }));
class UBO {
  constructor(location, gl = Renderer.context) {
    ((this.gl = gl), (this.arrays = []));
    for (let i = 0; i < 30; i++) this.arrays.push([]);
    ((this.arrayIndex = 0),
      (this.objects = []),
      (this.location = location),
      (this.data = null),
      (this.lastUpdate = 0));
  }
  _getSize(uniform) {
    let obj = uniform.value;
    return Array.isArray(obj)
      ? uniform.components
        ? (obj.length / uniform.components) * 16
        : 16 * obj.length
      : obj instanceof Vector2
        ? 8
        : obj instanceof Vector3 || obj instanceof Vector4 || obj instanceof Color
          ? 16
          : obj instanceof Matrix4
            ? 64
            : obj instanceof Matrix3
              ? 48
              : obj instanceof Quaternion
                ? 16
                : 4;
  }
  _getValues(uniform) {
    let obj = uniform.value;
    return Array.isArray(obj)
      ? obj
      : obj instanceof Vector2
        ? this._array(obj.x, obj.y)
        : obj instanceof Vector3
          ? this._array(obj.x, obj.y, obj.z)
          : obj instanceof Matrix4 || obj instanceof Matrix3
            ? obj.elements
            : obj instanceof Color
              ? this._array(obj.r, obj.g, obj.b)
              : obj instanceof Quaternion
                ? this._array(obj.x, obj.y, obj.z, obj.w)
                : this._array(obj);
  }
  _array() {
    this.arrayIndex++ >= this.arrays.length - 1 && (this.arrayIndex = 0);
    let array = this.arrays[this.arrayIndex];
    return ((array.length = 0), array.push.apply(array, arguments), array);
  }
  clear() {
    for (let i = 0; i < this.arrays.length; i++) this.arrays[i].length = 0;
  }
  calculate() {
    let len = this.objects.length,
      chunk = 16,
      tsize = 0,
      offset = 0,
      size = 0;
    for (let i = 0; i < len; i++) {
      let obj = this.objects[i];
      ((size = this._getSize(obj)),
        (tsize = chunk - size),
        tsize < 0 && chunk < 16
          ? ((offset += chunk), i > 0 && (this.objects[i - 1].chunkLen += chunk), (chunk = 16))
          : (tsize < 0 && 16 == chunk) || (0 == tsize ? (chunk = 16) : (chunk -= size)),
        (obj.offset = offset / 4),
        (obj.chunkLen = size / 4),
        (obj.dataLen = size / 4),
        (offset += size));
    }
    return (
      offset % 16 != 0 &&
        ((this.objects[this.objects.length - 1].chunkLen += chunk / 4), (offset += chunk)),
      offset / 4
    );
  }
  compileData() {
    let i,
      array = this._array(),
      len = this.calculate();
    for (i = 0; i < len; i++) array[i] = 0;
    for (i = 0; i < this.objects.length; i++) {
      let obj = this.objects[i],
        values = this._getValues(obj);
      for (let j = 0; j < values.length; j++) array[obj.offset + j] = values[j];
    }
    return array;
  }
  upload() {
    if (this.data) return;
    let gl = Renderer.context,
      array = this.compileData();
    array.length &&
      ((this.data = new Float32Array(array)),
      (this.buffer = gl.createBuffer()),
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.buffer),
      gl.bufferData(gl.UNIFORM_BUFFER, this.data, gl.DYNAMIC_DRAW),
      gl.bindBuffer(gl.UNIFORM_BUFFER, null),
      gl.bindBufferBase(gl.UNIFORM_BUFFER, this.location, this.buffer));
  }
  bind(program, name) {
    (this.data || this.upload(), this.needsUpdate && this.update());
    let location,
      gl = Renderer.context;
    ((location =
      program == this.lastProgram && name == this.lastName && void 0 !== this.lastLocation
        ? this.lastLocation
        : gl.getUniformBlockIndex(program, name)),
      location > 99999 ||
        -1 == location ||
        (gl.uniformBlockBinding(program, location, this.location),
        gl.bindBufferBase(gl.UNIFORM_BUFFER, this.location, this.buffer),
        (this.lastProgram = program),
        (this.lastName = name),
        (this.lastLocation = location)));
  }
  update() {
    if ((this.data || this.upload(), !this.data)) return;
    let gl = Renderer.context,
      array = this.compileData();
    (array.length != this.data.length && ((this.data = new Float32Array(array)), this.upload()),
      this.data.set(array),
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.buffer),
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, this.data),
      gl.bindBuffer(gl.UNIFORM_BUFFER, null),
      (this.needsUpdate = !1));
  }
  unbind() {}
  push() {
    if (this.data) throw "Can't modify UBO after initial upload!";
    for (let i = 0; i < arguments.length; i++) this.objects.push(arguments[i]);
  }
  destroy() {
    this.gl.deleteBuffer(this.buffer);
  }
}
class VAO {
  constructor(gl) {
    ((this.gl = gl),
      (this.WEBGL2 = Renderer.type == Renderer.WEBGL2),
      this.WEBGL2
        ? (this.vao = gl.createVertexArray())
        : (this.vao = Renderer.extensions.VAO.createVertexArrayOES()));
  }
  bind() {
    const gl = this.gl;
    this.WEBGL2
      ? gl.bindVertexArray(this.vao)
      : Renderer.extensions.VAO.bindVertexArrayOES(this.vao);
  }
  unbind() {
    const gl = this.gl;
    this.WEBGL2 ? gl.bindVertexArray(null) : Renderer.extensions.VAO.bindVertexArrayOES(null);
  }
  destroy() {
    const gl = this.gl;
    (this.WEBGL2
      ? gl.deleteVertexArray(this.vao)
      : Renderer.extensions.VAO.deleteVertexArrayOES(this.vao),
      (this.vao = null));
  }
}
class BoxGeometry extends Geometry {
  constructor(
    width = 1,
    height = 1,
    depth = 1,
    widthSegments = 1,
    heightSegments = 1,
    depthSegments = 1,
  ) {
    (super(),
      (widthSegments = Math.floor(widthSegments)),
      (heightSegments = Math.floor(heightSegments)),
      (depthSegments = Math.floor(depthSegments)));
    let indices = [],
      vertices = [],
      normals = [],
      uvs = [],
      numberOfVertices = 0;
    function buildPlane(u, v, w, udir, vdir, width, height, depth, gridX, gridY, materialIndex) {
      let ix,
        iy,
        segmentWidth = width / gridX,
        segmentHeight = height / gridY,
        widthHalf = width / 2,
        heightHalf = height / 2,
        depthHalf = depth / 2,
        gridX1 = gridX + 1,
        gridY1 = gridY + 1,
        vertexCounter = 0,
        vector = new Vector3();
      for (iy = 0; iy < gridY1; iy++) {
        let y = iy * segmentHeight - heightHalf;
        for (ix = 0; ix < gridX1; ix++) {
          let x = ix * segmentWidth - widthHalf;
          ((vector[u] = x * udir),
            (vector[v] = y * vdir),
            (vector[w] = depthHalf),
            vertices.push(vector.x, vector.y, vector.z),
            (vector[u] = 0),
            (vector[v] = 0),
            (vector[w] = depth > 0 ? 1 : -1),
            normals.push(vector.x, vector.y, vector.z),
            uvs.push(ix / gridX),
            uvs.push(1 - iy / gridY),
            (vertexCounter += 1));
        }
      }
      for (iy = 0; iy < gridY; iy++)
        for (ix = 0; ix < gridX; ix++) {
          let a = numberOfVertices + ix + gridX1 * iy,
            b = numberOfVertices + ix + gridX1 * (iy + 1),
            c = numberOfVertices + (ix + 1) + gridX1 * (iy + 1),
            d = numberOfVertices + (ix + 1) + gridX1 * iy;
          (indices.push(a, b, d), indices.push(b, c, d));
        }
      numberOfVertices += vertexCounter;
    }
    (buildPlane("z", "y", "x", -1, -1, depth, height, width, depthSegments, heightSegments, 0),
      buildPlane("z", "y", "x", 1, -1, depth, height, -width, depthSegments, heightSegments, 1),
      buildPlane("x", "z", "y", 1, 1, width, depth, height, widthSegments, depthSegments, 2),
      buildPlane("x", "z", "y", 1, -1, width, depth, -height, widthSegments, depthSegments, 3),
      buildPlane("x", "y", "z", 1, -1, width, height, depth, widthSegments, heightSegments, 4),
      buildPlane("x", "y", "z", -1, -1, width, height, -depth, widthSegments, heightSegments, 5),
      (this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
class CircleGeometry extends Geometry {
  constructor(radius = 1, segments = 8, thetaStart = 0, thetaLength = 2 * Math.PI) {
    super();
    var i,
      s,
      indices = [],
      vertices = [],
      normals = [],
      uvs = [],
      vertex = new Vector3(),
      uv = new Vector2();
    for (
      vertices.push(0, 0, 0), normals.push(0, 0, 1), uvs.push(0.5, 0.5), s = 0, i = 3;
      s <= segments;
      s++, i += 3
    ) {
      var segment = thetaStart + (s / segments) * thetaLength;
      ((vertex.x = radius * Math.cos(segment)),
        (vertex.y = radius * Math.sin(segment)),
        vertices.push(vertex.x, vertex.y, vertex.z),
        normals.push(0, 0, 1),
        (uv.x = (vertices[i] / radius + 1) / 2),
        (uv.y = (vertices[i + 1] / radius + 1) / 2),
        uvs.push(uv.x, uv.y));
    }
    for (i = 1; i <= segments; i++) indices.push(i, i + 1, 0);
    ((this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
class CylinderGeometry extends Geometry {
  constructor(
    radiusTop = 1,
    radiusBottom = 1,
    height = 1,
    radialSegments = 8,
    heightSegments = 1,
    openEnded = !1,
    thetaStart = 0,
    thetaLength = 2 * Math.PI,
    planarMapping = !1,
  ) {
    (super(),
      (radialSegments = Math.floor(radialSegments)),
      (heightSegments = Math.floor(heightSegments)));
    let indices = [],
      vertices = [],
      normals = [],
      uvs = [],
      index = 0,
      indexArray = [],
      halfHeight = height / 2;
    function generateCap(top) {
      let x,
        centerIndexStart,
        centerIndexEnd,
        uv = new Vector2(),
        vertex = new Vector3(),
        radius = !0 === top ? radiusTop : radiusBottom,
        sign = !0 === top ? 1 : -1,
        signV = planarMapping ? 1 : sign;
      for (centerIndexStart = index, x = 1; x <= radialSegments; x++)
        (vertices.push(0, halfHeight * sign, 0),
          normals.push(0, sign, 0),
          uvs.push(0.5, 0.5),
          index++);
      for (centerIndexEnd = index, x = 0; x <= radialSegments; x++) {
        let theta = (x / radialSegments) * thetaLength + thetaStart,
          cosTheta = Math.cos(theta),
          sinTheta = Math.sin(theta);
        ((vertex.x = radius * sinTheta),
          (vertex.y = halfHeight * sign),
          (vertex.z = radius * cosTheta),
          vertices.push(vertex.x, vertex.y, vertex.z),
          normals.push(0, sign, 0),
          (uv.x = 0.5 * cosTheta + 0.5),
          (uv.y = 0.5 * sinTheta * signV + 0.5),
          uvs.push(uv.x, uv.y),
          index++);
      }
      for (x = 0; x < radialSegments; x++) {
        let c = centerIndexStart + x,
          i = centerIndexEnd + x;
        !0 === top ? indices.push(i, i + 1, c) : indices.push(i + 1, i, c);
      }
    }
    (!(function generateTorso() {
      let x,
        y,
        uv = new Vector2(),
        normal = new Vector3(),
        vertex = new Vector3(),
        slope = (radiusBottom - radiusTop) / height;
      for (y = 0; y <= heightSegments; y++) {
        let indexRow = [],
          v = y / heightSegments,
          radius = v * (radiusBottom - radiusTop) + radiusTop;
        for (x = 0; x <= radialSegments; x++) {
          let u = x / radialSegments,
            theta = u * thetaLength + thetaStart,
            sinTheta = Math.sin(theta),
            cosTheta = Math.cos(theta);
          ((vertex.x = radius * sinTheta),
            (vertex.y = -v * height + halfHeight),
            (vertex.z = radius * cosTheta),
            vertices.push(vertex.x, vertex.y, vertex.z),
            normal.set(sinTheta, slope, cosTheta).normalize(),
            normals.push(normal.x, normal.y, normal.z),
            planarMapping
              ? ((uv.x = 0.5 * cosTheta + 0.5), (uv.y = 0.5 * sinTheta + 0.5), uvs.push(uv.x, uv.y))
              : uvs.push(u, 1 - v),
            indexRow.push(index++));
        }
        indexArray.push(indexRow);
      }
      for (x = 0; x < radialSegments; x++)
        for (y = 0; y < heightSegments; y++) {
          let a = indexArray[y][x],
            b = indexArray[y + 1][x],
            c = indexArray[y + 1][x + 1],
            d = indexArray[y][x + 1];
          (indices.push(a, b, d), indices.push(b, c, d));
        }
    })(),
      !1 === openEnded && (radiusTop > 0 && generateCap(!0), radiusBottom > 0 && generateCap(!1)),
      (this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
class ConeGeometry extends CylinderGeometry {
  constructor(radius, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength) {
    super(0, radius, height, radialSegments, heightSegments, openEnded, thetaStart, thetaLength);
  }
}
class PlaneGeometry extends Geometry {
  constructor(width = 1, height = 1, widthSegments = 1, heightSegments = 1) {
    super();
    let ix,
      iy,
      width_half = width / 2,
      height_half = height / 2,
      gridX = Math.floor(widthSegments) || 1,
      gridY = Math.floor(heightSegments) || 1,
      gridX1 = gridX + 1,
      gridY1 = gridY + 1,
      segment_width = width / gridX,
      segment_height = height / gridY,
      indices = [],
      vertices = [],
      normals = [],
      uvs = [];
    for (iy = 0; iy < gridY1; iy++) {
      let y = iy * segment_height - height_half;
      for (ix = 0; ix < gridX1; ix++) {
        let x = ix * segment_width - width_half;
        (vertices.push(x, -y, 0),
          normals.push(0, 0, 1),
          uvs.push(ix / gridX),
          uvs.push(1 - iy / gridY));
      }
    }
    for (iy = 0; iy < gridY; iy++)
      for (ix = 0; ix < gridX; ix++) {
        let a = ix + gridX1 * iy,
          b = ix + gridX1 * (iy + 1),
          c = ix + 1 + gridX1 * (iy + 1),
          d = ix + 1 + gridX1 * iy;
        (indices.push(a, b, d), indices.push(b, c, d));
      }
    ((this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
class PolyhedronGeometry extends Geometry {
  constructor(vertices, indices = [], radius = 1, detail = 0) {
    super();
    let vertexBuffer = [],
      uvBuffer = [];
    function subdivideFace(a, b, c, detail) {
      var i,
        j,
        cols = Math.pow(2, detail),
        v = [];
      for (i = 0; i <= cols; i++) {
        v[i] = [];
        var aj = a.clone().lerp(c, i / cols),
          bj = b.clone().lerp(c, i / cols),
          rows = cols - i;
        for (j = 0; j <= rows; j++)
          v[i][j] = 0 === j && i === cols ? aj : aj.clone().lerp(bj, j / rows);
      }
      for (i = 0; i < cols; i++)
        for (j = 0; j < 2 * (cols - i) - 1; j++) {
          var k = Math.floor(j / 2);
          j % 2 == 0
            ? (pushVertex(v[i][k + 1]), pushVertex(v[i + 1][k]), pushVertex(v[i][k]))
            : (pushVertex(v[i][k + 1]), pushVertex(v[i + 1][k + 1]), pushVertex(v[i + 1][k]));
        }
    }
    function pushVertex(vertex) {
      vertexBuffer.push(vertex.x, vertex.y, vertex.z);
    }
    function getVertexByIndex(index, vertex) {
      let stride = 3 * index;
      ((vertex.x = vertices[stride + 0]),
        (vertex.y = vertices[stride + 1]),
        (vertex.z = vertices[stride + 2]));
    }
    function correctUV(uv, stride, vector, azimuth) {
      (azimuth < 0 && 1 === uv.x && (uvBuffer[stride] = uv.x - 1),
        0 === vector.x && 0 === vector.z && (uvBuffer[stride] = azimuth / 2 / Math.PI + 0.5));
    }
    function azimuth(vector) {
      return Math.atan2(vector.z, -vector.x);
    }
    (!(function subdivide(detail) {
      let a = new Vector3(),
        b = new Vector3(),
        c = new Vector3();
      for (let i = 0; i < indices.length; i += 3)
        (getVertexByIndex(indices[i + 0], a),
          getVertexByIndex(indices[i + 1], b),
          getVertexByIndex(indices[i + 2], c),
          subdivideFace(a, b, c, detail));
    })(detail),
      (function appplyRadius(radius) {
        for (var vertex = new Vector3(), i = 0; i < vertexBuffer.length; i += 3)
          ((vertex.x = vertexBuffer[i + 0]),
            (vertex.y = vertexBuffer[i + 1]),
            (vertex.z = vertexBuffer[i + 2]),
            vertex.normalize().multiplyScalar(radius),
            (vertexBuffer[i + 0] = vertex.x),
            (vertexBuffer[i + 1] = vertex.y),
            (vertexBuffer[i + 2] = vertex.z));
      })(radius),
      (function generateUVs() {
        let vertex = new Vector3();
        for (let i = 0; i < vertexBuffer.length; i += 3) {
          ((vertex.x = vertexBuffer[i + 0]),
            (vertex.y = vertexBuffer[i + 1]),
            (vertex.z = vertexBuffer[i + 2]));
          let u = azimuth(vertex) / 2 / Math.PI + 0.5,
            v =
              ((vector = vertex),
              Math.atan2(-vector.y, Math.sqrt(vector.x * vector.x + vector.z * vector.z)) /
                Math.PI +
                0.5);
          uvBuffer.push(u, 1 - v);
        }
        var vector;
        ((function correctUVs() {
          let a = new Vector3(),
            b = new Vector3(),
            c = new Vector3(),
            centroid = new Vector3(),
            uvA = new Vector2(),
            uvB = new Vector2(),
            uvC = new Vector2();
          for (let i = 0, j = 0; i < vertexBuffer.length; i += 9, j += 6) {
            (a.set(vertexBuffer[i + 0], vertexBuffer[i + 1], vertexBuffer[i + 2]),
              b.set(vertexBuffer[i + 3], vertexBuffer[i + 4], vertexBuffer[i + 5]),
              c.set(vertexBuffer[i + 6], vertexBuffer[i + 7], vertexBuffer[i + 8]),
              uvA.set(uvBuffer[j + 0], uvBuffer[j + 1]),
              uvB.set(uvBuffer[j + 2], uvBuffer[j + 3]),
              uvC.set(uvBuffer[j + 4], uvBuffer[j + 5]),
              centroid.copy(a).add(b).add(c).divideScalar(3));
            let azi = azimuth(centroid);
            (correctUV(uvA, j + 0, a, azi),
              correctUV(uvB, j + 2, b, azi),
              correctUV(uvC, j + 4, c, azi));
          }
        })(),
          (function correctSeam() {
            for (let i = 0; i < uvBuffer.length; i += 6) {
              let x0 = uvBuffer[i + 0],
                x1 = uvBuffer[i + 2],
                x2 = uvBuffer[i + 4],
                max = Math.max(x0, x1, x2),
                min = Math.min(x0, x1, x2);
              max > 0.9 &&
                min < 0.1 &&
                (x0 < 0.2 && (uvBuffer[i + 0] += 1),
                x1 < 0.2 && (uvBuffer[i + 2] += 1),
                x2 < 0.2 && (uvBuffer[i + 4] += 1));
            }
          })());
      })(),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertexBuffer), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(vertexBuffer.slice()), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvBuffer), 2)),
      0 === detail ? this.computeVertexNormals() : this.normalizeNormals());
  }
}
class IcosahedronGeometry extends PolyhedronGeometry {
  constructor(radius, detail) {
    let t = (1 + Math.sqrt(5)) / 2;
    super(
      [
        -1,
        t,
        0,
        1,
        t,
        0,
        -1,
        -t,
        0,
        1,
        -t,
        0,
        0,
        -1,
        t,
        0,
        1,
        t,
        0,
        -1,
        -t,
        0,
        1,
        -t,
        t,
        0,
        -1,
        t,
        0,
        1,
        -t,
        0,
        -1,
        -t,
        0,
        1,
      ],
      [
        0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7,
        1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9,
        8, 1,
      ],
      radius,
      detail,
    );
  }
}
class OctahedronGeometry extends PolyhedronGeometry {
  constructor(radius = 1, detail = 0) {
    (super(
      [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1],
      [0, 2, 4, 0, 4, 3, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 3, 1, 3, 4, 1, 4, 2],
      radius,
      detail,
    ),
      (this.type = "OctahedronGeometry"),
      (this.parameters = { radius: radius, detail: detail }));
  }
}
OctahedronGeometry.fromJSON = function (data) {
  return new OctahedronGeometry(data.radius, data.detail);
};
class RingGeometry extends Geometry {
  constructor(
    innerRadius = 0.5,
    outerRadius = 1,
    thetaSegments = 8,
    phiSegments = 1,
    thetaStart = 0,
    thetaLength = 2 * Math.PI,
  ) {
    super();
    var segment,
      j,
      i,
      indices = [],
      vertices = [],
      normals = [],
      uvs = [],
      radius = innerRadius,
      radiusStep = (outerRadius - innerRadius) / phiSegments,
      vertex = new Vector3(),
      uv = new Vector2();
    for (j = 0; j <= phiSegments; j++) {
      for (i = 0; i <= thetaSegments; i++)
        ((segment = thetaStart + (i / thetaSegments) * thetaLength),
          (vertex.x = radius * Math.cos(segment)),
          (vertex.y = radius * Math.sin(segment)),
          vertices.push(vertex.x, vertex.y, vertex.z),
          normals.push(0, 0, 1),
          (uv.x = (vertex.x / outerRadius + 1) / 2),
          (uv.y = (vertex.y / outerRadius + 1) / 2),
          uvs.push(uv.x, uv.y));
      radius += radiusStep;
    }
    for (j = 0; j < phiSegments; j++) {
      var thetaSegmentLevel = j * (thetaSegments + 1);
      for (i = 0; i < thetaSegments; i++) {
        var a = (segment = i + thetaSegmentLevel),
          b = segment + thetaSegments + 1,
          c = segment + thetaSegments + 2,
          d = segment + 1;
        (indices.push(a, b, d), indices.push(b, c, d));
      }
    }
    ((this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
class SphereGeometry extends Geometry {
  constructor(
    radius = 1,
    widthSegments = 8,
    heightSegments = 6,
    phiStart = 0,
    phiLength = 2 * Math.PI,
    thetaStart = 0,
    thetaLength = Math.PI,
  ) {
    (super(),
      (widthSegments = Math.max(3, Math.floor(widthSegments))),
      (heightSegments = Math.max(2, Math.floor(heightSegments))));
    let ix,
      iy,
      thetaEnd = thetaStart + thetaLength,
      index = 0,
      grid = [],
      vertex = new Vector3(),
      normal = new Vector3(),
      indices = [],
      vertices = [],
      normals = [],
      uvs = [];
    for (iy = 0; iy <= heightSegments; iy++) {
      let verticesRow = [],
        v = iy / heightSegments;
      for (ix = 0; ix <= widthSegments; ix++) {
        let u = ix / widthSegments;
        ((vertex.x =
          -radius * Math.cos(phiStart + u * phiLength) * Math.sin(thetaStart + v * thetaLength)),
          (vertex.y = radius * Math.cos(thetaStart + v * thetaLength)),
          (vertex.z =
            radius * Math.sin(phiStart + u * phiLength) * Math.sin(thetaStart + v * thetaLength)),
          vertices.push(vertex.x, vertex.y, vertex.z),
          normal.set(vertex.x, vertex.y, vertex.z).normalize(),
          normals.push(normal.x, normal.y, normal.z),
          uvs.push(u, 1 - v),
          verticesRow.push(index++));
      }
      grid.push(verticesRow);
    }
    for (iy = 0; iy < heightSegments; iy++)
      for (ix = 0; ix < widthSegments; ix++) {
        let a = grid[iy][ix + 1],
          b = grid[iy][ix],
          c = grid[iy + 1][ix],
          d = grid[iy + 1][ix + 1];
        ((0 !== iy || thetaStart > 0) && indices.push(a, b, d),
          (iy !== heightSegments - 1 || thetaEnd < Math.PI) && indices.push(b, c, d));
      }
    ((this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
class TorusKnotGeometry extends Geometry {
  constructor(radius = 1, tube = 0.4, tubularSegments = 64, radialSegments = 8, p = 2, q = 3) {
    super();
    let i,
      j,
      indices = [],
      vertices = [],
      normals = [],
      uvs = [],
      vertex = new Vector3(),
      normal = new Vector3(),
      P1 = new Vector3(),
      P2 = new Vector3(),
      B = new Vector3(),
      T = new Vector3(),
      N = new Vector3();
    for (i = 0; i <= tubularSegments; ++i) {
      let u = (i / tubularSegments) * p * Math.PI * 2;
      for (
        calculatePositionOnCurve(u, p, q, radius, P1),
          calculatePositionOnCurve(u + 0.01, p, q, radius, P2),
          T.subVectors(P2, P1),
          N.addVectors(P2, P1),
          B.crossVectors(T, N),
          N.crossVectors(B, T),
          B.normalize(),
          N.normalize(),
          j = 0;
        j <= radialSegments;
        ++j
      ) {
        let v = (j / radialSegments) * Math.PI * 2,
          cx = -tube * Math.cos(v),
          cy = tube * Math.sin(v);
        ((vertex.x = P1.x + (cx * N.x + cy * B.x)),
          (vertex.y = P1.y + (cx * N.y + cy * B.y)),
          (vertex.z = P1.z + (cx * N.z + cy * B.z)),
          vertices.push(vertex.x, vertex.y, vertex.z),
          normal.subVectors(vertex, P1).normalize(),
          normals.push(normal.x, normal.y, normal.z),
          uvs.push(i / tubularSegments),
          uvs.push(j / radialSegments));
      }
    }
    for (j = 1; j <= tubularSegments; j++)
      for (i = 1; i <= radialSegments; i++) {
        let a = (radialSegments + 1) * (j - 1) + (i - 1),
          b = (radialSegments + 1) * j + (i - 1),
          c = (radialSegments + 1) * j + i,
          d = (radialSegments + 1) * (j - 1) + i;
        (indices.push(a, b, d), indices.push(b, c, d));
      }
    function calculatePositionOnCurve(u, p, q, radius, position) {
      let cu = Math.cos(u),
        su = Math.sin(u),
        quOverP = (q / p) * u,
        cs = Math.cos(quOverP);
      ((position.x = radius * (2 + cs) * 0.5 * cu),
        (position.y = radius * (2 + cs) * su * 0.5),
        (position.z = radius * Math.sin(quOverP) * 0.5));
    }
    ((this.index = new (Geometry.arrayNeedsUint32(indices) ? Uint32Array : Uint16Array)(indices)),
      this.addAttribute("position", new GeometryAttribute(new Float32Array(vertices), 3)),
      this.addAttribute("normal", new GeometryAttribute(new Float32Array(normals), 3)),
      this.addAttribute("uv", new GeometryAttribute(new Float32Array(uvs), 2)));
  }
}
(Class(
  function Interaction3D(_camera) {
    Inherit(this, Component);
    const _this = this;
    let _hover, _click;
    var _lastOnUpdate,
      _maximumVRHitDistance,
      _v3 = new Vector3(),
      _plane = new Plane(),
      _input = {},
      _cacheHits = [],
      _enabled = !0;
    ((_this.ID = Utils.timestamp()), (_camera = _camera || World.CAMERA));
    var _ray = _this.initClass(Raycaster, _camera),
      _meshes = [],
      _test = [],
      _event = {};
    const PROHIBITED_ELEMENTS = ["hit", "prevent_interaction3d"];
    function checkIfProhibited(element) {
      let el = element;
      for (; el;) {
        if (el.classList)
          for (let i = 0; i < PROHIBITED_ELEMENTS.length; i++)
            if (el.classList.contains(PROHIBITED_ELEMENTS[i])) return !0;
        el = el.parentNode;
      }
      return !1;
    }
    function parseMeshes(meshes) {
      Array.isArray(meshes) || (meshes = [meshes]);
      let output = [];
      return (
        meshes.forEach(function checkMesh(obj) {
          if (obj.isOcclusionMesh) return;
          (obj.hitArea || obj.hitMesh) &&
            (obj = (function initHitMesh(obj) {
              obj.hitMesh || (obj.hitMesh = new Mesh(obj.hitArea));
              return (
                obj.add(obj.hitMesh),
                (obj = obj.hitMesh),
                (obj.isHitMesh = !0),
                (obj.shader.neverRender = !0),
                obj
              );
            })(obj));
          "boolean" == typeof obj.isHitMesh
            ? ((obj.mouseEnabled = function (visible) {
                visible ? ~_meshes.indexOf(obj) || _meshes.push(obj) : _meshes.remove(obj);
              }),
              output.push(obj))
            : output.push(obj);
          obj.children.length && obj.children.forEach(checkMesh);
        }),
        output
      );
    }
    function testObjects() {
      _test.length = 0;
      for (let i = _meshes.length - 1; i > -1; i--) {
        let obj = _meshes[i];
        obj.determineVisible() && _test.push(obj);
      }
      return _test;
    }
    function start(e) {
      if ("2d" == _input.type) {
        let element = document.elementFromPoint(
          Math.clamp(e.x || 0, 0, Stage.width),
          Math.clamp(e.y || 0, 0, Stage.height),
        );
        if ((element && checkIfProhibited(element)) || GLUI.HIT) return;
      }
      if (!_enabled) return;
      let hit = move(e);
      ("3d" == _input.type && _this.events.fire(Interaction3D.EXTERNAL_PRESS),
        hit ? ((_click = hit.object), (_click.time = Render.TIME)) : (_click = null));
    }
    function moveHand(e) {
      if (!_enabled) return;
      _cacheHits.length = 0;
      for (let i = 0; i < _input.obj.length; i++) {
        let obj = _input.obj[i];
        _v3.set(0, 0, -1).applyQuaternion(obj.quaternion);
        let hit = _ray.checkFromValues(testObjects(), obj.position, _v3)[0];
        hit && _cacheHits.push(hit);
      }
      _cacheHits.sort((a, b) => a.distance - b.distance);
      let hit = _cacheHits[0];
      if (
        ((hit && hit.object == _lastOnUpdate) ||
          (_lastOnUpdate && _lastOnUpdate.onMissUpdate && _lastOnUpdate.onMissUpdate(),
          (_lastOnUpdate = null)),
        hit)
      ) {
        let mesh = hit.object;
        if (mesh.onHitUpdate)
          return ((hit.usingFinger = !0), (_lastOnUpdate = mesh), mesh.onHitUpdate(hit), !1);
        !mesh._debounceFingerClick || Render.TIME - mesh._debounceFingerClick > 1e3
          ? hit.distance < 0.01
            ? ((_click = mesh), triggerClick(mesh, hit), (mesh._debounceFingerClick = Render.TIME))
            : _hover || ((_hover = mesh), triggerHover("over", mesh, hit))
          : _hover && (triggerHover("out", _hover), (_hover = null));
      } else _hover && (triggerHover("out", _hover), (_hover = null));
    }
    function move(e) {
      if ("2d" == _input.type) {
        let element = document.elementFromPoint(
          Math.clamp(e.x || 0, 0, Stage.width),
          Math.clamp(e.y || 0, 0, Stage.height),
        );
        if (element && checkIfProhibited(element)) return;
      }
      if (!_enabled) return void Interaction3D.requestCursor("auto", _this);
      let hit;
      if (
        ("2d" == _input.type
          ? (hit = _ray.checkHit(testObjects(), _input.position, _input.rect || Stage)[0])
          : (_input.obj.hideBeam(),
            _v3.set(0, 0, -1).applyQuaternion(_input.obj.group.getWorldQuaternion()),
            (hit = _ray.checkFromValues(
              testObjects(),
              _input.obj.group.getWorldPosition(),
              _v3,
            )[0])),
        (hit && hit.object == _lastOnUpdate) ||
          (_lastOnUpdate && _lastOnUpdate.onMissUpdate && _lastOnUpdate.onMissUpdate(),
          (_lastOnUpdate = null)),
        hit)
      ) {
        _this.intersecting = !0;
        let mesh = hit.object;
        if ("3d" == _input.type) {
          let max = _maximumVRHitDistance || Interaction3D.maximumVRHitDistance;
          if (
            ("number" == typeof mesh.maximumVRHitDistance &&
              mesh.maximumVRHitDistance > 0 &&
              (max = mesh.maximumVRHitDistance),
            mesh.onHitUpdate && hit.distance > max)
          )
            return !1;
          (_input.obj.showBeam(), _input.obj.setHitPosition && _input.obj.setHitPosition(hit));
        }
        return mesh.onHitUpdate
          ? (mesh.onHitUpdate(hit), (_lastOnUpdate = mesh), !1)
          : (_hover !== mesh
              ? (_hover && triggerHover("out", _hover, hit),
                (_hover = mesh),
                triggerHover("over", _hover, hit),
                _hover.__clickCallback
                  ? Interaction3D.requestCursor("pointer", _this)
                  : Interaction3D.requestCursor("auto", _this))
              : (function triggerMove(mesh, hit) {
                  ((_event.action = "move"),
                    (_event.mesh = mesh),
                    (_event.hit = hit),
                    _this.events.fire(Interaction3D.MOVE, _event, !0),
                    mesh["__moveCallback" + _this.ID] && mesh["__moveCallback" + _this.ID](_event));
                })(_hover, hit),
            hit);
      }
      return (
        (_this.intersecting = !1),
        end(),
        _input.obj && _input.obj.setHitPosition && _input.obj.setHitPosition(!1),
        !1
      );
    }
    function end() {
      _hover &&
        (triggerHover("out", _hover, null),
        (_hover = null),
        Interaction3D.requestCursor(_this.cursor, _this));
    }
    function click(e) {
      if (
        ("3d" == _input.type && _this.events.fire(Interaction3D.EXTERNAL_RELEASE), !_this.enabled)
      )
        return;
      if (!_click) return;
      let hit,
        element = document.elementFromPoint(
          Math.clamp(e.x || 0, 0, Stage.width),
          Math.clamp(e.y || 0, 0, Stage.height),
        );
      if (!element || !checkIfProhibited(element)) {
        if ("2d" == _input.type) {
          if (GLUI.HIT) return;
          hit = _ray.checkHit(testObjects(), _input.position, _input.rect)[0];
        } else
          (_v3.set(0, 0, -1).applyQuaternion(_input.obj.group.getWorldQuaternion()),
            (hit = _ray.checkFromValues(
              testObjects(),
              _input.obj.group.getWorldPosition(),
              _v3,
            )[0]));
        (hit && hit.object === _click && triggerClick(_click, hit), (_click = null));
      }
    }
    function triggerHover(action, mesh, hit) {
      ((_event.action = action),
        (_event.mesh = mesh),
        (_event.hit = hit),
        _this.events.fire(Interaction3D.HOVER, _event, !0),
        _hover.__hoverCallback && _hover.__hoverCallback(_event));
    }
    function triggerClick(mesh, hit) {
      ((_event.action = "click"),
        (_event.mesh = mesh),
        (_event.hit = hit),
        _this.events.fire(Interaction3D.CLICK, _event, !0),
        _click.__clickCallback && _click.__clickCallback(_event));
    }
    function vrInputButton(e) {
      "trigger" == e.label && (e.pressed ? start(e) : click(e));
    }
    ((this.cursor = "auto"),
      (_ray.testVisibility = !0),
      this.set("camera", (c) => {
        _ray.camera = c;
      }),
      (this.add = function (meshes, hover, click, move, seo) {
        let seoRoot;
        (Array.isArray(meshes) || (meshes = parseMeshes(meshes)),
          move && "function" != typeof move && ((seo = move), (move = null)),
          seo && seo.root && ((seoRoot = seo.root), (seo = seo.seo)),
          meshes.forEach((mesh, i) => {
            if (seo)
              try {
                ((mesh._divFocus = (_) => hover({ action: "over", seo: !0, mesh: mesh })),
                  (mesh._divBlur = (_) => hover({ action: "out", seo: !0, mesh: mesh })),
                  (mesh._divSelect = (_) => click({ action: "click", seo: !0, mesh: mesh })));
                let { url: url, label: label, ...options } = Array.isArray(seo) ? seo[i] : seo;
                (GLSEO.objectNode(mesh, seoRoot), mesh.seo.aLink(url, label, options));
              } catch (e) {
                Hydra.LOCAL && console.warn("Could not add SEO to Interaction3D meshes", e);
              }
            ((mesh.hitDestroy = (_) => _meshes.remove(mesh)),
              hover && (mesh.__hoverCallback = hover),
              click && (mesh.__clickCallback = click),
              move && (mesh["__moveCallback" + _this.ID] = move),
              _meshes.push(mesh));
          }));
      }),
      (this.remove = function (meshes) {
        (Array.isArray(meshes) || (meshes = parseMeshes(meshes)),
          meshes.forEach((mesh) => {
            (mesh === _hover && ((_hover = null), Interaction3D.requestCursor(_this.cursor, _this)),
              mesh.seo && mesh.seo.unlink());
            for (let i = _meshes.length - 1; i >= 0; i--)
              mesh === _meshes[i] && _meshes.splice(i, 1);
          }));
      }),
      this.set("testVisibility", (v) => (_ray.testVisibility = v)),
      this.set("input", (obj) => {
        (_input &&
          _input.obj &&
          (_input.obj.isVrController &&
            _this.events.unsub(_input.obj, VRInput.BUTTON, vrInputButton),
          _input.obj.setHitPosition && _input.obj.setHitPosition(!1),
          _input.obj.hideBeam && _input.obj.hideBeam()),
          ((_input = {}).obj = obj),
          (_input.position = obj.group ? obj.group.position : obj),
          (_input.quaternion = obj.group ? obj.group.quaternion : null),
          (_input.type = "number" == typeof _input.position.z || Array.isArray(obj) ? "3d" : "2d"),
          (_input.rect = obj.rect),
          "3d" == _input.type ? (new Vector3(), new Vector3()) : (new Vector2(), new Vector2()),
          obj == Mouse
            ? (function addHandlers() {
                (_this.events.sub(Mouse.input, Interaction.START, start),
                  Device.mobile && _this.events.sub(Mouse.input, Interaction.END, end),
                  _this.events.sub(Mouse.input, Interaction.MOVE, move),
                  _this.events.sub(Mouse.input, Interaction.CLICK, click));
              })()
            : (!(function removeHandlers() {
                (_this.events.unsub(Mouse.input, Interaction.START, start),
                  Device.mobile && _this.events.unsub(Mouse.input, Interaction.END, end),
                  _this.events.unsub(Mouse.input, Interaction.MOVE, move),
                  _this.events.unsub(Mouse.input, Interaction.CLICK, click));
              })(),
              Array.isArray(obj)
                ? (_this.startRender(moveHand), _this.stopRender(move))
                : (_this.events.sub(obj, VRInput.BUTTON, vrInputButton),
                  _this.startRender(move),
                  _this.stopRender(moveHand))));
      }),
      this.get("input", (_) => _input),
      this.get("enabled", (_) => _enabled),
      this.set("enabled", (v) => {
        (_enabled = v) ||
          (_hover && triggerHover("out", _hover, null),
          (_hover = null),
          _input &&
            _input.obj &&
            (_input.obj.setHitPosition && _input.obj.setHitPosition(!1),
            _input.obj.hideBeam && _input.obj.hideBeam()));
      }),
      (this.checkObjectHit = function (object, mouse, rect = Stage) {
        return _ray.checkHit(object, mouse, rect)[0];
      }),
      (this.checkObjectFromValues = function (object, origin, direction) {
        return _ray.checkFromValues(object, origin, direction)[0];
      }),
      (this.getObjectHitLocalCoords = function (v, object, mouse, rect = Stage) {
        let hit = _this.checkObjectHit(object, mouse, rect);
        return hit
          ? (v.copy(hit.point), hit.object.worldToLocal(v))
          : (_plane.normal.set(0, 0, 1).applyQuaternion(object.getWorldQuaternion()),
            (_plane.constant = -object.getWorldPosition().dot(_plane.normal)),
            _ray.ray.intersectPlane(_plane, v),
            object.worldToLocal(v));
      }),
      this.get("maximumVRHitDistance", () => _maximumVRHitDistance),
      this.set("maximumVRHitDistance", (value) => {
        value
          ? "number" == typeof value && value > 0 && (_maximumVRHitDistance = value)
          : (_maximumVRHitDistance = void 0);
      }));
  },
  () => {
    ((Interaction3D.HOVER = "interaction3d_hover"),
      (Interaction3D.CLICK = "interaction3d_click"),
      (Interaction3D.MOVE = "interaction3d_move"),
      (Interaction3D.EXTERNAL_PRESS = "interaction3d_ext_press"),
      (Interaction3D.EXTERNAL_RELEASE = "interaction3d_ext_release"));
    var _cursorObj,
      _map = new Map(),
      _input = Mouse,
      _maximumVRHitDistance = 5;
    ((Interaction3D.find = function (camera) {
      if (((camera = camera.camera || camera), !_map.has(camera))) {
        let interaction = new Interaction3D(camera);
        ((interaction.input = _input), _map.set(camera, interaction));
      }
      return _map.get(camera);
    }),
      (Interaction3D.useInput = function (obj) {
        if (_input != obj) {
          for (let [camera, interaction] of _map) interaction.input = obj;
          _input = obj;
        }
      }),
      (Interaction3D.requestCursor = function (cursor, obj) {
        (obj.forceCursor && (cursor = obj.forceCursor),
          "pointer" == cursor && ((_cursorObj = obj), Stage.cursor(cursor)),
          "auto" == cursor && _cursorObj == obj && (Stage.cursor(cursor), (_cursorObj = null)));
      }),
      Object.defineProperty(Interaction3D, "maximumVRHitDistance", {
        get: () => _maximumVRHitDistance,
        set(value) {
          value
            ? "number" == typeof value && value > 0 && (_maximumVRHitDistance = value)
            : (_maximumVRHitDistance = 5);
        },
      }));
  },
),
