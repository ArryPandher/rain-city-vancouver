import * as T from "three";

// Keep the entire lighting calculation linear, including the planar reflection.
// The final camera pass exposes the scene once, after light has scattered.
const vertexShader = `
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const scatter = `
varying vec2 v;
uniform sampler2D src;
uniform vec2 texel;
uniform bool extract;
vec3 light(vec2 offset){
 vec3 c=texture2D(src,v+texel*offset).rgb;
 if(!extract)return c;
 float l=max(c.r,max(c.g,c.b));
 return c*(smoothstep(.31,1.75,l)*min(1.,7./max(l,.0001)));
}
void main(){
 vec3 c=light(vec2(0.))*4.;
 for(int i=0;i<4;i++){
 vec2 p=vec2(i%2==0?-1.:1.,i<2?-1.:1.);
 c+=light(p*1.5)+2.*light(p*.72);
 }
 gl_FragColor=vec4(c/16.,1.);
}`;
const finish = `
varying vec2 v;
uniform sampler2D src,depth,nearGlow,midGlow,wideGlow;
uniform vec2 texel,frustum,clipZ;
uniform float exposure,focus;
float metric(vec2 uv){
 float z=texture2D(depth,uv).r;
 return clipZ.x/(1.-z*(1.-clipZ.x/clipZ.y));
}
vec3 viewPos(vec2 uv){return vec3((uv*2.-1.)*frustum,1.)*metric(uv);}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
// Pairwise horizon test uses depth derivatives on the same surface as the
// receiver. Reject samples through silhouettes and beyond the local radius.
float occlusion(float noise){
 vec3 p=viewPos(v);
 vec3 N=normalize(cross(dFdy(p),dFdx(p)));
 if(p.z>140.)return 1.;
 float radius=clamp(.048*p.z,.32,1.9);
 vec2 screenRadius=radius/(p.z*frustum*2.);
 float sum=0.;
 vec2 dir=vec2(cos(noise*6.283),sin(noise*6.283));
 for(int i=0;i<16;i++){
   float t=(float(i)+.67)/16.;
   vec3 delta=viewPos(v+dir*screenRadius*t*t)-p;
   float r2=dot(delta,delta);
   float a=max(0.,(dot(delta,N)-.002*p.z)*inversesqrt(.0001+r2)-.055);
   sum+=a*max(0.,1.-r2/(radius*radius));
   dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
 }
 return exp(-.31*sum);
}
vec3 rolloff(vec3 x){
 // Smooth toe and shoulder with shared highlight desaturation.
 vec3 m=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 float l=dot(x,vec3(.2126,.7152,.0722));
 return mix(m,vec3(dot(m,vec3(.2126,.7152,.0722))),.32*smoothstep(1.2,5.,l));
}
void main(){
 float grain=hash(gl_FragCoord.xy);
 vec3 raw=texture2D(src,v).rgb;
 // Thin-lens defocus scales with disparity. Reject foreground bleed at edges.
 if(focus>0.){
 float z=metric(v);
 float aperture=mix(19.,10.,smoothstep(7.,12.,focus));
 float blur=clamp(abs(1./z-1./focus)*aperture-.52,0.,7.);
 if(blur>.28){
   vec3 sum=raw;
   float count=1.;
   vec2 dir=vec2(1.,0.);
   for(int i=0;i<24;i++){
     vec2 uv=v+dir*sqrt((float(i)+.5)/24.)*texel*blur;
     float w=smoothstep(.3,.84,metric(uv)/z);
     sum+=texture2D(src,uv).rgb*w;count+=w;
     dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
   }
   raw=sum/count;
 }
 }
 vec3 c=raw*occlusion(grain);
 vec3 glare=.045*texture2D(nearGlow,v).rgb+.085*texture2D(midGlow,v).rgb+.15*texture2D(wideGlow,v).rgb;
 c+=glare*vec3(1.12,1.,.92);
 vec2 lens=(v-.5)*vec2(1.22,1.);
 float l=dot(c,vec3(.22,.69,.09));
 c=mix(vec3(l),c,.89);
 c*=exposure*(1.-.68*dot(lens,lens));
 c=rolloff(max(c,vec3(.0)));
 c=c*vec3(1.015,1.006,.986)+vec3(.0022,.004,.0075)*(1.-c);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(grain-.5)*.017;
}`;
export function optics(renderer, scene, camera) {
  if (!renderer.extensions.has("EXT_color_buffer_float"))
    return () => renderer.render(scene, camera);
  const hdr = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 2,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const spread = [2, 4, 8, 16, 32].map(
    () =>
      new T.WebGLRenderTarget(1, 1, {
        type: T.HalfFloatType,
        depthBuffer: false,
      }),
  );
  const viewport = new T.Vector2();
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const make = (fragmentShader, params) =>
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: Object.fromEntries(
        Object.entries(params).map(([k, value]) => [k, { value }]),
      ),
    });
  const down = make(scatter, {
    src: null,
    texel: new T.Vector2(),
    extract: true,
  });
  const process = make(finish, {
    src: hdr.texture,
    depth: hdr.depthTexture,
    nearGlow: spread[1].texture,
    midGlow: spread[2].texture,
    wideGlow: spread[4].texture,
    texel: new T.Vector2(),
    frustum: new T.Vector2(),
    clipZ: new T.Vector2(camera.near, camera.far),
    exposure: 0.81,
    focus: 0,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), down);
  quad.frustumCulled = false;
  return () => {
    renderer.getDrawingBufferSize(viewport);
    hdr.setSize(viewport.x, viewport.y);
    renderer.setRenderTarget(hdr);
    renderer.render(scene, camera);
    quad.material = down;
    let source = hdr;
    for (const dest of spread) {
      dest.setSize(
        Math.max(1, source.width >> 1),
        Math.max(1, source.height >> 1),
      );
      down.uniforms.src.value = source.texture;
      down.uniforms.extract.value = source === hdr;
      down.uniforms.texel.value.set(1 / source.width, 1 / source.height);
      down.uniformsNeedUpdate = true;
      renderer.setRenderTarget(dest);
      renderer.render(quad, ortho);
      source = dest;
    }
    quad.material = process;
    process.uniforms.focus.value = camera.userData.focus || 0;
    process.uniforms.texel.value.set(1 / hdr.width, 1 / hdr.height);
    process.uniforms.frustum.value.set(
      1 / camera.projectionMatrix.elements[0],
      1 / camera.projectionMatrix.elements[5],
    );
    renderer.setRenderTarget(null);
    renderer.render(quad, ortho);
  };
}
