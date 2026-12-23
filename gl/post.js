export const V=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const h=`#version 300 es
precision highp float;out vec4 O;uniform sampler2D A;uniform vec2 uPx;uniform float uK;`;
export const COPY=h+`void main(){vec4 c=texelFetch(A,ivec2(gl_FragCoord.xy),0);if(any(isnan(c))||any(isinf(c)))c=vec4(0);O=c*uK;}`;
export const DOWN=h+`void main(){vec2 u=gl_FragCoord.xy*uPx;vec3 s=vec3(0);
#define T(x,y) min(texture(A,u+vec2(x,y)*uPx*.5).rgb,vec3(1e4))
s+=T(-1.,-1.)+T(1.,-1.)+T(-1.,1.)+T(1.,1.);s*=.125;s+=(T(-2.,-2.)+T(2.,-2.)+T(-2.,2.)+T(2.,2.))*.03125+(T(-2.,0.)+T(2.,0.)+T(0.,2.)+T(0.,-2.))*.0625+T(0.,0.)*.125;O=vec4(s,1.);}`;
export const UP=h+`void main(){vec2 u=gl_FragCoord.xy*uPx;vec3 s=vec3(0);
#define U(x,y) texture(A,u+vec2(x,y)*uPx*2.).rgb
s=U(-1.,-1.)+U(1.,-1.)+U(-1.,1.)+U(1.,1.)+2.*(U(-1.,0.)+U(1.,0.)+U(0.,1.)+U(0.,-1.))+4.*U(0.,0.);O=vec4(s/16.*uK,1.);}`;
// The grade allows black, bone and one amber: every pixel is a mix along the bone-amber line.
export const FINAL=`#version 300 es
precision highp float;out vec4 O;uniform sampler2D A,B2,B3;uniform vec2 uRes;uniform float uF,uBloom,uExp,uN;
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float tm(float x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float gr(vec2 p,float f){return hs(vec3(p,f))+hs(vec3(p+17.3,f+3.))-1.;}
void main(){vec2 u=gl_FragCoord.xy/uRes,d=u-.5;float r2=dot(d*vec2(1.4,1.),d*vec2(1.4,1.));
 vec3 c=texture(A,u).rgb*uN+(texture(B2,u).rgb+texture(B3,u).rgb)*uBloom;c*=uExp*(1.-.55*smoothstep(.10,.65,r2));
 float Y=dot(c,vec3(.3,.6,.1));float a=clamp((c.r-c.b)/max(c.r,1e-4),0.,1.);a=smoothstep(.42,.92,a);
 float y=tm(max(Y-.004,0.)*1.2);y=mix(y,y*y*(3.-2.*y),.55);
 vec3 bone=vec3(.96,.925,.855),amb=vec3(1.,.35,.010);float hot=smoothstep(.62,1.,y);
 vec3 k=mix(bone,mix(amb,vec3(1.,.74,.34),hot),a);k/=dot(k,vec3(.3,.6,.1));c=k*y;float m=max(c.r,max(c.g,c.b));if(m>1.)c=mix(c/m,vec3(1.,.97,.90),clamp((m-1.)*.35,0.,1.));
 c=pow(max(c,0.),vec3(1./2.2));float l=dot(c,vec3(.3,.6,.1));
 float g=gr(gl_FragCoord.xy*1080./uRes.y,uF)*.6+gr(floor(gl_FragCoord.xy*.5*1080./uRes.y),uF+9.)*.4;c+=g*(.010+.026*sqrt(max(l,0.))*(1.-l));O=vec4(c,1.);}`;
