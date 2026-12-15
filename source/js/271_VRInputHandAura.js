Class(function VRInputHandAura(_type) {
  Inherit(this, VRAbstractHand);
  const _this = this;
  var _boneMapping, _mesh, _center;
  const _data = { rootPose: { position: [], orientation: [] } };
  var _quaternion = new Quaternion(),
    _vector = new Vector3();
  function loop() {
    if ("number" != typeof _data.hand) return;
    _boneMapping.forEach((entry) => {
      let orientation = _data[entry.name],
        bone = _mesh.bones[entry.skinIndex];
      (_quaternion.fromArray(orientation), bone.quaternion.slerp(_quaternion, 0.5));
    });
    let position = _data.rootPose.position,
      orientation = _data.rootPose.orientation;
    (_vector.fromArray(position),
      _quaternion.fromArray(orientation),
      _mesh.bones[0].position.lerp(_vector, 0.5),
      _mesh.bones[0].quaternion.slerp(_quaternion, 1));
  }
  ((this.hand = this.handedness = _type),
    (this.tips = []),
    (async function () {
      (await (async function initMesh() {
        ((_geom = await GeomThread.loadSkinnedGeometry("vrhands/aura_" + _type)),
          _this.flag("loaded", !0),
          (_mesh = new Skin(_geom, _this.shader, _geom.bones)),
          _this.add(_mesh),
          (_mesh.frustumCulled = !1),
          World.SCENE.add(_this.group));
      })(),
        (function initBoneMapping() {
          _boneMapping = [
            { name: "ovrHandBone_WristRoot", skinIndex: 0, skeletonIndex: 0 },
            { name: "ovrHandBone_ForearmStub", skinIndex: 23, skeletonIndex: 1 },
            { name: "ovrHandBone_Thumb0", skinIndex: 1, skeletonIndex: 2 },
            { name: "ovrHandBone_Thumb1", skinIndex: 2, skeletonIndex: 3 },
            { name: "ovrHandBone_Thumb2", skinIndex: 3, skeletonIndex: 4 },
            { name: "ovrHandBone_Thumb3", skinIndex: 4, skeletonIndex: 5 },
            { name: "ovrHandBone_Index1", skinIndex: 6, skeletonIndex: 6 },
            { name: "ovrHandBone_Index2", skinIndex: 7, skeletonIndex: 7 },
            { name: "ovrHandBone_Index3", skinIndex: 8, skeletonIndex: 8 },
            { name: "ovrHandBone_Middle1", skinIndex: 10, skeletonIndex: 9 },
            { name: "ovrHandBone_Middle2", skinIndex: 11, skeletonIndex: 10 },
            { name: "ovrHandBone_Middle3", skinIndex: 12, skeletonIndex: 11 },
            { name: "ovrHandBone_Ring1", skinIndex: 14, skeletonIndex: 12 },
            { name: "ovrHandBone_Ring2", skinIndex: 15, skeletonIndex: 13 },
            { name: "ovrHandBone_Ring3", skinIndex: 16, skeletonIndex: 14 },
            { name: "ovrHandBone_Pinky0", skinIndex: 18, skeletonIndex: 15 },
            { name: "ovrHandBone_Pinky1", skinIndex: 19, skeletonIndex: 16 },
            { name: "ovrHandBone_Pinky2", skinIndex: 20, skeletonIndex: 17 },
            { name: "ovrHandBone_Pinky3", skinIndex: 21, skeletonIndex: 18 },
          ];
        })(),
        (function initFingerTips() {
          const getBone = (key) => {
            for (let i = 0; i < _boneMapping.length; i++) {
              let entry = _boneMapping[i];
              if (entry.name == key) return _mesh.bones[entry.skinIndex];
            }
          };
          ([
            "ovrHandBone_Thumb3",
            "ovrHandBone_Index3",
            "ovrHandBone_Middle3",
            "ovrHandBone_Ring3",
            "ovrHandBone_Pinky3",
          ].forEach((key) => {
            _this.tips.push(
              _this.initClass(VRHandFingerTip, getBone(key), getBone(key.replace("3", "2"))),
            );
          }),
            (_center = _this.initClass(
              VRHandFingerTip,
              getBone("ovrHandBone_Middle1"),
              getBone("ovrHandBone_Middle3"),
            )));
        })(),
        _this.startRender(loop));
    })(),
    (this.update = function (frame, data) {
      _mesh &&
        ((_data.hand = data.hand),
        (_data.rootPose.position[0] = data.rootPose.position[0]),
        (_data.rootPose.position[1] = data.rootPose.position[1]),
        (_data.rootPose.position[2] = data.rootPose.position[2]),
        (_data.rootPose.orientation[0] = data.rootPose.orientation[0]),
        (_data.rootPose.orientation[1] = data.rootPose.orientation[1]),
        (_data.rootPose.orientation[2] = data.rootPose.orientation[2]),
        (_data.rootPose.orientation[3] = data.rootPose.orientation[3]),
        _boneMapping.forEach((entry) => {
          (_data[entry.name] || (_data[entry.name] = []),
            (_data[entry.name][0] = data[entry.name][0]),
            (_data[entry.name][1] = data[entry.name][1]),
            (_data[entry.name][2] = data[entry.name][2]),
            (_data[entry.name][3] = data[entry.name][3]));
        }),
        (_this.group.visible = data.confidence > 3),
        _center.update(),
        _this.body.position.copy(_center.position),
        _this.body.updateMatrixWorld(!0));
    }),
    (this.ready = function () {
      return _this.wait("loaded");
    }),
    this.get("thumb", (_) => _this.tips[0]),
    this.get("index", (_) => _this.tips[1]),
    this.get("middle", (_) => _this.tips[2]),
    this.get("ring", (_) => _this.tips[3]),
    this.get("pinky", (_) => _this.tips[4]));
}),
