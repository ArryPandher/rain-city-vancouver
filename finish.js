// Stationary droplets in local car space keep their highlights as the car turns.
// At a distance, fade back to the base clearcoat before individual drops alias.
export function wetFinish(mat) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 bodyPosition;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
   bodyPosition=position;`,
      );
    s.fragmentShader =
      `varying vec3 bodyPosition;
   vec2 jitter(vec2 x){
     vec3 a=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.xx+a.yz)*a.zy);
   }
   ` +
      s.fragmentShader.replace(
        "#include <clearcoat_normal_fragment_maps>",
        `#include <clearcoat_normal_fragment_maps>
     vec2 point=vec2(bodyPosition.x+bodyPosition.y*.71,bodyPosition.z-.82*bodyPosition.y)*54.;
     vec2 id=floor(point), off=jitter(id);
     vec2 v=fract(point)-.22-.56*off;
     float r=.055+.14*jitter(id+.37).x;
     float dist=length(v);
     float drop=(1.-smoothstep(.4*r,r,dist))*(1.-smoothstep(.14,.44,length(fwidth(point))));
     clearcoatNormal=normalize(clearcoatNormal+vec3(v.x,v.y,.0)*drop*4.5);
     diffuseColor.rgb*=1.-.23*drop;
     float mud=1.-smoothstep(.07,.53,bodyPosition.y+.08*off.x);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.072,.049,.037),.23*mud*(.56+.44*off.y));
     roughnessFactor+=.21*mud;
   `,
      );
  };
}
