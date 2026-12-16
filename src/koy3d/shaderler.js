import * as T from 'three';

const NOISE_GLSL=`
float kHash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float kNoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(kHash(i), kHash(i + vec2(1.0, 0.0)), u.x),
    mix(kHash(i + vec2(0.0, 1.0)), kHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float kFbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  for(int i = 0; i < 4; i++){
    v += a * kNoise(p);
    p = p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}
`;

export function islakArnavutUygula(material,uniforms,mudMap,mudNormal){
  material.onBeforeCompile=shader=>{
    shader.uniforms.uTime=uniforms.uTime;
    shader.uniforms.uRain=uniforms.uRain;
    shader.uniforms.uMoonDir=uniforms.uMoonDir;
    shader.uniforms.uLampPos=uniforms.uLampPos;
    shader.uniforms.uLampOn=uniforms.uLampOn;
    shader.uniforms.uFlicker=uniforms.uFlicker;
    shader.uniforms.uWellLightPos=uniforms.uWellLightPos;
    shader.uniforms.uMudMap={value:mudMap};
    shader.uniforms.uMudNormal={value:mudNormal};

    shader.vertexShader=`
      attribute float aRoad;
      varying vec3 vWetWorldPos;
      varying float vRoadMask;
    `+shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       vec4 wetWp = modelMatrix * vec4(transformed, 1.0);
       vWetWorldPos = wetWp.xyz;
       vRoadMask = aRoad;`
    );

    shader.fragmentShader=`
      uniform float uTime;
      uniform float uRain;
      uniform vec3 uMoonDir;
      uniform vec3 uLampPos;
      uniform float uLampOn;
      uniform float uFlicker;
      uniform vec3 uWellLightPos;
      uniform sampler2D uMudMap;
      uniform sampler2D uMudNormal;
      varying vec3 vWetWorldPos;
      varying float vRoadMask;
      ${NOISE_GLSL}

      float kPuddleMask(vec2 xz){
        float baseN = kFbm(xz * 0.52 + vec2(3.1, -1.7));
        float detailN = kNoise(xz * 1.45 - vec2(1.4, 2.3)) * 0.16;
        float wellPool = exp(-dot(xz - vec2(0.45, 0.25), xz - vec2(0.45, 0.25)) * 0.55) * 0.28;
        float midPool = exp(-dot(xz - vec2(-0.45, 5.2), xz - vec2(-0.45, 5.2)) * 0.65) * 0.26;
        float raw = baseN * 0.85 + detailN + wellPool + midPool;
        return smoothstep(0.67, 0.80, raw);
      }

      vec2 kRainRipples(vec2 xz, float t){
        vec2 grad = vec2(0.0);
        for(int i = 0; i < 2; i++){
          float sc = (i == 0) ? 2.6 : 4.2;
          vec2 cell = floor(xz * sc);
          vec2 local = fract(xz * sc) - 0.5;
          float h = kHash(cell + float(i) * 19.3);
          float phase = fract(t * (1.25 + 0.45 * h) + h * 7.13);
          vec2 center = (vec2(kHash(cell + 4.1), kHash(cell + 8.7)) - 0.5) * 0.55;
          vec2 d = local - center;
          float dist = length(d) + 1e-4;
          float ring = sin((dist - phase * 0.48) * 34.0) * exp(-dist * 7.5) * (1.0 - phase) * smoothstep(0.0, 0.12, phase);
          grad += (d / dist) * ring * 0.13;
        }
        return grad;
      }
    `+shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         vec2 mudUv = vWetWorldPos.xz * 0.34;
         vec3 mudTex = texture2D(uMudMap, mudUv).rgb * vec3(0.52, 0.46, 0.38);
         float roadBlend = smoothstep(0.14, 0.94, vRoadMask);
         diffuseColor.rgb = mix(mudTex, diffuseColor.rgb, roadBlend);
         diffuseColor.a = smoothstep(0.02, 0.38, vRoadMask);
         float puddle = kPuddleMask(vWetWorldPos.xz) * roadBlend;
         float stoneWet = mix(0.62, 0.24, puddle);
         diffuseColor.rgb *= stoneWet;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(0.74, roughnessFactor * 0.46, roadBlend);
         roughnessFactor = mix(roughnessFactor, 0.04, puddle);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         #ifdef USE_NORMALMAP_TANGENTSPACE
           vec3 mudN = texture2D(uMudNormal, vWetWorldPos.xz * 0.34).xyz * 2.0 - 1.0;
           mudN.xy *= 0.85;
           vec3 mudViewN = normalize(tbn * mudN + vec3(1e-5));
           normal = normalize(mix(mudViewN, normal, roadBlend) + vec3(1e-5));
         #endif
         vec2 rGrad = kRainRipples(vWetWorldPos.xz, uTime) * uRain * puddle;
         vec3 worldWaterN = normalize(vec3(rGrad.x, 1.0, rGrad.y) + vec3(1e-5));
         vec3 viewWaterN = normalize((viewMatrix * vec4(worldWaterN, 0.0)).xyz + vec3(1e-5));
         normal = normalize(mix(normal, viewWaterN, puddle * 0.90) + vec3(1e-5));`
      )
      .replace(
        '#include <clearcoat_normal_fragment_maps>',
        `#include <clearcoat_normal_fragment_maps>
         #ifdef USE_CLEARCOAT
           clearcoatNormal = normalize(mix(clearcoatNormal, viewWaterN, puddle * 0.90) + vec3(1e-5));
         #endif`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         vec3 Vw = normalize(cameraPosition - vWetWorldPos + vec3(1e-5));
         vec3 Nw = normalize(mix(vec3(0.0, 1.0, 0.0), worldWaterN, puddle) + vec3(1e-5));
         vec3 Rw = reflect(-Vw, Nw);
         float fres = pow(max(0.0001, 1.0 - max(0.0, dot(Vw, Nw))), 3.8);
         float wetGlint = mix(0.14, 1.0, puddle) * (0.24 + 0.76 * fres);

         // Ay ışığı su birikintisi parıltısı
         float mSpec = pow(max(0.0001, dot(Rw, normalize(uMoonDir + vec3(1e-5)))), mix(26.0, 140.0, puddle));
         vec3 refl = vec3(0.28, 0.44, 0.72) * mSpec * 0.26;

         // Kuyu feneri ve sokak sıcak yansımaları
         vec3 toWell = uWellLightPos - vWetWorldPos;
         float dWell = length(toWell) + 0.3;
         vec3 wellDir = toWell / dWell;
         float wSpec = pow(max(0.0001, dot(Rw, wellDir)), mix(16.0, 84.0, puddle));
         refl += vec3(1.55, 0.78, 0.24) * wSpec * (4.2 / (1.0 + dWell * dWell * 0.075));

         // Ön cephe sıcak ev pencereleri yansımaları
         vec3 winA = vec3(-3.6, 1.8, 7.6) - vWetWorldPos;
         float dA = length(winA) + 0.4;
         refl += vec3(1.35, 0.64, 0.20) * pow(max(0.0001, dot(Rw, winA / dA)), mix(14.0, 62.0, puddle)) * (2.6 / (1.0 + dA * dA * 0.09));

         vec3 winB = vec3(4.6, 1.8, 6.2) - vWetWorldPos;
         float dB = length(winB) + 0.4;
         refl += vec3(1.35, 0.64, 0.20) * pow(max(0.0001, dot(Rw, winB / dB)), mix(14.0, 62.0, puddle)) * (2.6 / (1.0 + dB * dB * 0.09));

         vec3 winC = vec3(4.2, 1.8, -3.4) - vWetWorldPos;
         float dC = length(winC) + 0.4;
         refl += vec3(1.35, 0.64, 0.20) * pow(max(0.0001, dot(Rw, winC / dC)), mix(14.0, 62.0, puddle)) * (2.6 / (1.0 + dC * dC * 0.09));

         // Eldeki gaz lambası yansıması
         vec3 toLamp = uLampPos - vWetWorldPos;
         float dL = length(toLamp) + 0.25;
         refl += vec3(1.65, 0.80, 0.22) * pow(max(0.0001, dot(Rw, toLamp / dL)), mix(12.0, 48.0, puddle)) * (2.4 / (1.0 + dL * dL * 0.18)) * uLampOn * uFlicker;

         totalEmissiveRadiance += refl * wetGlint;`
      );
  };
  material.customProgramCacheKey=()=>'islak-arnavut-v2';
}

export function duvarEskitmeUygula(material,kimlik='genel'){
  material.onBeforeCompile=shader=>{
    shader.vertexShader=`
      varying vec3 vDampWorldPos;
    `+shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       vDampWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
    );
    shader.fragmentShader=`
      varying vec3 vDampWorldPos;
      ${NOISE_GLSL}
    `+shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float nWall = kNoise(vDampWorldPos.xz * 1.4 + vDampWorldPos.y * 0.8);
         float damp = smoothstep(0.0, 0.95, vDampWorldPos.y + (nWall - 0.5) * 0.25);
         diffuseColor.rgb *= mix(0.46, 1.0, damp);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float dampR = smoothstep(0.0, 0.95, vDampWorldPos.y);
         roughnessFactor *= mix(0.64, 1.0, dampR);`
      );
  };
  material.customProgramCacheKey=()=>'duvar-eskitme-'+kimlik;
}

export function tenSssUygula(material,uniforms){
  material.onBeforeCompile=shader=>{
    shader.uniforms.uLampOn=uniforms.uLampOn;
    shader.uniforms.uFlicker=uniforms.uFlicker;
    shader.vertexShader=`
      varying vec3 vTenWorldPos;
      varying vec3 vTenWorldNormal;
    `+shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       vTenWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
       vTenWorldNormal = normalize(mat3(modelMatrix) * objectNormal + vec3(1e-5));`
    );
    shader.fragmentShader=`
      uniform float uLampOn;
      uniform float uFlicker;
      varying vec3 vTenWorldPos;
      varying vec3 vTenWorldNormal;
    `+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       vec3 nTen = normalize(vTenWorldNormal + vec3(1e-5));
       vec3 flameDir = normalize(vec3(0.0, -0.95, 0.12));
       float wrap = clamp((dot(nTen, flameDir) + 0.35) / 1.35, 0.0, 1.0);
       totalEmissiveRadiance += vec3(0.88, 0.28, 0.07) * pow(max(0.0001, wrap), 1.65) * 0.16 * uLampOn * uFlicker;`
    );
  };
  material.customProgramCacheKey=()=>'ten-sss-v2';
}

export function ruzgarUygula(material,uniforms){
  material.onBeforeCompile=shader=>{
    shader.uniforms.uTime=uniforms.uTime;
    shader.vertexShader=`
      uniform float uTime;
    `+shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float hGrass = clamp(position.y * 2.4, 0.0, 1.0);
       float swayPhase = position.x * 1.15 + position.z * 0.85;
       transformed.x += sin(uTime * 2.1 + swayPhase) * 0.042 * hGrass * hGrass;
       transformed.z += cos(uTime * 1.7 + swayPhase * 1.3) * 0.032 * hGrass * hGrass;`
    );
  };
  material.customProgramCacheKey=()=>'ruzgar-ot-v1';
}

export function yagmurluCamMateryali(uniforms){
  return new T.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:T.DoubleSide,
    uniforms:{
      uTime:uniforms.uTime,
      uRain:uniforms.uRain
    },
    vertexShader:`
      varying vec2 vUv;
      varying vec3 vViewPos;
      varying vec3 vViewN;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vViewN = normalize(normalMatrix * normal + vec3(1e-5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader:`
      uniform float uTime;
      uniform float uRain;
      varying vec2 vUv;
      varying vec3 vViewPos;
      varying vec3 vViewN;
      ${NOISE_GLSL}

      void main(){
        vec2 uv = vUv;
        float t = uTime;
        // İnce dikey akan yağmur damlaları
        vec2 grid1 = vec2(uv.x * 36.0, uv.y * 5.0);
        float colId = floor(grid1.x);
        float colShift = kHash(vec2(colId, 3.7));
        float fall = fract(uv.y * 1.6 + t * (0.26 + colShift * 0.24) + colShift * 5.0);
        float xWobble = sin(uv.y * 28.0 + colId * 4.2) * 0.05;
        float fx = fract(grid1.x) - 0.5 + xWobble;
        float dropMask = smoothstep(0.14, 0.02, abs(fx)) * smoothstep(0.12, 0.01, abs(fall - 0.18)) * step(0.45, colShift);
        float trailMask = smoothstep(0.08, 0.005, abs(fx)) * smoothstep(0.18, 0.78, fall) * (1.0 - smoothstep(0.78, 0.88, fall)) * step(0.45, colShift) * 0.35;

        // İnce buğu & durgun damlacıklar
        float staticDots = smoothstep(0.86, 0.97, kNoise(uv * vec2(68.0, 68.0))) * 0.28;
        float rainAmt = (dropMask + trailMask + staticDots) * uRain;

        // Cam kenar kiri & Fresnel yansıma
        float edge = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
        float grime = smoothstep(0.72, 1.0, edge) * 0.18;
        float fres = pow(max(0.0001, 1.0 - abs(dot(normalize(vViewPos + vec3(1e-5)), normalize(vViewN + vec3(1e-5))))), 2.8);

        vec3 glassCol = mix(vec3(0.07, 0.13, 0.19), vec3(0.38, 0.56, 0.76), fres * 0.5 + rainAmt * 0.55);
        glassCol += vec3(0.36, 0.52, 0.70) * dropMask * uRain * 0.65;
        float alpha = clamp(0.06 + grime + fres * 0.14 + rainAmt * 0.22, 0.05, 0.40);

        gl_FragColor = vec4(glassCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

export function isikliPencereMateryali(uniforms){
  return new T.ShaderMaterial({
    uniforms:{
      uTime:uniforms.uTime
    },
    vertexShader:`
      varying vec2 vUv;
      varying vec3 vWPos;
      void main(){
        vUv = uv;
        vWPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader:`
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWPos;
      void main(){
        vec2 c = vUv - vec2(0.5, 0.44);
        float radial = 1.0 - smoothstep(0.05, 0.68, length(c * vec2(1.0, 0.85)));
        float curtain = 0.82 + 0.18 * sin(vUv.x * 16.0 + vWPos.x);
        float phase = vWPos.x * 1.7 + vWPos.z * 2.3;
        float flicker = 0.94 + 0.06 * sin(uTime * 6.5 + phase) * cos(uTime * 11.2 + phase);
        vec3 outerCol = vec3(0.18, 0.07, 0.02);
        vec3 coreCol = vec3(1.55, 0.78, 0.26) * flicker;
        vec3 col = mix(outerCol, coreCol, pow(max(0.0001, radial), 1.35) * curtain);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

export function alevMateryali(uniforms){
  return new T.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:T.DoubleSide,
    blending:T.AdditiveBlending,
    uniforms:{
      uTime:uniforms.uTime,
      uFlicker:uniforms.uFlicker
    },
    vertexShader:`
      uniform float uTime;
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec3 p = position;
        float tip = smoothstep(0.0, 1.0, uv.y);
        p.x += sin(uTime * 14.0 + uv.y * 6.0) * 0.0022 * tip;
        p.z += cos(uTime * 11.0 + uv.y * 5.0) * 0.0018 * tip;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader:`
      uniform float uTime;
      uniform float uFlicker;
      varying vec2 vUv;
      void main(){
        float dx = abs(vUv.x - 0.5) * 2.0;
        float y = vUv.y;
        float width = sin(clamp(y, 0.0, 1.0) * 3.14159) * (1.0 - y * 0.42);
        float shape = smoothstep(width + 0.06, max(0.0, width - 0.16), dx);
        float core = smoothstep(width * 0.62, 0.0, dx) * smoothstep(0.08, 0.35, y) * (1.0 - smoothstep(0.55, 0.92, y));
        float blueBase = smoothstep(0.24, 0.0, y) * shape;

        vec3 orange = vec3(1.85, 0.55, 0.08);
        vec3 whiteHot = vec3(3.6, 2.55, 1.35);
        vec3 blueCol = vec3(0.35, 0.58, 1.65);

        vec3 col = mix(orange, whiteHot, core) * uFlicker;
        col = mix(col, blueCol, blueBase * 0.65);
        float alpha = clamp(shape * smoothstep(0.0, 0.14, y) * (1.0 - smoothstep(0.76, 1.0, y)), 0.0, 1.0);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `
  });
}

export function gokyuzuMateryali(geceTex,moonDir,uniforms){
  return new T.ShaderMaterial({
    side:T.BackSide,
    depthWrite:false,
    fog:false,
    uniforms:{
      uTime:uniforms.uTime,
      uNightTex:{value:geceTex},
      uMoonDir:{value:moonDir.clone().normalize()}
    },
    vertexShader:`
      varying vec3 vDir;
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vDir = normalize(position + vec3(1e-5));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader:`
      uniform float uTime;
      uniform sampler2D uNightTex;
      uniform vec3 uMoonDir;
      varying vec3 vDir;
      varying vec2 vUv;
      ${NOISE_GLSL}

      void main(){
        vec3 d = normalize(vDir + vec3(1e-5));
        vec3 mDir = normalize(uMoonDir + vec3(1e-5));
        float h = clamp(d.y, 0.0, 1.0);

        // Derin gece atmosferi + gece yıldız dokusu
        vec3 starTex = texture2D(uNightTex, vUv).rgb * 0.65;
        vec3 skyGrad = mix(vec3(0.045, 0.085, 0.125), vec3(0.012, 0.022, 0.042), pow(max(0.0001, h), 0.65));
        vec3 col = skyGrad + starTex * smoothstep(0.08, 0.45, h);

        // Sürüklenen gece fırtına bulutları
        vec2 cloudUv = d.xz / (d.y + 0.28) * 1.45 + vec2(uTime * 0.008, uTime * 0.004);
        float cDensity = kFbm(cloudUv);
        float cMask = smoothstep(0.42, 0.78, cDensity) * smoothstep(0.02, 0.35, h);

        // Ay diski ve atmosferik hale (HDR > 1.3 bloom için)
        float mDot = max(0.0, dot(d, mDir));
        float moonHalo = pow(max(0.0001, mDot), 10.0) * 0.38 + pow(max(0.0001, mDot), 70.0) * 0.62;
        float moonDisc = smoothstep(0.9972, 0.9986, mDot);
        vec3 moonCol = vec3(1.55, 1.72, 2.05) * moonDisc;
        vec3 haloCol = vec3(0.42, 0.62, 0.88) * moonHalo;

        // Bulutların ay ışığıyla kenar aydınlanması
        vec3 cloudLit = mix(vec3(0.018, 0.030, 0.048), vec3(0.28, 0.44, 0.62), pow(max(0.0001, mDot), 4.0) * 0.9);
        col += haloCol;
        col = mix(col, cloudLit, cMask * 0.68);
        col += moonCol * (1.0 - cMask * 0.42);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

export function hacimselIsikMateryali(colorHex=0x6f9fd4,opacity=0.09){
  return new T.ShaderMaterial({
    transparent:true,
    depthWrite:false,
    side:T.DoubleSide,
    blending:T.AdditiveBlending,
    uniforms:{
      uColor:{value:new T.Color(colorHex)},
      uOpacity:{value:opacity}
    },
    vertexShader:`
      varying vec2 vUv;
      varying vec3 vVNormal;
      varying vec3 vVPos;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vVPos = -mv.xyz;
        vVNormal = normalize(normalMatrix * normal + vec3(1e-5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader:`
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vVNormal;
      varying vec3 vVPos;
      void main(){
        float viewFade = pow(max(0.0001, abs(dot(normalize(vVNormal + vec3(1e-5)), normalize(vVPos + vec3(1e-5))))), 1.7);
        float lenFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
        float a = viewFade * lenFade * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `
  });
}
