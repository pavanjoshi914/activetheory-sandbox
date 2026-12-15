  Class(
    function Renderer(_params = {}) {
      Inherit(this, Component);
      const _this = this;
      var _canvas,
        _gl,
        _width,
        _height,
        _anisotropy,
        _clearColor,
        _projScreenMatrix,
        _frustum,
        _ubo,
        _dpr = 1,
        _resolution = new Vector2(),
        _m0 = new Matrix4(),
        _m1 = new Matrix4(),
        _time = { value: 0 },
        _stencilActive = !1;
      function initCameraUBO(camera) {
        ((camera._ubo = new UBO(0, _gl)),
          camera._ubo.push({ value: camera.projectionMatrix }),
          camera._ubo.push({ value: camera.matrixWorldInverse }),
          camera._ubo.push({ value: camera.worldPos }),
          camera._ubo.push({ value: camera.worldQuat }),
          camera._ubo.push({ value: _resolution }),
          camera._ubo.push(_time),
          camera._ubo.push(Render.timeScaleUniform),
          camera._ubo.upload());
      }
      function sortFrontToBack(array, sortOrder, camera) {
        for (let i = array.length - 1; i > -1; i--) {
          let obj = array[i];
          (obj.__sortVec || (obj.__sortVec = new Vector3()),
            sortOrder == Scene.FRONT_TO_BACK_BOUNDING && obj.geometry && obj.geometry.boundingSphere
              ? obj.__sortVec.copy(obj.geometry.boundingSphere.center)
              : obj.__sortVec.setFromMatrixPosition(camera.modelViewMatrix));
        }
        array.sort((a, b) => b.__sortVec.z - a.__sortVec.z);
      }
      function projectObject(object, camera, scene) {
        if (
          (object.isOcclusionMesh && scene.displayNeedsUpdate && scene.toRender[0].push(object),
          object.doNotProject)
        )
          return;
        let isVisible = !1;
        if (void 0 !== object.shader) {
          let visible =
            object.determineVisible() &&
            object.shader.visible &&
            !object.shader.neverRender &&
            !object.hidden;
          (visible &&
            (object.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, object.matrixWorld),
            object.normalMatrix.getNormalMatrix(object.modelViewMatrix),
            null !== object._occlusionMesh &&
              object.isMesh &&
              this.useOcclusionQuery &&
              (object.updateOcclusionMesh(),
              object._occlusionMesh.matrixWorld.copy(object.matrixWorld),
              object._occlusionMesh.normalMatrix.copy(object.normalMatrix),
              object._occlusionMesh.modelViewMatrix.copy(object.modelViewMatrix))),
            (isVisible = visible),
            (scene.displayNeedsUpdate ||
              (object.shader.transparent && !scene.disableAutoSort && visible)) &&
              object.getWorldPosition(object.worldPos),
            scene.displayNeedsUpdate &&
              scene.toRender[object.shader.transparent ? 1 : 0].push(object));
        } else isVisible = object.visible && !object.hidden;
        if (isVisible || scene.displayNeedsUpdate)
          for (let i = object.childrenLength - 1; i > -1; i--)
            projectObject(object.children[i], camera, scene);
      }
      function attachSceneUniforms(object, scene, camera) {
        if (
          (Shader.renderer.appendUniform(object.shader, "normalMatrix", object.normalMatrix),
          Shader.renderer.appendUniform(object.shader, "modelMatrix", object.matrixWorld),
          Shader.renderer.appendUniform(object.shader, "modelViewMatrix", object.modelViewMatrix),
          _ubo
            ? camera._ubo.bind(object.shader._gl.program, "global")
            : (Shader.renderer.appendUniform(
                object.shader,
                "projectionMatrix",
                camera.projectionMatrix,
              ),
              Shader.renderer.appendUniform(object.shader, "viewMatrix", camera.matrixWorldInverse),
              Shader.renderer.appendUniform(object.shader, "cameraPosition", camera.worldPos),
              Shader.renderer.appendUniform(object.shader, "cameraQuaternion", camera.worldQuat),
              Shader.renderer.appendUniform(object.shader, "resolution", _resolution),
              Shader.renderer.appendUniform(object.shader, "time", _time.value),
              Shader.renderer.appendUniform(
                object.shader,
                "timeScale",
                Render.timeScaleUniform.value,
              )),
          _this.shadows && object.shader.receiveShadow && !_this.overridePreventShadows)
        ) {
          let lights = Lighting.getShadowLights();
          (object._gl || (object._gl = {}),
            object._gl.shadowData ||
              (object._gl.shadowData = { combined: new Float32Array(16 * lights.length) }));
          for (let i = 0; i < lights.length; i++) {
            let light = lights[i];
            (_m1.multiplyMatrices(light.shadow.camera.matrixWorldInverse, object.matrixWorld),
              _m0.multiplyMatrices(light.shadow.camera.projectionMatrix, _m1),
              _m0.toArray(object._gl.shadowData.combined, 16 * i));
          }
          scene._shadowData &&
            scene._shadowData.count &&
            ((object.shader.uniforms.shadowMap.value =
              scene._shadowData[_this.overridePreventShadows ? "emptyMaps" : "maps"]),
            Shader.renderer.appendUniform(
              object.shader,
              "shadowMatrix",
              object._gl.shadowData.combined,
              "matrix",
            ),
            Shader.renderer.appendUniform(
              object.shader,
              "shadowLightPos",
              scene._shadowData.pos,
              "vec3",
            ),
            Shader.renderer.appendUniform(
              object.shader,
              "shadowSize",
              scene._shadowData.size,
              "float",
            ));
        }
      }
      function attachShadowUniforms(object, scene, light) {
        (light._mvm || (light._mvm = new Matrix4()),
          light._nm || (light._nm = new Matrix3()),
          light._mvm.multiplyMatrices(light.shadow.camera.matrixWorldInverse, object.matrixWorld),
          light._nm.getNormalMatrix(object.modelViewMatrix),
          Shader.renderer.appendUniform(object.shader.shadow, "normalMatrix", light._nm),
          Shader.renderer.appendUniform(object.shader.shadow, "modelMatrix", object.matrixWorld),
          Shader.renderer.appendUniform(object.shader.shadow, "modelViewMatrix", light._mvm),
          _ubo
            ? light.shadow.camera._ubo.bind(object.shader._gl.program, "global")
            : (Shader.renderer.appendUniform(
                object.shader.shadow,
                "projectionMatrix",
                light.shadow.camera.projectionMatrix,
              ),
              Shader.renderer.appendUniform(
                object.shader.shadow,
                "viewMatrix",
                light.shadow.camera.matrixWorldInverse,
              )));
      }
      function loop(t, dt) {
        _time.value += 0.001 * dt;
      }
      function render(scene, camera, rt) {
        (rt && rt.width
          ? (_resolution.set(rt.width, rt.height),
            rt.multisample
              ? RenderTarget.renderer.bind(rt._rtMultisample)
              : RenderTarget.renderer.bind(rt))
          : (Renderer.overrideViewport ||
              (_gl.viewport(0, 0, _width * _dpr, _height * _dpr),
              _resolution.set(_canvas.width, _canvas.height)),
            _this.autoClear &&
              (_gl.clearColor(
                Renderer.CLEAR[0],
                Renderer.CLEAR[1],
                Renderer.CLEAR[2],
                Renderer.CLEAR[3],
              ),
              _gl.clear(_gl.COLOR_BUFFER_BIT | _gl.DEPTH_BUFFER_BIT))),
          camera.getWorldPosition(camera.worldPos),
          camera.getWorldQuaternion(camera.worldQuat),
          _frustum.setFromCamera(camera),
          _ubo && (camera._ubo ? camera._ubo.update() : initCameraUBO(camera)));
        for (let l = 0; l < 2; l++) {
          let len = scene.toRender[l].length;
          for (let i = 0; i < len; i++) {
            let object = scene.toRender[l][i];
            if (
              (object.onBeforeRender && object.onBeforeRender(),
              (object._drawing = !1),
              object.determineVisible() &&
                object.shader.visible &&
                !object.shader.neverRender &&
                !object.neverRender &&
                (_this.useOcclusionQuery &&
                  object._occlusionGroup &&
                  (object._occlusionGroup.updateOcclusionBoundingBox(),
                  object._occlusionGroup.updateOcclusionVisibility(object?._gl?.occluded)),
                _this.useOcclusionQuery &&
                  object.isOcclusionMesh &&
                  _this.type == Renderer.WEBGL2 &&
                  object._queryMesh.occlusionCulled &&
                  (object.shader.draw(object, object.geometry),
                  attachSceneUniforms(object, scene, camera),
                  object.geometry.draw(object, object.shader, !0)),
                !1 === object.frustumCulled || !0 === _frustum.intersectsObject(object)))
            ) {
              if (
                ((object._drawing = !0),
                object.shader.nullRender || object?._gl?.occluded || object.isOcclusionMesh)
              )
                continue;
              let doubleSideTransparency = object.shader.side === Shader.DOUBLE_SIDE_TRANSPARENCY;
              (doubleSideTransparency && (object.shader.side = Shader.BACK_SIDE),
                object.shader.draw(object, object.geometry),
                attachSceneUniforms(object, scene, camera),
                object.geometry.draw(object, object.shader),
                doubleSideTransparency &&
                  ((object.shader.side = Shader.FRONT_SIDE),
                  object.shader.draw(object, object.geometry),
                  attachSceneUniforms(object, scene, camera),
                  object.geometry.draw(object, object.shader),
                  (object.shader.side = Shader.DOUBLE_SIDE_TRANSPARENCY)));
            }
          }
        }
        rt &&
          rt.width &&
          (rt.texture.generateMipmaps &&
            (_gl.bindTexture(_gl.TEXTURE_2D, rt.texture._gl),
            _gl.generateMipmap(_gl.TEXTURE_2D),
            _gl.bindTexture(_gl.TEXTURE_2D, null)),
          rt.multisample
            ? (_this.blit(rt._rtMultisample, rt), RenderTarget.renderer.unbind(rt._rtMultisample))
            : RenderTarget.renderer.unbind(rt));
      }
      ((this.autoClear = !0),
        (this.shadows = Renderer.SHADOWS_MED),
        (this.useOcclusionQuery = !1),
        (Renderer.instance = _this),
        (Renderer.CLEAR = [0, 0, 0, 1]),
        (function initContext() {
          let contextAttributes = {
            antialias: void 0 !== _params.antialias && _params.antialias,
            powerPreference: _params.powerPreference,
            preserveDrawingBuffer: _params.preserveDrawingBuffer,
            xrCompatible: _params.xrCompatible,
            alpha: void 0 !== _params.alpha && _params.alpha,
            stencil: _params.stencil,
          };
          if (
            ((function iOSContextLoss() {
              return (
                "ios" === Device.system.os &&
                Device.system.browserVersion > 16.7 &&
                Device.system.browserVersion < 17.1
              );
            })() && delete contextAttributes.powerPreference,
            (_this.stencil = !!_params.stencil),
            (_canvas = _params.canvas || document.createElement("canvas")).addEventListener(
              "webglcontextlost",
              () => Events.emitter._fireEvent(Events.WEBGL_CONTEXT_LOSS),
              !1,
            ),
            _params.gl
              ? ((_gl = _params.gl),
                (_this.type = Device.graphics.webgl.version.includes(["webgl 2", "webgl2"])
                  ? Renderer.WEBGL2
                  : Renderer.WEBGL1))
              : Device.graphics.webgl
                ? ["webgl2", "webgl", "experimental-webgl"].forEach((name) => {
                    _gl ||
                      ("webgl2" == name && _params.forceWebGL1) ||
                      ((_gl = _canvas.getContext(name, contextAttributes)),
                      (_this.type = _gl && "webgl2" == name ? Renderer.WEBGL2 : Renderer.WEBGL1));
                  })
                : ((_gl = new NoGLPolyfill()), (_this.type = Renderer.WEBGL2)),
            !_gl)
          )
            throw "Error! Could not create WebGL context";
          ((_this.domElement = _canvas),
            (_canvas.style.background = "black"),
            (Renderer.type = _this.type),
            (Renderer.context = _this.context = _gl));
        })(),
        (function setExtensions() {
          ((_this.extensions = {}),
            _this.type != Renderer.WEBGL2
              ? ((_this.extensions.VAO = _gl.getExtension("OES_vertex_array_object")),
                (_this.extensions.instancedArrays = _gl.getExtension("ANGLE_instanced_arrays")),
                (_this.extensions.standardDerivatives = _gl.getExtension(
                  "OES_standard_derivatives",
                )),
                (_this.extensions.elementIndexUint = _gl.getExtension("OES_element_index_uint")),
                (_this.extensions.depthTextures = _gl.getExtension("WEBGL_depth_texture")),
                (_this.extensions.drawBuffers = _gl.getExtension("WEBGL_draw_buffers")),
                (_this.extensions.halfFloat = _gl.getExtension("OES_texture_half_float")),
                (_this.extensions.float = _gl.getExtension("OES_texture_float")),
                (_this.extensions.colorBufferFloat = _gl.getExtension("WEBGL_color_buffer_float")),
                (_this.extensions.lod = _gl.getExtension("EXT_shader_texture_lod")),
                (_this.extensions.minMax = _gl.getExtension("EXT_blend_minmax")))
              : ((_this.extensions.disjointTimerQuery = _gl.getExtension(
                  "EXT_disjoint_timer_query_webgl2",
                )),
                (_this.extensions.colorBufferFloat = _gl.getExtension("EXT_color_buffer_float")),
                (_this.extensions.oculusMultiview = _gl.getExtension("OCULUS_multiview")),
                (_this.extensions.oculusMultiview2 = _gl.getExtension("OVR_multiview2"))),
            (_this.extensions.filterFloat = _gl.getExtension("OES_texture_float_linear")),
            (_this.extensions.anisotropy =
              _gl.getExtension("EXT_texture_filter_anisotropic") ||
              _gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic")),
            (_this.extensions.astc = _gl.getExtension("WEBGL_compressed_texture_astc")),
            (_this.extensions.atc = _gl.getExtension("WEBGL_compressed_texture_atc")),
            (_this.extensions.etc = _gl.getExtension("WEBGL_compressed_texture_etc")),
            (_this.extensions.etc1 = _gl.getExtension("WEBGL_compressed_texture_etc1")),
            (_this.extensions.pvrtc =
              _gl.getExtension("WEBGL_compressed_texture_pvrtc") ||
              _gl.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc")),
            (_this.extensions.s3tc =
              _gl.getExtension("WEBGL_compressed_texture_s3tc") ||
              _gl.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc")),
            (_this.extensions.bptc = _gl.getExtension("EXT_texture_compression_bptc")),
            (_this.extensions.s3tc_srgb = _gl.getExtension("WEBGL_compressed_texture_s3tc_srgb")),
            (Renderer.extensions = _this.extensions));
        })(),
        (function initRenderers() {
          ((Geometry.renderer = new GeometryRendererWebGL(_gl)),
            (Texture.renderer = new TextureRendererWebGL(_gl)),
            (Shader.renderer = new ShaderRendererWebGL(_gl)),
            (RenderTarget.renderer = new FBORendererWebGL(_gl)));
        })(),
        (function initMath() {
          ((_projScreenMatrix = new Matrix4()), new Vector3(), (_frustum = new Frustum()));
        })(),
        (function initUBO() {
          (_this.type == Renderer.WEBGL2 && (_ubo = !0), (Renderer.UBO = _ubo));
        })(),
        _this.startRender(loop),
        (this.render = function (scene, camera, rt, forceToScreen) {
          _this.preventRender ||
            (scene.displayNeedsUpdate &&
              ((scene.toRender[0].length = 0), (scene.toRender[1].length = 0)),
            _this.modifyCameraBeforeRender &&
              (camera.renderCamera || (camera.renderCamera = camera.clone()),
              camera.renderCamera.copy(camera),
              (camera = camera.renderCamera),
              _this.modifyCameraBeforeRender(camera)),
            scene.updateMatrixWorld(),
            camera.parent || camera.updateMatrixWorld(),
            projectObject(scene, camera, scene),
            (scene.displayNeedsUpdate || scene.opaqueSortOrder == Scene.FRONT_TO_BACK) &&
              (function sortOpaque(array, sortOrder, camera) {
                for (let i = array.length - 1; i > -1; i--) {
                  let obj = array[i];
                  obj.shader._gl || obj.shader.upload();
                }
                sortOrder == Scene.FRONT_TO_BACK
                  ? sortFrontToBack(array, sortOrder, camera)
                  : array.sort((a, b) => {
                      if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
                      let aid = a.shader._gl._id,
                        bid = b.shader._gl._id;
                      return aid !== bid ? aid - bid : a.id - b.id;
                    });
              })(scene.toRender[0], scene.opaqueSortOrder, camera),
            (scene.displayNeedsUpdate || (scene.toRender[1].length && !scene.disableAutoSort)) &&
              (function sortTransparent(array, sortOrder, camera) {
                (RenderStats.update("SortTransparent", array.length),
                  sortOrder == Scene.FRONT_TO_BACK || sortOrder == Scene.FRONT_TO_BACK_BOUNDING
                    ? sortFrontToBack(array, sortOrder, camera)
                    : array.sort((a, b) =>
                        a.renderOrder !== b.renderOrder
                          ? a.renderOrder - b.renderOrder
                          : a.worldPos.z !== b.worldPos.z
                            ? a.worldPos.z - b.worldPos.z
                            : a.id - b.id,
                      ));
              })(scene.toRender[1], scene.transparentSortOrder, camera),
            _this.shadows &&
              !_this.overridePreventShadows &&
              !_this.pauseShadowRendering &&
              scene.hasShadowLight &&
              (function renderShadows(scene, camera) {
                let render = (light, lightIndex) => {
                    (RenderTarget.renderer.bind(light.shadow.rt),
                      RenderStats.update("ShadowLights"),
                      light.shadow.camera.updateMatrixWorld(),
                      camera.getWorldPosition(camera.worldPos),
                      _frustum.setFromCamera(camera),
                      _ubo &&
                        (light.shadow.camera._ubo
                          ? light.shadow.camera._ubo.update()
                          : initCameraUBO(light.shadow.camera)));
                    for (let l = 0; l < 2; l++)
                      for (let i = 0; i < scene.toRender[l].length; i++) {
                        let object = scene.toRender[l][i];
                        (object.onBeforeRenderShadow &&
                          object.onBeforeRenderShadow(light, lightIndex)) ||
                          (!0 === object.castShadow &&
                            object.determineVisible() &&
                            object.shader.visible &&
                            !object.shader.neverRender &&
                            ((!1 !== object.frustumCulled &&
                              !0 !== _frustum.intersectsObject(object)) ||
                              (object.shader.shadow || Lighting.initShadowShader(object),
                              object.shader.shadow.draw(object, object.geometry),
                              attachShadowUniforms(object, 0, light),
                              object.geometry.draw(object, object.shader.shadow),
                              _ubo && light.shadow.camera._ubo.unbind(),
                              RenderStats.update("ShadowMesh"))));
                      }
                    RenderTarget.renderer.unbind(light.shadow.rt);
                  },
                  lights = Lighting.getShadowLights();
                (scene._shadowData ||
                  (scene._shadowData = {
                    maps: [],
                    emptyMaps: [],
                    size: new Float32Array(lights.length),
                    pos: new Float32Array(3 * lights.length),
                    count: lights.length,
                  }),
                  scene._shadowData.count != lights.length &&
                    ((scene._shadowData.size = new Float32Array(lights.length)),
                    (scene._shadowData.pos = new Float32Array(3 * lights.length)),
                    (scene._shadowData.count = lights.length)));
                for (let i = 0; i < lights.length; i++) {
                  let light = lights[i];
                  (light.prepareRender(),
                    (scene._shadowData.maps[i] = light.shadow.rt.depth),
                    (scene._shadowData.emptyMaps[i] = Utils3D.getEmptyTexture()),
                    (scene._shadowData.size[i] = light.shadow.size),
                    light.position.toArray(scene._shadowData.pos, 3 * i));
                }
                for (let i = 0; i < lights.length; i++) {
                  let light = lights[i];
                  !light.shadow.frozen && light.determineVisible() && render(light, i);
                }
              })(scene, camera),
            (rt && !rt.vrRT) || !_this.vrRenderingPath || forceToScreen
              ? rt || !_this.arRenderingPath || forceToScreen
                ? render(scene, camera, rt)
                : _this.arRenderingPath(render, scene, camera)
              : _this.vrRenderingPath(
                  scene,
                  camera,
                  _projScreenMatrix,
                  _frustum,
                  attachSceneUniforms,
                  rt,
                ),
            (scene.displayNeedsUpdate = !1),
            Shader.renderer.resetState());
        }),
        (this.renderSingle = function (object, camera, rt) {
          if (_this.preventRender) return;
          (rt
            ? (_resolution.set(rt.width, rt.height),
              rt.multisample
                ? RenderTarget.renderer.bind(rt._rtMultisample)
                : RenderTarget.renderer.bind(rt))
            : (Renderer.overrideViewport ||
                (_gl.viewport(0, 0, _width * _dpr, _height * _dpr),
                _resolution.set(_canvas.width, _canvas.height)),
              _this.autoClear &&
                (_gl.clearColor(
                  Renderer.CLEAR[0],
                  Renderer.CLEAR[1],
                  Renderer.CLEAR[2],
                  Renderer.CLEAR[3],
                ),
                _gl.clear(_gl.COLOR_BUFFER_BIT | _gl.DEPTH_BUFFER_BIT))),
            camera.getWorldPosition(camera.worldPos),
            camera.getWorldQuaternion(camera.worldQuat),
            object.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, object.matrixWorld),
            object.normalMatrix.getNormalMatrix(object.modelViewMatrix),
            object.getWorldPosition(object.worldPos),
            _ubo &&
              (camera._ubo ? camera.pauseUBO || camera._ubo.update() : initCameraUBO(camera)));
          let doubleSideTransparency = object.shader.side === Shader.DOUBLE_SIDE_TRANSPARENCY;
          (doubleSideTransparency &&
            ((object.shader.side = Shader.BACK_SIDE),
            object.shader._renderFrontFirst && (object.shader.side = Shader.FRONT_SIDE)),
            object.shader.draw(object, object.geometry),
            object.noMatrices ||
              (Shader.renderer.appendUniform(object.shader, "normalMatrix", object.normalMatrix),
              Shader.renderer.appendUniform(object.shader, "modelMatrix", object.matrixWorld),
              Shader.renderer.appendUniform(
                object.shader,
                "modelViewMatrix",
                object.modelViewMatrix,
              )),
            _ubo
              ? camera._ubo.bind(object.shader._gl.program, "global")
              : (Shader.renderer.appendUniform(
                  object.shader,
                  "projectionMatrix",
                  camera.projectionMatrix,
                ),
                Shader.renderer.appendUniform(
                  object.shader,
                  "viewMatrix",
                  camera.matrixWorldInverse,
                ),
                Shader.renderer.appendUniform(object.shader, "cameraPosition", camera.worldPos),
                Shader.renderer.appendUniform(object.shader, "cameraQuaternion", camera.worldQuat),
                Shader.renderer.appendUniform(object.shader, "resolution", _resolution),
                Shader.renderer.appendUniform(object.shader, "time", _time.value),
                Shader.renderer.appendUniform(
                  object.shader,
                  "timeScale",
                  Render.timeScaleUniform.value,
                )),
            object.geometry.draw(object, object.shader),
            doubleSideTransparency &&
              ((object.shader.side = Shader.FRONT_SIDE),
              object.shader._renderFrontFirst && (object.shader.side = Shader.BACK_SIDE),
              object.shader.draw(object, object.geometry),
              object.geometry.draw(object, object.shader),
              (object.shader.side = Shader.DOUBLE_SIDE_TRANSPARENCY)),
            _ubo && camera._ubo.unbind(),
            rt &&
              (rt.texture.generateMipmaps &&
                (_gl.bindTexture(_gl.TEXTURE_2D, rt.texture._gl),
                _gl.generateMipmap(_gl.TEXTURE_2D),
                _gl.bindTexture(_gl.TEXTURE_2D, null)),
              rt.multisample
                ? (_this.blit(rt._rtMultisample, rt),
                  RenderTarget.renderer.unbind(rt._rtMultisample))
                : RenderTarget.renderer.unbind(rt)),
            Shader.renderer.resetState());
        }),
        (this.setClearColor = function (color, alpha = 1) {
          ((_clearColor = new Color(color)),
            (Renderer.CLEAR = [_clearColor.r, _clearColor.g, _clearColor.b, alpha]));
        }),
        (this.setClearAlpha = function (alpha) {
          Renderer.CLEAR[3] = alpha;
        }),
        (this.getClearColor = function () {
          return (_clearColor || (_clearColor = new Color(0, 0, 0)), _clearColor);
        }),
        (this.getClearAlpha = function () {
          return Renderer.CLEAR[3];
        }),
        (this.setPixelRatio = function (dpr) {
          ((_dpr = dpr), this.setSize(_width, _height));
        }),
        (this.setSize = function (width, height) {
          ((_width = width),
            (_height = height),
            (_canvas.width = width * _dpr),
            (_canvas.height = height * _dpr),
            (_canvas.style.width = `${width}px`),
            (_canvas.style.height = `${height}px`),
            _resolution.set(_canvas.width, _canvas.height));
        }),
        (this.getMaxAnisotropy = function () {
          return Device.graphics.webgl && _this.extensions.anisotropy
            ? (_anisotropy ||
                (_anisotropy = _gl.getParameter(
                  _this.extensions.anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT,
                )),
              _anisotropy)
            : 0;
        }),
        (this.readPixels = function (
          rt,
          x = 0,
          y = 0,
          width,
          height,
          array,
          type = _gl.UNSIGNED_BYTE,
        ) {
          (width || (width = rt ? rt.width : 1),
            height || (height = rt ? rt.height : 1),
            (width = Math.round(width)),
            (height = Math.round(height)),
            (type = type || _gl.UNSIGNED_BYTE));
          let w = Math.round(width - x),
            h = Math.round(height - y);
          return (
            array || (array = new Uint8Array(w * h * 4)),
            _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt ? rt._gl : null),
            _gl.readPixels(x, y, width, height, _gl.RGBA, type, array),
            _gl.bindFramebuffer(_gl.FRAMEBUFFER, null),
            array
          );
        }),
        (this.blit = function (input, output, mask = _gl.COLOR_BUFFER_BIT) {
          if (_this.type != Renderer.WEBGL2) return !1;
          if (
            (input._gl || input.upload(),
            output._gl || output.upload(),
            _gl.bindFramebuffer(_gl.READ_FRAMEBUFFER, input._gl),
            _gl.bindFramebuffer(_gl.DRAW_FRAMEBUFFER, output._gl),
            input === output._rtMultisample &&
              (output.depth && (mask |= _gl.DEPTH_BUFFER_BIT),
              output.stencil && (mask |= _gl.STENCIL_BUFFER_BIT)),
            _gl.blitFramebuffer(
              0,
              0,
              input.width,
              input.height,
              0,
              0,
              output.width,
              output.height,
              mask,
              _gl.NEAREST,
            ),
            input === output._rtMultisample && output.multi)
          ) {
            let attachments = output.attachments;
            for (let i = 1; i < attachments.length; i++) {
              let texture = attachments[i];
              (_gl.readBuffer(_gl[`COLOR_ATTACHMENT${i}`]),
                _gl.bindFramebuffer(_gl.DRAW_FRAMEBUFFER, texture._blitFramebuffer),
                _gl.blitFramebuffer(
                  0,
                  0,
                  input.width,
                  input.height,
                  0,
                  0,
                  output.width,
                  output.height,
                  _gl.COLOR_BUFFER_BIT,
                  _gl.NEAREST,
                ));
            }
            _gl.readBuffer(_gl.COLOR_ATTACHMENT0);
          }
          return (
            _gl.bindFramebuffer(_gl.READ_FRAMEBUFFER, null),
            _gl.bindFramebuffer(_gl.DRAW_FRAMEBUFFER, null),
            !0
          );
        }),
        (this.setupStencilMask = function (ref = 1) {
          (_stencilActive ||
            (_gl.enable(_gl.STENCIL_TEST),
            _gl.clear(_gl.STENCIL_BUFFER_BIT | _gl.DEPTH_BUFFER_BIT)),
            (_stencilActive = !0),
            _gl.stencilFunc(_gl.ALWAYS, ref, 255),
            _gl.stencilOp(_gl.KEEP, _gl.KEEP, _gl.REPLACE),
            _gl.stencilMask(255),
            _gl.colorMask(!1, !1, !1, !1),
            _gl.disable(_gl.DEPTH_TEST));
        }),
        (this.setupStencilDraw = function (mode, ref = 1) {
          (_gl.colorMask(!0, !0, !0, !0),
            _gl.enable(_gl.DEPTH_TEST),
            _gl.stencilFunc("inside" == mode ? _gl.EQUAL : _gl.NOTEQUAL, ref, 255),
            _gl.stencilOp(_gl.KEEP, _gl.KEEP, _gl.KEEP));
        }),
        (this.clearStencil = function () {
          (_gl.disable(_gl.STENCIL_TEST), (_stencilActive = !1));
        }),
        (this.clearDepth = function (rt) {
          (rt && !rt._gl && rt.upload(),
            rt && _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl),
            _gl.clear(_gl.DEPTH_BUFFER_BIT),
            rt && _gl.bindFramebuffer(_gl.FRAMEBUFFER, null));
        }),
        (this.clearColor = function (rt) {
          (rt && !rt._gl && rt.upload(),
            rt && _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl),
            _gl.clearColor(
              Renderer.CLEAR[0],
              Renderer.CLEAR[1],
              Renderer.CLEAR[2],
              Renderer.CLEAR[3],
            ),
            _gl.clear(_gl.COLOR_BUFFER_BIT),
            rt && _gl.bindFramebuffer(_gl.FRAMEBUFFER, null));
        }),
        this.get("resolution", (_) => _resolution),
        this.get("time", (_) => _time),
        this.get("canvas", (_) => _canvas));
    },
    (_) => {
      ((Renderer.WEBGL1 = "webgl1"),
        (Renderer.WEBGL2 = "webgl2"),
        (Renderer.STATIC_SHADOWS = "static_shadows"),
        (Renderer.SHADOWS_LOW = "shadows_low"),
        (Renderer.SHADOWS_MED = "shadows_med"),
        (Renderer.SHADOWS_HIGH = "shadows_high"),
        (Renderer.ID = 0));
    },
  ));
class CameraBase3D extends Base3D {
  constructor() {
    (super(),
      (this.matrixWorldInverse = new Matrix4()),
      (this.projectionMatrix = new Matrix4()),
      (this.isCamera = !0));
  }
  copy(source, recursive) {
    return (
      Base3D.prototype.copy.call(this, source, recursive),
      this.matrixWorldInverse.copy(source.matrixWorldInverse),
      this.projectionMatrix.copy(source.projectionMatrix),
      this
    );
  }
  updateMatrixWorld(force) {
    (Base3D.prototype.updateMatrixWorld.call(this, force),
      this.offsetMatrixWorld && this.matrixWorld.multiply(this.offsetMatrixWorld),
      this.matrixWorldInverse.getInverse(this.matrixWorld));
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
class CubeCamera extends Base3D {
  constructor(near = 0.1, far = 1e3, cubeResolution = 512) {
    super();
    ((this.px = new PerspectiveCamera(90, 1, near, far)),
      this.px.up.set(0, -1, 0),
      this.px.lookAt(new Vector3(1, 0, 0)),
      this.add(this.px),
      (this.nx = new PerspectiveCamera(90, 1, near, far)),
      this.nx.up.set(0, -1, 0),
      this.nx.lookAt(new Vector3(-1, 0, 0)),
      this.add(this.nx),
      (this.py = new PerspectiveCamera(90, 1, near, far)),
      this.py.up.set(0, 0, 1),
      this.py.lookAt(new Vector3(0, 1, 0)),
      this.add(this.py),
      (this.ny = new PerspectiveCamera(90, 1, near, far)),
      this.ny.up.set(0, 0, -1),
      this.ny.lookAt(new Vector3(0, -1, 0)),
      this.add(this.ny),
      (this.pz = new PerspectiveCamera(90, 1, near, far)),
      this.pz.up.set(0, -1, 0),
      this.pz.lookAt(new Vector3(0, 0, 1)),
      this.add(this.pz),
      (this.nz = new PerspectiveCamera(90, 1, near, far)),
      this.nz.up.set(0, -1, 0),
      this.nz.lookAt(new Vector3(0, 0, -1)),
      this.add(this.nz),
      (this.rt = new CubeRenderTarget(cubeResolution, cubeResolution)));
  }
  render(scene = World.SCENE, renderer = World.RENDERER) {
    let rt = this.rt;
    (this.updateMatrixWorld(!0),
      this.beforeRender && this.beforeRender(this.px),
      (rt.activeFace = 0),
      renderer.render(scene, this.px, rt),
      this.afterRender && this.afterRender(rt),
      this.beforeRender && this.beforeRender(this.nx),
      (rt.activeFace = 1),
      renderer.render(scene, this.nx, rt),
      this.afterRender && this.afterRender(rt),
      this.beforeRender && this.beforeRender(this.py),
      (rt.activeFace = 2),
      renderer.render(scene, this.py, rt),
      this.afterRender && this.afterRender(rt),
      this.beforeRender && this.beforeRender(this.ny),
      (rt.activeFace = 3),
      renderer.render(scene, this.ny, rt),
      this.afterRender && this.afterRender(rt),
      this.beforeRender && this.beforeRender(this.pz),
      (rt.activeFace = 4),
      renderer.render(scene, this.pz, rt),
      this.afterRender && this.afterRender(rt),
      this.beforeRender && this.beforeRender(this.nz),
      (rt.activeFace = 5),
      renderer.render(scene, this.nz, rt),
      this.afterRender && this.afterRender(rt));
  }
}
class OrthographicCamera extends CameraBase3D {
  constructor(left, right, top, bottom, near, far) {
    (super(),
      (this.isOrthographicCamera = !0),
      (this.zoom = 1),
      (this.left = left),
      (this.right = right),
      (this.top = top),
      (this.bottom = bottom),
      (this.near = void 0 !== near ? near : 0.1),
      (this.far = void 0 !== far ? far : 2e3),
      (this.position.z = 1),
      this.updateProjectionMatrix());
  }
  clone() {
    return new OrthographicCamera().copy(this);
  }
  copy(source, recursive) {
    return (
      CameraBase3D.prototype.copy.call(this, source, recursive),
      (this.left = source.left),
      (this.right = source.right),
      (this.top = source.top),
      (this.bottom = source.bottom),
      (this.near = source.near),
      (this.far = source.far),
      (this.zoom = source.zoom),
      (this.view = null === source.view ? null : Object.assign({}, source.view)),
      this
    );
  }
  updateProjectionMatrix() {
    let dx = (this.right - this.left) / (2 * this.zoom),
      dy = (this.top - this.bottom) / (2 * this.zoom),
      cx = (this.right + this.left) / 2,
      cy = (this.top + this.bottom) / 2,
      left = cx - dx,
      right = cx + dx,
      top = cy + dy,
      bottom = cy - dy;
    this.projectionMatrix.makeOrthographic(left, right, top, bottom, this.near, this.far);
  }
  setViewport(width, height) {
    ((this.left = width / -2),
      (this.right = width / 2),
      (this.top = height / 2),
      (this.bottom = height / -2),
      this.updateProjectionMatrix());
  }
}
class PerspectiveCamera extends CameraBase3D {
  constructor(fov, aspect, near, far) {
    (super(),
      (this.type = "PerspectiveCamera"),
      (this.fov = fov || 50),
      (this.zoom = 1),
      (this.near = near || 0.1),
      (this.far = far || 2e3),
      (this.focus = 10),
      (this.aspect = aspect || 1),
      (this.filmGauge = 35),
      (this.filmOffset = 0),
      this.updateProjectionMatrix());
  }
  clone() {
    return new PerspectiveCamera().copy(this);
  }
  copy(source, recursive) {
    return (
      CameraBase3D.prototype.copy.call(this, source, recursive),
      (this.fov = source.fov),
      (this.zoom = source.zoom),
      (this.near = source.near),
      (this.far = source.far),
      (this.focus = source.focus),
      (this.aspect = source.aspect),
      (this.filmGauge = source.filmGauge),
      (this.filmOffset = source.filmOffset),
      this
    );
  }
  setFocalLength(focalLength) {
    let vExtentSlope = (0.5 * this.getFilmHeight()) / focalLength;
    ((this.fov = Math.degrees(2 * Math.atan(vExtentSlope))), this.updateProjectionMatrix());
  }
  getFocalLength() {
    let vExtentSlope = Math.tan(Math.radians(0.5 * this.fov));
    return (0.5 * this.getFilmHeight()) / vExtentSlope;
  }
  getEffectiveFOV() {
    return Math.degrees(2 * Math.atan(Math.tan(Math.radians(0.5 * this.fov)) / this.zoom));
  }
  getFilmWidth() {
    return this.filmGauge * Math.min(this.aspect, 1);
  }
  getFilmHeight() {
    return this.filmGauge / Math.max(this.aspect, 1);
  }
  updateProjectionMatrix() {
    let near = this.near,
      top = (near * Math.tan(Math.radians(0.5 * this.fov))) / this.zoom,
      height = 2 * top,
      width = this.aspect * height,
      left = -0.5 * width,
      skew = (this.view, this.filmOffset);
    (0 !== skew && (left += (near * skew) / this.getFilmWidth()),
      this.projectionMatrix.makePerspective(left, left + width, top, top - height, near, this.far));
  }
}
class Geometry {
  constructor() {
    ((this.attributes = Geometry.createAttributes(this)),
      (this.drawRange = { start: 0, end: 0 }),
      (this.boundingBox = null),
      (this.boundingSphere = null),
      (this.index = null),
      (this.maxInstancedCount = void 0),
      (this.keepAlive = !1),
      (this.id = Utils.timestamp()));
  }
  draw(mesh, shader, isQuery = !1) {
    Geometry.renderer.draw(this, mesh, shader, isQuery);
  }
  upload(mesh, shader) {
    Geometry.renderer.upload(this, mesh, shader);
  }
  destroy(mesh) {
    this.keepAlive || Geometry.renderer.destroy(this, mesh);
  }
  addAttribute(name, attribute) {
    (attribute.meshPerAttribute >= 1 &&
      ((this.isInstanced = !0), (this.maxInstancedCount = attribute.count)),
      (this.attributes[name] = attribute));
  }
  setIndex(attribute) {
    this.index = attribute.array || attribute;
  }
  toNonIndexed() {
    let geometry2 = new Geometry(),
      indices = this.index,
      attributes = this.attributes;
    for (let name in attributes) {
      let attribute = attributes[name],
        array = attribute.array,
        itemSize = attribute.itemSize,
        array2 = new array.constructor(indices.length * itemSize),
        index = 0,
        index2 = 0;
      for (let i = 0, l = indices.length; i < l; i++) {
        index = indices[i] * itemSize;
        for (let j = 0; j < itemSize; j++) array2[index2++] = array[index++];
      }
      geometry2.addAttribute(name, new GeometryAttribute(array2, itemSize));
    }
    return geometry2;
  }
  normalizeNormals() {
    let vector = this._V1 || new Vector3();
    this._V1 = vector;
    let x,
      y,
      z,
      normals = this.attributes.normal;
    for (let i = 0, il = normals.count; i < il; i++)
      ((x = 3 * i + 0),
        (y = 3 * i + 1),
        (z = 3 * i + 2),
        (vector.x = normals.array[x]),
        (vector.y = normals.array[y]),
        (vector.z = normals.array[z]),
        vector.normalize(),
        (normals.array[x] = vector.x),
        (normals.array[y] = vector.y),
        (normals.array[z] = vector.z));
  }
  computeFaceNormals() {
    let cb = new Vector3(),
      ab = new Vector3();
    for (let f = 0, fl = this.faces.length; f < fl; f++) {
      let face = this.faces[f],
        vA = this.vertices[face.a],
        vB = this.vertices[face.b],
        vC = this.vertices[face.c];
      (cb.subVectors(vC, vB),
        ab.subVectors(vA, vB),
        cb.cross(ab),
        cb.normalize(),
        face.normal.copy(cb));
    }
  }
  computeVertexNormals() {
    let index = this.index,
      attributes = this.attributes,
      groups = this.groups || [];
    if (attributes.position) {
      let positions = attributes.position.array;
      if (void 0 === attributes.normal)
        this.addAttribute("normal", new GeometryAttribute(new Float32Array(positions.length), 3));
      else {
        let array = attributes.normal.array;
        for (let i = 0, il = array.length; i < il; i++) array[i] = 0;
      }
      let vA,
        vB,
        vC,
        normals = attributes.normal.array,
        pA = new Vector3(),
        pB = new Vector3(),
        pC = new Vector3(),
        cb = new Vector3(),
        ab = new Vector3();
      if (index) {
        let indices = index.array;
        0 === groups.length && this.addGroup(0, indices.length);
        for (let j = 0, jl = groups.length; j < jl; ++j) {
          let group = groups[j],
            start = group.start;
          for (let i = start, il = start + group.count; i < il; i += 3)
            ((vA = 3 * indices[i + 0]),
              (vB = 3 * indices[i + 1]),
              (vC = 3 * indices[i + 2]),
              pA.fromArray(positions, vA),
              pB.fromArray(positions, vB),
              pC.fromArray(positions, vC),
              cb.subVectors(pC, pB),
              ab.subVectors(pA, pB),
              cb.cross(ab),
              (normals[vA] += cb.x),
              (normals[vA + 1] += cb.y),
              (normals[vA + 2] += cb.z),
              (normals[vB] += cb.x),
              (normals[vB + 1] += cb.y),
              (normals[vB + 2] += cb.z),
              (normals[vC] += cb.x),
              (normals[vC + 1] += cb.y),
              (normals[vC + 2] += cb.z));
        }
      } else
        for (let i = 0, il = positions.length; i < il; i += 9)
          (pA.fromArray(positions, i),
            pB.fromArray(positions, i + 3),
            pC.fromArray(positions, i + 6),
            cb.subVectors(pC, pB),
            ab.subVectors(pA, pB),
            cb.cross(ab),
            (normals[i] = cb.x),
            (normals[i + 1] = cb.y),
            (normals[i + 2] = cb.z),
            (normals[i + 3] = cb.x),
            (normals[i + 4] = cb.y),
            (normals[i + 5] = cb.z),
            (normals[i + 6] = cb.x),
            (normals[i + 7] = cb.y),
            (normals[i + 8] = cb.z));
      (this.normalizeNormals(), (attributes.normal.needsUpdate = !0));
    }
  }
  computeBoundingBox() {
    this.boundingBox || (this.boundingBox = new Box3());
    let position = this.attributes.position;
    position ? this.boundingBox.setFromBufferAttribute(position) : this.boundingBox.makeEmpty();
  }
  computeBoundingSphere() {
    let box = new Box3(),
      vector = new Vector3();
    this.boundingSphere || (this.boundingSphere = new Sphere());
    let position = this.attributes.position;
    if (position) {
      let center = this.boundingSphere.center;
      (box.setFromBufferAttribute(position), box.getCenter(center));
      let maxRadiusSq = 0;
      for (let i = 0, il = position.count; i < il; i++)
        ((vector.x = position.array[3 * i + 0]),
          (vector.y = position.array[3 * i + 1]),
          (vector.z = position.array[3 * i + 2]),
          (maxRadiusSq = Math.max(maxRadiusSq, center.distanceToSquared(vector))));
      ((this.boundingSphere.radius = Math.sqrt(maxRadiusSq)),
        isNaN(this.boundingSphere.radius) &&
          console.error("Bounding Sphere came up NaN, broken position buffer.", this));
    }
  }
  merge(geometry) {
    let Float32ArrayConcat = (first, second) => {
        let firstLength = first.length,
          result = new Float32Array(firstLength + second.length);
        return (result.set(first), result.set(second, firstLength), result);
      },
      attributes = this.attributes;
    if (this.index) {
      let indices = geometry.index,
        offset = attributes.position.count;
      for (let i = 0, il = indices.length; i < il; i++) indices[i] = offset + indices[i];
      this.index = ((first, second) => {
        let firstLength = first.length,
          result = new (Geometry.arrayNeedsUint32(second) ? Uint32Array : Uint16Array)(
            firstLength + second.length,
          );
        return (result.set(first), result.set(second, firstLength), result);
      })(this.index, indices);
    }
    for (let key in attributes)
      void 0 !== geometry.attributes[key] &&
        ((attributes[key].array = Float32ArrayConcat(
          attributes[key].array,
          geometry.attributes[key].array,
        )),
        (attributes[key].count = attributes[key].array.length / attributes[key].itemSize));
    return this;
  }
  clone(noCopy) {
    return new Geometry().copy(this, noCopy);
  }
  copy(source, noCopy) {
    ((this.index = null),
      (this.boundingBox = null),
      (this.boundingSphere = null),
      (this.index = source.index));
    let attributes = source.attributes;
    for (let name in attributes) this.addAttribute(name, attributes[name].clone(noCopy));
    let boundingBox = source.boundingBox;
    boundingBox && boundingBox.clone && (this.boundingBox = boundingBox.clone());
    let boundingSphere = source.boundingSphere;
    return (
      boundingSphere && boundingSphere.clone && (this.boundingSphere = boundingSphere.clone()),
      this
    );
  }
  center() {
    let offset = new Vector3();
    return (
      this.computeBoundingBox(),
      this.boundingBox.getCenter(offset).negate(),
      this.applyMatrix(new Matrix4().makeTranslation(offset.x, offset.y, offset.z)),
      this
    );
  }
  applyMatrix(matrix) {
    let position = this.attributes.position;
    position && (matrix.applyToBufferAttribute(position), (position.needsUpdate = !0));
    let normal = this.attributes.normal;
    if (normal) {
      (new Matrix3().getNormalMatrix(matrix).applyToBufferAttribute(normal),
        (normal.needsUpdate = !0));
    }
    return (
      this.boundingBox && this.computeBoundingBox(),
      this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  scale(x, y, z) {
    this.applyMatrix(new Matrix4().makeScale(x, y, z));
  }
  setFromPoints(points) {
    let position = [];
    for (let i = 0, l = points.length; i < l; i++) {
      let point = points[i];
      position.push(point.x, point.y, point.z || 0);
    }
    return (
      this.addAttribute("position", new GeometryAttribute(new Float32Array(position), 3)),
      this
    );
  }
  instanceFrom(geom) {
    return geom.clone();
  }
  uploadBuffersAsync() {
    return Geometry.renderer.uploadBuffersAsync(this);
  }
  toJSON() {
    let props = {};
    this.index && (props.index = Array.from(this.index));
    for (let key in this.attributes) props[key] = Array.from(this.attributes[key].array);
    return JSON.stringify(props);
  }
}
class GeometryAttribute {
  constructor(_array, _itemSize, _meshPerAttribute, _dynamic = !1) {
    ((this.array = _array),
      (this.itemSize = _itemSize),
      (this.count = void 0 !== _array ? _array.length / _itemSize : 0),
      (this.dynamic = _dynamic),
      (this.updateRange = { offset: 0, count: -1 }),
      (this.meshPerAttribute = _meshPerAttribute));
  }
  setArray(array) {
    let newCount = void 0 !== array ? array.length / this.itemSize : 0;
    (newCount != this.count && (this.needsNewBuffer = !0),
      (this.array = array),
      (this.count = newCount),
      (this.needsUpdate = !0));
  }
  clone(noCopy) {
    return noCopy
      ? this
      : new GeometryAttribute(new Float32Array(this.array), this.itemSize, this.meshPerAttribute);
  }
  getX(index) {
    return this.array[index * this.itemSize];
  }
  setX(index, x) {
    return ((this.array[index * this.itemSize] = x), this);
  }
  getY(index) {
    return this.array[index * this.itemSize + 1];
  }
  setY(index, y) {
    return ((this.array[index * this.itemSize + 1] = y), this);
  }
  getZ(index) {
    return this.array[index * this.itemSize + 2];
  }
  setZ(index, z) {
    return ((this.array[index * this.itemSize + 2] = z), this);
  }
  getW(index) {
    return this.array[index * this.itemSize + 3];
  }
  setW(index, w) {
    return ((this.array[index * this.itemSize + 3] = w), this);
  }
  setXY(index, x, y) {
    return (
      (index *= this.itemSize),
      (this.array[index + 0] = x),
      (this.array[index + 1] = y),
      this
    );
  }
  setXYZ(index, x, y, z) {
    return (
      (index *= this.itemSize),
      (this.array[index + 0] = x),
      (this.array[index + 1] = y),
      (this.array[index + 2] = z),
      this
    );
  }
  setXYZW(index, x, y, z, w) {
    return (
      (index *= this.itemSize),
      (this.array[index + 0] = x),
      (this.array[index + 1] = y),
      (this.array[index + 2] = z),
      (this.array[index + 3] = w),
      this
    );
  }
}
class InterleavedBuffer {
  constructor(array, stride) {
    ((this.array = array),
      (this.stride = stride),
      (this.count = array ? array.length / stride : 0),
      (this.isInterleaved = !0),
      (this.needsUpdate = !1),
      (this.dynamic = !1),
      (this.updateRange = { offset: 0, count: -1 }));
  }
}
class InterleavedGeometryAttribute {
  constructor(interleavedBuffer, itemSize, offset) {
    ((this.data = interleavedBuffer),
      (this.itemSize = itemSize),
      (this.offset = offset),
      (this.isInterleaved = !0));
  }
}
class Group extends Base3D {
  constructor() {
    (super(), (this.isGroup = !0), (this._occlusionMesh = null));
  }
  generateOcclusionMesh() {
    this._bbVertices = [];
    for (let i = 0; i < 8; i++) this._bbVertices.push(new Vector3());
    if (!this.occlusionCulled) {
      this.occlusionCulled = !0;
      let occShader = new Shader("OcclusionMaterial", {
        bbMin: { value: new Vector3(0, 0, 0) },
        bbMax: { value: new Vector3(1, 1, 1) },
      });
      occShader.wireframe = !0;
      let _occlusionMesh = new Mesh(World.BOX, occShader);
      ((_occlusionMesh.occlusionCulled = !0),
        (_occlusionMesh._occlusionGroup = this),
        (_occlusionMesh.renderOrder = -1e3),
        (_occlusionMesh.hideByOcclusion = !0),
        (_occlusionMesh._occlusionMesh.renderOrder = 1e3),
        this.add(_occlusionMesh),
        (this._occlusionMesh = _occlusionMesh),
        (this.bb = new Box3()));
    }
  }
  updateOcclusionBoundingBox() {
    this.bb.makeEmpty();
    const _this = this;
    (_this.children.forEach((child) => {
      if (void 0 === child._occlusionGroup) {
        child.updateOcclusionMesh();
        let bb = child._geometry.boundingBox,
          m = bb.min,
          M = bb.max;
        (_this._bbVertices[0].set(m.x, m.y, m.z),
          _this._bbVertices[1].set(m.x, m.y, M.z),
          _this._bbVertices[2].set(m.x, M.y, m.z),
          _this._bbVertices[3].set(M.x, m.y, m.z),
          _this._bbVertices[4].set(M.x, M.y, m.z),
          _this._bbVertices[5].set(M.x, m.y, M.z),
          _this._bbVertices[6].set(m.x, M.y, M.z),
          _this._bbVertices[7].set(M.x, M.y, M.z),
          _this._bbVertices.forEach((vertex) => {
            (vertex.applyMatrix4(child.matrix),
              (_this.bb.min.x = Math.min(_this.bb.min.x, vertex.x)),
              (_this.bb.min.y = Math.min(_this.bb.min.y, vertex.y)),
              (_this.bb.min.z = Math.min(_this.bb.min.z, vertex.z)),
              (_this.bb.max.x = Math.max(_this.bb.max.x, vertex.x)),
              (_this.bb.max.y = Math.max(_this.bb.max.y, vertex.y)),
              (_this.bb.max.z = Math.max(_this.bb.max.z, vertex.z)));
          }));
      }
    }),
      this._occlusionMesh?.shader?.set("bbMin", this.bb.min),
      this._occlusionMesh?.shader?.set("bbMax", this.bb.max),
      this._occlusionMesh?._occlusionMesh?.shader?.set(
        "bbMin",
        this.bb.min.add(new Vector3(-0.01, -0.01, -0.01)),
      ),
      this._occlusionMesh?._occlusionMesh?.shader?.set(
        "bbMax",
        this.bb.max.add(new Vector3(0.01, 0.01, 0.01)),
      ),
      this._occlusionMesh.position.copy(this.bb.max.clone().add(this.bb.min).multiplyScalar(0.5)));
  }
  updateOcclusionVisibility(doHide) {
    this.children.forEach((child) => {
      void 0 === child._occlusionGroup && (child.hideByOcclusion = doHide);
    });
  }
}
class BaseLight extends Base3D {
  constructor(color = 16777215, intensity = 1, distance = 9999) {
    (super(),
      (this.color = new Color(color)),
      (this.data = new Vector4()),
      (this.data2 = new Vector4()),
      (this.data3 = new Vector4()),
      (this.properties = new Vector4(intensity, distance, 0, 0)));
  }
  destroy() {
    this.shadow && (Lighting.removeFromShadowGroup(this), this.shadow.destroy());
  }
  prepareRender() {
    (this.shadow.camera.position.copy(this.position),
      this.shadow.camera.lookAt(this.shadow.target));
  }
  set castShadow(bool) {
    (this.shadow || bool) &&
      (this.shadow || (this.shadow = new Shadow(this)),
      (this.shadow.enabled = bool),
      this.silentShadow ||
        (bool ? Lighting.addToShadowGroup(this) : Lighting.removeFromShadowGroup(this)));
  }
  set intensity(v) {
    this.properties.x = v;
  }
  get intensity() {
    return this.properties.x;
  }
  set distance(v) {
    this.properties.y = v;
  }
  get distance() {
    return this.properties.y;
  }
  set bounce(v) {
    this.properties.z = v;
  }
  get bounce() {
    return this.properties.z;
  }
}
class Line extends Base3D {
  constructor(geometry, shader) {
    (super(),
      (this.geometry = geometry),
      (this.shader = shader),
      (this.isLine = !0),
      (this.id = Renderer.ID++));
  }
  clone() {
    return new Line(this.geometry, this.shader).copy(this);
  }
}
class Mesh extends Base3D {
  constructor(geometry, shader, isQuery = !1) {
    (super(),
      shader || window.THREAD || (shader = new Shader("TestMaterial")),
      (this._geometry = geometry),
      (this._shader = shader && shader.shader ? shader.shader : shader),
      (this.isMesh = !0));
    if (((this.occlusionMesh = null), !isQuery && !window.THREAD && Renderer.useOcclusionQuery)) {
      let occShader = new Shader("OcclusionMaterial", {
        bbMin: { value: new Vector3() },
        bbMax: { value: new Vector3() },
      });
      occShader.side = Shader.DOUBLE_SIDE;
      let _occlusionMesh = new Mesh(World.BOX, occShader, !0);
      ((_occlusionMesh.occlusionCulled = !1),
        (_occlusionMesh.doNotProject = !0),
        (_occlusionMesh._queryMesh = this),
        (_occlusionMesh.isOcclusionMesh = !0),
        this.add(_occlusionMesh),
        (this._occlusionMesh = _occlusionMesh),
        (this._occlusionDirty = !0));
    }
    ((this.id = Utils.timestamp()), shader && (this._shader.mesh = this));
  }
  clone() {
    return new Mesh(this._geometry, this.shader).copy(this);
  }
  set geometry(g) {
    (Geometry.renderer.resetMeshGeom(this), (this._geometry = g));
  }
  get geometry() {
    return this._geometry;
  }
  set shader(shader) {
    this._shader = shader && shader.shader ? shader.shader : shader;
  }
  get shader() {
    return this._shader;
  }
  isInsideOf(mesh) {
    return (
      this.box3 || (this.box3 = new Box3()),
      this.box3.setFromObject(this),
      mesh.isMeshInside(this)
    );
  }
  isMeshInside(mesh) {
    return (
      this.box3 || (this.box3 = new Box3()),
      this.box3.setFromObject(this),
      mesh.box3.intersectsBox(this.box3)
    );
  }
  updateOcclusionMesh(force) {
    if (this.occlusionCulled && !Renderer.useOcclusionQuery && (this._occlusionDirty || force)) {
      this._geometry.computeBoundingBox();
      let bb = this._geometry.boundingBox;
      (this._occlusionMesh?.shader?.set("bbMin", bb.min.add(new Vector3(-0.01, -0.01, -0.01))),
        this._occlusionMesh?.shader?.set("bbMax", bb.max.add(new Vector3(0.01, 0.01, 0.01))),
        (this._occlusionMesh.renderOrder = this.renderOrder + 1e3),
        (this._occlusionDirty = !1));
    }
  }
}
class Points extends Base3D {
  constructor(geometry, shader) {
    (super(),
      (this._geometry = geometry),
      (this.shader = shader),
      (this.isPoints = !0),
      (this.id = Renderer.ID++),
      shader && (this.shader.mesh = this));
  }
  clone() {
    return new Points(this._geometry, this.shader).copy(this);
  }
  set geometry(g) {
    (Geometry.renderer.resetMeshGeom(this), (this._geometry = g));
  }
  get geometry() {
    return this._geometry;
  }
}
class Scene extends Base3D {
  constructor() {
    (super(),
      (this.autoUpdate = !0),
      (this.toRender = [[], []]),
      (this._displayNeedsUpdate = !0),
      (this.isScene = !0),
      (this.changes = []));
  }
  set displayNeedsUpdate(v) {
    (!0 === v && this.changes.forEach((cb) => cb()), (this._displayNeedsUpdate = v));
  }
  get displayNeedsUpdate() {
    return this._displayNeedsUpdate;
  }
  bindSceneChange(cb) {
    this.changes.push(cb);
  }
}
(Class(function FBORendererWebGL(_gl) {
  const WEBGL2 = Renderer.type == Renderer.WEBGL2;
  let _maxSamples = WEBGL2 && _gl.getParameter(_gl.MAX_SAMPLES);
  const {
    getFormat: getFormat,
    getInternalFormat: getInternalFormat,
    getProperty: getProperty,
    getType: getType,
    getFloatParams: getFloatParams,
  } = require("GLTypes");
  function prepareTexture(texture) {
    ((texture._gl = _gl.createTexture()),
      _gl.bindTexture(_gl.TEXTURE_2D, texture._gl),
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_S, getProperty(texture.wrapS)),
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_WRAP_T, getProperty(texture.wrapT)),
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MAG_FILTER, getProperty(texture.magFilter)),
      _gl.texParameteri(_gl.TEXTURE_2D, _gl.TEXTURE_MIN_FILTER, getProperty(texture.minFilter)),
      (texture.needsUpdate = !1));
  }
  function texImageDB(rt, texture) {
    if (texture.type.includes("float")) {
      let { internalformat: internalformat, format: format, type: type } = getFloatParams(texture);
      _gl.texImage2D(_gl.TEXTURE_2D, 0, internalformat, rt.width, rt.height, 0, format, type, null);
    } else
      _gl.texImage2D(
        _gl.TEXTURE_2D,
        0,
        getFormat(texture),
        rt.width,
        rt.height,
        0,
        getFormat(texture),
        getType(texture),
        null,
      );
    _gl.bindTexture(_gl.TEXTURE_2D, null);
  }
  function getRenderBufferInternalFormat(texture) {
    return texture.type.includes("float")
      ? getFloatParams(texture).internalformat
      : getInternalFormat(texture);
  }
  ((this.upload = function (rt) {
    if (!rt._gl) {
      if (rt.cube)
        return (function uploadCube(rt) {
          ((rt._gl = _gl.createFramebuffer()), _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl));
          let texture = rt.texture;
          ((texture._gl = _gl.createTexture()),
            (texture.cube = !0),
            (texture.needsUpdate = !1),
            _gl.bindTexture(_gl.TEXTURE_CUBE_MAP, texture._gl));
          for (let i = 0; i < 6; i++)
            _gl.texImage2D(
              _gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
              0,
              getFormat(texture),
              rt.width,
              rt.height,
              0,
              getFormat(texture),
              _gl.UNSIGNED_BYTE,
              null,
            );
          (_gl.texParameteri(_gl.TEXTURE_CUBE_MAP, _gl.TEXTURE_WRAP_S, getProperty(texture.wrapS)),
            _gl.texParameteri(_gl.TEXTURE_CUBE_MAP, _gl.TEXTURE_WRAP_T, getProperty(texture.wrapT)),
            _gl.texParameteri(
              _gl.TEXTURE_CUBE_MAP,
              _gl.TEXTURE_MAG_FILTER,
              getProperty(texture.magFilter),
            ),
            _gl.texParameteri(
              _gl.TEXTURE_CUBE_MAP,
              _gl.TEXTURE_MIN_FILTER,
              getProperty(texture.minFilter),
            ),
            (rt._depthBuffer = _gl.createRenderbuffer()),
            _gl.bindRenderbuffer(_gl.RENDERBUFFER, rt._depthBuffer),
            _gl.renderbufferStorage(_gl.RENDERBUFFER, _gl.DEPTH_COMPONENT16, rt.width, rt.height),
            _gl.framebufferRenderbuffer(
              _gl.FRAMEBUFFER,
              _gl.DEPTH_ATTACHMENT,
              _gl.RENDERBUFFER,
              rt._depthBuffer,
            ),
            _gl.bindFramebuffer(_gl.FRAMEBUFFER, null),
            _gl.bindTexture(_gl.TEXTURE_2D, null),
            _gl.bindRenderbuffer(_gl.RENDERBUFFER, null));
        })(rt);
      if (rt.texture.isTexture3D)
        return (function upload3DTexture(rt) {
          rt.texture.upload();
          let colorAttachments = [];
          ((rt._gl = _gl.createFramebuffer()), _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl));
          for (let i = 0; i < rt.indices.length; i++) {
            let key = "COLOR_ATTACHMENT" + i;
            (colorAttachments.push(_gl[key]),
              _gl.framebufferTextureLayer(
                _gl.FRAMEBUFFER,
                _gl[key],
                rt.texture._gl,
                0,
                rt.indices[i],
              ));
          }
          (_gl.drawBuffers(colorAttachments), _gl.bindFramebuffer(_gl.FRAMEBUFFER, null));
        })(rt);
      if (((rt._gl = _gl.createFramebuffer()), !rt.depth && !rt.disableDepth))
        if (
          ((rt._depthBuffer = _gl.createRenderbuffer()),
          _gl.bindRenderbuffer(_gl.RENDERBUFFER, rt._depthBuffer),
          rt.internalMultisample)
        ) {
          let samples = Math.min(_maxSamples, rt._samplesAmount);
          _gl.renderbufferStorageMultisample(
            _gl.RENDERBUFFER,
            samples,
            rt.stencil ? _gl.DEPTH24_STENCIL8 : _gl.DEPTH_COMPONENT24,
            rt.width,
            rt.height,
          );
        } else
          _gl.renderbufferStorage(
            _gl.RENDERBUFFER,
            rt.stencil
              ? WEBGL2
                ? _gl.DEPTH24_STENCIL8
                : _gl.DEPTH_STENCIL
              : WEBGL2
                ? _gl.DEPTH_COMPONENT24
                : _gl.DEPTH_COMPONENT16,
            rt.width,
            rt.height,
          );
      if (
        (RenderCount.add(`fbo_${Math.round(rt.width)}x${Math.round(rt.height)}`, rt),
        _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl),
        rt.multi)
      )
        if (WEBGL2) {
          let colorAttachments = [];
          for (let i = 0; i < rt.attachments.length; i++) {
            let key = "COLOR_ATTACHMENT" + i,
              texture = rt.attachments[i];
            (colorAttachments.push(_gl[key]),
              prepareTexture(texture),
              texImageDB(rt, texture),
              _gl.framebufferTexture2D(_gl.FRAMEBUFFER, _gl[key], _gl.TEXTURE_2D, texture._gl, 0),
              rt.multisample &&
                i > 0 &&
                ((texture._blitFramebuffer = _gl.createFramebuffer()),
                _gl.bindFramebuffer(_gl.FRAMEBUFFER, texture._blitFramebuffer),
                _gl.framebufferTexture2D(
                  _gl.FRAMEBUFFER,
                  _gl.COLOR_ATTACHMENT0,
                  _gl.TEXTURE_2D,
                  texture._gl,
                  0,
                )));
          }
          _gl.drawBuffers(colorAttachments);
        } else {
          let ext = Renderer.extensions.drawBuffers,
            colorAttachments = [];
          for (let i = 0; i < rt.attachments.length; i++) {
            let key = "COLOR_ATTACHMENT" + i + "_WEBGL",
              texture = rt.attachments[i];
            (colorAttachments.push(ext[key]),
              prepareTexture(texture),
              texImageDB(rt, texture),
              _gl.framebufferTexture2D(_gl.FRAMEBUFFER, ext[key], _gl.TEXTURE_2D, texture._gl, 0));
          }
          ext.drawBuffersWEBGL(colorAttachments);
        }
      else if (rt.internalMultisample) {
        let samples = Math.min(_maxSamples, rt._samplesAmount);
        if (rt.parent.multi) {
          let colorAttachments = [],
            attachments = rt.parent.attachments;
          for (let i = 0; i < attachments.length; i++) {
            let key = "COLOR_ATTACHMENT" + i,
              texture = attachments[i];
            (colorAttachments.push(_gl[key]),
              (texture._colorBuffer = _gl.createRenderbuffer()),
              _gl.bindRenderbuffer(_gl.RENDERBUFFER, texture._colorBuffer),
              _gl.renderbufferStorageMultisample(
                _gl.RENDERBUFFER,
                samples,
                getRenderBufferInternalFormat(texture),
                rt.width,
                rt.height,
              ),
              _gl.framebufferRenderbuffer(
                _gl.FRAMEBUFFER,
                _gl[key],
                _gl.RENDERBUFFER,
                texture._colorBuffer,
              ),
              _gl.bindRenderbuffer(_gl.RENDERBUFFER, null));
          }
          _gl.drawBuffers(colorAttachments);
        } else
          ((rt._colorBuffer = _gl.createRenderbuffer()),
            _gl.bindRenderbuffer(_gl.RENDERBUFFER, rt._colorBuffer),
            _gl.renderbufferStorageMultisample(
              _gl.RENDERBUFFER,
              samples,
              getRenderBufferInternalFormat(rt.texture),
              rt.width,
              rt.height,
            ),
            _gl.framebufferRenderbuffer(
              _gl.FRAMEBUFFER,
              _gl.COLOR_ATTACHMENT0,
              _gl.RENDERBUFFER,
              rt._colorBuffer,
            ));
      } else {
        if ((prepareTexture(rt.texture), rt.texture.type.includes("float"))) {
          let {
            internalformat: internalformat,
            format: format,
            type: type,
          } = getFloatParams(rt.texture);
          _gl.texImage2D(
            _gl.TEXTURE_2D,
            0,
            internalformat,
            rt.width,
            rt.height,
            0,
            format,
            type,
            null,
          );
        } else
          _gl.texImage2D(
            _gl.TEXTURE_2D,
            0,
            getFormat(rt.texture),
            rt.width,
            rt.height,
            0,
            getFormat(rt.texture),
            getType(rt.texture),
            null,
          );
        _gl.framebufferTexture2D(
          _gl.FRAMEBUFFER,
          _gl.COLOR_ATTACHMENT0,
          _gl.TEXTURE_2D,
          rt.texture._gl,
          0,
        );
      }
      if (rt.depth) {
        prepareTexture(rt.depth);
        let iformat = rt.stencil
            ? WEBGL2
              ? _gl.DEPTH24_STENCIL8
              : _gl.DEPTH_STENCIL
            : WEBGL2
              ? _gl.DEPTH_COMPONENT24
              : _gl.DEPTH_COMPONENT,
          type = rt.stencil
            ? WEBGL2
              ? _gl.UNSIGNED_INT_24_8
              : Renderer.extensions.depthTextures.UNSIGNED_INT_24_8_WEBGL
            : _gl.UNSIGNED_INT;
        (_gl.texImage2D(
          _gl.TEXTURE_2D,
          0,
          iformat,
          rt.width,
          rt.height,
          0,
          rt.stencil ? _gl.DEPTH_STENCIL : _gl.DEPTH_COMPONENT,
          type,
          null,
        ),
          _gl.framebufferTexture2D(
            _gl.FRAMEBUFFER,
            rt.stencil ? _gl.DEPTH_STENCIL_ATTACHMENT : _gl.DEPTH_ATTACHMENT,
            _gl.TEXTURE_2D,
            rt.depth._gl,
            0,
          ));
      } else
        rt.disableDepth ||
          (rt.internalMultisample,
          _gl.framebufferRenderbuffer(
            _gl.FRAMEBUFFER,
            rt.stencil ? _gl.DEPTH_STENCIL_ATTACHMENT : _gl.DEPTH_ATTACHMENT,
            _gl.RENDERBUFFER,
            rt._depthBuffer,
          ));
      (_gl.bindFramebuffer(_gl.FRAMEBUFFER, null),
        _gl.bindTexture(_gl.TEXTURE_2D, null),
        _gl.bindRenderbuffer(_gl.RENDERBUFFER, null));
    }
  }),
    (this.bind = function (rt) {
      (rt._gl || this.upload(rt),
        _gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl),
        rt.cube &&
          _gl.framebufferTexture2D(
            _gl.FRAMEBUFFER,
            _gl.COLOR_ATTACHMENT0,
            _gl.TEXTURE_CUBE_MAP_POSITIVE_X + rt.activeFace,
            rt.texture._gl,
            0,
          ),
        rt.scissor &&
          (_gl.enable(_gl.SCISSOR_TEST),
          _gl.scissor(rt.scissor.x, rt.scissor.y, rt.scissor.width, rt.scissor.height)),
        _gl.viewport(rt.viewport.x, rt.viewport.y, rt.width, rt.height),
        rt.customViewport &&
          _gl.viewport(
            rt.customViewport.x,
            rt.customViewport.y,
            rt.customViewport.z,
            rt.customViewport.w,
          ),
        Renderer.instance.autoClear &&
          (_gl.clearColor(
            Renderer.CLEAR[0],
            Renderer.CLEAR[1],
            Renderer.CLEAR[2],
            Renderer.CLEAR[3],
          ),
          rt.sharedRenderbuffer
            ? rt.clearDepth
              ? _gl.clear(_gl.COLOR_BUFFER_BIT | _gl.DEPTH_BUFFER_BIT)
              : _gl.clear(_gl.COLOR_BUFFER_BIT)
            : _gl.clear(_gl.COLOR_BUFFER_BIT | _gl.DEPTH_BUFFER_BIT | _gl.STENCIL_BUFFER_BIT)));
    }),
    (this.unbind = function (rt) {
      (rt.scissor && _gl.disable(_gl.SCISSOR_TEST), _gl.bindFramebuffer(_gl.FRAMEBUFFER, null));
    }),
    (this.resize = function (rt) {
      if (rt.texture._gl && rt._gl) {
        if ((_gl.bindFramebuffer(_gl.FRAMEBUFFER, rt._gl), rt.multi))
          for (let i = 0; i < rt.attachments.length; i++) {
            let texture = rt.attachments[i];
            if ((_gl.bindTexture(_gl.TEXTURE_2D, texture._gl), texture.type.includes("float"))) {
              let {
                internalformat: internalformat,
                format: format,
                type: type,
              } = getFloatParams(texture);
              _gl.texImage2D(
                _gl.TEXTURE_2D,
                0,
                internalformat,
                rt.width,
                rt.height,
                0,
                format,
                type,
                null,
              );
            } else
              _gl.texImage2D(
                _gl.TEXTURE_2D,
                0,
                getFormat(texture),
                rt.width,
                rt.height,
                0,
                getFormat(texture),
                getType(texture),
                null,
              );
          }
        else if (rt.internalMultisample) {
          let samples = Math.min(_maxSamples, rt._samplesAmount);
          if (rt.parent.multi) {
            let attachments = rt.parent.attachments;
            for (let i = 0; i < attachments.length; i++) {
              let texture = attachments[i];
              (_gl.bindRenderbuffer(_gl.RENDERBUFFER, texture._colorBuffer),
                _gl.renderbufferStorageMultisample(
                  _gl.RENDERBUFFER,
                  samples,
                  getRenderBufferInternalFormat(texture),
                  rt.width,
                  rt.height,
                ),
                _gl.bindRenderbuffer(_gl.RENDERBUFFER, null));
            }
          } else
            (_gl.bindRenderbuffer(_gl.RENDERBUFFER, rt._colorBuffer),
              _gl.renderbufferStorageMultisample(
                _gl.RENDERBUFFER,
                samples,
                getRenderBufferInternalFormat(rt.texture),
                rt.width,
                rt.height,
              ),
              _gl.framebufferRenderbuffer(
                _gl.FRAMEBUFFER,
                _gl.COLOR_ATTACHMENT0,
                _gl.RENDERBUFFER,
                rt._colorBuffer,
              ));
        } else if (
          (_gl.bindTexture(_gl.TEXTURE_2D, rt.texture._gl), rt.texture.type.includes("float"))
        ) {
          let {
            internalformat: internalformat,
            format: format,
            type: type,
          } = getFloatParams(rt.texture);
          _gl.texImage2D(
            _gl.TEXTURE_2D,
            0,
            internalformat,
            rt.width,
            rt.height,
            0,
            format,
            type,
            null,
          );
        } else
          _gl.texImage2D(
            _gl.TEXTURE_2D,
            0,
            getFormat(rt.texture),
            rt.width,
            rt.height,
            0,
            getFormat(rt.texture),
            getType(rt.texture),
            null,
          );
        if (rt.depth) {
          _gl.bindTexture(_gl.TEXTURE_2D, rt.depth._gl);
          let iformat = rt.stencil
              ? WEBGL2
                ? _gl.DEPTH24_STENCIL8
                : _gl.DEPTH_STENCIL
              : WEBGL2
                ? _gl.DEPTH_COMPONENT24
                : _gl.DEPTH_COMPONENT,
            type = rt.stencil
              ? WEBGL2
                ? _gl.UNSIGNED_INT_24_8
                : Renderer.extensions.depthTextures.UNSIGNED_INT_24_8_WEBGL
              : _gl.UNSIGNED_INT;
          (_gl.texImage2D(
            _gl.TEXTURE_2D,
            0,
            iformat,
            rt.width,
            rt.height,
            0,
            rt.stencil ? _gl.DEPTH_STENCIL : _gl.DEPTH_COMPONENT,
            type,
            null,
          ),
            _gl.framebufferTexture2D(
              _gl.FRAMEBUFFER,
              rt.stencil ? _gl.DEPTH_STENCIL_ATTACHMENT : _gl.DEPTH_ATTACHMENT,
              _gl.TEXTURE_2D,
              rt.depth._gl,
              0,
            ));
        } else if (!rt.disableDepth)
          if ((_gl.bindRenderbuffer(_gl.RENDERBUFFER, rt._depthBuffer), rt.internalMultisample)) {
            let samples = Math.min(_maxSamples, rt._samplesAmount);
            _gl.renderbufferStorageMultisample(
              _gl.RENDERBUFFER,
              samples,
              rt.stencil ? _gl.DEPTH24_STENCIL8 : _gl.DEPTH_COMPONENT24,
              rt.width,
              rt.height,
            );
          } else
            _gl.renderbufferStorage(
              _gl.RENDERBUFFER,
              rt.stencil
                ? WEBGL2
                  ? _gl.DEPTH24_STENCIL8
                  : _gl.DEPTH_STENCIL
                : WEBGL2
                  ? _gl.DEPTH_COMPONENT24
                  : _gl.DEPTH_COMPONENT16,
              rt.width,
              rt.height,
            );
        (_gl.bindTexture(_gl.TEXTURE_2D, null),
          _gl.bindFramebuffer(_gl.FRAMEBUFFER, null),
          _gl.bindRenderbuffer(_gl.RENDERBUFFER, null));
      }
    }),
    (this.destroy = function (rt) {
      (_gl.deleteFramebuffer(rt._gl),
        rt._depthBuffer && _gl.deleteRenderbuffer(rt._depthBuffer),
        Texture.renderer.destroy(rt.texture),
        RenderCount.remove(`fbo_${Math.round(rt.width)}x${Math.round(rt.height)}`),
        rt.multi &&
          rt.attachments.forEach((t) => {
            (t._colorBuffer && _gl.deleteRenderbuffer(t._colorBuffer),
              t._blitFramebuffer && _gl.deleteFramebuffer(t._blitFramebuffer),
              Texture.renderer.destroy(t));
          }),
        (rt._gl = null));
    }));
}),
