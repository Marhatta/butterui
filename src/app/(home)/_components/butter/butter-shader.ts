/*
 * The butter surface, drawn with plain WebGL: one triangle covers the canvas,
 * and the fragment shader works out a height for every pixel, then lights it
 * like soft, glossy butter.
 */

const VERTEX = "attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }";

const FRAGMENT = `
precision highp float;
uniform vec2 R; uniform float T; uniform float S; uniform vec3 P[10];
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
// The soft dents the pointer leaves behind.
float press(vec2 p){ float k=0.; for(int i=0;i<10;i++){ vec2 d=p-P[i].xy; k+=P[i].z*exp(-dot(d,d)*26.); } return k; }
float H(vec2 p, float smoothness){
  float t = T*.04;
  vec2 q = p*.9;
  float a = fbm(q + vec2(0., t));
  float b = fbm(q*1.4 + vec2(a*2.4, -t*.8) + 3.1);
  // Long soft ridges, like butter swept with a knife.
  float ph = (p.x*.9 + p.y*.45 + b*2.2)*3.4 + T*.1;
  float folds = 1. - pow(abs(sin(ph)), 1.15);
  float h = folds*.55 + b*.45;
  if (smoothness >= 1.) return h;
  // Cold, rough butter before it is smoothed. Skipped once smooth: it is costly.
  float curls = fbm(p*12.)*.6 + pow(abs(sin(p.x*26. + p.y*9. + fbm(p*3.)*8.)), 3.)*.4;
  return h + curls*.22*(1.-smoothness);
}
void main(){
  vec2 uv = gl_FragCoord.xy / R;
  float asp = R.x / R.y;
  vec2 p = vec2(uv.x*asp, uv.y)*1.25;
  float k = press(vec2(uv.x*asp, uv.y));
  float sweep = smoothstep(uv.x - .28, uv.x, S*1.35 - .05);
  float sm = clamp(sweep + k*1.4, 0., 1.);
  float e = 1.5 / R.y;
  float h  = H(p, sm) - k*.12;
  float hx = H(p + vec2(e,0.), sm) - press(vec2(uv.x*asp + e/1.25, uv.y))*.12;
  float hy = H(p + vec2(0.,e), sm) - press(vec2(uv.x*asp, uv.y + e/1.25))*.12;
  vec3 n = normalize(vec3(-(hx-h)/e*.1, -(hy-h)/e*.1, 1.));
  vec3 L = normalize(vec3(-.5 + .18*sin(T*.06), .7, .55));
  float dif = clamp(dot(n,L), 0., 1.);
  vec3 half_ = normalize(L + vec3(0,0,1));
  float spec = pow(max(dot(n, half_), 0.), mix(18., 90., sm)) * mix(.25, .65, sm);
  float sheen = pow(1. - max(n.z, 0.), 2.) * .5;
  vec3 deep = vec3(.9,.69,.28);   // folds in shadow
  vec3 base = vec3(.985,.89,.62); // lit butter
  vec3 cream = vec3(1.,.975,.9);
  vec3 col = mix(deep, base, smoothstep(.35,.98,dif));
  col = mix(col, deep*.92, sheen);
  col += spec * cream * .9;
  vec2 c = (uv - vec2(.5,.52)) * vec2(1.,1.3);
  col = mix(col, cream, .30*exp(-dot(c,c)*5.));
  gl_FragColor = vec4(min(col, vec3(1.)), 1.);
}`;

/** How long the rough surface takes to turn smooth, in seconds. */
const SWEEP_SECONDS = 2.4;

/** How fast the butter flows: a slow, ambient pace. */
const PACE = 0.45;
/** Draw at most 30 times a second. It is slow enough, and easier on batteries. */
const FRAME_MS = 1000 / 30;

export type Butter = {
  /** Allows or stops the flow. Stopped, it shows one still frame. */
  setMoving: (moving: boolean) => void;
  destroy: () => void;
};

/**
 * Draws butter on a canvas. Returns nothing without WebGL, and the CSS
 * gradient behind the canvas shows instead.
 *
 * `pinned` is for butter that stays in place while the page slides over it. It
 * starts to leave the screen once it's fully covered, so it stops there. The
 * browser can't tell that something is covered.
 */
export function createButter(
  canvas: HTMLCanvasElement,
  pinned = false,
): Butter | undefined {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!program || !shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  if (!program) return;
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const resolution = gl.getUniformLocation(program, "R");
  const time = gl.getUniformLocation(program, "T");
  const smoothing = gl.getUniformLocation(program, "S");
  const presses = gl.getUniformLocation(program, "P");

  // Ten presses, each x, y and strength, fading out behind the pointer.
  const trail = new Float32Array(30);
  let head = 0;
  let last = [-9, -9];
  let moving = false;
  let visible = false;
  let frame = 0;
  // Time only moves forward while the butter does.
  let seconds = 0;
  let previous = 0;

  function draw() {
    gl?.uniform2f(resolution, canvas.width, canvas.height);
    gl?.uniform1f(time, seconds);
    const smoothed = moving
      ? Math.min(1, Math.max(0, (seconds / PACE - 0.2) / SWEEP_SECONDS))
      : 1;
    gl?.uniform1f(smoothing, smoothed);
    gl?.uniform3fv(presses, trail);
    gl?.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    if (previous && now - previous < FRAME_MS - 2) return;
    seconds += previous ? Math.min(0.1, (now - previous) / 1000) * PACE : 0;
    previous = now;
    for (let i = 0; i < 10; i++) {
      trail[i * 3 + 2] = (trail[i * 3 + 2] ?? 0) * 0.93;
    }
    draw();
  }

  function update() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (moving && visible) frame = requestAnimationFrame(loop);
    else draw();
  }

  // Well below the screen's sharpness: butter is soft, and this is much cheaper.
  function resize() {
    const scale = Math.min(window.devicePixelRatio, 2) * 0.6;
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl?.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }

  /** Leaves a dent where the pointer is. */
  function dent(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.height;
    const y = 1 - (event.clientY - box.top) / box.height;
    if (Math.hypot(x - (last[0] ?? 0), y - (last[1] ?? 0)) < 0.025) return;
    last = [x, y];
    trail.set([x, y, 1], head * 3);
    head = (head + 1) % 10;
  }

  // Dragging a finger or a pressed mouse across the butter dents it.
  function onPointerMove(event: PointerEvent) {
    if (moving && event.buttons > 0) dent(event);
  }

  function onPointerDown(event: PointerEvent) {
    if (!moving) return;
    last = [-9, -9];
    dent(event);
  }

  const area = canvas.parentElement ?? canvas;
  area.addEventListener("pointermove", onPointerMove);
  area.addEventListener("pointerdown", onPointerDown);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      visible = pinned
        ? (entry?.intersectionRatio ?? 0) > 0.99
        : Boolean(entry?.isIntersecting);
      update();
    },
    { threshold: [0, 0.99] },
  );
  sight.observe(canvas);

  return {
    setMoving(next) {
      moving = next;
      update();
    },
    destroy() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      area.removeEventListener("pointermove", onPointerMove);
      area.removeEventListener("pointerdown", onPointerDown);
    },
  };
}
