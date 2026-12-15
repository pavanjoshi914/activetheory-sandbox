Class(
  function VRInputHand(_type) {
    Inherit(this, VRAbstractHand);
    const _this = this;
    var _geom, _mesh, _center;
    ((this.hand = this.handedness = _type), (this.tips = []));
    var _bones = [];
    const joints = [
      "wrist",
      "thumb-metacarpal",
      "thumb-phalanx-proximal",
      "thumb-phalanx-distal",
      "thumb-tip",
      "index-finger-metacarpal",
      "index-finger-phalanx-proximal",
      "index-finger-phalanx-intermediate",
      "index-finger-phalanx-distal",
      "index-finger-tip",
      "middle-finger-metacarpal",
      "middle-finger-phalanx-proximal",
      "middle-finger-phalanx-intermediate",
      "middle-finger-phalanx-distal",
      "middle-finger-tip",
      "ring-finger-metacarpal",
      "ring-finger-phalanx-proximal",
      "ring-finger-phalanx-intermediate",
      "ring-finger-phalanx-distal",
      "ring-finger-tip",
      "pinky-finger-metacarpal",
      "pinky-finger-phalanx-proximal",
      "pinky-finger-phalanx-intermediate",
      "pinky-finger-phalanx-distal",
      "pinky-finger-tip",
    ];
    (!(async function () {
      (await (async function initMesh() {
        ((_geom = await GeomThread.loadSkinnedGeometry("vrhands/hand_" + _type)),
          _this.flag("loaded", !0),
          ((_mesh = new Skin(_geom, _this.shader, _geom.bones)).root.rotation.x = Math.PI / 2),
          _mesh.scale.setScalar(0.01),
          _this.add(_mesh),
          (_mesh.frustumCulled = !1),
          RenderManager.camera.wrapper.add(_this.group));
      })(),
        (function mapBones() {
          let findBone = (name) => {
            for (let i = 0; i < _mesh.bones.length; i++)
              if (_mesh.bones[i].name == name) return _mesh.bones[i];
          };
          [
            "b_%_wrist",
            "b_%_thumb1",
            "b_%_thumb2",
            "b_%_thumb3",
            "b_%_thumb_null",
            "b_%_index0",
            "b_%_index1",
            "b_%_index2",
            "b_%_index3",
            "b_%_index_null",
            "b_%_middle0",
            "b_%_middle1",
            "b_%_middle2",
            "b_%_middle3",
            "b_%_middle_null",
            "b_%_ring0",
            "b_%_ring1",
            "b_%_ring2",
            "b_%_ring3",
            "b_%_ring_null",
            "b_%_pinky0",
            "b_%_pinky1",
            "b_%_pinky2",
            "b_%_pinky3",
            "b_%_pinky_null",
          ].forEach((boneName) => {
            if (boneName) {
              boneName = boneName.replace("%", "right" === _type ? "r" : "l");
              const bone = findBone(boneName);
              (boneName.includes("null") &&
                _this.tips.push(
                  _this.initClass(
                    VRHandFingerTip,
                    bone,
                    findBone(boneName.replace("_null", "3")),
                  ),
                ),
                boneName.includes("middle1") &&
                  (_center = _this.initClass(
                    VRHandFingerTip,
                    bone,
                    findBone(boneName.replace("_middle1", "_middle0")),
                  )),
                _bones.push(bone));
            } else _bones.push(null);
          });
        })());
    })(),
      (this.update = function (frame, hand, ref) {
        if (_mesh) {
          for (let i = 0; i < joints.length; i++) {
            let jointSpace = hand.get(joints[i]);
            if (jointSpace) {
              let jointPose = frame.getJointPose(jointSpace, ref);
              _bones[i] &&
                jointPose &&
                (_bones[i].position.copy(jointPose.transform.position).multiplyScalar(100),
                _bones[i].quaternion.copy(jointPose.transform.orientation));
            }
          }
          (_center.update(),
            (_this.body.position.x = _center.position.x),
            (_this.body.position.y = _center.position.y),
            (_this.body.position.z = _center.position.z),
            (_this.body.matrix.elements[12] = _this.body.matrixWorld.elements[12] =
              _center.position.x),
            (_this.body.matrix.elements[13] = _this.body.matrixWorld.elements[13] =
              _center.position.y),
            (_this.body.matrix.elements[14] = _this.body.matrixWorld.elements[14] =
              _center.position.z),
            _this.group.updateMatrixWorld(!0));
        }
      }),
      (this.useShader = function (shader) {
        _mesh.shader = shader;
      }),
      (this.ready = function () {
        return _this.wait("loaded");
      }),
      this.get("thumb", (_) => _this.tips[0]),
      this.get("index", (_) => _this.tips[1]),
      this.get("middle", (_) => _this.tips[2]),
      this.get("ring", (_) => _this.tips[3]),
      this.get("pinky", (_) => _this.tips[4]));
  },
  (_) => {
    VRInputHand.PINCH = "vr_hand_pinch";
  },
),
