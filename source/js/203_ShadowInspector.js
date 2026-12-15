  Class(function ShadowInspector(_shadow) {
    Inherit(this, Component);
    var _this = this;
    ((_shadow = _shadow.classRef || _shadow),
      (function () {
        let rt = _shadow.light.shadow.rt,
          $obj = $gl(rt.width / 4, rt.height / 4, rt.texture);
        GLUI.Stage.add($obj);
        let shader = _this.initClass(Shader, "ShadowInspector", { tMap: { value: rt.texture } });
        $obj.useShader(shader);
      })());
  }));
class Skin extends Mesh {
  constructor(geometry, shader, bones = geometry.bones) {
    (super(geometry, shader),
      (this.isSkin = !0),
      this.createBones(bones),
      this.createBoneTexture(),
      (this.animations = []),
      (this.pingPong = -1),
      Object.assign(this.shader.uniforms, {
        boneTexture: { value: this.boneTextureA },
        boneTextureSize: { value: this.boneTextureSize },
      }));
  }
  createBones(bonesData) {
    ((this.root = new Base3D()),
      (this.bones = []),
      bonesData.forEach((data) => {
        const bone = new Base3D();
        ((bone.name = data.name),
          bone.position.set(...data.pos),
          bone.quaternion.set(...data.rot),
          bone.quaternion.normalize(),
          bone.scale.set(...data.scl),
          this.bones.push(bone));
      }),
      bonesData.forEach((data, i) => {
        if (-1 === data.parent) return this.root.add(this.bones[i]);
        this.bones[data.parent].add(this.bones[i]);
      }),
      this.root.updateMatrixWorld(!0),
      this.bones.forEach((bone) => {
        ((bone.bindInverse = new Matrix4().copy(bone.matrixWorld)),
          (bone.bindInverse = bone.bindInverse.getInverse(bone.bindInverse)));
      }));
  }
  createBoneTexture() {
    const size = Math.max(
      4,
      Math.pow(2, Math.ceil(Math.log(Math.sqrt(4 * this.bones.length)) / Math.LN2)),
    );
    ((this.boneMatrices = new Float32Array(size * size * 4)),
      (this.boneTextureSize = size),
      (this.boneTextureA = new DataTexture(this.boneMatrices, size, size)),
      (this.boneTextureB = new DataTexture(this.boneMatrices, size, size)),
      (this.boneTextureC = new DataTexture(this.boneMatrices, size, size)));
  }
  addAnimation(data) {
    const animation = new SkinAnimation(this, data);
    return (this.animations.push(animation), animation);
  }
  async loadAnimation(path) {
    (path.includes("assets/geometry/") || (path = "assets/geometry/" + path),
      path.includes(".") || (path += ".json"),
      (path = Thread.absolutePath(Assets.getPath(path))));
    const data = await get(path);
    return this.addAnimation(data);
  }
  update() {
    let total = 0;
    (this.animations.forEach((animation) => (total += animation.weight)),
      this.animations.forEach((animation, i) => {
        animation.update(total || 1, 0 === i);
      }));
  }
  updateMatrixWorld(force) {
    switch (
      (super.updateMatrixWorld(force),
      this.root.updateMatrixWorld(!0),
      this.bones.forEach((bone, i) => {
        (Skin.tempMat4.multiplyMatrices(bone.matrixWorld, bone.bindInverse),
          this.boneMatrices.set(Skin.tempMat4.elements, 16 * i));
      }),
      this.pingPong++,
      this.pingPong > 2 && (this.pingPong = 0),
      this.pingPong)
    ) {
      case 0:
        ((this.shader.uniforms.boneTexture.value = this.boneTextureA),
          Texture.renderer.manualUpdateDynamic(this.boneTextureB));
        break;
      case 1:
        ((this.shader.uniforms.boneTexture.value = this.boneTextureB),
          Texture.renderer.manualUpdateDynamic(this.boneTextureC));
        break;
      case 2:
        ((this.shader.uniforms.boneTexture.value = this.boneTextureC),
          Texture.renderer.manualUpdateDynamic(this.boneTextureA));
    }
  }
}
Skin.tempMat4 = new Matrix4();
class SkinAnimation {
  constructor(skin, data) {
    ((this.skin = skin),
      (this.data = data),
      (this.elapsed = 0),
      (this.weight = 1),
      (this.duration = data.duration),
      this.data.skeleton.forEach((d) => {
        for (let j = 0; j < d.keys.length; j++)
          (SkinAnimation.tempRot.set(...d.keys[j].rot),
            SkinAnimation.tempRot.normalize(),
            (d.keys[j].rot = SkinAnimation.tempRot.toArray()));
      }));
  }
  update(totalWeight, isSet) {
    const animationWeight = isSet ? 1 : this.weight / totalWeight,
      numberKeys = this.duration + 1,
      elapsed = this.elapsed % numberKeys;
    let prevKey, nextKey;
    this.data.skeleton.forEach((d, i) => {
      const prev = Math.floor(elapsed),
        next = Math.floor(elapsed + 1) % numberKeys,
        weight = elapsed - prev;
      ((prevKey = d.keys[prev]),
        (nextKey = d.keys[next]),
        SkinAnimation.tempPos.set(...prevKey.pos),
        SkinAnimation.tempRot.set(...prevKey.rot),
        SkinAnimation.tempScl.set(...prevKey.scl),
        SkinAnimation.tempPos2.set(...nextKey.pos),
        SkinAnimation.tempRot2.set(...nextKey.rot),
        SkinAnimation.tempScl2.set(...nextKey.scl),
        SkinAnimation.tempPos.lerp(SkinAnimation.tempPos2, weight, !1),
        SkinAnimation.tempRot.slerp(SkinAnimation.tempRot2, weight, !1),
        SkinAnimation.tempScl.lerp(SkinAnimation.tempScl2, weight, !1),
        this.skin.bones[i].position.lerp(SkinAnimation.tempPos, animationWeight, !1),
        this.skin.bones[i].quaternion.slerp(SkinAnimation.tempRot, animationWeight, !1),
        this.skin.bones[i].scale.lerp(SkinAnimation.tempScl, animationWeight, !1));
    });
  }
}
((SkinAnimation.tempPos = new Vector3()),
  (SkinAnimation.tempRot = new Quaternion()),
  (SkinAnimation.tempScl = new Vector3()),
  (SkinAnimation.tempPos2 = new Vector3()),
  (SkinAnimation.tempRot2 = new Quaternion()),
  (SkinAnimation.tempScl2 = new Vector3()),
