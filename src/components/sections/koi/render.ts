import {
  BufferAttribute,
  DoubleSide,
  DynamicDrawUsage,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Texture,
  Vector4,
} from "three";
import { SEGMENTS, type createSwimmer } from "./swim";

const ROWS = 12;
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec2 pond;
  void main() {
    vUv = uv;
    pond = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

// Artwork is already in display space. Simulate the moving light on the
// scales here, and sink only the part of a fish that's passing under text.
const skin = /* glsl */ `
  varying vec2 vUv;
  varying vec2 pond;
  uniform sampler2D artwork;
  uniform float time;
  uniform vec4 copy;
  void main() {
    vec2 p = pond * .041;
    vec2 swell = vec2(sin(p.y + .9*time), cos(p.x - .6*time));
    vec2 uv = vUv + .002 * swell;
    // A small negative mip bias keeps the edges of individual scales.
    vec4 color = texture2D(artwork, uv, -.45);
    p += .62 * swell;
    float light = sin(p.x + time) + sin(p.y - .7*time) + sin(p.x + p.y + .5*time);
    float shine = pow(max(0., 1. - abs(light) * .52), 7.);
    color.rgb += (.13 * shine + .035 * light) * vec3(.75,.93,1.);
    vec2 d = max(abs(pond - copy.xy) - copy.zw, 0.);
    float surface = smoothstep(0., 42., length(d));
    color.a *= .12 + .88 * surface;
    gl_FragColor = color;
  }
`;

export function koiMesh(image: HTMLImageElement, copy: Vector4) {
  const artwork = new Texture(image);
  artwork.needsUpdate = true;
  const geometry = new PlaneGeometry(1, 1, SEGMENTS, ROWS);
  const position = geometry.getAttribute("position");
  if (position instanceof BufferAttribute) position.setUsage(DynamicDrawUsage);
  const material = new ShaderMaterial({
    uniforms: { artwork: { value: artwork }, time: { value: 0 }, copy: { value: copy } },
    vertexShader,
    fragmentShader: skin,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
  });
  material.forceSinglePass = true;
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  // A coarse mip level gives the projected silhouette a soft penumbra
  // without an extra blur pass or duplicating the swimming geometry.
  const shadow = new Mesh(geometry, new ShaderMaterial({
    uniforms: { artwork: { value: artwork } },
    vertexShader,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D artwork;
      void main() {
        gl_FragColor = vec4(.0, .025, .07, .62 * textureLod(artwork, vUv, 5.).a);
      }
    `,
    side: DoubleSide,
    depthWrite: false,
    transparent: true,
  }));
  shadow.material.forceSinglePass = true;
  shadow.frustumCulled = false;
  shadow.renderOrder = -1;
  mesh.add(shadow);

  function draw(fish: ReturnType<typeof createSwimmer>, time: number) {
    material.uniforms.time.value = time;
    shadow.position.set(fish.length * .04, fish.length * .07, 0);
    const halfWidth = fish.length * image.naturalHeight / image.naturalWidth / 2;
    fish.pose(time, (i, x, y, nx, ny, fold) => {
      for (let r = 0; r <= ROWS; r++) {
        const side = (2 * r) / ROWS - 1;
        const tip = Math.max(0, Math.abs(side) - 0.4) * halfWidth * fold;
        const span = side * halfWidth - Math.sign(side) * tip;
        position.setXYZ(r * (SEGMENTS + 1) + i, x + nx * span + ny * tip, y + ny * span - nx * tip, 0);
      }
    });
    position.needsUpdate = true;
  }

  return {
    mesh,
    draw,
    dispose() {
      geometry.dispose();
      artwork.dispose();
      shadow.material.dispose();
      material.dispose();
    },
  };
}

/** Reflections catch the near and far arcs of a wave differently. */
export function rippleMesh() {
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({
    uniforms: { age: { value: 0 }, intensity: { value: 0 } },
    vertexShader,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float age;
      uniform float intensity;
      void main() {
        vec2 p = (vUv - .5) * 2.;
        float theta = atan(p.y, p.x);
        float radius = length(p) + .016*sin(6.*theta + 4.*age) + .012*cos(9.*theta - 2.*age);
        float wave = 1. - pow(1. - age, 2.);
        float line = abs(radius - wave * .94);
        float trail = abs(radius - wave * .71);
        float glint = .52 + .48 * sin(theta*2. + 1.6*age);
        float alpha = .3*exp(-line*24.) + .72*exp(-line*130.) + .4*exp(-trail*100.);
        gl_FragColor = vec4(.66, .87, 1., intensity * alpha * glint * (1.-age));
      }
    `,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
  });
  material.forceSinglePass = true;
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 1;
  mesh.visible = false;
  let born = -Infinity;
  return {
    mesh,
    reset() {
      born = -Infinity;
    },
    start(x: number, y: number, time: number, size: number, intensity: number) {
      born = time;
      mesh.position.set(x, y, 0);
      mesh.scale.set(size, size * 0.91, 1);
      material.uniforms.intensity.value = intensity;
    },
    draw(time: number) {
      const age = (time - born) / 2.4;
      mesh.visible = age >= 0 && age < 1;
      material.uniforms.age.value = age;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
