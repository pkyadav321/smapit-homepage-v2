"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/config/assets";
import { ease, onTick } from "@/lib/loop";

// Revolve radial cross-sections around the Y axis. The third attribute controls
// axial movement per part, so the same mesh works assembled and exploded.
function driverMesh() {
  const data: number[] = [];
  function turn(profile: number[][], lift: number, material: number, spokes = false) {
    for (let i=1; i<profile.length; i++) {
      const [r,y] = profile[i-1], [s,h] = profile[i];
      const vertex = (j:number, radius:number, level:number) => {
        const a = j * Math.PI / 96, x = Math.cos(a), z = Math.sin(a);
        data.push(radius*x,level,radius*z,(h-y)*x,r-s,(h-y)*z,lift,material);
      };
      for (let k=0;k<192;k++) {
        if (spokes && k%24>5) continue;
        vertex(k,r,y); vertex(k,s,h); vertex(k+1,s,h);
        vertex(k,r,y); vertex(k+1,s,h); vertex(k+1,r,y);
      }
    }
  }
  function ring(r:number,inner:number,y:number,height:number,lift:number,material:number) {
    const b=Math.min(.012,height*.24,(r-inner)*.24);
    turn([[inner,y],[r-b,y],[r,y+b],[r,y+height-b],[r-b,y+height],[inner,y+height],[inner,y]],lift,material);
  }
  // Ferrite stack, steel pole plates, cast frame and copper windings.
  ring(.54,.09,-.47,.055,-.87,1);
  ring(.51,.13,-.415,.18,-.87,0);
  ring(.55,.13,-.235,.05,-.87,1);
  ring(.19,.08,-.19,.22,-.87,1);
  ring(.59,.24,-.18,.046,-.33,0);
  turn([[.51,-.14],[.92,.137],[.85,.137],[.46,-.14],[.51,-.14]],-.33,0,true);
  ring(1,.82,.126,.064,-.33,1);
  ring(.268,.199,-.144,.21,.01,0);
  for(let i=0;i<13;i++) ring(.277,.26,-.14+i*.012,.011,.01,2);
  turn([[.22,.045],[.34,.055],[.58,.116],[.81,.205],[.81,.216],[.58,.13],[.34,.07],[.22,.057]],.37,3);
  const surround = Array.from({length:25},(_,i)=>[.87+.075*Math.cos(i*Math.PI/12),.20+.067*Math.sin(i*Math.PI/12)]);
  turn(surround,.37,0);
  ring(1,.939,.19,.044,.37,1);
  turn(Array.from({length:18},(_,i)=>[.295*Math.cos(i*Math.PI/34),.063+.128*Math.sin(i*Math.PI/34)]),.77,0);
  ring(.301,.281,.056,.015,.77,1);
  return new Float32Array(data);
}

const vertexSource = `
attribute vec3 pos, normal;
attribute vec2 part;
uniform vec4 view;
varying vec3 N,P;
varying float mat;
void main(){
 float a=view.y,b=view.z;
 mat3 tilt=mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a));
 mat3 roll=mat3(cos(b),sin(b),0.,-sin(b),cos(b),0.,0.,0.,1.);
 P=roll*tilt*(pos+vec3(0.,part.x*view.x+.06,0.));
 N=roll*tilt*normalize(normal);
 mat=part.y;
 float scale=mix(.91,.58,view.x);
 gl_Position=vec4(P.xy*scale*vec2(min(view.w,1.),min(1.,1./view.w)),-.18*P.z,1.-.075*P.z);
}`;
const fragmentSource = `
precision highp float;
varying vec3 N,P;
varying float mat;
float light(vec3 r,vec3 dir,float power){return pow(max(0.,dot(r,normalize(dir))),power);}
void main(){
 vec3 n=normalize(N);
 vec3 eye=normalize(vec3(0.,0.,9.)-P);
 if(dot(n,eye)<0.) n=-n;
 vec3 r=reflect(-eye,n);
 float rim=pow(1.-max(0.,dot(n,eye)),3.);
 float polish=mat<.5?.32:mat<1.5?1.:mat<2.5?.8:.2;
 vec3 base=mat<.5?vec3(.048,.055,.078):mat<1.5?vec3(.20,.225,.27):mat<2.5?vec3(.69,.30,.13):vec3(.10,.112,.14);
 vec3 c=base*(.42+.72*max(dot(n,normalize(vec3(-.4,.85,.4))),0.));
 c+=polish*(vec3(.45,.68,1.)*light(r,vec3(-1.,.2,.1),7.)+
 vec3(1.,.41,.35)*light(r,vec3(1.,.4,-.25),5.)+
 vec3(.65,.51,1.)*light(r,vec3(.4,-1.,.1),6.));
 c+=polish*vec3(.88,.94,1.)*(light(r,vec3(-.48,.85,-.6),12.)+ .82*exp(-55.*pow(abs(r.x+.36*r.z),2.)));
 c+=rim*mix(vec3(.35,.55,1.),vec3(1.,.68,.62),smoothstep(-.8,.8,P.x))*.65;
 gl_FragColor=vec4(c,1.);
}`;

export function SpeakerStudy({progress}:{progress:number}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const paint=useRef<((p:number)=>void)|null>(null);
  const value=useRef(progress);
  useEffect(()=>{value.current=progress;paint.current?.(progress)},[progress]);
  useEffect(()=>{
    const el=canvas.current!;
    const gl=el.getContext("webgl",{antialias:true,alpha:true});
    if(!gl) return;
    const program=gl.createProgram();
    if(!program) return;
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]] as const){
      const shader=gl.createShader(kind);
      if(!shader) return;
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
    gl.useProgram(program);
    const buffer=gl.createBuffer(),mesh=driverMesh();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    for(const [name,size,offset] of [["pos",3,0],["normal",3,12],["part",2,24]] as const){
      const slot=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,size,gl.FLOAT,false,32,offset);
    }
    const view=gl.getUniformLocation(program,"view");
    gl.enable(gl.DEPTH_TEST);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let x=0,y=0,frame=0;
    const draw=(p:number)=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const lift=reduced.matches ? .64:Math.sin(Math.PI*p)**2;
        gl.viewport(0,0,el.width,el.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform4f(view,lift,.87-lift*.41+y,.23+(.5-p)*.48+x,el.height/el.width);
        gl.drawArrays(gl.TRIANGLES,0,mesh.length/8);
        if(!gl.isContextLost()) el.dataset.ready="true";
      });
    };
    paint.current=draw;
    const ro=new ResizeObserver(()=>{
      const ratio=Math.min(2,devicePixelRatio);
      el.width=Math.max(1,Math.round(el.clientWidth*ratio));el.height=Math.max(1,Math.round(el.clientHeight*ratio));
      draw(value.current);
    });
    ro.observe(el);
    // The driver turns toward the cursor from anywhere on the page.
    const off=onTick(v=>{
      if(reduced.matches)return;
      const box=el.getBoundingClientRect();
      if(box.bottom<0||box.top>v.h)return;
      const k=ease(170),dx=(Math.max(-1,Math.min(1,(v.x-box.left-box.width/2)/v.w*1.5))*.42-x)*k,
        dy=(Math.max(-1,Math.min(1,(v.y-box.top-box.height/2)/v.h*1.5))*.25-y)*k;
      if(Math.abs(dx)+Math.abs(dy)<.0002)return;
      x+=dx;y+=dy;draw(value.current);
    });
    const lost=()=>{delete el.dataset.ready};
    el.addEventListener("webglcontextlost",lost);
    return ()=>{paint.current=null;cancelAnimationFrame(frame);ro.disconnect();
      off();
      el.removeEventListener("webglcontextlost",lost);gl.deleteBuffer(buffer);gl.deleteProgram(program)};
  },[]);
  return <div className="driver-study" role="img" aria-label="Speaker driver with a removable diaphragm, copper voice coil and magnet assembly">
    <img src={withBasePath("/assets/electronics-speaker-driver-glow-1920.3e43f0a3e485.webp")} alt="" loading="lazy"/>
    <canvas ref={canvas} aria-hidden="true"/>
  </div>;
}
