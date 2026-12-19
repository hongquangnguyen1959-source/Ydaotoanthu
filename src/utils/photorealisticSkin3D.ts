import * as THREE from 'three';

/**
 * Photorealistic Human Skin & Eye Material Engine for Acu-Atlas 3D
 * -----------------------------------------------------------------
 * Generates zero-404 procedural high-definition dermatological detail maps and
 * extends Three.js MeshPhysicalMaterial via `onBeforeCompile` with:
 * - Seamless 3D triplanar dual-scale skin pores & Langer-line micro-furrows (zero UV stretch)
 * - Screen-space derivative micro-normal perturbation (real-time specular sparkle across pores)
 * - Living multi-chromophore mottling (hemoglobin capillaries, melanin variation, subtle freckles)
 * - Anatomically registered buzz-cut scalp & nape hairline, masculine facial stubble, directional eyebrows,
 *   lash lines, eyelid crease, moist micro-wrinkled lips, forehead creases, T-zone sebaceous roughness
 * - Crisp per-pixel palmar flexion creases, dorsal hand subcutaneous veins, knuckle folds, glossy fingernails
 * - Pre-integrated warm dermal Subsurface Scattering (SSS) + thin-tissue translucency (ears/nose/fingers)
 * - Clean slate-blue medical-atlas athletic briefs at the pelvis
 */

function fract(x: number): number {
  return x - Math.floor(x);
}

function hash2(ix: number, iy: number, period: number): number {
  const px = ((ix % period) + period) % period;
  const py = ((iy % period) + period) % period;
  return fract(Math.sin(px * 127.1 + py * 311.7) * 43758.5453123);
}

function tileableValueNoise(u: number, v: number, freq: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, freq);
  const b = hash2(ix + 1, iy, freq);
  const c = hash2(ix, iy + 1, freq);
  const d = hash2(ix + 1, iy + 1, freq);

  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/**
 * Tileable Voronoi cellular distance for realistic irregular organic skin pores
 * and hair follicle pits (never looks like a synthetic sine-wave grid!).
 */
function tileableCellularPores(u: number, v: number, cells: number): number {
  const x = u * cells;
  const y = v * cells;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  let minDistSq = 9.0;
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const cx = ix + ox;
      const cy = iy + oy;
      const rx = hash2(cx, cy, cells);
      const ry = hash2(cx + 37, cy + 91, cells);
      const dx = ox + rx * 0.76 + 0.12 - fx;
      const dy = oy + ry * 0.76 + 0.12 - fy;
      const d2 = dx * dx + dy * dy;
      if (d2 < minDistSq) minDistSq = d2;
    }
  }
  return Math.sqrt(minDistSq);
}

/**
 * Generates a seamless 512x512 RGBA packed procedural dermal micro-detail texture:
 * - R: High-frequency cellular skin pores + crisscross rhomboid epidermal furrows (height)
 * - G: Medium-frequency organic dermal mottling (hemoglobin/melanin variation)
 * - B: Dense micro-follicle stipple pattern (buzz-cut scalp hair & beard stubble)
 * - A: Micro-specular pore ridge mask (pits are darker/rougher, ridges catch crisp sheen)
 */
export function createPhotorealisticSkinDetailTexture(
  maxAnisotropy = 8
): THREE.DataTexture {
  const size = 512;
  const data = new Uint8Array(size * size * 4);
  const twoPi = Math.PI * 2;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const ny = v * twoPi;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const nx = u * twoPi;

      // 1. Irregular organic cellular skin pores (two overlapping scales)
      const poreDist1 = tileableCellularPores(u, v, 36);
      const poreDist2 = tileableCellularPores(u + 0.37, v + 0.61, 68);
      // Smooth concave pit inside each pore center
      const pit1 = Math.max(0, 1 - poreDist1 / 0.34);
      const pit2 = Math.max(0, 1 - poreDist2 / 0.30);
      const porePit = pit1 * pit1 * 0.68 + pit2 * pit2 * 0.38;

      // 2. Crisscross epidermal sulci (rhomboid skin micro-lines distorted by organic noise)
      const warp = tileableValueNoise(u, v, 12) * 1.45;
      const furrowA = Math.abs(Math.sin(nx * 24 + ny * 19 + warp));
      const furrowB = Math.abs(Math.sin(nx * 21 - ny * 26 - warp * 0.9));
      const microSulcus = Math.pow(furrowA * furrowB, 0.32);

      // Combine into rich organic dermal height (R channel)
      const heightVal = Math.max(
        0,
        Math.min(1, 0.56 + (microSulcus - 0.55) * 0.34 - porePit * 0.52)
      );

      // 3. Multi-octave organic skin chromophore mottling (G channel)
      const mottle =
        tileableValueNoise(u, v, 6) * 0.50 +
        tileableValueNoise(u, v, 14) * 0.30 +
        tileableValueNoise(u, v, 32) * 0.20;

      // 4. Crisp hair follicle & stubble micro-dots (B channel)
      const folDist1 = tileableCellularPores(u + 0.13, v + 0.29, 88);
      const folDist2 = tileableCellularPores(u + 0.71, v + 0.43, 132);
      const dot1 = Math.max(0, 1 - folDist1 / 0.38);
      const dot2 = Math.max(0, 1 - folDist2 / 0.34);
      const follicle = Math.min(1, Math.pow(dot1, 1.35) * 0.95 + Math.pow(dot2, 1.45) * 0.65);

      // 5. Micro-cavity / specular ridge mask (A channel): ridges bright, pores recessed
      const microCavity = Math.max(0, Math.min(1, 1.0 - porePit * 0.85 - (1.0 - microSulcus) * 0.28));

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(heightVal * 255);
      data[idx + 1] = Math.round(mottle * 255);
      data[idx + 2] = Math.round(follicle * 255);
      data[idx + 3] = Math.round(microCavity * 255);
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a photorealistic MeshPhysicalMaterial for the 1.85m MakeHuman body mesh
 * with triplanar pores, per-pixel anatomical landmarks, T-zone sebaceous specular,
 * buzz-cut hair & facial stubble, detailed palms/nails, and warm dermal SSS.
 */
export function createPhotorealisticSkinMaterial(
  detailTex: THREE.DataTexture
): THREE.MeshPhysicalMaterial {
  const skinMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.48,
    metalness: 0.0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.44,
    reflectivity: 0.45,
    envMapIntensity: 0.42,
    sheen: 0.18,
    sheenRoughness: 0.58,
    sheenColor: new THREE.Color('#f4c8b4'),
    transparent: false,
    opacity: 1.0,
    depthWrite: true,
    depthTest: true,
    depthFunc: THREE.LessEqualDepth,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1.0,
    polygonOffsetUnits: 1.0,
  });

  skinMat.onBeforeCompile = (shader) => {
    shader.uniforms.uSkinDetailMap = { value: detailTex };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vBodyPos;
        varying vec3 vBodyNorm;
        `
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBodyPos = position;
        vBodyNorm = normalize(normal);
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uSkinDetailMap;
        varying vec3 vBodyPos;
        varying vec3 vBodyNorm;

        // Seamless 3D triplanar sampling (zero UV seams or stretching on nose, ears, cheeks, hands)
        vec4 sampleTriplanarSkin(vec3 p, vec3 n, float scale) {
          vec3 w = pow(abs(n) + 0.0001, vec3(4.0));
          w /= (w.x + w.y + w.z);
          vec4 tx = texture2D(uSkinDetailMap, p.zy * scale);
          vec4 ty = texture2D(uSkinDetailMap, p.xz * scale);
          vec4 tz = texture2D(uSkinDetailMap, p.xy * scale);
          return tx * w.x + ty * w.y + tz * w.z;
        }

        // Physically-calibrated screen-space derivative normal perturbation (Mikkelsen bump mapping)
        // Produces exact meter-scale slope dh/ds independent of screen resolution or zoom level
        vec3 perturbSkinNormal(vec3 surfPos, vec3 surfNorm, float h, float bumpScaleMeters, float faceDir) {
          vec3 dPosX = dFdx(surfPos);
          vec3 dPosY = dFdy(surfPos);
          float lenX = max(length(dPosX), 1e-6);
          float lenY = max(length(dPosY), 1e-6);
          vec3 vSigmaX = dPosX / lenX;
          vec3 vSigmaY = dPosY / lenY;
          vec3 R1 = cross(vSigmaY, surfNorm);
          vec3 R2 = cross(surfNorm, vSigmaX);
          float fDet = dot(vSigmaX, R1) * faceDir;
          float slopeX = clamp(dFdx(h) * bumpScaleMeters / lenX, -1.45, 1.45);
          float slopeY = clamp(dFdy(h) * bumpScaleMeters / lenY, -1.45, 1.45);
          vec3 vGrad = sign(fDet) * (slopeX * R1 + slopeY * R2);
          return normalize(max(abs(fDet), 1e-5) * surfNorm - vGrad);
        }

        float skinHash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }
        `
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 bP = vBodyPos;
        vec3 bN = normalize(vBodyNorm);
        float fAbsX = abs(bP.x);

        // Multi-scale triplanar dermal detail samples
        vec4 dFine = sampleTriplanarSkin(bP, bN, 22.0);    // Fine epidermal pores & sulci (~2-3mm scale)
        vec4 dMicro = sampleTriplanarSkin(bP, bN, 54.0);   // Ultra-fine face/hand micro-pores
        vec4 dBroad = sampleTriplanarSkin(bP, bN, 4.8);    // Broad organic skin mottling (hemoglobin/melanin)
        vec4 dMed = sampleTriplanarSkin(bP, bN, 10.5);     // Medium skin tone unevenness & subtle freckles

        // Shared shader flags carried into roughness, normal perturbation & SSS chunks
        float fSkinHeight = (dFine.r - 0.5) * 0.65 + (dMicro.r - 0.5) * 0.45;
        float fBumpAmp = 0.00042; // 0.42mm body epidermal relief
        float fLipMask = 0.0;
        float fUpperLipMask = 0.0;
        float fNailMask = 0.0;
        float fHairMask = 0.0;
        float fClothMask = 0.0;
        float fTZoneMask = 0.0;
        float fThinTissue = 0.0;

        // -----------------------------------------------------------------------
        // A. LIVING MULTI-CHROMOPHORE DERMAL MOTTLING & SUBTLE NATURAL IMPERFECTIONS
        // -----------------------------------------------------------------------
        float mottleVal = dBroad.g * 0.62 + dMed.g * 0.38;
        vec3 hemoTint = vec3(0.95, 0.72, 0.66);   // Sub-dermal capillary warmth
        vec3 melaTint = vec3(0.86, 0.75, 0.65);   // Warm melanin variation
        vec3 coolTint = vec3(0.85, 0.87, 0.89);   // Subtle subcutaneous venous coolness
        diffuseColor.rgb *= mix(melaTint, vec3(1.06, 1.02, 0.99), smoothstep(0.28, 0.76, mottleVal));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * hemoTint * 1.18, smoothstep(0.56, 0.84, dMed.g) * 0.24);
        // Subtle cool undertone on temples, under-eyes, inner wrists, and neck sides
        float coolZone =
          smoothstep(0.62, 0.25, dBroad.g) * 0.10 +
          exp(-pow((fAbsX - 0.056) / 0.018, 2.0) - pow((bP.y - 1.720) / 0.025, 2.0)) * smoothstep(0.08, 0.14, bP.z) * 0.14;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * coolTint, clamp(coolZone, 0.0, 0.24));

        // Micro-pore subtle ambient occlusion inside pore pits
        float poreAO = mix(0.90, 1.02, dFine.a * 0.6 + dMicro.a * 0.4);
        diffuseColor.rgb *= poreAO;

        // Subtle natural scattered skin freckles / micro-blemishes on chest, shoulders, upper back & cheeks
        float freckleZone =
          smoothstep(1.18, 1.48, bP.y) * (1.0 - smoothstep(1.52, 1.59, bP.y)) + // Chest, shoulders & upper back
          smoothstep(1.65, 1.71, bP.y) * (1.0 - smoothstep(1.73, 1.76, bP.y)) * smoothstep(0.12, 0.17, bP.z) * 0.7; // Cheeks/nose
        vec2 freckleCell = floor(vec2(bP.x * 46.0 + bP.z * 28.0, bP.y * 46.0));
        vec2 freckleLocal = fract(vec2(bP.x * 46.0 + bP.z * 28.0, bP.y * 46.0)) - 0.5;
        float freckleRnd = skinHash21(freckleCell);
        if (freckleZone > 0.05 && freckleRnd > 0.968) {
          float fRad = 0.10 + (freckleRnd - 0.968) * 3.8;
          float fSpot = smoothstep(fRad, fRad * 0.2, length(freckleLocal));
          vec3 blemishCol = freckleRnd > 0.986 ? vec3(0.58, 0.34, 0.28) : vec3(0.72, 0.44, 0.36);
          diffuseColor.rgb = mix(diffuseColor.rgb, blemishCol, fSpot * min(1.0, freckleZone) * 0.38);
        }

        // -----------------------------------------------------------------------
        // B. HEAD, FACE, BUZZ-CUT SCALP, FACIAL STUBBLE, BROWS, EYES, LIPS & EARS
        // -----------------------------------------------------------------------
        if (bP.y > 1.545) {
          // Stronger high-definition face pores (T-zone, nose, cheeks, forehead)
          float faceFront = smoothstep(0.09, 0.155, bP.z);
          fBumpAmp = mix(0.00046, 0.00068, faceFront);

          // Thin-tissue translucency zones: ears & nose wings/tip
          float earZone = smoothstep(0.068, 0.088, fAbsX) * exp(-pow((bP.y - 1.698) / 0.036, 2.0));
          float noseWingZone = exp(-pow(fAbsX / 0.020, 2.0) - pow((bP.y - 1.674) / 0.018, 2.0)) * smoothstep(0.155, 0.182, bP.z);
          fThinTissue = clamp(earZone + noseWingZone * 0.85, 0.0, 1.0);

          // T-zone sebaceous shine mask (forehead center, nose bridge/tip, upper cheekbones, chin)
          float foreheadT = exp(-pow(fAbsX / 0.042, 2.0) - pow((bP.y - 1.755) / 0.022, 2.0)) * smoothstep(0.145, 0.168, bP.z);
          float noseT = exp(-pow(fAbsX / 0.014, 2.0) - pow((bP.y - 1.688) / 0.024, 2.0)) * smoothstep(0.160, 0.185, bP.z);
          float cheekHighlightT = exp(-pow((fAbsX - 0.038) / 0.020, 2.0) - pow((bP.y - 1.690) / 0.018, 2.0)) * smoothstep(0.135, 0.160, bP.z);
          float chinT = exp(-pow(fAbsX / 0.020, 2.0) - pow((bP.y - 1.608) / 0.014, 2.0)) * smoothstep(0.148, 0.168, bP.z);
          fTZoneMask = clamp(foreheadT * 0.85 + noseT * 1.0 + cheekHighlightT * 0.65 + chinT * 0.55, 0.0, 1.0);

          // Subtle horizontal forehead expression creases (like Reference Image 3)
          if (bP.y > 1.742 && bP.y < 1.774 && bP.z > 0.145 && fAbsX < 0.054) {
            float fhEnv = smoothstep(0.054, 0.018, fAbsX) * smoothstep(1.742, 1.748, bP.y) * smoothstep(1.774, 1.766, bP.y);
            float fhCrease =
              exp(-pow((bP.y - 1.752 + 0.0022 * pow(fAbsX / 0.05, 2.0)) / 0.0013, 2.0)) +
              exp(-pow((bP.y - 1.761 + 0.0020 * pow(fAbsX / 0.05, 2.0)) / 0.0014, 2.0)) * 0.85;
            fSkinHeight -= fhCrease * fhEnv * 0.42;
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.89, fhCrease * fhEnv * 0.35);
          }

          // Subtle glabella vertical frown crease & nasolabial soft fold
          if (bP.y > 1.724 && bP.y < 1.745 && bP.z > 0.155 && fAbsX < 0.010) {
            float glab = exp(-pow((fAbsX - 0.0045) / 0.0018, 2.0)) * smoothstep(1.724, 1.730, bP.y) * smoothstep(1.745, 1.738, bP.y);
            fSkinHeight -= glab * 0.30;
            diffuseColor.rgb *= (1.0 - glab * 0.09);
          }

          // 1. BUZZ-CUT SCALP HAIR & TAPERED NAPE HAIRLINE (Matches Images 1, 3, 5, 6!)
          // Front hairline starts at y~1.775 center, dips slightly at temples (absX~0.062), curves behind ears & down nape to y~1.615
          float templeRecede = 0.014 * exp(-pow((fAbsX - 0.054) / 0.020, 2.0));
          float frontHairY = 1.774 + templeRecede - 0.045 * smoothstep(0.058, 0.082, fAbsX);
          float sideburnCut = smoothstep(0.095, 0.055, bP.z) * smoothstep(1.665, 1.715, bP.y) * smoothstep(0.056, 0.072, fAbsX);
          float topCrownMask = smoothstep(frontHairY - 0.009, frontHairY + 0.012, bP.y);
          // Posterior occipital & nape hairline (z < 0.055) tapering inward cleanly at the neck like Image 5
          float napeEdgeY = 1.618 + 0.032 * pow(clamp(fAbsX / 0.056, 0.0, 1.0), 1.6);
          float backScalpMask = smoothstep(0.062, 0.028, bP.z) * smoothstep(napeEdgeY - 0.012, napeEdgeY + 0.024, bP.y);
          // Keep ears hair-free!
          float earClear = 1.0 - smoothstep(0.074, 0.084, fAbsX) * exp(-pow((bP.y - 1.698) / 0.036, 2.0)) * smoothstep(0.010, 0.045, bP.z);
          float scalpRegion = clamp(max(topCrownMask, max(backScalpMask, sideburnCut)), 0.0, 1.0) * earClear;

          if (scalpRegion > 0.01) {
            // Organic broken hairline edge + crisp buzz-cut follicle stippling
            float edgeBreak = (dMed.g - 0.5) * 0.35;
            float scalpCoverage = smoothstep(0.06, 0.85, scalpRegion + edgeBreak * (1.0 - scalpRegion * 0.6));
            float buzzStipple = dFine.b * 0.52 + dMicro.b * 0.48;
            float buzzTone = smoothstep(0.18, 0.88, buzzStipple);
            vec3 scalpHairCol = mix(vec3(0.46, 0.36, 0.31), vec3(0.26, 0.19, 0.16), buzzTone);
            // Warm scalp skin subtly shows through close-cropped hair
            diffuseColor.rgb = mix(diffuseColor.rgb, scalpHairCol, scalpCoverage * (0.48 + 0.38 * buzzTone));
            fSkinHeight += buzzTone * scalpCoverage * 0.28;
            fHairMask = max(fHairMask, scalpCoverage * 0.85);
          }

          // 2. SUBTLE MASCULINE FACIAL STUBBLE (Upper lip, chin, jawline & anterior neck fade - Images 1 & 3!)
          if (bP.y > 1.555 && bP.y < 1.668 && bP.z > 0.065 && fAbsX < 0.078) {
            // Mustache upper-lip band (between nose base and upper lip)
            float mustacheZone =
              smoothstep(0.038, 0.016, fAbsX) *
              smoothstep(1.646, 1.651, bP.y) *
              smoothstep(1.662, 1.655, bP.y) *
              smoothstep(0.145, 0.165, bP.z);
            // Chin & lower jaw beard curve (sweeps upward toward sideburns)
            float cheekLineY = 1.630 + 0.038 * pow(clamp(fAbsX / 0.072, 0.0, 1.0), 1.45);
            float jawBottomY = 1.564 + 0.036 * pow(clamp(fAbsX / 0.072, 0.0, 1.0), 1.35);
            float beardZone =
              smoothstep(0.076, 0.056, fAbsX) *
              smoothstep(cheekLineY + 0.014, cheekLineY - 0.012, bP.y) *
              smoothstep(jawBottomY - 0.014, jawBottomY + 0.018, bP.y) *
              smoothstep(0.070, 0.115, bP.z);
            // Soft hair-free soul-patch edges next to lower lip corners
            float lipClear = 1.0 - smoothstep(0.030, 0.022, fAbsX) * smoothstep(1.631, 1.636, bP.y) * smoothstep(1.651, 1.646, bP.y);
            float stubbleMask = clamp(max(mustacheZone * 0.85, beardZone * 0.92), 0.0, 1.0) * lipClear;
            if (stubbleMask > 0.02) {
              float stubDot = smoothstep(0.36, 0.82, dMicro.b * 0.65 + dFine.b * 0.35);
              // Subtle cool-ash shadow tint of dermal hair roots + individual crisp dark follicles
              vec3 stubbleShadow = diffuseColor.rgb * vec3(0.84, 0.82, 0.83);
              vec3 stubbleDotCol = vec3(0.20, 0.15, 0.13);
              diffuseColor.rgb = mix(diffuseColor.rgb, stubbleShadow, stubbleMask * 0.34);
              diffuseColor.rgb = mix(diffuseColor.rgb, stubbleDotCol, stubbleMask * stubDot * 0.56);
              fSkinHeight += stubDot * stubbleMask * 0.26;
              fHairMask = max(fHairMask, stubbleMask * stubDot * 0.45);
            }
          }

          // 3. PHOTOREALISTIC TEXTURED MOIST LIPS (Fine vertical lip furrows + rose-pink vermilion)
          if (bP.y > 1.628 && bP.y < 1.653 && bP.z > 0.145 && fAbsX < 0.030) {
            float xNorm = clamp(fAbsX / 0.0272, 0.0, 1.0);
            float lipSeamY = 1.6406 + 0.0010 * pow(clamp(fAbsX / 0.018, 0.0, 1.0), 1.8) - 0.0004 * smoothstep(0.018, 0.0272, fAbsX);
            float cupidBowY = 1.6480 - 0.0010 * exp(-pow(fAbsX / 0.0032, 2.0)) + 0.0013 * exp(-pow((fAbsX - 0.0065) / 0.0048, 2.0)) - 0.0068 * pow(xNorm, 2.35);
            float lowerBorderY = 1.6333 + 0.0078 * pow(xNorm, 2.15);

            float xLipFade = smoothstep(0.0276, 0.0230, fAbsX);
            float upperIn = smoothstep(lipSeamY - 0.0005, lipSeamY + 0.0004, bP.y) * smoothstep(cupidBowY + 0.0010, cupidBowY - 0.0010, bP.y) * xLipFade;
            float lowerIn = smoothstep(lowerBorderY - 0.0012, lowerBorderY + 0.0012, bP.y) * smoothstep(lipSeamY + 0.0005, lipSeamY - 0.0004, bP.y) * xLipFade;

            float totalLip = clamp(upperIn + lowerIn, 0.0, 1.0);
            if (totalLip > 0.01) {
              // Fine anatomical vertical lip wrinkles
              float lipCrease = sin(bP.x * 1650.0 + sin(bP.y * 420.0) * 1.4) * 0.5 + 0.5;
              float lipCrease2 = sin(bP.x * 2900.0 - bP.y * 180.0) * 0.5 + 0.5;
              float lipLineDepth = pow(lipCrease, 2.4) * 0.6 + pow(lipCrease2, 3.0) * 0.4;
              // Natural hydrated rose-pink human lip tone (upper lip slightly deeper than lower lip)
              vec3 lipCol = mix(vec3(0.68, 0.34, 0.34), vec3(0.58, 0.27, 0.28), upperIn * 0.65 + lipLineDepth * 0.25);
              lipCol *= (0.94 + 0.12 * dMed.g);
              diffuseColor.rgb = mix(diffuseColor.rgb, lipCol, totalLip * 0.84);
              fSkinHeight -= lipLineDepth * totalLip * 0.45;
            }

            // Crisp natural mouth parting seam & subtle mouth corner shadow
            float seamDist = abs(bP.y - lipSeamY);
            float seamLine = exp(-pow(seamDist / 0.00052, 2.0)) * smoothstep(0.0268, 0.0195, fAbsX);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28, 0.11, 0.12), seamLine * 0.78);
            fSkinHeight -= seamLine * 0.70;

            float cornerDimple = exp(-pow((fAbsX - 0.0265) / 0.0024, 2.0) - pow((bP.y - 1.6412) / 0.0020, 2.0));
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.76, cornerDimple * 0.60);

            fLipMask = totalLip;
            fUpperLipMask = upperIn;
          }

          // 4. DIRECTIONAL HAIR-STROKE MASCULINE EYEBROWS (Matches Images 1 & 3!)
          if (bP.y > 1.724 && bP.y < 1.747 && bP.z > 0.138 && fAbsX > 0.009 && fAbsX < 0.060) {
            float bT = (fAbsX - 0.0115) / 0.0455;
            if (bT >= -0.05 && bT <= 1.05) {
              float bClamp = clamp(bT, 0.0, 1.0);
              float browY = 1.7336 + 0.0024 * sin(bClamp * 2.5) - 0.0034 * pow(max(0.0, bClamp - 0.62) / 0.38, 1.65);
              float browHalfH = 0.0040 * (1.0 - 0.46 * pow(bClamp, 1.45)) * smoothstep(-0.04, 0.14, bT) * smoothstep(1.04, 0.84, bT);
              float dBrow = abs(bP.y - browY);
              if (dBrow < browHalfH * 1.15 && browHalfH > 0.0003) {
                float browFalloff = smoothstep(browHalfH * 1.12, browHalfH * 0.15, dBrow);
                // Directional oblique hair strands fanning outward & slightly upward
                float slantCoord = (fAbsX * 0.45 - (bP.y - browY) * (1.25 - bClamp * 0.55));
                float strand1 = sin(slantCoord * 2400.0 + sin(fAbsX * 380.0) * 1.6) * 0.5 + 0.5;
                float strand2 = sin(slantCoord * 4100.0 - bP.y * 500.0) * 0.5 + 0.5;
                float strandMask = smoothstep(0.22, 0.85, strand1 * 0.6 + strand2 * 0.4);
                float browDensity = browFalloff * (0.42 + 0.58 * strandMask);
                vec3 browCol = mix(vec3(0.24, 0.16, 0.13), vec3(0.11, 0.07, 0.06), strandMask);
                diffuseColor.rgb = mix(diffuseColor.rgb, browCol, browDensity * 0.84);
                fSkinHeight += browDensity * 0.35;
                fHairMask = max(fHairMask, browDensity * 0.90);
              }
            }
          }

          // 5. CRISP EYELASH RIMS, MOIST CONJUNCTIVAL WARMTH & SUPRATARSAL EYELID FOLD
          if (bP.y > 1.704 && bP.y < 1.730 && bP.z > 0.142 && fAbsX > 0.017 && fAbsX < 0.053) {
            float dxE = fAbsX - 0.0345;
            float dyE = bP.y - 1.7158;
            float eRad = length(vec2(dxE / 0.0136, dyE / 0.0055));
            // Subtle warm pinkish-brown orbital socket & lower lid shading
            float lidRimWarmth = exp(-pow((eRad - 1.15) / 0.35, 2.0));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.60, 0.36, 0.33), lidRimWarmth * 0.24);

            // Crisp upper & lower individual lash ticks
            if (eRad >= 0.65 && eRad <= 1.26) {
              float lashAng = atan(dyE, dxE);
              float lashTick = 0.65 + 0.35 * sin(lashAng * 78.0);
              float rimWeight = smoothstep(1.26, 0.96, eRad) * smoothstep(0.65, 0.84, eRad);
              float upperOrLower = dyE > 0.0 ? 0.92 : 0.54;
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.045, 0.04), rimWeight * upperOrLower * lashTick);
            }
            // Supratarsal upper eyelid fold crease
            if (dyE > 0.0056 && dyE < 0.0104 && abs(dxE) < 0.0148) {
              float foldY = 0.0078 - pow(dxE / 0.014, 2.0) * 0.0016;
              float dFold = abs(dyE - foldY);
              float foldLine = exp(-pow(dFold / 0.00072, 2.0)) * smoothstep(0.0148, 0.0095, abs(dxE));
              diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.68, foldLine * 0.68);
              fSkinHeight -= foldLine * 0.52;
            }
          }
        }

        // -----------------------------------------------------------------------
        // C. COMPACT ORGANIC MALE AREOLA & PAPILLA (Matches Image 6!)
        // -----------------------------------------------------------------------
        if (bP.y > 1.314 && bP.y < 1.354 && bP.z > 0.132 && fAbsX > 0.074 && fAbsX < 0.112) {
          float dNip = length(vec2(fAbsX - 0.092, bP.y - 1.334));
          // Organic feathered edge broken by dermal noise (never a hard cartoon circle)
          float edgeNoise = (dMed.g - 0.5) * 0.0022;
          float areolaMask = smoothstep(0.0102 + edgeNoise, 0.0054, dNip);
          float papillaMask = smoothstep(0.0036, 0.0012, dNip);
          vec3 areolaCol = vec3(0.66, 0.42, 0.39) * (0.92 + 0.16 * dFine.r);
          vec3 papillaCol = vec3(0.55, 0.31, 0.29);
          diffuseColor.rgb = mix(diffuseColor.rgb, areolaCol, areolaMask * 0.68);
          diffuseColor.rgb = mix(diffuseColor.rgb, papillaCol, papillaMask * 0.66);
          fSkinHeight += (areolaMask * 0.22 * dFine.r + papillaMask * 0.42);
        }

        // -----------------------------------------------------------------------
        // D. CLEAN MEDICAL-ATLAS SLATE-BLUE MODESTY BRIEFS (Matches Images 5 & 6!)
        // -----------------------------------------------------------------------
        if (bP.y > 0.830 && bP.y < 1.015 && fAbsX < 0.230) {
          // Anatomical waistband contour: dips slightly below navel in front (y~0.985), slightly higher at hips/back (y~0.996)
          float waistY = 0.986 + 0.010 * smoothstep(0.08, -0.05, bP.z) + 0.005 * smoothstep(0.04, 0.16, fAbsX);
          // Athletic brief leg opening curves up smoothly from groin (y~0.838) toward outer hip (y~0.920)
          float legCutY = 0.838 + 0.082 * pow(clamp((fAbsX - 0.025) / 0.175, 0.0, 1.0), 1.35) - 0.024 * smoothstep(0.02, -0.08, bP.z);
          float topEdge = smoothstep(waistY + 0.003, waistY - 0.003, bP.y);
          float botEdge = smoothstep(legCutY - 0.004, legCutY + 0.004, bP.y);
          float briefMask = topEdge * botEdge;
          if (briefMask > 0.01) {
            // Subtle woven athletic fabric knit texture & waistband seam
            float weave = sin(bP.x * 900.0) * sin(bP.y * 900.0) * 0.5 + 0.5;
            float bandSeam = exp(-pow((bP.y - (waistY - 0.018)) / 0.0022, 2.0));
            vec3 briefCol = mix(vec3(0.24, 0.30, 0.37), vec3(0.20, 0.25, 0.32), bandSeam * 0.6 + weave * 0.14);
            diffuseColor.rgb = mix(diffuseColor.rgb, briefCol, briefMask);
            fSkinHeight = mix(fSkinHeight, (weave - 0.5) * 0.25 - bandSeam * 0.35, briefMask);
            fClothMask = briefMask;
          }
        }

        // -----------------------------------------------------------------------
        // E. PHOTOREALISTIC PALM CREASES, DORSAL VEINS, KNUCKLE FOLDS & NAILS (Images 2 & 4!)
        // -----------------------------------------------------------------------
        if (fAbsX > 0.485) {
          // Extra translucency at fingertips & finger webs
          fThinTissue = max(fThinTissue, smoothstep(0.55, 0.64, fAbsX) * 0.55);

          // 1. PALMAR SIDE (bN.z > 0.12): Deep natural flexion creases + palmar erythema (Image 2!)
          if (bN.z > 0.10) {
            float palmSide = smoothstep(0.10, 0.35, bN.z);

            // Warm rose palmar erythema on thenar/hypothenar pads & finger pads
            float thenarPad = exp(-pow((fAbsX - 0.555) / 0.026, 2.0) - pow((bP.y - 1.078) / 0.026, 2.0));
            float hypothenarPad = exp(-pow((fAbsX - 0.548) / 0.028, 2.0) - pow((bP.y - 1.028) / 0.024, 2.0));
            float fingerPads = smoothstep(0.585, 0.640, fAbsX);
            float palmRosy = clamp(thenarPad * 0.55 + hypothenarPad * 0.48 + fingerPads * 0.40, 0.0, 0.72) * palmSide;
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.87, 0.84), palmRosy * 0.55);

            // Crisp wrist flexion creases (2 parallel lines at wrist)
            float wristL1 = abs(bP.y - (1.1009 + 0.71 * (fAbsX - 0.5076)));
            float wristL2 = abs(bP.y - (1.0945 + 0.71 * (fAbsX - 0.5076)));
            float wristCrease = (exp(-pow(wristL1 / 0.0014, 2.0)) + 0.65 * exp(-pow(wristL2 / 0.0013, 2.0))) * smoothstep(0.534, 0.516, fAbsX);

            // Major palmar flexion creases (Life / Thenar, Head / Proximal, Heart / Distal + Fate vertical crease)
            float palmBound = smoothstep(0.518, 0.532, fAbsX) * smoothstep(0.602, 0.586, fAbsX) * smoothstep(1.002, 1.016, bP.y) * smoothstep(1.106, 1.094, bP.y);
            float thenarDist = abs(length(vec2(fAbsX - 0.538, bP.y - 1.098)) - 0.0365);
            float headDist = abs(bP.y - (1.063 - 0.47 * (fAbsX - 0.541)));
            float heartDist = abs(bP.y - (1.023 + 0.41 * (fAbsX - 0.540)));
            float fateDist = abs((fAbsX - 0.558) - (bP.y - 1.060) * 0.35);

            float palmMajor = max(
              max(exp(-pow(thenarDist / 0.0011, 2.0)), exp(-pow(headDist / 0.0011, 2.0)) * smoothstep(0.534, 0.544, fAbsX)),
              max(exp(-pow(heartDist / 0.0011, 2.0)) * smoothstep(0.532, 0.542, fAbsX), exp(-pow(fateDist / 0.0012, 2.0)) * 0.58)
            ) * palmBound;

            // Fine secondary palmar skin cross-hatching & finger phalangeal flexion creases
            float palmMicroLines = pow(abs(sin(fAbsX * 520.0 + bP.y * 380.0 + dMed.g * 2.2)), 6.0) * 0.38 * palmBound;
            float fingerFlexWave = pow(abs(sin((fAbsX * 0.82 - bP.y * 0.57) * 145.0)), 14.0) * smoothstep(0.570, 0.595, fAbsX) * 0.55;

            float totalPalmCrease = clamp(wristCrease + palmMajor * 1.15 + palmMicroLines + fingerFlexWave, 0.0, 1.0) * palmSide;
            if (totalPalmCrease > 0.02) {
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.25, 0.21), totalPalmCrease * 0.56);
              fSkinHeight -= totalPalmCrease * 0.72;
              fBumpAmp = max(fBumpAmp, 0.00082);
            }
          }

          // 2. DORSAL SIDE (bN.z < 0.15): Subtle subcutaneous veins, knuckle wrinkles & GLOSSY FINGERNAILS (Image 4!)
          if (bN.z < 0.20) {
            float dorsalSide = smoothstep(0.20, -0.18, bN.z);

            // Subtle bluish-teal dorsal metacarpal veins (Image 4)
            float dorsalHandArea = smoothstep(0.505, 0.525, fAbsX) * smoothstep(0.588, 0.565, fAbsX) * smoothstep(1.010, 1.030, bP.y) * smoothstep(1.095, 1.075, bP.y);
            if (dorsalHandArea > 0.02) {
              float veinWave = sin((bP.y - 1.052) * 165.0 + (fAbsX - 0.545) * 95.0 + sin(fAbsX * 140.0) * 1.4);
              float veinLine = smoothstep(0.84, 0.99, veinWave) * dorsalHandArea * dorsalSide;
              diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.84, 0.91, 0.95), veinLine * 0.38);
              fSkinHeight += veinLine * 0.22;
            }

            // Wrinkled dorsal knuckle folds along MCP & PIP joints
            float knuckleCrease = pow(abs(sin((fAbsX * 0.78 - bP.y * 0.62) * 155.0 + dFine.r * 1.2)), 10.0) * smoothstep(0.562, 0.590, fAbsX) * smoothstep(0.642, 0.618, fAbsX) * dorsalSide;
            if (knuckleCrease > 0.05) {
              diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.84, knuckleCrease * 0.45);
              fSkinHeight -= knuckleCrease * 0.42;
            }

            // Photorealistic glossy fingernails on all 5 fingertips (pink bed + pale lunula + white free tip!)
            vec3 nailTips[5];
            nailTips[0] = vec3(0.624, 1.090, 0.084);
            nailTips[1] = vec3(0.652, 1.011, 0.056);
            nailTips[2] = vec3(0.633, 0.958, 0.072);
            nailTips[3] = vec3(0.589, 0.954, 0.055);
            nailTips[4] = vec3(0.557, 0.965, 0.056);

            for (int f = 0; f < 5; f++) {
              vec3 tip = nailTips[f];
              float dTip = length(vec3(fAbsX, bP.y, bP.z) - tip);
              if (dTip < 0.0115 && (bN.z < 0.18 || bN.y > 0.14)) {
                float nailIn = smoothstep(0.0102, 0.0080, dTip);
                float lunula = exp(-pow((dTip - 0.0076) / 0.0012, 2.0));
                float freeEdge = smoothstep(0.0036, 0.0018, dTip);
                float cuticleRim = exp(-pow((dTip - 0.0096) / 0.0008, 2.0));
                vec3 nailCol = vec3(0.84, 0.63, 0.61); // Healthy translucent pink nail bed
                nailCol = mix(nailCol, vec3(0.95, 0.88, 0.85), lunula * 0.55);
                nailCol = mix(nailCol, vec3(0.96, 0.93, 0.90), freeEdge * 0.72);
                diffuseColor.rgb = mix(diffuseColor.rgb, nailCol, nailIn * 0.90);
                diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.40, 0.36), cuticleRim * 0.42);
                fSkinHeight = mix(fSkinHeight, 0.18 - cuticleRim * 0.40, nailIn);
                fNailMask = max(fNailMask, nailIn);
              }
            }
          }
        }
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        // Per-pixel realistic dermal roughness:
        // - Pore pits rougher, micro-ridges slightly glossier
        // - T-zone (forehead, nose, upper cheeks, chin) has natural sebaceous studio sheen (0.28..0.38)
        // - Moist lips (0.22), glossy fingernails (0.14), matte hair/stubble (0.80), matte briefs (0.88)
        float poreRoughMod = mix(0.56, 0.41, dFine.a * 0.6 + dMicro.a * 0.4);
        roughnessFactor = poreRoughMod;
        roughnessFactor = mix(roughnessFactor, 0.29, fTZoneMask * 0.82);
        roughnessFactor = mix(roughnessFactor, 0.23, fLipMask * 0.90);
        roughnessFactor = mix(roughnessFactor, 0.14, fNailMask * 0.95);
        roughnessFactor = mix(roughnessFactor, 0.80, fHairMask * 0.85);
        roughnessFactor = mix(roughnessFactor, 0.88, fClothMask);
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        // True 3D triplanar screen-space derivative micro-normal perturbation (zero UV stretch!)
        normal = perturbSkinNormal(-vViewPosition, normal, fSkinHeight, fBumpAmp, faceDirection);
        `
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        // Physically-inspired pre-integrated dermal Subsurface Scattering (SSS)
        float skinOnly = 1.0 - fClothMask;
        if (skinOnly > 0.01) {
          vec3 sssViewDir = normalize(vViewPosition);
          float sssNoV = clamp(dot(geometryNormal, sssViewDir), 0.0, 1.0);
          float sssLum = dot(reflectedLight.directDiffuse, vec3(0.333));

          // Warm oxygenated hemoglobin scatter peaking softly across the shadow terminator
          float terminatorBand = smoothstep(0.01, 0.36, sssLum) * (1.0 - smoothstep(0.36, 0.88, sssLum));
          vec3 dermalScatter = vec3(0.94, 0.25, 0.15) * diffuseColor.rgb * (terminatorBand * 0.32 + 0.028);

          // Thin-tissue warm crimson translucency on ears, nose wings & fingertips
          float rimTranslucency = pow(1.0 - sssNoV, 2.2) * fThinTissue;
          vec3 thinScatter = vec3(0.96, 0.26, 0.14) * diffuseColor.rgb * rimTranslucency * 0.38;

          // Subtle micro-vellus hair (peach-fuzz) grazing Fresnel rim sheen
          float grazingSheen = pow(1.0 - sssNoV, 3.1) * 0.085;

          reflectedLight.directDiffuse += (dermalScatter + thinScatter) * skinOnly;
          reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1.04, 0.93, 0.87) * grazingSheen * skinOnly;

          // Gentle chin-bounce fill on downward-facing upper lip
          reflectedLight.indirectDiffuse += diffuseColor.rgb * (0.11 * fUpperLipMask) * skinOnly;
        }
        `
      )
      .replace(
        '#include <opaque_fragment>',
        `if (diffuseColor.a < 0.99) {
          float rimPresence = pow(1.0 - clamp(dot(geometryNormal, normalize(vViewPosition)), 0.0, 1.0), 1.55);
          diffuseColor.a = clamp(diffuseColor.a * 0.72 + rimPresence * 0.44, 0.24, 0.86);
        }
        #include <opaque_fragment>`
      );
  };

  skinMat.customProgramCacheKey = () => 'photorealistic_triplanar_dermal_sss_v10';
  return skinMat;
}

/**
 * Generates an ultra-crisp 512x512 photorealistic human eye texture matching the
 * Acu Atlas 3D reference portraits (luminous hazel-slate-blue radial iris fibers,
 * organic golden collarette, crisp dark limbal ring, subtle scleral micro-capillaries,
 * realistic upper eyelid shadow & dual studio window catchlights).
 */
export function createLifelikeStudioEyeTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const rPupil = 0.148;
  const rCollarette = 0.258;
  const rIris = 0.438;

  for (let py = 0; py < size; py++) {
    const dy = (0.5 - py / size) * 2.0;
    for (let px = 0; px < size; px++) {
      const dx = (px / size - 0.5) * 2.0;
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      let R = 244;
      let G = 241;
      let B = 238;

      if (r < rIris + 0.018) {
        if (r < rPupil) {
          const edgeT = Math.max(0, (r - (rPupil - 0.018)) / 0.018);
          R = Math.round(7 + edgeT * 24);
          G = Math.round(9 + edgeT * 20);
          B = Math.round(12 + edgeT * 18);
        } else {
          const tIris = Math.min(1, (r - rPupil) / (rIris - rPupil));
          const fiber1 = Math.sin(angle * 72 + Math.cos(r * 32) * 1.5);
          const fiber2 = Math.cos(angle * 124 - Math.sin(r * 48) * 1.1);
          const crypt = Math.sin(angle * 21 + 1.4) * Math.cos(r * 38);
          const radialDetail = fiber1 * 0.46 + fiber2 * 0.34 + crypt * 0.20;

          const collarette = Math.exp(-Math.pow((r - rCollarette) / 0.052, 2));

          // Luminous blue-grey-hazel iris with warm amber-gold inner collarette (Matches Images 1 & 3!)
          let ir = 94 + collarette * 56 + radialDetail * 28 - tIris * 30;
          let ig = 122 + collarette * 38 + radialDetail * 26 - tIris * 28;
          let ib = 126 + collarette * 10 + radialDetail * 24 - tIris * 20;

          // Distinct dark blue-slate limbal ring around iris edge
          if (tIris > 0.74) {
            const limbalT = Math.min(1, (tIris - 0.74) / 0.26);
            const limbalDark = 1 - limbalT * 0.72;
            ir *= limbalDark;
            ig *= limbalDark;
            ib *= limbalDark * 1.05;
          }

          if (r > rIris - 0.012) {
            const scleralBlend = Math.min(1, (r - (rIris - 0.012)) / 0.030);
            ir = ir * (1 - scleralBlend) + 236 * scleralBlend;
            ig = ig * (1 - scleralBlend) + 233 * scleralBlend;
            ib = ib * (1 - scleralBlend) + 230 * scleralBlend;
          }

          R = Math.round(ir);
          G = Math.round(ig);
          B = Math.round(ib);
        }
      } else {
        // Lifelike sclera with delicate peripheral redness & vascular warmth
        const scleralDist = Math.min(1, (r - rIris) / 0.56);
        const veinNoise =
          Math.max(0, Math.sin(angle * 27 + r * 20) * Math.cos(angle * 41 - r * 26)) *
          scleralDist;
        R = Math.round(238 - scleralDist * 14 + veinNoise * 7);
        G = Math.round(234 - scleralDist * 24 - veinNoise * 5);
        B = Math.round(231 - scleralDist * 26 - veinNoise * 6);
      }

      // Natural upper-eyelid ambient occlusion shadow
      if (dy > 0.03) {
        const lidShadow = Math.min(0.66, Math.pow((dy - 0.03) / 0.50, 1.22) * 0.72);
        R = Math.round(R * (1 - lidShadow * 0.84));
        G = Math.round(G * (1 - lidShadow * 0.87));
        B = Math.round(B * (1 - lidShadow * 0.89));
      }
      if (dy < -0.26) {
        const lowerT = Math.min(0.30, (-dy - 0.26) * 0.48);
        R = Math.round(R * (1 - lowerT * 0.18));
        G = Math.round(G * (1 - lowerT * 0.28));
        B = Math.round(B * (1 - lowerT * 0.30));
      }

      // Crisp studio softbox primary catchlight (upper-right)
      const dCatch1 = Math.hypot((dx - 0.112) * 1.05, (dy - 0.122) * 0.92);
      if (dCatch1 < 0.068) {
        const c1 = Math.pow(1 - dCatch1 / 0.068, 0.50);
        R = Math.round(R + (255 - R) * c1);
        G = Math.round(G + (255 - G) * c1);
        B = Math.round(B + (255 - B) * c1);
      }

      // Subtle fill catchlight (lower-left)
      const dCatch2 = Math.hypot(dx + 0.122, dy + 0.112);
      if (dCatch2 < 0.034) {
        const c2 = (1 - dCatch2 / 0.034) * 0.65;
        R = Math.round(R + (255 - R) * c2);
        G = Math.round(G + (255 - G) * c2);
        B = Math.round(B + (255 - B) * c2);
      }

      const idx = (py * size + px) * 4;
      data[idx] = Math.max(0, Math.min(255, R));
      data[idx + 1] = Math.max(0, Math.min(255, G));
      data[idx + 2] = Math.max(0, Math.min(255, B));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}
