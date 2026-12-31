export const awakeningPathPositions: readonly [number, number][] = [
  [0.5, 0.18],
  [0.2, 0.76],
  [0.8, 0.76],
];

export const awakeningPathFragmentShader = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform vec2 u_nodes[3];
uniform float u_time;
uniform float u_active;
out vec4 outColor;
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 d = b-a;
  return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),.0001),0.,1.));
}
void main() {
  vec2 uv = gl_FragCoord.xy/u_resolution;
  uv.y = 1.-uv.y;
  vec2 scale = vec2(u_resolution.x/u_resolution.y,1.);
  vec2 p = uv*scale;
  vec2 centre = vec2(.5,.56)*scale;
  float coreRadius = max(.075,28./u_resolution.y);
  vec3 color = vec3(0.);
  for(int i=0;i<3;i++) {
    vec2 node = u_nodes[i]*scale;
    vec2 nextNode = u_nodes[(i+1)%3]*scale;
    float selected = 1.-step(.1,abs(u_active-float(i)));
    float edge = segment(p,node,nextNode);
    color += vec3(.55,.36,.12)*exp(-edge*700.)*.23;
    vec2 linkStart = centre+normalize(node-centre)*coreRadius;
    float distanceToLink = segment(p,linkStart,node);
    float along = length(p-centre)/max(length(node-centre),.001);
    float pulse = pow(.5+.5*sin(along*24.-u_time*2.2),10.);
    vec3 linkColor = mix(vec3(1.,.64,.2),vec3(1.,.82,.45),selected);
    color += linkColor*(exp(-distanceToLink*650.)*.25+exp(-distanceToLink*100.)*.025)*(0.35+selected*2.5)*(0.5+selected*.5+pulse);
    color += vec3(1.,.72,.3)*exp(-distanceToLink*distanceToLink*18000.)*.09*selected;
    float radius = length(p-node);
    float ring = exp(-abs(radius-.084)*650.)+exp(-abs(radius-.092)*850.)*.4;
    color += vec3(1.,.72,.3)*ring*(.25+selected*.65);
    color += vec3(.8,.4,.08)*exp(-radius*radius*90.)*(.05+selected*.12);
  }
  float core = length(p-centre);
  color += vec3(.8,.5,.16)*exp(-abs(core-coreRadius)*500.)*.7;
  color += vec3(.8,.4,.08)*exp(-core*22.)*.12;
  float alpha = clamp(max(color.r,max(color.g,color.b)),0.,1.);
  outColor = vec4(min(color,vec3(alpha)),alpha);
}`;
