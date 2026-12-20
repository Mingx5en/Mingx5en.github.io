/*!
 * Interactive starry sky / 互动星空 — pixel floating island, planets, visitors & starship
 * Source: https://wd7ang.github.io/assets/js/orbit/ (WowPage by Weidong Tang, MIT License)
 * Bundled from the original ES modules into one classic script so the page works over file:// too.
 */
(function () {
  'use strict';
  const __mods = {};
  const __cache = {};
  function __require(id) {
    if (!__cache[id]) {
      const exp = {};
      __cache[id] = exp;
      __mods[id](exp, __require);
    }
    return __cache[id];
  }
function __mod_sky(__exports, __require) {
// The sky, rings, planet textures and spherical projections are cached at startup.
const TAU = Math.PI * 2;
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const lattice = Float32Array.from({ length: 65536 }, randomSource(12));
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = smooth(x - i), v = smooth(y - j);
  const a = (j & 255) << 8, b = ((j + 1) & 255) << 8;
  const l = i & 255, r = (i + 1) & 255;
  return mix(mix(lattice[a + l], lattice[a + r], u),
    mix(lattice[b + l], lattice[b + r], u), v);
}

function clouds(x, y) {
  return noise(x, y) * .5 + noise(x * 2.16, y * 2.16) * .27 +
    noise(x * 4.6, y * 4.6) * .15 + noise(x * 9, y * 9) * .08;
}

function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d');
}

function backdrop() {
  const w = 624, h = 208;
  const ctx = surface(w, h);
  const image = ctx.createImageData(w, h);
  const pixels = image.data;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p += 4) {
      const u = x / w, v = y / h;
      const mist = clouds(u * 8, v * 2.5) - .5;
      let depth = smooth(clamp(v + .26 * u - .11 + .22 * mist));
      depth *= 1.2 - .2 * depth;
      const dust = clouds(u * 47, (v + u) * 23) - .5;
      const fine = noise(x / 2, y / 2) - .5;
      // A pair of luminous filaments separated by a broken, darker dust lane.
      const d = (v + 1.06 * u - 1.025 + .066 * dust + .026 * fine) * 13;
      const band = (1 / (1 + 8 * d * d) + .52 / (1 + 6 * (d - 1) ** 2)
        + .42 / (1 + d * d)) * smooth(clamp(1 - Math.abs(u - .51) * 2.3));
      const far = (v + 1.22 * u - 1.66 + .1 * dust) * 16;
      const light = (band * 21 + 9 * u / (1 + far * far)) *
        (.9 + dust * 1.45 + fine * .66) + 9 * mist + 5 * dust + 2 * fine;
      pixels[p] = 240 - 101 * depth + light;
      pixels[p + 1] = 243 - 66 * depth + light * .87;
      pixels[p + 2] = 248 - 46 * depth + light * .63;
      pixels[p + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return ctx.canvas;
}

function glint() {
  const ctx = surface(64, 64);
  const halo = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  halo.addColorStop(0, '#fff');
  halo.addColorStop(.11, '#ffffff70');
  halo.addColorStop(.4, '#ffffff1a');
  halo.addColorStop(1, '#ffffff00');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 64, 64);
  ctx.translate(32, 32);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(TAU / 4);
    ctx.lineTo(0, -19);
    ctx.quadraticCurveTo(1, -1, 19, 0);
  }
  ctx.fill();
  return ctx.canvas;
}

function starfield(w, h) {
  const ctx = surface(w, h);
  const rand = randomSource(25);
  ctx.drawImage(backdrop(), 0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < w * h / 88; i++) {
    let u = rand(), v = rand();
    if (i % 3 === 0) {
      u = i % 9 ? .22 + u * .59 : .5 + u * .5;
      v = (i % 9 ? 1.045 - 1.06 * u : 1.66 - 1.22 * u)
        + .115 * (rand() + rand() + rand() - 1.5);
    }
    const size = .42 + Math.pow(rand(), 6) * 1.19;
    ctx.globalAlpha = .15 + .67 * rand();
    ctx.fillRect(u * w, v * h, size, size);
  }
  return ctx.canvas;
}

function spiral(arms = 3, twist = 43, tint = [255, 251, 250]) {
  const ctx = surface(512, 144);
  const image = ctx.createImageData(512, 144);
  const rand = randomSource(31 * arms);
  for (let y = 0, p = 0; y < 144; y++) {
    for (let x = 0; x < 512; x++, p += 4) {
      const u = (x - 256) / 256, v = (y - 72) / 62;
      const r = Math.sqrt(u * u + v * v);
      const dust = clouds(u * 14, v * 11) - .5;
      const phase = arms * Math.atan2(v, u) + twist * Math.log(1 + r * 2.3) + dust * 1.5;
      const arm = Math.pow(.5 + .5 * Math.sin(phase), 2);
      const core = Math.exp(-8 * r);
      const glow = core * 1.1 + smooth(clamp(1.23 - r * 1.26)) *
        (.1 + (arms === 3 ? .24 : .46) * arm + dust * .29 + .06 * rand());
      image.data[p] = mix(tint[0], 255, core);
      image.data[p + 1] = mix(tint[1], 253, core);
      image.data[p + 2] = mix(tint[2], 243, core);
      image.data[p + 3] = glow * 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 3100; i++) {
    const r = .31 + .69 * rand(), a = rand() * TAU;
    const size = .42 + rand() ** 6 * 1.99;
    ctx.globalAlpha = (.1 + rand() * .85) * (1 - r * r);
    ctx.fillRect(256 + 254 * Math.cos(a) * r, 72 + 71 * Math.sin(a) * r, size, size);
  }
  return ctx.canvas;
}

// Crossfade the ends of each latitude strip to hide the seam at the date line.
function periodic(sample, lon, frequency, y, offset = 0) {
  const x = lon * frequency + offset;
  const value = sample(x, y);
  if (lon < TAU - 1) return value;
  return mix(value, sample(x - TAU * frequency, y), smooth(lon + 1 - TAU));
}

function atlas(type, size) {
  const texture = new Uint8ClampedArray(size * 512 * 3);
  for (let y = 0, p = 0; y < size; y++) {
    const v = (y + .5) * 2 / size - 1, lat = Math.asin(v);
    for (let x = 0; x < 512; x++) {
      const lon = x * TAU / 512;
      if (type === 'saturn') {
        const eddy = periodic(clouds, lon, 5, 13 * lat);
        const stripe = lat + .15 * eddy + .01 * periodic(noise, lon, 31, 53 * lat);
        const bands = noise(32, stripe * 15) * .61 + noise(33, stripe * 57) * .31 +
          noise(10, stripe * 125) * .08;
        const tint = smooth(clamp(1.75 * bands - .33));
        texture[p++] = 249 + 13 * tint;
        texture[p++] = 209 + 34 * tint;
        texture[p++] = 187 + 54 * tint;
      } else if (type === 'ice') {
        const flow = periodic(clouds, lon, 3, lat * 3.8, lat * 2);
        const detail = periodic(clouds, lon, 7.5, lat * 9.5 + flow * 5, lat * 5 + flow * 3);
        const land = smooth(clamp((flow + detail * .6 - .74) * 10));
        const frost = smooth(clamp((detail + Math.abs(v) * .12 - .51) * 10));
        texture[p++] = mix(153 + land * 52, 234, frost);
        texture[p++] = mix(191 + land * 26, 243, frost);
        texture[p++] = mix(211 - land * 25, 251, frost);
      } else if (type === 'jade') {
        const water = periodic(clouds, lon, 4, lat * 5);
        const foam = smooth(clamp((periodic(clouds, lon, 6, lat * 13, water * 4) - .51) * 6));
        texture[p++] = mix(22 + 102 * water, 216, foam);
        texture[p++] = mix(155 + 97 * water, 250, foam);
        texture[p++] = mix(202 - 34 * water, 217, foam);
      } else if (type === 'violet' || type === 'amber') {
        const swirl = periodic(clouds, lon, 3, 8 * lat);
        const stripe = lat + .22 * swirl;
        const band = smooth(clamp(.77 * noise(81, stripe * 7) + .23 * noise(83, stripe * 21)));
        const warm = type === 'amber';
        texture[p++] = warm ? 255 : 139 + 95 * band;
        texture[p++] = warm ? 105 + 125 * band : 104 + 107 * band;
        texture[p++] = warm ? 52 + 131 * band : 224 + 32 * band;
      } else {
        const rock = (periodic(clouds, lon, 6, v * 9) - .5) * 74;
        texture[p++] = 247 + rock;
        texture[p++] = (type === 'terra' ? 209 : 244) + rock;
        texture[p++] = (type === 'terra' ? 184 : 241) + rock;
      }
    }
  }
  return texture;
}

function globe(type, size, period) {
  const ctx = surface(size, size);
  const image = ctx.createImageData(size, size);
  const data = image.data;
  const texture = atlas(type, size);
  const distant = type === 'jade' || type === 'amber' || type === 'violet';
  const shadow = type === 'jade' ? [104, 165, 177] : type === 'amber' ? [172, 134, 138]
    : type === 'violet' ? [129, 131, 185] : [131, 161, 186];
  const longitude = new Uint16Array(size * size);
  const weight = new Float32Array(size * size), shine = new Float32Array(size * size);
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i++) {
      const u = (x + .5) * 2 / size - 1, v = (y + .5) * 2 / size - 1;
      const radius = Math.sqrt(u * u + v * v);
      if (radius > 1) continue;
      const z = Math.sqrt(1 - radius * radius);
      const light = type === 'saturn' ? -.46 * u - .79 * v : -.73 * u - .61 * v;
      const sun = clamp(.42 + .56 * light - .045 * z);
      const edge = clamp(light * 2 + .2) * (1 - z) ** 5;
      longitude[i] = Math.round(Math.atan2(u, z) * 512 / TAU);
      // Cool reflected light below, warm sunlight and a narrow atmospheric rim above.
      const haze = 13 * Math.pow(clamp(v), 3);
      weight[i] = .12 + (distant ? .72 : .88) * sun;
      shine[i] = 111 * edge + 12 * sun ** 5 + haze + (distant ? 23 * sun : 0);
      data[4 * i + 3] = 255 * clamp((1 - radius) * size / 2);
    }
  }
  // Only the surface moves. Lighting and limb stay fixed as the planet spins.
  let previous;
  return time => {
    const offset = Math.floor(time * 512 / period);
    if (previous === offset) return ctx.canvas;
    previous = offset;
    for (let y = 0, i = 0; y < size; y++) {
      for (let x = 0; x < size; x++, i++) {
        const p = i * 4;
        if (!data[p + 3]) continue;
        const q = (y * 512 + ((longitude[i] - offset) & 511)) * 3;
        data[p] = mix(shadow[0], texture[q], weight[i]) + shine[i];
        data[p + 1] = mix(shadow[1], texture[q + 1], weight[i]) + shine[i];
        data[p + 2] = mix(shadow[2], texture[q + 2], weight[i]) + shine[i];
      }
    }
    ctx.putImageData(image, 0, 0);
    return ctx.canvas;
  };
}

function ringBelt() {
  const ctx = surface(660, 72);
  ctx.translate(330, 36);
  ctx.scale(150, 150);
  const rings = [
    [1.29, 1.43, .25], [1.46, 1.53, .36], [1.54, 1.72, .54],
    [1.73, 1.77, .37], [1.81, 1.88, .41], [1.9, 2.04, .29], [2.06, 2.13, .34]
  ];
  function ringHalf(front) {
    ctx.save();
    ctx.scale(1, .102);
    ctx.fillStyle = '#fff8f5';
    for (const [inner, outer, opacity] of rings) {
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      const a = front ? 0 : Math.PI;
      ctx.arc(0, 0, outer, a, a + Math.PI);
      ctx.arc(0, 0, inner, a + Math.PI, a, true);
      ctx.fill();
    }
    ctx.restore();
  }
  ringHalf(false);
  ringHalf(true);
  return ctx.canvas;
}

function meteor(ctx, glimmer, t, w, h) {
  const cycle = Math.floor((t + 6) / 10);
  const progress = ((t + 6) % 10) / 1.45;
  if (progress > 1) return;
  const rand = randomSource(31067 * cycle);
  const length = Math.min(w * .19, h * .55);
  const x = (.44 + rand() * .51) * w, y = (.08 + rand() * .37) * h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.32 - rand() * .34);
  ctx.translate(-length * progress * 2.2, 0);
  ctx.globalAlpha = .95 * Math.sin(Math.PI * progress);
  const tail = ctx.createLinearGradient(0, 0, length, 0);
  tail.addColorStop(0, 'white');
  tail.addColorStop(1, '#ffffff00');
  ctx.fillStyle = tail;
  const trail = new Path2D();
  trail.moveTo(0, -1.1);
  trail.lineTo(length, 0);
  trail.lineTo(0, 1.1);
  ctx.fill(trail);
  ctx.drawImage(glimmer, -10, -10, 20, 20);
  ctx.globalAlpha *= .16;
  ctx.scale(1, 3);
  ctx.fill(trail);
  ctx.restore();
}

// Tilt the projected orbits. Fitting each entire ellipse inside the viewport
// keeps the motion fluid at its edges, even with the moons at full extension.
function planetPositions(time, width, height, layout) {
  const { saturn, blue, terra, expanded, wide } = layout;
  const portrait = expanded && width < height * .86;
  const shortPortrait = portrait && width > height * .54;
  const narrow = !expanded && !wide && !layout.compact;
  function orbit(center, ax, ay, phase, padX, padY) {
    const x = Math.max(padX + ax, Math.min(center.x, width - padX - ax));
    const y = Math.max(padY + ay, Math.min(center.y, height - padY - ay));
    return {
      x: x + ax * Math.cos(phase),
      y: y + ay * Math.sin(phase + .76),
      r: center.r * (1 + .065 * Math.sin(phase))
    };
  }
  const spread = wide ? (width - blue.x) * .48 : width * .047;
  // Keep the small planet clear of the horizon in portrait views.
  const rings = { ...saturn }, ice = { ...blue };
  if (shortPortrait) {
    rings.x += width * .103;
    rings.r *= .68;
    ice.r *= .82;
    ice.y -= height * .036;
  } else if (expanded && !portrait) rings.x -= width * .04;
  if (narrow) {
    rings.x += width * .098;
    rings.r = Math.min(rings.r, width * .098);
    ice.y -= height * .05;
  }
  let rock;
  if (terra) {
    const path = { ...terra };
    if (shortPortrait) {
      path.x = width * .047;
      path.r *= .73;
    } else {
      path.y = Math.min(path.y, layout.earth.y - layout.horizonGap * 1.47 - height * .042 - terra.r * 1.2);
    }
    rock = orbit(path, shortPortrait ? width * .01 : spread, height * .042,
      4.4 + time * TAU / 27, path.r * 1.08, path.r * 1.08);
  }
  // Mid-distance worlds trace smaller ellipses through the open sky. Move
  // their paths up and to the right where a portrait globe fills the horizon.
  const scale = Math.min(width * .82, height);
  function world(type, x, y, radius, period, phase) {
    const r = scale * radius;
    const pos = orbit({ x: width * x, y: height * y, r }, scale * .041, scale * .032,
      time * TAU / period + phase, r * 1.8, r * 1.4);
    return { ...pos, type };
  }
  let distant;
  if (portrait) {
    distant = [
      world('jade', .74, .158, .061, 59, .36),
      world('amber', shortPortrait ? .47 : .103, shortPortrait ? .08 : .347, .04, 41, 3.7),
      world('violet', .88, shortPortrait ? .654 : .71, .054, 54, 1.7)
    ];
  } else if (layout.compact && !expanded) {
    distant = [
      world('jade', .48, .2, .047, 59, .36),
      world('amber', .44, .43, .028, 41, 3.7),
      world('violet', .632, .618, .039, 54, 1.7)
    ];
  } else {
    distant = [
      world('jade', narrow ? .35 : .392, expanded ? .143 : .192, .041, 59, .36),
      world('amber', narrow ? .842 : .633, narrow ? .21 : .856, .033, 41, 3.7),
      world('violet', narrow ? .546 : .926, narrow ? .787 : .862, .048, 54, 1.7)
    ];
  }
  return {
    distant,
    saturn: orbit(rings, width * (portrait ? .051 : .077), height * (portrait || narrow ? .04 : .061),
      1.96 + time * TAU / 49, rings.r * 2.53, rings.r * 1.78),
    blue: orbit(ice, spread, height * (portrait ? .046 : .056),
      5.73 + time * TAU / 36, ice.r * 2.14, ice.r * 1.49),
    terra: rock
  };
}

// Projected semiaxes and moon radii in planet radii, plane tilt, period and phase.
const saturnMoons = [
  [2.29, .68, .15, -.47, 19.8, -.07],
  [2.18, 1.1, .20, -.26, 17.9, 3.27],
  [1.92, .5, .09, .89, 14.6, 4.02]
];
const iceMoons = [
  [1.84, .97, .19, .36, 16.3, -.2],
  [1.58, .54, .14, -.33, 12.8, 3.6]
];

function createSky() {
  const stars = starfield(1920, 690);
  const galaxy = spiral(), glimmer = glint();
  const mist = spiral(2, -11, [164, 181, 243]), blush = spiral(4, 19, [255, 215, 200]);
  const belt = ringBelt(), saturn = globe('saturn', 240, 34), ice = globe('ice', 192, 28);
  const moon = globe('moon', 64, Infinity)(0), terra = globe('terra', 76, 20);
  const far = { jade: globe('jade', 96, 39), amber: globe('amber', 80, 29), violet: globe('violet', 104, 33) };
  const rand = randomSource(42);
  const twinkles = Array.from({ length: 116 }, () =>
    [rand(), rand(), 5 + rand() ** 2 * 10, rand() * TAU, .5 + rand() * 1.5]);

  return function drawSky(ctx, time, width, height, layout) {
    const { compact, galaxy: g } = layout;
    const planets = planetPositions(time, width, height, layout);
    ctx.save();
    ctx.imageSmoothingQuality = 'medium';
    // Crop a central portion of the dust band on portrait displays.
    const span = Math.min(stars.width, Math.max(768, stars.height * width / height));
    ctx.drawImage(stars, (stars.width - span) * .54, 0, span, stars.height, 0, 0, width, height);

    function nebula(x, y, r, angle, opacity, sprite = galaxy, aspect = .28) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = opacity;
      ctx.drawImage(sprite, -r, -aspect * r, 2 * r, aspect * 2 * r);
      ctx.restore();
    }
    nebula(g.x, g.y, g.r, -.4, .94);
    const scale = Math.min(height, width * .78);
    nebula(width * .396, height * .287, scale * .067, -.43, .66);
    nebula(width * .535, height * .716, scale * .077, .54, .72);
    if (!compact) nebula(width * .918, height * .54, scale * .083, -.49, .78);
    nebula(width * .13, height * .105, scale * .111, -.46, .79, mist, .54);
    nebula(width * .595, height * .195, scale * .077, .47, .84, blush, .42);
    nebula(width * .762, height * .911, scale * .122, -.31, .71, blush, .34);
    nebula(width * .93, height * .359, scale * .076, .8, .91, mist, .63);
    nebula(width * .305, height * .524, scale * .096, -.56, .74, blush, .33);
    nebula(width * .741, height * .588, scale * .051, -.69, .75);
    for (const [x, y, size, phase, speed] of twinkles) {
      const d = size * Math.min(1, height / 470);
      ctx.globalAlpha = .54 + .44 * Math.sin(speed * time + phase);
      ctx.drawImage(glimmer, x * width - d / 2, y * height - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
    meteor(ctx, glimmer, time, width, height);

    function ball(image, x, y, r) {
      ctx.drawImage(image, x - r, y - r, 2 * r, 2 * r);
    }
    for (const { x, y, r, type } of planets.distant) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(type === 'violet' ? .47 : -.22);
      const disk = far[type](time);
      if (type === 'violet') {
        // Split the silver ring at the limb to show its depth.
        for (const front of [false, true]) {
          if (front) ball(disk, 0, 0, r);
          const start = front ? 0 : Math.PI;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.64, r * .36, 0, start, start + Math.PI);
          ctx.strokeStyle = '#f7efffb9';
          ctx.lineWidth = Math.max(1, r * .093);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.48, r * .325, 0, start, start + Math.PI);
          ctx.strokeStyle = '#efe3ff95';
          ctx.lineWidth = Math.max(.7, r * .04);
          ctx.stroke();
        }
      } else ball(disk, 0, 0, r);
      ctx.restore();
    }
    if (planets.terra) {
      const { x, y, r } = planets.terra;
      ctx.globalAlpha = .65;
      ball(terra(time), x, y, r);
      ctx.globalAlpha = 1;
    }

    function system(planet, ringed) {
      const { x, y, r } = planet;
      const tilt = ringed ? -.32 + .065 * Math.sin(time * .16) : .18;
      ctx.save();
      ctx.translate(x, y);
      function satellites(front) {
        for (const [a, b, size, plane, period, start] of ringed ? saturnMoons : iceMoons) {
          const phase = start + time * TAU / period;
          const depth = Math.sin(phase);
          if ((depth > 0) !== front) continue;
          const dx = a * r * Math.cos(phase), dy = b * r * depth;
          const mx = dx * Math.cos(plane) - dy * Math.sin(plane);
          const my = dx * Math.sin(plane) + dy * Math.cos(plane);
          const radius = size * r * (1 + .16 * depth);
          if (front && Math.hypot(mx, my) < r + radius * 2) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, TAU);
            ctx.clip();
            ctx.fillStyle = '#4759773d';
            ctx.beginPath();
            ctx.arc(mx + radius * .74, my + radius * .58, radius * .86, 0, TAU);
            ctx.fill();
            ctx.restore();
          }
          ball(moon, mx, my, radius);
        }
      }
      satellites(false);
      ctx.save();
      ctx.rotate(tilt);
      // Draw the far half behind the disk, then its equator and the near half.
      if (ringed) ctx.drawImage(belt, 0, 0, 660, 36, -2.2 * r, -.24 * r, 4.4 * r, .24 * r);
      ball(ringed ? saturn(time) : ice(time), 0, 0, r);
      if (ringed) ctx.drawImage(belt, 0, 36, 660, 36, -2.2 * r, 0, 4.4 * r, .24 * r);
      ctx.restore();
      satellites(true);
      ctx.restore();
    }
    system(planets.saturn, true);
    system(planets.blue, false);
    ctx.restore();
  };
}
__exports.planetPositions = planetPositions;
__exports.createSky = createSky;
}

function __mod_animals(__exports, __require) {
// Block palettes are ordered front, left, top.
const ink = ['#273044', '#171b2c', '#485168'];
const white = ['#fff9ec', '#b6c4d3', '#ffffff'];
const brown = ['#904420', '#542e29', '#c87530'];
const gold = ['#ffbd49', '#d6822d', '#ffe282'];
const cream = ['#ffe1a4', '#da9755', '#fff1c2'];
const { sin, cos } = Math;

function rect(c, color, x, y, w, h = w) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function block(c, [front, side, top], x, y, w, h, d) {
  c.save();
  c.translate(x, y);
  // Shear the left face, then project depth along that same sloping edge.
  c.transform(1, .23, 0, 1, 0, 0);
  rect(c, side, -d, 0, d + .1, h);
  c.transform(1, -.23, -1, 0, 0, 0);
  rect(c, top, 0, 0, w, d);
  c.restore();
  rect(c, front, x, y, w, h);
}

function pivot(c, x, y, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
}

function legs(c, coat, span, length, width, hoof = ink) {
  for (const x of [-span, span]) {
    block(c, [coat[1], coat[1], coat[0]], x - width, -length, width, length - .7, 1);
    block(c, coat, x + .2, -length, width, length, .8);
    block(c, hoof, x, -1.4, width + .5, 1.4, .8);
  }
}

function tail(c, t, x, y, coat, tuft) {
  pivot(c, x, y, .2 + .2 * sin(t * 3) + .34 * Math.max(0, sin(t * 1.2)) ** 8);
  block(c, coat, -.3, 0, 1, 5, .6);
  block(c, tuft, -.6, 4.5, 1.6, 2.5, .7);
  c.restore();
}

function giraffe(c, t) {
  tail(c, t, -6, -15, gold, brown);
  legs(c, cream, 4, 12, 1.6, brown);
  for (const x of [-4, 4]) rect(c, gold[1], x + .2, -10, 1.6, 2);
  block(c, gold, -4.5, -16, 11, 6, 2.4);
  for (const [x, y] of [[-4, -15], [-1, -13], [2, -15.8], [3.7, -12.8]]) {
    rect(c, brown[0], x, y, 2.3, 2.2);
  }
  pivot(c, 4.6, -14.5, .15 + .06 * sin(t * 1.4));
  block(c, brown, -1.7, -11, 1.5, 11, .8);
  block(c, gold, -.5, -11, 3, 11, 1);
  for (let i = 0; i < 3; i++) rect(c, brown[0], (i % 2) - .5, -9 + i * 3.4, 1.8, 2);
  pivot(c, 1, -10, -.17 + .33 * Math.max(0, sin(t * 1.3)) ** 4);
  for (const x of [-1.5, 1.3]) {
    block(c, brown, x, -5.1, 1.2, 2.7, .5);
    block(c, gold, x * 2, -3.4, 2.3, 1.6, .6);
  }
  block(c, gold, -1.2, -3, 5.3, 5, 1.5);
  rect(c, ink[1], .4, -1.8, 1.5);
  block(c, cream, 2.3, -.1, 4, 2.7, 1);
  rect(c, brown[0], 5, .5, .9);
  c.restore();
  c.restore();
}

function elephant(c, t) {
  const gray = ['#909fbc', '#586986', '#c0cde1'];
  const ear = ['#7886aa', '#526282', '#a9bad5'];
  tail(c, t, -10, -15, gray, ink);
  legs(c, gray, 5.5, 8, 3.4, gray);
  for (const x of [-5.5, 5.5]) rect(c, '#d1d6e0', x + .5, -1.1, 2.7, 1.1);
  block(c, gray, -6, -16.5, 14, 11, 4.5);
  pivot(c, 7, -13, .04 * sin(t * 1.9));
  block(c, gray, 1, -5, 7, 9, 3);
  rect(c, ink[1], 4.6, -.7, 1.6);
  pivot(c, 2.6, -2, .04 + .16 * Math.max(0, sin(t * 2)) ** 4);
  block(c, ear, -6, -3.4, 7, 9.5, 1.6);
  rect(c, '#a49ab1', -4.6, -1.9, 4, 6);
  c.restore();
  pivot(c, 6.9, 2, -.13 + .17 * sin(t * 1.8));
  block(c, gray, -.9, 0, 2.8, 5.6, .9);
  c.translate(.4, 5);
  c.rotate(-.35 - .7 * Math.max(0, cos(t * 1.8)));
  block(c, gray, -.8, -.5, 2.2, 4.1, .8);
  block(c, gray, .6, 1.7, 2.3, 1.9, .6);
  c.restore();
  block(c, white, 3.4, 3, 1.8, 2.8, .7);
  rect(c, white[0], 4, 4.1, 3.5, 1.7);
  c.restore();
}

function zebra(c, t) {
  tail(c, t, -8, -13, ink, ink);
  legs(c, white, 4.2, 8.5, 1.7);
  block(c, white, -5.5, -14, 12, 7.5, 3);
  for (let i = 0; i < 4; i++) {
    rect(c, ink[0], -5.5 + i * 3.3, -14, 1.6, 7.5 - i % 2 * 2);
  }
  pivot(c, 4.4, -11, .32 + 1.84 * Math.max(0, sin(t * .98)) ** 4);
  block(c, ink, -2.7, -7.8, 2.4, 8.4, 1);
  block(c, white, -.5, -7, 4, 9, 1.6);
  for (const y of [-4.5, -1]) rect(c, ink[0], -.5, y, 4, 1.5);
  for (const x of [-.7, 2.6]) block(c, ink, x, -10.7, 1.5, 3, .5);
  block(c, white, .3, -8.3, 5, 5, 1.7);
  rect(c, ink[1], 2, -7, 1.5);
  block(c, ink, 4.1, -6.2, 3.5, 3.6, 1.3);
  c.restore();
}

function panda(c, t) {
  legs(c, ink, 4, 7, 3);
  block(c, ink, -5.5, -13, 13, 8.7, 3.4);
  block(c, white, -4.5, -13.3, 7.5, 9, 3.6);
  block(c, white, -8, -8.7, 2, 2.4, 1.5);
  pivot(c, 6, -10, .06 * sin(1.8 * t) + .22 * Math.max(0, cos(t * 1.1)) ** 6);
  for (const x of [-5, 3.3]) block(c, ink, x, -8, 3.6, 3.7, 1.2);
  block(c, white, -3.2, -5.5, 10, 9, 2.7);
  for (const x of [-2.5, 3.8]) {
    rect(c, ink[0], x, -2.9, 2.6, 3.4);
    rect(c, '#ffffff', x + 1.1, -2.4, .9);
  }
  block(c, white, .5, -.1, 3.7, 3, .9);
  rect(c, ink[1], 1.4, .1, 2, 1.4);
  c.restore();
}

function camel(c, t) {
  const sand = ['#dc914c', '#9d5732', '#ffc476'];
  tail(c, t, -9.5, -13, sand, brown);
  legs(c, sand, 5.3, 10, 1.9, brown);
  block(c, sand, -6.5, -14, 14, 6.2, 3.5);
  for (const x of [-6, 1.6]) {
    block(c, sand, x, -16.8, 5, 3, 1.7);
    block(c, sand, x + 1, -18.7, 3, 2.2, 1.2);
  }
  rect(c, '#bd703c', -6.5, -9.4, 14, 1.6);
  pivot(c, 7, -11, .28 + .09 * sin(1.1 * t));
  block(c, sand, -.5, -8.8, 4, 10.5, 1.5);
  pivot(c, 1, -8.4, -.28 + .14 * sin(2.2 * t));
  block(c, brown, -.9, -3.7, 1.5, 2.4, .7);
  block(c, sand, -.4, -2.4, 5, 4.6, 1.6);
  rect(c, ink[1], 1.5, -1.3, 1.5);
  block(c, cream, 3.6, -.1, 4.1, 2.7, 1);
  rect(c, brown[1], 6.2, .3, 1);
  c.restore();
  c.restore();
}

function penguin(c, t) {
  const orange = ['#ffac35', '#ca5527', '#ffda69'];
  for (const x of [-3, 1.6]) block(c, orange, x, -1.6, 4.5, 1.6, 1.2);
  pivot(c, 0, -1.3, .05 * sin(t * 2.1));
  block(c, ink, -2.5, -11, 7.4, 11, 2.8);
  rect(c, white[0], -1.8, -9.5, 6.4, 9);
  pivot(c, -3.6, -9.4, .31 + .76 * Math.max(0, sin(t * 2.6)) ** 6);
  block(c, ink, -.5, -.5, 2.6, 7.5, 1);
  c.restore();
  pivot(c, 1, -10, -.22 * Math.max(0, sin(t * 1.4)) ** 4);
  block(c, ink, -3.6, -6, 7.6, 7.5, 2.3);
  rect(c, white[0], -2, -3.7, 6, 5);
  rect(c, ink[1], -.5, -3.1, 1.6);
  block(c, orange, 3.2, -1.6, 3.6, 2.2, 1);
  c.restore();
  c.restore();
}

function sheep(c, t) {
  const wool = ['#fff5df', '#c9bfb2', '#fffff6'];
  const face = ['#675052', '#362b3a', '#937466'];
  legs(c, face, 4, 6, 1.8);
  block(c, wool, -5.5, -13, 12.5, 8, 3);
  block(c, wool, -4, -14.7, 9, 2.5, 2.3);
  block(c, wool, -4.5, -7, 10.5, 3.6, 2);
  block(c, wool, -7, -9.5, 2.4, 3.5, 2.9);
  const graze = Math.max(0, cos(t * 1.2)) ** 4;
  pivot(c, 6.2, -9 + graze * 2.3, .06 * sin(t * 3) + 1.03 * graze);
  block(c, face, -.4, -3.4, 6, 7, 2.3);
  block(c, face, -3.4, -3.1, 3.6, 2.4, 1.3);
  block(c, wool, -1, -5.5, 7.1, 3.3, 2.3);
  rect(c, white[0], 1, -1.8, 2);
  rect(c, ink[1], 2, -1.8, 1.3, 2);
  rect(c, '#e9a18b', 3, 1.3, 2.6, 1.6);
  c.restore();
}

function whale(c, t) {
  const blue = ['#4166a4', '#243e74', '#779edd'];
  const splash = '#c5f5ff';
  const bob = .5 * sin(t * 2.2);
  pivot(c, -6, -3, .34 + .14 * cos(t * 2.2));
  block(c, blue, -8, -1.8, 9, 4.3, 1.4);
  block(c, blue, -8.5, -5, 4, 4.5, 1);
  block(c, blue, -11, -7, 4, 3.5, 1);
  block(c, blue, -5.4, -7.5, 3.7, 3.5, 1);
  c.restore();
  block(c, blue, -4, -10.5 + bob, 17, 10.5 - bob, 4);
  block(c, blue, -1.5, -12 + bob, 13, 2.1, 3);
  rect(c, '#acdaf3', 2, -2.8 + bob, 11, 2.8 - bob);
  rect(c, '#254376', 10, -3.5 + bob, 3, .8);
  rect(c, ink[1], 8, -6.4 + bob, 1.9);
  rect(c, white[0], 9, -6.3 + bob, .75);
  pivot(c, .7, -5 + bob, -.28 + .15 * sin(t * 2.2));
  block(c, ['#31518a', blue[1], blue[2]], -4, 0, 5, 3, 1.6);
  c.restore();
  rect(c, splash, -9 + bob, -.8, 22, 1);
  rect(c, '#68d5f0', -5 - bob, .5, 10, .7);
  for (let i = 0; i < 24; i++) {
    const age = t % 5.2 - .037 * i;
    if (age < 0 || age > 1) continue;
    const x = 3 + (i % 2 ? 1 : -1) * age * age * (6 + i % 4);
    const y = -12 + bob - (32 + i % 9) * age * (1 - age);
    rect(c, i % 3 ? '#ffffff' : '#72d9ff', x, y, 1.8 - age);
  }
}

const animals = {
  giraffe: [giraffe, 30, 8], elephant: [elephant, 19, 11], zebra: [zebra, 21, 9],
  panda: [panda, 18.5, 10], camel: [camel, 22, 10], penguin: [penguin, 18, 6],
  sheep: [sheep, 15, 9], whale: [whale, 13, 14],
};

// The origin is between the feet, or at the waterline for the whale.
function drawAnimal(ctx, species, time, height) {
  const [draw, size, radius] = animals[species];
  ctx.save();
  ctx.scale(height / size, height / size);
  ctx.fillStyle = 'rgba(23,47,62,.26)';
  ctx.beginPath();
  ctx.ellipse(-.6, 0, radius, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  draw(ctx, time);
  ctx.restore();
}
__exports.drawAnimal = drawAnimal;
}

function __mod_people(__exports, __require) {
// Dance clockwise, facing the center of the meadow.
const lapSeconds = 27;
const { sin, cos, PI } = Math;

// Palette order: front, shaded edge, sunlit edge.
const cream = ['#fff5d7', '#b78679', '#ffffff'];
const blue = ['#2873ce', '#293e89', '#6ad7ff'];
const gold = ['#ffb522', '#c2621c', '#fff087'];
const red = ['#e6364d', '#951d46', '#ff8872'];
const jade = ['#04ae9d', '#136073', '#6defcd'];
const violet = ['#9353cd', '#582770', '#dba1ff'];
const dark = ['#392c42', '#241e32', '#60425a'];
const copper = ['#b44827', '#692638', '#f8893d'];
const flax = ['#f4ac3c', '#aa5027', '#ffe679'];
const boots = ['#48334a', '#271e37', '#81545c'];
const dancers = [
  { skin: ['#ffcead', '#cb7665', '#ffe9ce'], coat: blue, hair: copper, style: 'flowers' },
  { skin: ['#955335', '#5e3030', '#d88b59'], coat: gold, hair: dark, style: 'curls' },
  { skin: ['#ffd095', '#cb7453', '#ffe3b8'], coat: red, hair: dark, style: 'buns' },
  { skin: ['#ae603c', '#753a35', '#e89457'], coat: jade, hair: blue, style: 'turban' },
  { skin: ['#e1a06a', '#995037', '#ffc38b'], coat: violet, hair: violet, style: 'scarf' },
  { skin: ['#fbc399', '#c46b53', '#ffe7bd'], coat: blue, hair: flax, style: 'braid' },
  { skin: ['#bc7149', '#884338', '#fba45c'], coat: red, hair: dark, style: 'weave' },
  { skin: ['#804332', '#542732', '#bf7146'], coat: jade, hair: dark, style: 'puff' },
  { skin: ['#f4af79', '#ad5f46', '#ffd295'], coat: cream, hair: dark, style: 'sash' }
];

function rect(c, color, x, y, w, h = w) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function block(c, [face, shade, light], x, y, w, h) {
  rect(c, shade, x, y, w, h);
  rect(c, face, x + 1, y, w - 1, h - 1);
  rect(c, light, x + 1, y, w - 1, 1);
}

function flower(c, x, y) {
  rect(c, cream[0], x - 2, y - 1, 5, 2);
  rect(c, cream[0], x - 1, y - 2, 2, 4);
  rect(c, gold[0], x - .6, y - .8, 1.7);
}

// Project the face across the head as it turns. The same hair and headwear
// stay visible from both sides, including when the face is out of view.
function head(c, p) {
  const { skin, hair, style, front, turn, beat, blink } = p;
  const yaw = Math.atan2(turn, front);
  const offset = 3.9 * yaw + .16 * yaw ** 3;
  c.save();
  c.rotate(.065 * sin(beat) + .08 * turn);
  block(c, hair, -6, -12, 12, 12);
  block(c, hair, -5, -13, 10, 2);
  if (style === 'flowers' || style === 'scarf') {
    block(c, hair, -6.5, -10, 13, 12);
  }
  if (style === 'braid' && front < .7) {
    c.save();
    c.scale(1, Math.min(1, .7 - front));
    const tail = 5.2 * turn;
    for (let i = 0; i < 4; i++) block(c, flax, tail + i % 2 - 2.5, i * 2 - 1, 4, 3);
    block(c, red, tail - 3.5, -2, 7, 3);
    c.restore();
  }

  const left = Math.max(-6, offset - 5.6);
  const right = Math.min(6, offset + 5.6);
  if (right > left) {
    // Clip the eyes, fringe and smile at the cheek, so the profile changes
    // continuously from two visible eyes to one and then to the back.
    c.save();
    c.beginPath();
    c.rect(left, -10, right - left, 10);
    c.clip();
    block(c, skin, left, -9, Math.max(1, right - left), 9);
    c.translate(offset, 0);
    for (const eye of [-3, 3]) {
      if (!blink) rect(c, '#fff6e3', eye - 1.2, -6.3, 2.4, 2.25);
      rect(c, '#201d33', eye - .9 + .3 * turn, blink ? -5 : -6.3, 1.8, blink ? .8 : 2.3);
      rect(c, '#f4555473', eye - 1.2, -3.6, 2.4, 1.2);
    }
    rect(c, '#62233a', -1.3, -2.9, 2.6, 1.2);
    for (const x of [-2, 1.1]) rect(c, '#62233a', x, -3.5, .9, 1);
    if (style === 'buns' || style === 'weave') {
      rect(c, hair[0], -5, -10, 10, 2);
      rect(c, hair[0], 1, -9, 1.5, 2);
    } else if (style === 'braid' || style === 'flowers') {
      rect(c, hair[0], -5, -9, 4, 2);
      rect(c, hair[0], -2, -9, 3, 1);
    }
    c.restore();
    if (style !== 'scarf') {
      const ear = Math.min(2, right - left);
      if (left > -6) rect(c, skin[0], left - ear / 2, -5, ear, 2.5);
      if (right < 6) rect(c, skin[0], right - ear / 2, -5, ear, 2.5);
    }
  }

  if (style === 'flowers') {
    rect(c, jade[0], -6, -11, 12, 1.6);
    flower(c, -3, -10);
    flower(c, 2, -11);
  } else if (style === 'curls') {
    for (const [x, y] of [[-7, -11], [-5, -14], [0, -14], [3, -12], [-2, -12]]) block(c, dark, x, y, 5, 5);
  } else if (style === 'buns') {
    for (const sign of [-1, 1]) {
      const x = sign * (3 + 3 * Math.abs(front)) - 1.5 * turn;
      block(c, dark, x - 2.5, -15, 5, 5);
      rect(c, red[0], x - 2, -11, 4, 2);
      rect(c, gold[0], x + sign - 1, -10, 1.6, 3);
    }
  } else if (style === 'turban') {
    block(c, blue, -5, -15, 10, 4);
    block(c, blue, -7, -13, 14, 5);
    rect(c, blue[2], -5, -11, 5, 1);
    if (front > 0) rect(c, gold[0], 6 * turn - front, -11, 2 * front, 3);
  } else if (style === 'scarf') {
    block(c, violet, -5, -13, 10, 4);
    rect(c, gold[2], -6, -10, 12, 1);
    for (const x of [left, right]) {
      if (Math.abs(x) < 6) rect(c, gold[2], x - .5, -10, 1, 10);
    }
  } else if (style === 'puff') {
    block(c, hair, -5, -17, 9, 5);
    block(c, hair, -7, -16, 4, 4);
    block(c, hair, 1, -16, 5, 4);
    rect(c, gold[0], -6, -11, 12, 2);
    flower(c, 4, -10);
  } else if (style === 'sash') {
    block(c, dark, -4, -13, 10, 4);
    rect(c, red[0], -6, -10, 12, 1.5);
  }
  c.restore();
}

function dancer(c, p) {
  const { x, y, coat, style, sway, lift, beat, front, turn } = p;
  for (const hand of p.hands) {
    if (hand.depth <= y) arm(c, p, hand);
  }
  c.save();
  c.translate(x, y);
  // Alternate the leading foot. As the path bends, a sideways step becomes
  // a step in depth, and the foot nearer the viewer is painted last.
  for (const sign of turn > 0 ? [1, -1] : [-1, 1]) {
    const up = Math.max(0, sign * cos(beat)) * 1.9;
    const reach = sign * (3.2 + 1.55 * sin(beat));
    const leg = reach * front + up * turn * 1.35 - 1.6;
    const sole = -reach * turn * .48 - up;
    block(c, dark, leg, -7, 3.3, 6 + sole);
    block(c, boots, leg - .65 + .7 * turn, sole - 2.6, 4.6, 2.6);
  }
  c.translate(sway, -lift);
  c.scale(.84 + .16 * Math.abs(front), 1);
  block(c, coat, -4.6, -13, 9.2, 9.7);
  if (['flowers', 'buns', 'scarf', 'braid', 'puff'].includes(style)) block(c, coat, -6, -7, 12, 4);
  if (style === 'weave' || style === 'sash') {
    rect(c, style === 'sash' ? red[0] : gold[0], -5, -10, 10, 2.8);
    for (let i = 0; i < 5; i++) rect(c, cream[0], -5 + i * 2, -10.6 + i % 2 * 2, 2);
    if (style === 'weave') rect(c, '#772743', -4.6, -5.7, 9.2, 1.5);
  } else {
    rect(c, style === 'curls' ? jade[1] : gold[2], -4.7, -6, 9.4, 1.1);
    rect(c, style === 'curls' ? red[0] : cream[0], -2, -13, 4, 2);
    if (style === 'buns' || style === 'turban') {
      for (const y of [-10, -8]) rect(c, gold[2], 0, y, 2.4, 1);
    }
  }
  c.restore();
  for (const hand of p.hands) {
    if (hand.depth > y) arm(c, p, hand);
  }
  c.save();
  c.translate(x + sway, y - lift - 12.6);
  head(c, p);
  c.restore();
}

// Ease through the broad arcs and round the ends faster. This compensates
// for the shallow projection so heads stay clear of each other at the sides.
function ringAt(slot) {
  const phase = slot * 2 * PI / dancers.length;
  const angle = phase - .27 * sin(2 * phase) + .085 * sin(4 * phase) - .035 * sin(6 * phase);
  const front = cos(angle), turn = -sin(angle);
  return { x: -52 * turn, y: 5.5 - 15.5 * front, front, turn };
}

// Paint each sleeve on its own side of the body, with both partners
// reaching the same point. At the ends one sleeve crosses the chest.
function arm(c, p, hand) {
  const dx = hand.x - p.x - p.sway;
  const x = p.x + p.sway + Math.max(-3, Math.min(3, dx * .6));
  const y = p.y - 11 - p.lift;
  const length = Math.hypot(hand.x - x, hand.y - y);
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(hand.y - y, hand.x - x));
  block(c, p.skin, 0, -1.5, length + .4, 3.1);
  block(c, p.coat, -1, -2, length * .63 + 1, 4.3);
  rect(c, cream[0], length * .63 - 1, -1.9, 1, 3.6);
  block(c, p.skin, length - 2, -1.8, 2.7, 3.6);
  c.restore();
}

function heart(c, beat) {
  c.save();
  c.translate(0, -47 - 1.2 * sin(beat));
  for (const x of [-4, 1]) rect(c, '#ff5964', x, -4, 3, 2);
  rect(c, '#ff3654', -5, -3, 10, 3);
  for (let w = 4; w > 0; w--) {
    rect(c, '#be2150', -w, 4 - w, w * 2, 1.1);
    rect(c, '#fa304c', 1 - w, 4 - w, 2 * w - 1, 1.1);
  }
  rect(c, '#ffefcb', -3.6, -2.8, 1.6);
  c.restore();
}

function drawCircle(c, time, unit) {
  c.save();
  c.scale(unit, unit);
  // Start with the flower crown and twin buns on the far side.
  const start = (time % lapSeconds) / lapSeconds * dancers.length - 1.5;
  const rhythm = 2 * PI * time / 1.5;
  const group = dancers.map((p, i) => {
    const pose = ringAt(start + i);
    const beat = rhythm + .18 * sin(i * 2);
    const blink = pose.front < .97 && (time + 1.37 * i + .5) % 4.1 < .14;
    const sway = .72 * sin(beat) * pose.front;
    const lift = .72 * cos(beat * 2);
    c.fillStyle = '#33583f59';
    c.beginPath();
    c.ellipse(pose.x, pose.y, 7.2, 1.65, 0, 0, PI * 2);
    c.fill();
    return { ...p, ...pose, beat, blink, sway, lift, hands: [] };
  });
  // Connect neighbors in their permanent circle order before sorting by depth.
  group.forEach((p, i) => {
    const next = group[(i + 1) % group.length];
    const x = ringAt(start + i + .5).x + (p.sway + next.sway) / 2;
    const depth = (p.y + next.y) / 2;
    const hand = { x, depth, y: depth - 12 - 3.1 * cos(rhythm + x * .02) };
    p.hands.push(hand);
    next.hands.push(hand);
  });
  group.sort((a, b) => a.y - b.y);
  for (const p of group) dancer(c, p);
  heart(c, rhythm);
  c.restore();
}
__exports.drawCircle = drawCircle;
}

function __mod_transport(__exports, __require) {
// Small craft in local coordinates. The origin of each boat is on the waterline.
function polygon(ctx, color, ...xy) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

const ink = '#254663';
const red = '#db4433';
const sun = '#ffd060';
const white = '#fffef2';

function drawBoat(ctx, type, time, size) {
  const s = size / 22;
  ctx.save();
  ctx.scale(s, s);
  // Offset the ripples from the hull so the wave crests trail the stern.
  for (let i = 0; i < 9; i++) {
    const p = (i / 9 + time * .48) % 1;
    const side = i % 2 ? 1 : -1;
    rect(ctx, '#defaffbd', 7 - p * 28, side * (1.1 + p * 3.2), 4.5 * (1 - p), .76);
  }
  ctx.translate(0, Math.sin(time * 2.7) * .48);
  ctx.rotate(Math.sin(time * 2) * .055);
  if (type === 'sail') {
    rect(ctx, ink, -1, -21, .85, 18);
    polygon(ctx, white, -2, -20, -2, -6, -10, -6);
    polygon(ctx, '#d7e9fa', -2, -20, -2, -6, -4, -6);
    polygon(ctx, '#fff9d9', .5, -17.5, 9.5, -6, .5, -6);
    polygon(ctx, '#fc9353', .5, -11, 5.6, -11, 7.2, -9, .5, -9);
    polygon(ctx, red, -1, -21, -7, -20 + .55 * Math.sin(time * 5), -1, -18);
  } else {
    rect(ctx, ink, -7, -11, 3, 3);
    rect(ctx, red, -7, -10.5, 3, 2);
    rect(ctx, white, -8, -8, 13, 5);
    rect(ctx, '#b3d4e2', -8, -8, 2, 5);
    rect(ctx, white, -2, -11, 6, 3);
    rect(ctx, ink, -3, -12, 8, 1.5);
    for (let i = 0; i < 4; i++) rect(ctx, '#306487', -5 + i * 2.5, -7, 1.6, 1.7);
    rect(ctx, '#4ea0c2', .4, -10.5, 3.4, 2);
    for (let j = 0; j < 3; j++) {
      const p = (time * .6 + j / 3) % 1;
      rect(ctx, '#fafdffc9', -6 - 5 * p, -12 - p * 6, 2 - p, 2 - p);
    }
  }
  polygon(ctx, ink, -11, -4.5, 11, -4.5, 7, 0, -9, 0);
  polygon(ctx, type === 'sail' ? red : '#fcac4b', -9, -2, 8.8, -2, 7, 0, -9, 0);
  rect(ctx, white, -11, -5, 22, .9);
  rect(ctx, '#e2f6ffca', -10, -.1, 18, .7);
  ctx.restore();
}

// Sampling the same path ahead of time keeps the pilot clear of visitors.
function flightAt(time, extent, depth, horizonGap) {
  const phase = (.32 + time / 30) % 1;
  const u = 1.18 - phase * 1.93;
  const altitude = Math.max(depth * .34, horizonGap * 1.55 + Math.min(62, extent * .085));
  const rise = altitude + depth * .32;
  const y = t => rise * Math.max(t, 0) ** 2 - altitude;
  const size = Math.min(112, Math.max(40, extent * .135));
  return { phase, u, rise, size, y };
}

function drawFlight(ctx, time, extent, depth, horizonGap) {
  const { phase, u, rise, size, y } = flightAt(time, extent, depth, horizonGap);
  ctx.save();
  ctx.globalAlpha = Math.min(1, phase * 12, (1 - phase) * 12);
  // The trail is sampled from the preceding flight path, not rotated with the plane.
  for (let i = 0; i < 22; i++) {
    const f = i / 22;
    const t = u + (.5 + 1.95 * f) * size / extent;
    const w = size * (.018 + .032 * f);
    const drift = Math.sin(40 * t + time) * f * 3;
    rect(ctx, 'rgba(255,255,255,' + (.83 * (1 - f)) + ')', t * extent, y(t) + drift, size * .075, w);
  }
  ctx.translate(u * extent, y(u));
  ctx.rotate(Math.atan2(2 * rise * Math.max(0, u), extent) + .025 * Math.sin(time * 1.8));
  ctx.scale(size / 36, size / 36);
  // Far wing, tail, windows, sunlit fuselage and near wing, in depth order.
  polygon(ctx, '#c13a2b', -6, -1, 2, -12, 7, -12, 3, -1);
  polygon(ctx, '#f3533f', 9, -2, 13, -9, 17, -9, 16, -1);
  rect(ctx, sun, 13, -8, 4, 1.2);
  polygon(ctx, red, 9, -.8, 18, -.8, 16, 1.8, 10, 2);
  polygon(ctx, '#a73532', -13, 2, 15, -.5, 12, 2, -7, 5, -13, 4);
  polygon(ctx, '#ff5644', -14, -3, -4, -4, 15, -2, 13, 1, -7, 3.6, -14, 2);
  polygon(ctx, white, -14, -.9, 14, -1.3, 12, .4, -14, .7);
  polygon(ctx, ink, -11, -3, -8, -7, -2, -7, 1, -3);
  polygon(ctx, '#8cdcf0', -9.5, -3.5, -7.6, -6, -5.4, -6, -5.4, -3.5);
  rect(ctx, '#68b1d1', -4.3, -6, 2.4, 2.5);
  rect(ctx, sun, -14, -3, 3, 6);
  polygon(ctx, '#b53331', -5, 2, 4, 11, 10, 11, 3, 1);
  polygon(ctx, '#ff6651', -6, 1, 4, 9.5, 10, 9.5, 2, .7);
  polygon(ctx, white, .8, 6.8, 7.6, 6.8, 8.8, 8.2, 2.4, 8.2);
  const blade = 2 + 5 * Math.abs(Math.sin(time * 21));
  rect(ctx, '#28456185', -15.9, -blade, 1, blade * 2);
  rect(ctx, ink, -16.8, -1.2, 2.8, 2.4);
  ctx.restore();
}
__exports.drawBoat = drawBoat;
__exports.flightAt = flightAt;
__exports.drawFlight = drawFlight;
}

function __mod_earth(__exports, __require) {
const { drawAnimal } = __require('animals');
const { drawCircle } = __require('people');
const { drawBoat } = __require('transport');

// View the globe along the equator and store its polar cap perpendicular to the spin axis.
const SIZE = 256;
const HALF = SIZE / 2;
const TAU = 2 * Math.PI;
const clamp = x => Math.min(1, Math.max(0, x));

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeNoise(rand) {
  const table = Float32Array.from({ length: SIZE * SIZE }, () => rand() - .5);
  const at = (x, y) => table[(x & 255) + ((y & 255) << 8)];
  return (x, y) => {
    const a = Math.floor(x), b = Math.floor(y);
    let u = x - a, v = y - b;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    return (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v)
      + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v;
  };
}

// Pixel colours are written in RGBA byte order.
function rgb(r, g, b) {
  return 0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | (Math.min(255, r) | 0);
}

function shade(color, amount) {
  return rgb((color & 255) * amount, (color >> 8 & 255) * amount, (color >> 16 & 255) * amount);
}

function makeTerrain() {
  const rand = randomSource(25381), noise = makeNoise(rand);
  const n = SIZE * SIZE;
  const heights = new Float32Array(n), tops = new Uint32Array(n);
  const walls = new Uint32Array(n), biomes = new Array(n).fill('water');
  // The visible cap ends at 95 cells. Leave deep water beyond the extra margin.
  tops.fill(rgb(35, 102, 172));
  // Three mountain ranges, with the position and elevation of each summit.
  const peaks = [
    [-22, 48, 5.3], [-12, 51, 6.3], [-4, 58, 4.6], [4, 54, 6.5], [13, 52, 5], [19, 48, 4.4],
    [-74, -18, 5], [-65, -26, 6.2], [-53, -30, 5.4], [-50, -39, 6.4], [-47, -49, 4.8],
    [34, -62, 4.8], [43, -58, 6.4], [52, -61, 5.6], [57, -53, 4.6], [64, -47, 6.3]
  ];
  function island(x, z, radius, stretch = 1) {
    return radius - Math.sqrt(x * x + (z * stretch) ** 2);
  }
  for (let i = 0; i < n; ++i) {
    const x = i % SIZE - HALF, z = Math.floor(i / SIZE) - HALF;
    const d = Math.sqrt(x * x + z * z);
    if (d > 110) continue;
    const hills = noise(x / 13, z / 13) + .6 * noise(x / 5, z / 5);
    const grain = rand() - .5;
    const rough = hills * 6 + noise(x / 2.5, z / 2.5) * 3 + grain;
    // Carve the meadow stream, sandstone canyon and glacial inlet through the land.
    const delta = Math.abs(x + 7 + 4 * Math.sin(z * .34)) - 2.1 + Math.max(0, 58 - z);
    const canyon = Math.abs(x + 51 + 4 * Math.sin(z * .32)) - 1.5 + Math.max(0, 31 - z);
    const fjord = z + 52 + Math.sin(x * .25) * 4 - rough;
    const inlet = Math.abs(fjord) - 2.5 + Math.max(0, -62 - x, x + 26);
    const channel = Math.min(delta, canyon, inlet);
    const desert = Math.max(island(x - 68, z - 18, 22, 1.15), island(x - 56, z - 27, 12),
      island(x + 51, z - 46, 23, .92), island(x + 35, z - 55, 13));
    const ice = Math.max(island(x + 58, z + 44, 30, .8), island(x + 37, z + 63, 9), island(x + 72, z + 8, 12));
    const coast = Math.max(
      island(x + 4, z - 47, 33, .92), island(x - 14, z - 63, 13), island(x + 39, z - 1, 28),
      island(x - 50, z + 46, 31, .81), island(x - 71, z + 38, 13), island(x - 15, z + 45, 9),
      island(x, z + 80, 18, 1.9), island(x + 11, z + 72, 6), island(x + 88, z - 46, 9),
      island(x - 20, z - 87, 8, 1.6), island(x - 34, z - 33, 6, .72), desert, ice
    ) + rough;
    const shore = Math.max(30 - d, Math.min(channel, coast));
    const light = grain * 17 + hills * 21;
    if (shore <= 0) {
      // Two bands of shallows fade from blue through turquoise to surf.
      const depth = shore * (channel === shore ? 3 : 1);
      const shelf = clamp(1 + depth / 10), foam = clamp(1 + depth / 2.4);
      tops[i] = rgb(35 + light + shelf * 15 + foam * 68,
        102 + light + shelf * 81 + foam * 35, 172 + light + shelf * 22 + foam * 20);
      continue;
    }

    // The polar meadow stays level as the rest of the world rotates.
    const wild = clamp((d - 27) / 10);
    let peak = 0;
    if (wild) {
      // An octagonal footprint gives the slopes distinct facets and ridges.
      for (const summit of peaks) {
        const dx = Math.abs(x - summit[0]), dz = Math.abs(z - summit[1]);
        const slope = .39 * Math.max(dx, dz) + .25 * (dx + dz);
        peak = Math.max(peak, summit[2] - slope);
      }
      peak = Math.min(6.5, Math.round((peak + rough * .26) * 2) * .5);
    }
    if (peak >= 2) {
      const snow = peak + hills + grain > 3.9;
      const sun = light + peak * 6;
      biomes[i] = snow ? 'ice' : 'rock';
      heights[i] = peak;
      tops[i] = snow ? rgb(202 + sun, 217 + sun, 232 + sun) : rgb(104 + sun, 117 + sun, 124 + sun);
      walls[i] = snow ? rgb(125 + sun, 158 + sun, 179 + sun) : rgb(69 + sun, 80 + sun, 94 + sun);
    } else if (ice + rough > 0) {
      biomes[i] = 'ice';
      const frost = clamp(shore / 11 + hills * 1.3);
      heights[i] = .5 + .5 * Math.round(frost * 3);
      tops[i] = rgb(149 + light + 66 * frost, 206 + light + 26 * frost, 232 + light + 15 * frost);
      walls[i] = rgb(98 + light, 167 + light, 198 + light);
    } else if (desert + rough > 0 || (shore < 2.3 && wild === 1 && delta > 3.5)) {
      // Wind-carved dunes and red sandstone mesas above a pale beach.
      const dune = Math.sin((x + z * .6 + hills * 2) * .73);
      const mesa = Math.round(clamp((desert + rough * 1.5 - 10) / 5) * 4);
      const sun = light + dune * 12 + 28 * clamp(1 - shore / 5);
      biomes[i] = mesa ? 'rock' : 'sand';
      heights[i] = mesa ? 1 + mesa * .72 : .65 + .24 * Math.round(clamp(shore / 6) * (1.3 + dune));
      tops[i] = mesa ? rgb(205 + sun, 119 + sun, 80 + sun) : rgb(230 + sun, 179 + sun, 104 + sun);
      walls[i] = mesa ? rgb(161 + sun, 83 + sun, 56 + sun) : rgb(185 + sun, 133 + sun, 80 + sun);
    } else {
      const woods = wild * clamp((shore - 2) / 5) * clamp(4 * (hills + .055));
      const tree = rand() < woods * .65 ? .8 + rand() * 1.35 : 0;
      const sun = light - woods * 24 - tree * 3;
      biomes[i] = tree ? 'forest' : 'grass';
      heights[i] = 1 + wild * (.16 * Math.round(hills * 4) + tree);
      tops[i] = tree ? rgb(74 + sun, 153 + sun, 113 + sun * .5)
        : rgb(155 + sun - wild * 31, 190 + sun - wild * 6, 108 + sun * .4);
      walls[i] = tree ? rgb(49 + sun, 115 + sun, 95 + sun * .6)
        : rgb(77 + sun, 129 + sun, 91 + sun * .5);
    }
  }
  // Bake contact shadows and the directional light on rock faces into the map.
  for (let i = SIZE; i < n - SIZE; ++i) {
    const h = heights[i];
    const drop = Math.max(0, heights[i + 1] - h, heights[i - SIZE] - h);
    if (drop) tops[i] = shade(tops[i], 1 - .14 * Math.min(drop, 2.5));
    if (h >= 2 && biomes[i] !== 'forest') {
      const slope = Math.max(-2, Math.min(2, heights[i + 1] - heights[i - 1]));
      tops[i] = shade(tops[i], 1 + .075 * slope);
      walls[i] = shade(walls[i], 1 + .12 * slope);
    }
  }
  return { heights, tops, walls, biomes };
}

function makeClouds() {
  const rand = randomSource(4346);
  const side = SIZE * 2;
  const map = new Uint8Array(side * side);
  // Overlapping stepped puffs, on a grid twice as fine as the land.
  function puff(cx, cz, r) {
    cx = Math.floor(2 * cx + SIZE);
    cz = Math.floor(2 * cz + SIZE);
    for (let dz = -Math.floor(r); dz <= r; dz++) {
      for (let dx = -Math.floor(r); dx <= r; dx++) {
        const h = r * r - dx * dx - dz * dz + rand() - .5;
        if (h <= 0) continue;
        const i = (dz + cz) * side + dx + cx;
        map[i] = Math.max(map[i], 1 + Math.floor(Math.sqrt(h)));
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 165; i++) {
      const t = i / 165, angle = j * TAU / 3 - 7 * t;
      const r = 3 + 21 * t * t + rand() * (1 + t);
      if (rand() < t * .5) continue;
      puff(58 + Math.cos(angle) * r * .87, 55 + Math.sin(angle) * r * .87, (1 - t) * 2 + rand() * 1.3);
    }
  }
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4, radius = 55 + rand() * 45;
    const x = radius * Math.cos(angle), z = radius * Math.sin(angle);
    if (Math.hypot(x - 58, z - 55) < 24) continue;
    for (let k = -9; k <= 9; k++) {
      const size = 1 - Math.abs(k / 10);
      puff(x + k + rand() * 3, z + k * .32 + rand() * 4, rand() * 4.6 * size + .6);
    }
  }
  return map;
}

function makeView(radius, depth) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1.75, 810 / Math.sqrt(2 * radius * depth));
  const r = radius * scale, h = Math.ceil(depth * scale);
  const cell = Math.sqrt(2 * r * h - h * h) / 95;
  const half = Math.ceil(cell * 102), pad = Math.ceil(6 * cell);
  const w = canvas.width = half * 2;
  canvas.height = h + pad;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(w, canvas.height);
  const pixels = new Uint32Array(image.data.buffer);
  const landEdge = new Int32Array(w), cloudEdge = new Int32Array(w);
  const rows = [];
  for (let y = h + pad; y >= 0; --y) {
    const span = Math.min(half - 1, Math.floor(Math.sqrt(y * (2 * r - y))));
    const z = new Float32Array(span * 2 + 1);
    for (let x = -span; x <= span; x++) z[x + span] = Math.sqrt(y * (2 * r - y) - x * x);
    rows.push({ y, span, z });
  }
  return { scale, canvas, ctx, image, pixels, w, half, pad, cell, landEdge, cloudEdge, rows };
}

function render(view, land, clouds, angle, left) {
  const { pixels, w, half, pad, cell, landEdge, cloudEdge, rows } = view;
  const { heights, tops, walls } = land;
  const s = Math.sin(angle) / cell, c = Math.cos(angle) / cell;
  const bottom = view.canvas.height;
  pixels.fill(0);
  landEdge.fill(bottom);
  cloudEdge.fill(bottom);
  // Each row is a slice of the sphere at a fixed latitude. Walk towards
  // the horizon, keeping the nearest visible block in each pixel column.
  for (const { y, span, z } of rows) {
    for (let x = Math.max(-span, left); x <= span; x++) {
      const col = half + x, distance = z[x + span];
      const u = HALF + x * c - distance * s, v = HALF + x * s + distance * c;
      const index = (u | 0) + (v | 0) * SIZE;
      const cloudIndex = (u * 2 | 0) + (v * 2 | 0) * SIZE * 2;
      const edge = landEdge[col];
      const air = Math.min(1, distance * .072 / cell);
      const top = y + pad + Math.round((1 - heights[index]) * cell * air);
      if (top < edge) {
        let color = tops[index];
        const shadow = clouds[cloudIndex + 3 - 8 * SIZE];
        if (shadow) color = shade(color, .89 - shadow * .025);
        if (u - (u | 0) > .88 || v - (v | 0) > .9) color = shade(color, heights[index] ? 1.15 : 1.035);
        if (!pixels[top * w + col]) pixels[top * w + col] = color;
        for (let k = top + 1; k < edge; k++) {
          if (!pixels[k * w + col]) pixels[k * w + col] = walls[index] || color;
        }
        landEdge[col] = top;
      }
      const cloud = clouds[cloudIndex];
      if (!cloud || air < .3) continue;
      const high = y + pad - Math.round((1.45 + cloud * .42) * cell * air);
      const low = Math.min(cloudEdge[col], y + pad - Math.round(1.3 * cell * air));
      if (high >= low) continue;
      pixels[high * w + col] = rgb(226 + cloud * 6, 235 + cloud * 5, 247 + cloud * 3);
      const side = rgb(194 + cloud * 5, 211 + cloud * 4, 227 + cloud * 3);
      for (let k = high + 1; k < low; k++) pixels[k * w + col] = side;
      cloudEdge[col] = high;
    }
  }
  view.ctx.putImageData(view.image, 0, 0);
}

// A shallow rise brings the far side of the circle above the horizon.
// Fade the near edge into the rotating terrain and keep the flowers on its slope.
function meadow(ctx, unit) {
  ctx.save();
  ctx.scale(unit, unit);
  ctx.beginPath();
  ctx.moveTo(-100, 22);
  ctx.quadraticCurveTo(0, -48, 100, 22);
  ctx.lineTo(100, 39);
  ctx.lineTo(-100, 39);
  ctx.closePath();
  ctx.save();
  ctx.scale(1, .4);
  const grass = ctx.createRadialGradient(0, 6, 0, 0, 6, 90);
  grass.addColorStop(0, '#b4d87e');
  grass.addColorStop(.57, '#a4c777');
  grass.addColorStop(.68, '#a2c77ccc');
  grass.addColorStop(1, '#a6c58000');
  ctx.fillStyle = grass;
  ctx.fill();
  ctx.restore();
  const sun = ctx.createLinearGradient(0, -13, 0, -3);
  sun.addColorStop(0, '#f9ffd496');
  sun.addColorStop(1, '#f9ffd400');
  ctx.fillStyle = sun;
  ctx.fill();
  const rand = randomSource(72);
  for (let i = 0; i < 240; i++) {
    const x = (rand() - .5) * 146, y = (rand() - .5) * 42 + 8;
    if (y < .0035 * x * x - 12 || (x / 74) ** 2 + ((y - 4) / 24) ** 2 >= 1) continue;
    ctx.fillStyle = i % 3 ? '#f3ffaa50' : '#53866047';
    ctx.fillRect(x, y, 1 + rand() * 2, 1.2);
  }
  ctx.restore();
}

function flowers(ctx, radius, extent, circleUnit) {
  const rand = randomSource(135);
  const size = Math.min(2.5, extent / 184);
  for (let i = 0; i < 50; i++) {
    const near = i < 10;
    const x = (i % 2 ? 1 : -1) * (near ? (34 + rand() * 16) * circleUnit
      : Math.max(extent * .157, 61 * circleUnit) + extent * rand() * .16);
    const rim = radius - Math.sqrt(radius * radius - x * x);
    const y = near ? (9 + rand() * 10) * circleUnit : Math.min(rim, .0035 * x * x / circleUnit - 11 * circleUnit);
    ctx.save();
    ctx.translate(x, y + size * 1.6);
    ctx.rotate(Math.asin(x / radius));
    const s = size * (.5 + rand() * .6);
    ctx.scale(s, s);
    ctx.fillStyle = '#7ba15f';
    ctx.fillRect(0, -4, .8, 4);
    ctx.fillRect(-1.3, -2.7, 1.3, 1.3);
    ctx.fillStyle = '#bdd888';
    ctx.fillRect(.8, -2, 1.3, 1.2);
    if (rand() > .5) {
      ctx.fillStyle = '#fffef4';
      ctx.fillRect(-1.2, -5, 3.2, 1.1);
      ctx.fillRect(-.15, -6, 1.1, 3.1);
      ctx.fillStyle = '#fbd25e';
      ctx.fillRect(-.15, -5, 1.1, 1.1);
    }
    ctx.restore();
  }
}

// Locations in the same polar grid as the terrain. The last two fields are
// size in blocks and facing direction.
const sites = [
  // River valley, grasslands and the eastern islands.
  [2, 71, 'elephant', 5.9], [12, 71, 'giraffe', 8.4, -1], [19, 65, 'zebra', 5.4, -1],
  [-17, 66, 'panda', 5.6], [19, 87, 'sheep', 5.4, -1],
  [40, 50, 'sail', 10.3], [34, 79, 'whale', 4.4], [77, 32, 'camel', 7.3, -1],
  // Canyon and west coast.
  [-43, 62, 'camel', 7.7], [-61, 28, 'camel', 6.2, -1],
  [-37, 79, 'ship', 12], [-77, 30, 'whale', 4.5],
  [-60, 1, 'zebra', 5.3], [-59, 12, 'giraffe', 7.9, -1],
  // Ice floes and a strait below the mountains.
  [-69, -6, 'penguin', 5], [-74, -10, 'penguin', 3.5, -1],
  [-70, -46, 'penguin', 5.5], [-62, -43, 'penguin', 4, -1], [-37, -64, 'penguin', 5.7],
  [-18, -61, 'sail', 10.4, -1], [-2, -80, 'sheep', 5.7], [23, -78, 'whale', 4.4],
  // Forest, southern trail and harbour.
  [56, -24, 'elephant', 6.5], [51, -49, 'sheep', 4.6], [56, -41, 'sheep', 3.8, -1],
  [71, -35, 'panda', 6.1], [84, -10, 'ship', 12.7, -1], [56, 14, 'camel', 6, -1]
];

function drawLife(ctx, time, land, angle, globe, cell) {
  const { radius, x: left, circleUnit } = globe;
  const c = Math.cos(angle), s = Math.sin(angle);
  const visible = [];
  for (const [u, v, kind, size, facing = 1] of sites) {
    const boat = kind === 'ship' || kind === 'sail';
    const t = time + Math.abs(u * .77 + v);
    const drift = boat ? 3.7 * Math.sin(t * .2) : kind === 'whale' ? 2 * Math.sin(t * .28) : 0;
    const a = u + .5 + drift, b = v + .5;
    // Invert the same rotation used to sample each pixel of the cap.
    const x = (a * c + b * s) * cell;
    const z = b * c - a * s;
    if (z <= 0 || x < -left - size * cell * 1.5) continue;
    const index = Math.floor(a + HALF) + Math.floor(b + HALF) * SIZE;
    const ground = land.heights[index];
    const vertical = Math.sqrt(radius * radius - x * x - (z * cell) ** 2);
    const y = radius - vertical + (1 - ground) * cell * clamp(z * .072);
    // A figure turns with the local surface normal and recedes at the limb.
    const tilt = Math.atan2(x, vertical);
    // Keep tall sails and animals clear of the front row on shallow globes.
    const clearance = 26 * circleUnit * clamp(2 - Math.abs(x) / (42 * circleUnit));
    const height = Math.min(y - clearance, y * .71, Math.min(cell, 9) * size * (.74 + .26 * clamp(z / 36)));
    if (height <= 0) continue;
    visible.push({ x, y, z, tilt, height, kind, boat, facing, t });
  }
  visible.sort((a, b) => a.z - b.z);
  for (const { x, y, z, tilt, height, kind, boat, facing, t } of visible) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt * .82);
    ctx.scale(facing, 1);
    ctx.globalAlpha = clamp((z - 3) / 11);
    if (boat) drawBoat(ctx, kind, t, height);
    else drawAnimal(ctx, kind, t, height);
    ctx.restore();
  }
}

function createEarth() {
  const land = makeTerrain(), clouds = makeClouds();
  let view;
  return function drawEarth(ctx, time, globe, depth, turn = 0) {
    const { radius, x: left, r: extent, circleUnit } = globe;
    if (!view || view.radius !== radius || view.depth !== depth) {
      view = Object.assign(makeView(radius, depth), { radius, depth });
    }
    const angle = time * .019 + turn;
    if (view.angle !== angle || view.left !== left) {
      render(view, land, clouds, angle, -Math.ceil(left * view.scale) - 2);
      view.angle = angle;
      view.left = left;
    }
    const { scale, canvas, half, pad } = view;
    const rim = depth / (depth + 14);
    const glow = ctx.createRadialGradient(0, radius, radius - depth, 0, radius, radius + 14);
    glow.addColorStop(0, 'rgba(231,247,255,.02)');
    glow.addColorStop(rim * .79, 'rgba(220,240,255,.19)');
    glow.addColorStop(rim * .98, 'rgba(225,248,255,.47)');
    glow.addColorStop(rim, 'rgba(242,252,255,.78)');
    glow.addColorStop(rim + 2 / (depth + 14), 'rgba(239,252,255,.32)');
    glow.addColorStop(1, 'rgba(240,251,255,0)');
    ctx.drawImage(canvas, -half / scale, -pad / scale, canvas.width / scale, canvas.height / scale);
    ctx.save();
    ctx.fillStyle = glow;
    ctx.fillRect(-radius - 14, -16, 2 * (radius + 14), depth + 16);
    ctx.restore();
    meadow(ctx, circleUnit);
    flowers(ctx, radius, extent, circleUnit);
    drawLife(ctx, time, land, angle, globe, view.cell / scale);
    drawCircle(ctx, time, circleUnit);
  };
}
__exports.createEarth = createEarth;
}

function __mod_visitors(__exports, __require) {
// Mirror ten-pixel half portraits, then animate their features on a 20 × 20 grid.
const ink = '#222440', white = '#fffef3', gold = '#ffd464', aqua = '#74fff2';
const wave = phase => Math.round(Math.sin(phase));

function dot(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function pair(ctx, color, x, y, w = 1, h = 1) {
  dot(ctx, color, x, y, w, h);
  dot(ctx, color, 20 - x - w, y, w, h);
}

function eyes(ctx, t, x, y, iris) {
  if ((t + .92) % 2.64 < .15) {
    pair(ctx, ink, x, y + 2, 3);
    return;
  }
  pair(ctx, ink, x, y, 3, 4);
  pair(ctx, iris, x + 1, y + 3, 2);
  for (const eye of [x, 17 - x]) dot(ctx, white, eye, y);
}

const visitors = [
  { // Coral octopod. The four arms curl and uncurl in opposite directions.
    colors: { p: '#ff80a0', d: '#ca3977', l: '#ffbed0', b: '#fa4e73' },
    rows: [
      '.......###', '.....##lll', '....#llwww', '...#lwllpp',
      '..#lwppppp', '..#lpppppp', '..#ppppppp', '..#ppppppp',
      '..#ppppppp', '..#ppppppp', '..#pppppp#', '..#pbbbpp#',
      '...#ddppp#', '....#dddd#', '.....#####'
    ],
    animate(c, t, { p, d, l }) {
      const curl = wave(t * 5);
      pair(c, ink, 0, 12 + curl, 3, 5 - curl);
      pair(c, ink, 1, 14, 4, 4);
      pair(c, ink, 2, 13, 3, 3);
      pair(c, p, 1, 13 + curl, 1, 3 - curl);
      pair(c, d, 2, 15, 2, 2);
      pair(c, p, 3, 13, 1, 3);
      pair(c, l, 2, 16);
      pair(c, ink, 6, 13, 3, 6 - curl);
      pair(c, p, 7, 13, 1, 5 - curl);
      pair(c, l, 7, 16 - curl);
      eyes(c, t, 4, 7, '#8565cb');
      dot(c, d, 8, 10, 4, 4);
      dot(c, l, 8, 10, 4);
      dot(c, ink, 9, 11, 2, 1 + (Math.sin(t * 14) > 0));
    }
  },
  { // Silicon crystal. A scanning core behind a faceted visor.
    colors: { l: '#92f4ff', m: '#3fc7ec', d: '#2072b5', v: '#52459a' },
    rows: [
      '.........#', '........#w', '...##..#wl', '..#wl#.#lm',
      '..#lm##wlm', '..#lmddwlm', '#.#mmddllm', '#l#ddmmmmm',
      '#lmv######', '.#d##ddddd', '.#d#v#####', '.#v#v#####',
      '..#d#v####', '..#md#vvvv', '...#ld##dd', '....#lmv##',
      '.....#lmvd', '......##mv', '........##'
    ],
    animate(c, t) {
      const x = 9 + Math.round(2.5 * Math.sin(t * 2.8));
      dot(c, aqua, 6, 11, 8);
      dot(c, white, x - 1, 10, 4, 2);
      dot(c, gold, x, 9, 2, 4);
      const y = Math.floor(t * 6) % 9;
      if (y < 6) dot(c, white, 9, 1 + y, 2);
    }
  },
  { // Forest spirit. Pointed ears, a gold circlet and a jade jewel.
    colors: { h: '#71dc9f', d: '#22846c', l: '#c9ffb0', s: '#ffd3a3', b: '#f59282' },
    rows: [
      '.........#', '.......##g', '.....##lh#', '....#llh#g',
      '...#lhh#g#', '...#hhgg#a', '#..#ggdh#g', '#s#dhhhsd#',
      '#ss#hhdsss', '.#b#hdssss', '.#s#dsssss', '..#dhsssss',
      '..#dhsssss', '...#dsssss', '..#ghbbsss', '...#hsssss',
      '...#dh#bss', '..#dh#.###', '...##.....'
    ],
    animate(c, t) {
      eyes(c, t, 5, 10, '#269877');
      dot(c, '#b04e56', 9, 14, 2, 1 + (Math.cos(t * 13) > .35));
      dot(c, Math.sin(t * 4) > .45 ? white : aqua, 9, 4, 2, 2);
      pair(c, gold, 2, 13, 1, 2);
      pair(c, white, 2, 15);
    }
  },
  { // Ember beast. Volcanic horns, tusks and a flicker of hot breath.
    colors: { r: '#ed5341', d: '#a12f38', o: '#ff9b43', b: '#834039' },
    rows: [
      '.#........', '#w#.......', '#w#......#', '#wg#....#o',
      '#ggg####or', '.#goobrorr', '.##ooo#rrd', '..#bb#orrr',
      '.#rd#ddror', '.#dr##dddd', '..#d#wg##d', '.#rr#gggo#',
      '.#drd###rr', '..#d#wrooo', '..#d#wgobo', '...##wg###',
      '....#ddg##', '.....#dddd', '......####'
    ],
    animate(c, t) {
      pair(c, ink, 6, 11);
      pair(c, Math.sin(t * 4) > 0 ? white : gold, 5, 10);
      const heat = Math.floor(t * 6) % 5;
      dot(c, heat < 2 ? '#ff8f32' : '#d44437', 9, 16, 2);
      if (heat < 3) pair(c, gold, 3 - heat, 15 + heat);
    }
  },
  { // Nebula jelly. A constellation pulses above trailing luminous ribbons.
    colors: { d: '#5742a2', m: '#8c68e1', l: '#c299ff', p: '#ff9ce1' },
    rows: [
      '.......###', '.....##lll', '....#lwwlm', '...#lllmmm',
      '..#llmmmmm', '..#lmmmpmm', '.#lmmmmmmd', '.#mmmddddd',
      '.#mdd#####', '#ld#######', '#dp#######', '#dp#######',
      '.#dd######', '..##dddddd', '....######'
    ],
    animate(c, t, { l, p }) {
      const spark = Math.sin(t * 4) > 0;
      dot(c, spark ? white : gold, 9, 2, 2, 5);
      dot(c, spark ? white : gold, 8, 4, 4);
      pair(c, aqua, 5, 9, 2, 2 + wave(t * 3));
      for (const x of [2, 6]) {
        const end = x === 2 ? 17 : 18;
        for (let y = 14; y <= end; y++) {
          const offset = wave(4 * t + y * .85 + x);
          pair(c, ink, x + offset, y, 3);
          pair(c, y === end ? aqua : x === 2 ? l : p, x + offset + 1, y);
        }
      }
    }
  },
  { // Brass automaton. Alternating antenna lights and a speaking equalizer.
    colors: { o: '#ec8d2c', y: '#ffbf35', l: '#fff297', b: '#53647d' },
    rows: [
      '....##....', '...#gg#...', '...#gg#...', '....##....',
      '...#######', '..#lllllll', '..#lyyyooy', '..#ly#####',
      '.##o######', '#b#o######', '#g#o######', '#g#o######',
      '#o#ob#####', '.##yo#####', '..#oyyyyyy', '...#o#####',
      '...#o#####', '....#ooooo', '.....#####'
    ],
    animate(c, t) {
      dot(c, '#ff6856', Math.sin(t * 6) > 0 ? 4 : 14, 1, 2, 2);
      const offset = wave(t * 3);
      for (const x of [6, 12]) dot(c, aqua, x + offset, 9, 2, 3);
      for (let x = 6; x < 15; x += 2) dot(c, gold, x, 15, 1, 1 + (Math.sin(x + t * 13) > 0));
    }
  },
  { // Lantern fish. A glowing lure above a broad toothy grin.
    colors: { t: '#48dbce', d: '#138494', o: '#ff854e', l: '#9effcf' },
    rows: [
      '..........', '..........', '..........', '..........',
      '.......###', '.....##lll', '....#llttt', '#..#lttttt',
      '#g##tttttt', '#og#tttttt', '.#o#tttttt', '#gg#tttttt',
      '#oo#dtlltt', '.##dtt####', '...#d#w#ww', '...#d#####',
      '....#d#w##', '.....#dddd', '......####'
    ],
    animate(c, t) {
      const x = 12 + wave(t * 3);
      dot(c, ink, 8, 1, 2, 4);
      dot(c, ink, 9, 1, x - 8, 2);
      dot(c, ink, x, 0, 5, 5);
      dot(c, Math.sin(t * 6) < 0 ? gold : '#ffff8f', x + 1, 1, 3, 3);
      dot(c, white, x + 1, 1);
      eyes(c, t, 5, 8, gold);
      pair(c, white, 4, 12);
      if (Math.sin(t * 9) > 0) dot(c, '#ff7b86', 9, 16, 2);
    }
  },
  { // Winged moon cat. Gold eyes and a crescent between its ears.
    colors: { d: '#483477', v: '#8052bd', l: '#be91ff', p: '#ffacde' },
    rows: [
      '...#......', '..#l#.....', '..#vl#....', '..#vpl####',
      '..#vppvlll', '..#dpvlvvv', '..#dvvvvdv', '..#vvvvvvv',
      '..#vvvvvvv', '..#dvvvvvv', '..#dvvvvvv', '..#dvvvvvl',
      '.#ddvppllw', '..#dvvlww#', '...#dvww#w', '....#dlwww',
      '.....##llw', '.......###'
    ],
    animate(c, t) {
      eyes(c, t, 5, 8, gold);
      dot(c, gold, 8, 5, 1, 2);
      dot(c, gold, 9, 7, 2);
      dot(c, gold, 11, 6);
      const y = 7 + wave(t * 6);
      pair(c, ink, 0, y, 3, 5);
      pair(c, ink, 1, y + 2, 4, 5);
      pair(c, white, 1, y + 1, 1, 3);
      pair(c, '#e2c1ff', 2, y + 3, 2, 3);
      pair(c, white, 1, y + 5, 2);
    }
  }
];

const VISITOR_COUNT = visitors.length;

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 20;
  return canvas.getContext('2d');
}

function paint({ rows, colors }) {
  const c = surface();
  const palette = { '#': ink, w: white, a: aqua, g: gold, ...colors };
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '.') pair(c, palette[row[x]], x, y);
    }
  });
  return c.canvas;
}

// Composite at native resolution first so fractional scales leave no seams.
let frame;
function drawVisitor(ctx, age, index) {
  const visitor = visitors[index];
  visitor.face ??= paint(visitor);
  frame ??= surface();
  frame.clearRect(0, 0, 20, 20);
  frame.drawImage(visitor.face, 0, 0);
  visitor.animate(frame, age, visitor.colors);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frame.canvas, 0, 0);
  ctx.restore();
}
__exports.drawVisitor = drawVisitor;
__exports.VISITOR_COUNT = VISITOR_COUNT;
}

function __mod_dialogue(__exports, __require) {
// Seven-bit columns keep the characters aligned with the pilot's pixel art.
const alphabet = {
  A:[126,9,9,9,126], B:[127,73,73,73,54], C:[62,65,65,65,34], D:[127,65,65,34,28],
  E:[127,73,73,73,65], F:[127,9,9,9,1], G:[62,65,73,73,122], H:[127,8,8,8,127],
  I:[65,127,65], J:[32,64,65,63,1], K:[127,8,20,34,65], L:[127,64,64,64,64],
  M:[127,2,12,2,127], N:[127,4,8,16,127], O:[62,65,65,65,62], P:[127,9,9,9,6],
  Q:[62,65,81,33,94], R:[127,9,25,41,70], S:[38,73,73,73,50], T:[1,1,127,1,1],
  U:[63,64,64,64,63], V:[31,32,64,32,31], W:[63,64,56,64,63], X:[99,20,8,20,99],
  Y:[3,4,120,4,3], Z:[97,81,73,69,67], '!':[95], '?':[2,1,81,9,6], ' ':[0,0],
  '♥':[6,15,30,15,6], '♪':[96,96,63,2,4], '♫':[96,96,63,3,51,51,31],
  '★':[4,108,60,31,60,108,4], '☾':[28,62,127,99,65,66,32]
};

// One short transmission per pilot, in the same order as visitors.js.
const messages = [
  ['AHOY!', 'BLUE SEAS!', 'I ♥ EARTH'],
  ['SCANNING', 'LIFE FOUND', 'HI EARTH!'],
  ['OH WOW!', 'SO GREEN!', 'I ♥ TREES'],
  ['BRRR!', 'TOO COLD!', 'SUNWARD!'],
  ['A COMET!', 'SO FAST!', 'BYE ★'],
  ['BEEP!', 'ON AIR!', '♪ LA LA ♫'],
  ['SO DARK!', 'LIGHTS ON!', 'TA DA! ★'],
  ['MEOW!', 'NICE MOON', 'NAP TIME ☾']
].map(lines => lines.map(text => ({
  text,
  columns: 7 + Array.from(text).reduce((n, ch) => n + alphabet[ch].length + 1, 0)
})));

function glyph(ctx, ch, x, y, ink, beat) {
  const bits = alphabet[ch];
  const note = ch === '♪' || ch === '♫';
  if (note) y += Math.sin(beat) * 1.08;
  ctx.fillStyle = ch === '♥' ? '#ed5279' : ch === '★' || ch === '☾' ? '#e49318'
    : note ? (ch === '♪' ? '#177e92' : '#8356bd') : ink;
  bits.forEach((column, u) => {
    for (let v = 0; v < 7; v++) {
      if (column & (1 << v)) ctx.fillRect(x + u, y + v, 1.05, 1.05);
    }
  });
}

function drawSpeech(ctx, message, age, interval, box, ink) {
  const enter = Math.min(1, age / .18, (interval - age) / .23);
  if (enter <= 0) return;
  const w = message.columns;
  const unit = Math.min(box.unit, box.w / w);
  const tail = Math.round(w / 2);
  const edge = [[2,0],[w-2,0],[w-2,2],[w,2],[w,13],[w-2,13],[w-2,15],
    [tail+2,15],[tail+2,17],[tail,17],[tail,19],[tail-3,19],[tail-3,15],
    [2,15],[2,13],[0,13],[0,2],[2,2]];
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(box.x, box.y);
  const scale = unit * (.85 + .15 * enter);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -19);
  ctx.beginPath();
  for (const [x, y] of edge) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = '#fcfefffa';
  ctx.strokeStyle = ink;
  ctx.lineWidth = .85;
  ctx.fill();
  ctx.stroke();
  const count = Math.ceil(message.text.length * Math.min(1, age / .6));
  let cursor = 4;
  for (let j = 0; j < count; j++) {
    const ch = message.text[j];
    glyph(ctx, ch, cursor, 4, ink, 7 * age - j * 1.35);
    cursor += alphabet[ch].length + 1;
  }
  ctx.restore();
}
__exports.drawSpeech = drawSpeech;
__exports.messages = messages;
}

function __mod_starship(__exports, __require) {
const { drawVisitor } = __require('visitors');

// A half-hull mirrored around the keel. The first complete row sits just
// below the pilot's 20 × 20 portrait, even with the tentacles extended.
const hulls = [
  { // Polished saucer
    engines: [10, 27], lights: [4, 9, 14],
    rows: [
      '....###...........',
      '...#ll##..........',
      '..#lssc#..........',
      '.#llmcc#..........',
      '#wlssmm###########',
      '#ssssllllwwwwwwwww',
      '#dddmmslssssssssss',
      '.##ddddddddddddddd',
      '...##mmmmmmmmmmmmm',
      '.....##ddsssmmccca',
      '.......######dddcc',
      '.............#####'
    ]
  },
  { // Swept wings
    engines: [6, 25], lights: [11, 15],
    rows: [
      '#.................',
      '#c#...............',
      '#ac#..............',
      '#ac#..............',
      '#lc##.............',
      '#lcc##............',
      '#sscc##...........',
      '#msccc##..........',
      '.#mlscc#..........',
      '.#dlsmc#..........',
      '..#dlsm###########',
      '...#dmlwwwwwwwwwww',
      '....#dmsllssscaaaa',
      '....#####dddddcccc',
      '........#mmmmmmddd',
      '.........##dssmccc',
      '...........###dddm',
      '..............####'
    ]
  },
  { // Twin side pods
    engines: [4, 24], lights: [10, 14],
    rows: [
      '..####............',
      '.#lssc#...........',
      '.#sscc#...........',
      '##mmmm#...........',
      '#lsccc##..........',
      '#waaccd#..........',
      '#lscccd#..........',
      '#scccmd#..........',
      '#dmmmm############',
      '.#ssmd#lwwwlllllll',
      '..####mmsssssmmccc',
      '......##dddddmmccc',
      '........#mmmmmmddd',
      '.........#lllssmmm',
      '..........##mmmddd',
      '............######'
    ]
  }
];

const liveries = [
  [0, '#d2447e', '#ffadbc'], [2, '#237bce', '#64f2ff'],
  [1, '#228467', '#a1ff96'], [1, '#d14432', '#ffb640'],
  [0, '#7844bd', '#ee9df9'], [2, '#d07a26', '#ffe162'],
  [0, '#178da0', '#59ffda'], [1, '#60419d', '#d397ff']
];
const paints = {
  '#': '#20304a', d: '#374362', m: '#657da0', s: '#a4bdd9',
  l: '#dfedfa', w: '#ffffff'
};

function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = 36;
  canvas.height = 32;
  return canvas.getContext('2d');
}

function block(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function paintHull({ rows }, c, a) {
  const ctx = surface();
  const palette = { ...paints, c, a };
  const shade = { ...palette, w: '#d7f4ff', l: '#b9d6f9', s: '#8ba7c9', m: '#52678c' };
  // Stepped glass, translucent at the crown and tinted at the foot.
  for (let y = 0; y <= 21; y++) {
    const x = [10, 8, 7, 6, 5, 5][y] ?? 4;
    const band = y === 1 ? 2 : 1;
    block(ctx, '#345778', x, y, band);
    block(ctx, '#345778', 36 - x - band, y, band);
    const glass = y < 5 ? '#b0f4ffcf' : y < 15 ? '#76d8f5a6' : '#459ec4cf';
    block(ctx, y ? glass : '#345778', x + band, y, 36 - 2 * (x + band));
  }
  block(ctx, '#f7ffff', 11, 1, 8);
  block(ctx, '#f7ffff', 8, 3, 3);
  block(ctx, '#f7ffff', 7, 4, 2);
  block(ctx, '#f7ffff', 6, 5, 2, 2);
  block(ctx, '#f7ffff', 5, 7, 2, 4);
  block(ctx, '#f7ffff', 5, 12, 1, 2);
  block(ctx, '#b4faff', 29, 8, 2, 6);
  block(ctx, '#f7ffff', 30, 9, 1, 3);
  rows.forEach((row, i) => {
    const y = 29 - rows.length + i;
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      block(ctx, palette[row[x]], x, y);
      block(ctx, shade[row[x]], 35 - x, y);
    }
  });
  return ctx.canvas;
}

const shells = [];
let frame;
function drawStarship(ctx, time, species, thrust, speaking) {
  const [model, trim, light] = liveries[species];
  const hull = hulls[model];
  shells[species] ??= paintHull(hull, trim, light);
  frame ??= surface();
  frame.clearRect(0, 0, 36, 32);
  frame.drawImage(shells[species], 0, 0);
  frame.save();
  frame.translate(8, 2);
  drawVisitor(frame, time, species);
  frame.restore();

  // A running light becomes a short equalizer as the pilot transmits.
  for (let i = 0; i < hull.lights.length; i++) {
    const x = hull.lights[i];
    const lit = Math.sin(time * (speaking ? 13 : 4) + i * 2) > 0;
    const h = speaking && lit ? 2 : 1;
    for (const u of [x, 34 - x]) block(frame, lit ? '#fffde3' : light, u, 24, 2, h);
  }
  const [offset, y] = hull.engines;
  for (const x of [offset, 36 - offset]) {
    const flicker = Math.sin(time * 16 + x) > 0 ? 1 : 0;
    const h = 1 + Math.round((30 - y) * thrust) + flicker;
    block(frame, '#38baf7c9', x - 2, y, 4, Math.ceil(h * .68));
    block(frame, '#6ff8ff', x - 1, y, 2, h);
    block(frame, '#fffeea', x - 1, y, 2, Math.ceil(h * .42));
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frame.canvas, -18, -16);
  ctx.restore();
}
__exports.drawStarship = drawStarship;
}

function __mod_journey(__exports, __require) {
const { planetPositions } = __require('sky');
const { drawStarship } = __require('starship');

const mix = (a, b, t) => a + (b - a) * t;

function worlds(time, width, height, layout) {
  const { saturn, blue, terra, distant } = planetPositions(time, width, height, layout);
  return [saturn, blue, ...distant, terra].filter(Boolean);
}

// Parameterize both legs from their distant endpoint to the same hover point.
// On departure the ship follows a different arc in the opposite time direction.
function chartCourse(width, height, layout, visit, hover) {
  function leg(time, seed, planet) {
    const bodies = worlds(time, width, height, layout);
    const candidates = bodies.filter(body =>
      Math.hypot(body.x - hover.x, body.y - hover.y) > body.r + Math.min(width, height) * .29);
    let origin, index;
    if (planet && candidates.length) {
      origin = candidates[Math.floor(seed * candidates.length)];
      index = bodies.indexOf(origin);
    } else {
      // Keep the first frame fully outside the viewport.
      const gap = 26 * hover.unit;
      if (seed < .34) origin = { x: width * (.1 + 2.3 * seed), y: -gap };
      else {
        const x = hover.x < width / 2 ? width + gap : -gap;
        const y = height * (.07 + (seed - .34) * .58);
        // A low approach from the left can cross the heart in landscape view.
        const { earth } = layout;
        const aboveCircle = earth.y - 54 * earth.circleUnit - 20 * hover.unit;
        origin = { x, y: x < 0 ? Math.min(y, aboveCircle) : y };
      }
    }
    const dx = hover.x - origin.x, dy = hover.y - origin.y;
    const curve = Math.min(.21 * height, .24 * Math.hypot(dx, dy));
    const bend = {
      x: (origin.x + hover.x) / 2 + (dy < 0 ? -1 : 1) * curve * .62,
      y: Math.max(20 * hover.unit, Math.min(origin.y, hover.y) - curve)
    };
    function point(u) {
      const t = u + u * u * (1 - u);
      return {
        x: mix(mix(origin.x, bend.x, t), mix(bend.x, hover.x, t), t),
        y: mix(mix(origin.y, bend.y, t), mix(bend.y, hover.y, t), t)
      };
    }
    const initial = index == null ? .44 : Math.min(.21, origin.r / (26 * hover.unit));
    return { point, index, initial };
  }
  const inbound = leg(visit.start, visit.route.inbound, visit.route.planet);
  const outbound = leg(visit.end, visit.route.outbound, !visit.route.planet);
  return { inbound, outbound, width, height };
}

function shipPosition(time, visit, placement) {
  const { start, dock, leave, end } = visit;
  const { hover, course } = placement;
  const arriving = time < dock;
  const leg = arriving ? course.inbound : course.outbound;
  const progress = arriving ? (time - start) / (dock - start) : (end - time) / (end - leave);
  const u = Math.max(0, Math.min(1, progress));
  const { x, y } = leg.point(u);
  const hoverAmount = u ** 4;
  const unit = hover.unit * mix(leg.initial, 1, u * u * (3 - 2 * u));
  const thrust = 1 - hoverAmount;
  const tilt = .245 * thrust * Math.sign(hover.x - leg.point(0).x) * (arriving ? 1 : -1);
  return { x, y: y + Math.sin(time * 2.7) * unit * .82 * hoverAmount, unit, tilt, thrust, leg, arriving, u };
}

function drawShip(ctx, time, visit, placement, layout, speaking) {
  const { course } = placement;
  const { x, y, unit, tilt, thrust, leg, arriving, u } = shipPosition(time, visit, placement);
  ctx.save();
  if (u < 1 && leg.index != null) {
    // The pilot emerges from behind the moving planet, not on its surface.
    const body = worlds(time, course.width, course.height, layout)[leg.index];
    ctx.beginPath();
    ctx.rect(0, 0, course.width, course.height);
    ctx.moveTo(body.x + body.r, body.y);
    ctx.arc(body.x, body.y, body.r, 0, Math.PI * 2);
    ctx.clip('evenodd');
  }
  if (thrust > .01) {
    ctx.save();
    for (let i = 1; i <= 21; i++) {
      const f = i / 21, past = u + (arriving ? -1 : 1) * f * .2;
      if (past < 0 || past > 1) break;
      const p = leg.point(past);
      const size = unit * (2.3 - 1.8 * f);
      ctx.globalAlpha = (.91 - .8 * f) * thrust * Math.min(1, u * 12);
      ctx.fillStyle = i % 3 ? '#f7ffff' : '#53dffa';
      ctx.fillRect(p.x - size / 2, p.y + unit * (9 + f * Math.sin(i * 7) * 3), size, size);
    }
    ctx.restore();
  }
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(unit, unit);
  drawStarship(ctx, time, visit.species, thrust, speaking);
  ctx.restore();
}
__exports.chartCourse = chartCourse;
__exports.shipPosition = shipPosition;
__exports.drawShip = drawShip;
}

function __mod_signal(__exports, __require) {
const { planetPositions } = __require('sky');
const { flightAt } = __require('transport');
const { VISITOR_COUNT } = __require('visitors');
const { messages, drawSpeech } = __require('dialogue');
const { chartCourse, drawShip } = __require('journey');

const accents = ['#c23573', '#217ea9', '#26785d', '#b2462d',
  '#7051ab', '#995d15', '#136c77', '#69429b'];

// Cycle through all eight pilots before repeating any of them.
function createReceiver() {
  let previous = -1;
  const pool = [];
  return function receive(time, paused) {
    if (!pool.length) {
      for (let i = 0; i < VISITOR_COUNT; i++) pool.push(i);
    }
    const available = pool.filter(id => id !== previous);
    const species = available[Math.floor(Math.random() * available.length)];
    pool.splice(pool.indexOf(species), 1);
    previous = species;
    const inbound = 1.85 + Math.random() * .55;
    // Reduced motion starts with a stationary ship and its first line visible.
    const start = time - (paused ? inbound + 1 : 0);
    const dock = start + inbound;
    const lines = messages[species];
    const interval = 2.2;
    const leave = dock + lines.length * interval;
    return {
      start, dock, leave, end: leave + 1.65, species, lines, interval,
      route: { inbound: Math.random(), outbound: Math.random(), planet: Math.random() < .7 }
    };
  };
}

// Check the entire hover period against moving planets and the airplane.
function obstaclesFor(width, height, layout, visit) {
  const { earth, horizonGap } = layout;
  const obstacles = [
    { x: earth.x, y: earth.y + earth.radius, r: earth.radius + 10 },
    { x: width - 54, y: 25, r: 62 }
  ];
  // Leave the skyline above the dancers and the little heart clear.
  const unit = earth.circleUnit;
  for (const x of [-40, 0, 40]) {
    obstacles.push({ x: earth.x + x * unit, y: earth.y - 16 * unit, r: (x ? 26 : 37) * unit });
  }
  for (let i = 0; i < 5; i++) {
    const t = visit.dock + (visit.leave - visit.dock) * i / 4;
    const { saturn, blue, terra, distant } = planetPositions(t, width, height, layout);
    obstacles.push({ ...saturn, r: 1.15 * saturn.r }, { ...blue, r: 1.24 * blue.r });
    if (terra) obstacles.push({ ...terra, r: terra.r + 4 });
    for (const planet of distant) {
      obstacles.push({ ...planet, r: planet.r * (planet.type === 'violet' ? 1.65 : 1.1) });
    }
    for (const side of [-1, 1]) {
      const offset = side * 1.58 * saturn.r;
      obstacles.push({ x: saturn.x + offset * .95, y: saturn.y - offset * .31, r: saturn.r * .59 });
    }
  }
  for (let t = visit.dock; t <= visit.leave + .25; t += .5) {
    const { size, u, y } = flightAt(t, earth.r, height - earth.y, horizonGap);
    obstacles.push({ x: earth.x + earth.r * u, y: earth.y + y(u), r: size * .56 });
  }
  return obstacles;
}

function placeSignal(width, height, layout, visit, previous) {
  const { wide, expanded, earth } = layout;
  const gutter = (width - 1120) / 2;
  const tablet = expanded && width < height * .86 && width > height * .54;
  const top = expanded ? 12 : Math.min(68, height * .25);
  const edge = wide ? 3 : 10;
  const available = (wide ? gutter : width) - 2 * edge;
  const size = Math.min(height / (layout.compact && !expanded ? 235 : 155),
    available / 40, wide ? layout.unit : layout.unit * .87, tablet ? width * .00325 : Infinity);
  // Reserve the widest bubble above the ship so it stays put between lines.
  const columns = Math.max(38, ...visit.lines.map(line => line.columns + 2));
  const obstacles = obstaclesFor(width, height, layout, visit);
  let best, score = -Infinity;
  // Prefer open sky above the horizon and shrink only if space is tight.
  for (let i = 0; i < 240; i++) {
    const unit = size * (i < 120 ? 1 : i < 200 ? .84 : .7);
    const w = Math.min(available, columns * unit), h = 56 * unit;
    let x = edge + w / 2 + Math.random() * (available - w);
    if (wide && i % 2) x = width - x;
    const bottom = i < 64 ? earth.y : height - edge;
    const y = top + h / 2 + Math.random() * Math.max(0, bottom - top - h);
    let space = Infinity;
    for (const body of obstacles) {
      const dx = Math.max(0, Math.abs(x - body.x) - w / 2);
      const dy = Math.max(0, Math.abs(y - body.y) - h / 2);
      space = Math.min(space, Math.hypot(dx, dy) - body.r);
    }
    if (previous && space >= 0) {
      const distance = Math.hypot(x - previous.x, y - previous.y);
      space = Math.min(space, Math.max(0, distance - Math.min(width, height) * .2));
    }
    if (space > score) {
      best = { x, y, w, h, unit };
      score = space;
    }
    if (space > 7) break;
  }
  const { x, y, w, unit } = best;
  const hover = { x, y: y + 10 * unit, unit };
  const speech = { x, y: y - 7 * unit, w: w - 2 * unit, unit };
  const course = chartCourse(width, height, layout, visit, hover);
  return { x, y, hover, speech, course };
}

function drawSignal(ctx, time, visit, placement, layout) {
  const speaking = time >= visit.dock && time < visit.leave;
  drawShip(ctx, time, visit, placement, layout, speaking);
  if (!speaking) return;
  const elapsed = time - visit.dock;
  const index = Math.min(visit.lines.length - 1, Math.floor(elapsed / visit.interval));
  drawSpeech(ctx, visit.lines[index], elapsed - index * visit.interval, visit.interval,
    placement.speech, accents[visit.species]);
}
__exports.createReceiver = createReceiver;
__exports.placeSignal = placeSignal;
__exports.drawSignal = drawSignal;
}

function __mod_scene(__exports, __require) {
const { createSky } = __require('sky');
const { createEarth } = __require('earth');
const { drawFlight } = __require('transport');
const { createReceiver, placeSignal, drawSignal } = __require('signal');

const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
const point = (x, y, r) => ({ x, y, r });

// The unobstructed view keeps the original panorama. For the page background,
// place the visiting ship in a gutter when there is room.
function compose(w, h, expanded) {
  const compact = w <= 680;
  const portrait = w < h * .86;
  const scale = portrait ? w : Math.min(h, w * .62);
  if (expanded) {
    return {
      compact, expanded,
      earth: point(w * (portrait ? .24 : .125), h - scale * (portrait ? .51 : .435), w * (portrait ? .81 : .425)),
      horizonGap: scale * (portrait ? .29 : .209),
      saturn: point(w * (portrait ? .64 : .63), h * (portrait ? .37 : .46), scale * .122),
      blue: point(w * (portrait ? .25 : .865), h * .2, scale * .095),
      terra: point(w * (portrait ? .27 : .25), h * (portrait ? .48 : .365), scale * .026),
      galaxy: point(w * (portrait ? .71 : .834), h * (portrait ? .595 : .715), w * (portrait ? .2 : .126)),
      unit: Math.min(w * .0056, clamp(scale / 198, 2, 5))
    };
  }
  if (compact) {
    return {
      compact,
      earth: point(w * .16, h - scale * .335, w * .725),
      horizonGap: Math.min(98, scale * .205),
      saturn: point(w * .84, Math.min(h * .345, 275), scale * .064),
      blue: point(w * .14, Math.min(h * .2, 162), scale * .061),
      galaxy: point(w * .81, h - scale * .29, w * .18),
      unit: Math.min(2, w * .00395)
    };
  }
  const margin = (w - 1120) / 2;
  const wide = margin >= 70;
  const inset = clamp(margin / 2, 43, w * .125);
  return {
    compact, wide,
    earth: point(wide ? inset : w * .14, h - scale * .40, w * .414),
    horizonGap: wide ? Math.min(scale * .225, clamp(margin * .56, 50, 186)) : Math.min(119, scale * .17),
    saturn: point(w * .61, h * .5, scale * .126),
    blue: wide
      ? point(w - inset, h * .23, Math.min(scale * .086, Math.max(20, margin * .215)))
      : point(w * .597, Math.min(171, h * .21), scale * .056),
    terra: point(wide ? inset * 1.24 : w * .25, h * .312, scale * .024),
    galaxy: point(wide ? w - inset : w * .835, h * .715, w * .126),
    unit: wide ? clamp((margin - 8) / 40, 1.25, 4) : 2.4
  };
}

function label(button, text, alternate) {
  button.title = text;
  button.setAttribute('aria-label', text);
  button.classList.toggle('alternate', alternate);
}

function target(button, x, y, w, h) {
  Object.assign(button.style, {
    left: (x - w / 2) + 'px', top: (y - h / 2) + 'px',
    width: w + 'px', height: h + 'px'
  });
}

function start(stage) {
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const home = stage.parentNode;
  const controls = stage.querySelector('.orbit-controls');
  const menu = document.querySelector('#nav-toggle, .home-nav-toggle');
  const placeControls = () => {
    const tools = document.querySelector('.nav-tools');
    if (tools) tools.prepend(controls);
    else if (menu) menu.before(controls);
  };
  const pause = stage.querySelector('.orbit-pause');
  const expand = stage.querySelector('.orbit-expand');
  const globeControl = stage.querySelector('.orbit-earth');
  const viewer = document.createElement('dialog');
  viewer.className = 'orbit-viewer';
  viewer.setAttribute('aria-label', stage.getAttribute('aria-label'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let sky, earth;
  /* Autoplay by default: even when the OS/Chrome reports prefers-reduced-motion,
     the sky stays alive on the homepage; the pause button still lets visitors stop it. */
  let paused = false;
  let time = 0;
  const receive = createReceiver();
  let visit, placement;
  let nextVisit = paused ? 0 : .65 + Math.random() * 1.15;
  let frame = 0, last = 0;
  let lastFrameAt = 0, lastAuto = 0;
  let turn = 0, drag = null;
  let width, height, layout;

  function draw() {
    if (!layout || document.hidden) return;
    sky ??= createSky();
    earth ??= createEarth();
    const { earth: globe, horizonGap } = layout;
    if (visit && time >= visit.end) visit = null;
    if (!visit && time >= nextVisit) {
      visit = receive(time, paused);
      placement = placeSignal(width, height, layout, visit, placement);
      nextVisit = visit.end + 2.5 + Math.random() * 8;
    }
    sky(ctx, time, width, height, layout);
    ctx.save();
    ctx.translate(globe.x, globe.y);
    const depth = height - globe.y;
    drawFlight(ctx, time, globe.r, depth, horizonGap);
    earth(ctx, time, globe, depth, turn);
    ctx.restore();
    if (visit) drawSignal(ctx, time, visit, placement, layout);
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (width === rect.width && height === rect.height &&
        !!layout.expanded === viewer.open && layout.dpr === devicePixelRatio) return;
    width = rect.width;
    height = rect.height;
    const pixels = viewer.open ? 3600000 : 2400000;
    const dpi = Math.min(devicePixelRatio, 2, Math.sqrt(pixels / (width * height)));
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    layout = compose(width, height, viewer.open);
    layout.dpr = devicePixelRatio;
    const { earth } = layout;
    // Use the same circular cap for the terrain and the drag target.
    const depth = height - earth.y;
    earth.radius = (earth.r ** 2 + depth ** 2) / (2 * depth);
    // Fit the whole circle in the left gutter, even in the narrow desktop layout.
    earth.circleUnit = Math.min(3.4, earth.r / 264, earth.x / 62, depth / 108);
    globeControl.hidden = !viewer.open;
    if (viewer.open) {
      target(globeControl, width / 2, earth.y + depth / 2, width, depth);
      globeControl.style.clipPath = `circle(${earth.radius}px at ${earth.x}px ${earth.radius}px)`;
    }
    if (visit) placement = placeSignal(width, height, layout, visit);
    draw();
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    lastFrameAt = performance.now();
    if (!last) last = now;
    const elapsed = now - last;
    if (elapsed < 1000 / (viewer.open ? 30 : 24) - .5) return;
    last = now;
    time += Math.min(.1, elapsed / 1000);
    draw();
  }

  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    label(pause, paused ? 'Play animation / 播放动画' : 'Pause animation / 暂停动画', paused);
    label(expand, viewer.open ? 'Back to homepage / 返回主页' : 'View sky / 单独欣赏星空', viewer.open);
  }

  globeControl.title = globeControl.getAttribute('aria-label');
  globeControl.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    globeControl.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, start: turn, moved: false };
  });
  globeControl.addEventListener('pointermove', event => {
    if (!drag || !globeControl.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 4) return;
    drag.moved = true;
    turn = drag.start + 2 * dx / layout.earth.r;
    if (paused) draw();
  });
  globeControl.addEventListener('click', event => {
    if (!event.detail || !drag?.moved) {
      turn += Math.PI / 4;
      draw();
    }
    drag = null;
  });
  globeControl.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    turn += (event.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 12;
    draw();
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    update();
  });
  expand.hidden = !viewer.showModal;
  expand.addEventListener('click', () => {
    if (viewer.open) return viewer.close();
    document.body.append(viewer);
    stage.prepend(controls);
    viewer.append(stage);
    viewer.showModal();
    update();
    resize();
    expand.focus({ preventScroll: true });
  });
  viewer.addEventListener('close', () => {
    placeControls();
    home.prepend(stage);
    viewer.remove();
    update();
    resize();
    expand.focus({ preventScroll: true });
  });

  document.addEventListener('visibilitychange', () => {
    update();
    if (!document.hidden) draw();
  });
  /* Fallback driver: some environments (background tabs, embedded previews,
     power-saving modes) throttle or suspend requestAnimationFrame. If no frame
     has arrived for a while while the page is visible, keep the sky alive. */
  setInterval(() => {
    if (paused || document.hidden || !layout) return;
    const now = performance.now();
    if (now - lastFrameAt < 400) { lastAuto = now; return; }
    const dt = lastAuto ? Math.min(.1, (now - lastAuto) / 1000) : 1 / 24;
    lastAuto = now;
    time += dt;
    draw();
  }, 100);
  new ResizeObserver(resize).observe(stage);
  update();
  placeControls();
  controls.hidden = false;
}

const stage = document.querySelector('.profile-orbit');
if (stage) start(stage);

}
  __mods['sky'] = __mod_sky;
  __mods['animals'] = __mod_animals;
  __mods['people'] = __mod_people;
  __mods['transport'] = __mod_transport;
  __mods['earth'] = __mod_earth;
  __mods['visitors'] = __mod_visitors;
  __mods['dialogue'] = __mod_dialogue;
  __mods['starship'] = __mod_starship;
  __mods['journey'] = __mod_journey;
  __mods['signal'] = __mod_signal;
  __mods['scene'] = __mod_scene;
  __require('scene');
})();
