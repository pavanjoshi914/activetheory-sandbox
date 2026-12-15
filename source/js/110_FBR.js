Class(
  function FBR(_shader) {
    _shader.addUniforms({
      tMatcap: { value: null },
      tMRO: { value: null, getTexture: Utils3D.getRepeatTexture },
      tNormal: { value: null, getTexture: Utils3D.getRepeatTexture },
      uNormalStrength: { value: 1 },
      uLight: { value: new Vector4(1, 1, 1, 1) },
      uColor: { value: new Color() },
    });
  },
  (_) => {
    window.fbr = FBR;
  },
),
