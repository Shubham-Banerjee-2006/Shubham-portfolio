import { $, on, reduceMotion, isTouch } from "./util.js";

/* Three.js "signal field": a wave of points reacting to the pointer. Loaded on demand, paused off-screen. */
export async function initHeroGL() {
  const cv = $("#hero-gl"); if (!cv) return () => {};
  const hero = $("#top");
  const THREE = await import("three");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: "low-power" }); }
  catch (e) { return () => {}; }
  const touch = isTouch();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.25 : 1.5));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100); cam.position.set(0, -9.5, 7.5); cam.lookAt(0, 0.5, 0);
  const cols = touch ? 46 : 84, rows = touch ? 26 : 44, sx = 30, sy = 20;
  const pos = new Float32Array(cols * rows * 3);
  let k = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { pos[k++] = (i / (cols - 1) - 0.5) * sx; pos[k++] = (j / (rows - 1) - 0.5) * sy; pos[k++] = 0; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const u = { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(99, 99) }, uSize: { value: touch ? 2.6 : 2.4 }, uPx: { value: renderer.getPixelRatio() }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uScroll: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `uniform float uTime,uSize,uPx,uScroll;uniform vec2 uMouse;varying float vH;
      void main(){vec3 p=position;
        float w=sin(p.x*.35+uTime*.55)*.55+sin(p.y*.5-uTime*.42)*.45+sin((p.x+p.y)*.22+uTime*.3)*.65;
        float d=distance(p.xy,uMouse);float r=exp(-d*d*.07)*1.9*sin(d*2.0-uTime*3.2);
        p.z=w+r+uScroll*.0;vH=smoothstep(-1.3,2.0,p.z);
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=uSize*uPx*(1.0+vH*1.5)*(16.0/-mv.z);}`,
    fragmentShader: `uniform vec3 uA,uB;varying float vH;
      void main(){vec2 c=gl_PointCoord-.5;if(max(abs(c.x),abs(c.y))>.5)discard;
        gl_FragColor=vec4(mix(uA,uB,vH),.18+.82*vH);}`,
  });
  const pts = new THREE.Points(geo, mat); pts.rotation.z = -0.18; scene.add(pts);

  const colors = () => {
    const cs = getComputedStyle(document.documentElement), light = document.documentElement.dataset.theme === "light";
    u.uA.value.set(cs.getPropertyValue("--ink").trim()).multiplyScalar(light ? 0.9 : 0.55);
    u.uB.value.set(cs.getPropertyValue("--accent").trim());
  };
  colors(); on("themechange", colors);

  function resize() { const w = hero.clientWidth, h = hero.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  resize(); const ro = new ResizeObserver(resize); ro.observe(hero);

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hitp = new THREE.Vector3(), inv = new THREE.Matrix4(), ndc = new THREE.Vector2();
  const target = new THREE.Vector2(99, 99);
  const move = (e) => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); pts.updateMatrixWorld(); inv.copy(pts.matrixWorld).invert(); const rr = ray.ray.clone().applyMatrix4(inv); if (rr.intersectPlane(plane, hitp)) target.set(hitp.x, hitp.y); };
  if (!touch) hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", () => target.set(99, 99));

  let visible = true, raf = 0, last = performance.now();
  const reduced = reduceMotion();
  const render = (now) => {
    raf = 0; if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    u.uTime.value += dt; u.uMouse.value.lerp(target, 0.12);
    const sy = scrollY / innerHeight; pts.rotation.x = sy * 0.4; cam.position.z = 7.5 + sy * 2;
    renderer.render(scene, cam);
    if (!reduced) raf = requestAnimationFrame(render);
  };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(render); } }, { threshold: 0 });
  io.observe(hero);
  raf = requestAnimationFrame(render);
  requestAnimationFrame(() => cv.classList.add("on"));

  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); geo.dispose(); mat.dispose(); renderer.dispose(); };
}
