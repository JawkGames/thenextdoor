import {it,expect} from 'vitest';
import * as T from 'three';
import {tasGriMat} from '../src/masa3d/masa.js';
it('kilitli eşya sadece kendi materyalinde gri olur, açılınca aynı doku yeniden renkli',()=>{const m=new T.MeshStandardMaterial(),a=tasGriMat(m.clone()),b=tasGriMat(m.clone()),s={uniforms:{},fragmentShader:'#include <opaque_fragment>'};a.onBeforeCompile(s);a.userData.tasEtkin.value=0;expect(s.uniforms.uTasEtkin.value).toBe(0);expect(s.fragmentShader).toContain('dot(outgoingLight');expect(b.userData.tasEtkin.value).toBe(1);expect(m.userData.tasEtkin).toBeUndefined();a.userData.tasEtkin.value=1;expect(s.uniforms.uTasEtkin.value).toBe(1);});
