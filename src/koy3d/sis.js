import * as T from 'three';

// Bütün malzemelerin ortak sisi: uzaklıkla yoğunlaşır, yere yakın birikir, ay yönünde ışıldar.
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\n varying vec3 vSisYer;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\n vSisYer=(inverse(viewMatrix)*mvPosition).xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
  uniform vec3 fogColor;varying vec3 vSisYer;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;uniform float fogFar;
  #endif
#endif`;
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
  #ifdef FOG_EXP2
    vec3 sYol=vSisYer-cameraPosition;float sUz=length(sYol);
    float sKat=1.-exp(-fogDensity*fogDensity*sUz*sUz);
    float sDis=smoothstep(.012,.019,fogDensity);
    float sAlcak=(1.-exp(-max(0.,sUz-3.)*.034))*exp(-max(0.,vSisYer.y)*.62)*sDis*.62;
    float sAy=pow(max(0.,dot(sYol/max(sUz,.001),vec3(-.3217,.3619,-.8748))),5.)*sDis;
    float fogFactor=clamp(1.-(1.-sKat)*(1.-sAlcak),0.,1.);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+sAlcak*.55+sAy*1.7),fogFactor);
  #else
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,length(vSisYer-cameraPosition)));
  #endif
#endif`;
