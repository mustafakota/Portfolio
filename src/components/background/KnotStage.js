import {
  ACESFilmicToneMapping,
  AmbientLight,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  Euler,
  FloatType,
  FrontSide,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Quaternion,
  RGBAFormat,
  Scene,
  ShadowMaterial,
  Shape,
  ShapeGeometry,
  Sphere,
  Vector2,
  Vector3,
  VSMShadowMap,
  WebGLRenderer
} from 'three'
import gsap from 'gsap'
import { knotPoint } from '../../features/hero/knotShape'
import { opening } from '../../features/hero/openingStore'
import { getTheme } from '../../features/theme/theme'
import { framePath, lineIntoPillPath, linePath, nearestOnPath, pulsePath, quiltPath, windowPath } from './strandPaths'

// Points along the strand. Phones get by with half: everything there is smaller.
const N = window.innerWidth < 700 ? 360 : 720
const S = N / 240 // distances along the strand below are written for 240 points
const RADIAL = 16 // points around it
const CAMERA_Z = 8
const TAU = Math.PI * 2
const UP = new Vector3(0, 1, 0)

const ACCENT = '#ff6a35'
const CHROME = '#8b8d96'

// If a device can't keep up, the strand is drawn with fewer pixels, one step at a time
const EASIER = [1.5, 1.2]
const TOO_SLOW = 0.024 // seconds per frame, about 40 a second

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const ringDistance = (i, j) => {
  const d = Math.abs(i - j)
  return Math.min(d, N - d)
}

/**
 * Lets the graphics chip build the strand. It only gets a line of points; every
 * vertex knows its ring and its place on that ring, and finds its own position.
 */
function sweepAlong(material, strandMap) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.strandMap = { value: strandMap }
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform highp sampler2D strandMap;
        vec4 strandRow(int row) { return texelFetch(strandMap, ivec2(int(position.x + 0.5), row), 0); }
        vec3 strandNormal() { return strandRow(1).xyz * position.y + strandRow(2).xyz * position.z; }`
      )
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = strandNormal();')
      .replace('#include <begin_vertex>', 'vec3 transformed = strandRow(0).xyz + strandNormal() * strandRow(0).w;')
  }
  return material
}

/** Studio softboxes for the chrome to reflect. Replaces a 1.5 MB HDR download. */
function buildStudio() {
  const studio = new Scene()
  const add = (geometry, color, intensity, position, side = FrontSide) => {
    const material = new MeshBasicMaterial({ color, side })
    material.color.multiplyScalar(intensity)
    const mesh = new Mesh(geometry, material)
    mesh.position.set(...position)
    if (side === FrontSide) mesh.lookAt(0, 0, 0)
    studio.add(mesh)
  }
  add(new BoxGeometry(40, 40, 40), '#1b1b20', 1, [0, 0, 0], BackSide)
  add(new PlaneGeometry(16, 5), '#ffffff', 7, [0, 12, 4])
  add(new PlaneGeometry(4.5, 15), '#eef1ff', 6, [-13, 2, 4])
  add(new PlaneGeometry(2.5, 13), '#ffffff', 6, [13, 3, 2])
  add(new PlaneGeometry(10, 7), '#c9cedb', 1.5, [6, 5, 13])
  add(new PlaneGeometry(7, 9), '#aab0c0', 0.9, [-8, -4, 12])
  add(new PlaneGeometry(14, 2), ACCENT, 1.5, [3, -12, 3])
  return studio
}

export default class KnotStage {
  constructor(container, { reduced, finePointer, onLost }) {
    this.container = container
    this.reduced = reduced
    this.finePointer = finePointer

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer = renderer
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, finePointer ? 2 : 1.75))
    // Reading back shader logs makes the page wait for the graphics driver
    renderer.debug.checkShaderErrors = import.meta.env.DEV
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = VSMShadowMap
    renderer.domElement.style.display = 'block'
    renderer.domElement.addEventListener('webglcontextlost', onLost, { once: true })
    container.appendChild(renderer.domElement)

    this.scene = new Scene()
    this.camera = new PerspectiveCamera(45, 1, 0.1, 40)
    this.camera.position.z = CAMERA_Z
    this.buildLights()
    this.buildStrand()
    this.buildPortraitProxy()

    this.active = null // the element the strand is holding right now
    this.shape = undefined // and the shape it asked for
    this.shapeTime = 0
    this.colors = new Map()
    this.tint = new Color()
    this.heroK = 1 // 1 while that element is the portrait
    this.T = 0 // 0 = tangled, 1 = framing the portrait
    this.origin = this.bead // the strand comes loose outwards from here
    this.loose = 0
    this.grab = -1
    this.hover = -1
    this.pointer = { x: -1e4, y: -1e4, nx: 0, ny: 0, target: null }
    this.look = { x: 0, y: 0 }
    this.time = 0
    this.last = 0
    this.touched = false
    this.revealedAt = 0

    this.q = new Quaternion()
    this.euler = new Euler()
    this.tmp = new Vector3()
    this.tabAxis = new Vector3(0, 1, 0)
    this.pace = { frames: 0, time: 0 }
    this.awake = false // whether anything is pulling, strumming or still settling

    this.resize = this.resize.bind(this)
    this.tick = this.tick.bind(this)
    this.onMove = this.onMove.bind(this)
    this.onDown = this.onDown.bind(this)
    this.onUp = this.onUp.bind(this)

    window.addEventListener('resize', this.resize)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    window.addEventListener('pointerdown', this.onDown)
    window.addEventListener('pointerup', this.onUp)
    window.addEventListener('pointercancel', this.onUp)

    this.resize()
    opening.ripple = () => this.pluck(this.bead, 5)
    opening.toggle = () => (opening.get().solved ? this.tangle() : this.untangle(this.bead))
    if (reduced) {
      this.T = 1
      opening.set({ solved: true })
    }
    this.ready = false
    this.prepared = this.prepare()
    gsap.ticker.add(this.tick)
  }

  /**
   * Compiles every shader in the background first, so the loader keeps moving.
   * three.js would otherwise freeze the page while it builds the reflections. The
   * filter shaders are private to PMREMGenerator (three 0.184); if they ever move,
   * this still works, just with the freeze.
   */
  async prepare() {
    const { renderer, scene, camera } = this
    const studio = buildStudio()
    const pmrem = new PMREMGenerator(renderer)
    pmrem._setSize?.(256)
    const draft = pmrem._allocateTargets?.()
    const jobs = []
    if (draft) {
      const filters = new Scene()
      for (const material of [pmrem._ggxMaterial, pmrem._blurMaterial]) {
        if (material) filters.add(new Mesh(pmrem._lodMeshes[0].geometry, material))
      }
      renderer.setRenderTarget(draft)
      jobs.push(renderer.compileAsync(studio, camera), renderer.compileAsync(filters, camera))
      renderer.setRenderTarget(null)
      scene.environment = draft.texture // same kind of texture as the finished one
    }
    jobs.push(renderer.compileAsync(scene, camera))
    await Promise.all(jobs)

    this.studio = pmrem.fromScene(studio, 0.025)
    scene.environment = this.studio.texture
    draft?.dispose()
    pmrem.dispose()
    studio.traverse((object) => {
      object.geometry?.dispose()
      object.material?.dispose()
    })
    this.ready = true
  }

  /* ---------------------------------------------------------------- build */

  buildLights() {
    this.scene.add(new AmbientLight('#ffffff', 0.4))
    const key = new DirectionalLight('#ffffff', 1.6)
    key.position.set(-3, 5, 6)
    key.castShadow = true
    key.shadow.mapSize.set(512, 512)
    key.shadow.radius = 4
    key.shadow.blurSamples = 8
    key.shadow.bias = -0.0005
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 16 })
    this.key = key
    this.scene.add(key, key.target)
    this.glint = new PointLight('#ffffff', 0, 3, 1.6)
    this.scene.add(this.glint)
  }

  buildStrand() {
    this.knot = new Float32Array(N * 3)
    const p = [0, 0, 0]
    for (let i = 0; i < N; i++) {
      knotPoint((i / N) * TAU * 2, p)
      this.knot.set(p, i * 3)
    }

    // The orange tab sits on the loop that reaches out to the right and forward
    this.bead = 0
    let best = -Infinity
    for (let i = 0; i < N; i++) {
      const score = this.knot[i * 3] + this.knot[i * 3 + 1] * 0.35 + this.knot[i * 3 + 2] * 0.9
      if (score > best) {
        best = score
        this.bead = i
      }
    }

    this.target = new Float32Array(N * 3)
    this.point = new Float32Array(N * 3)
    this.offset = new Float32Array(N * 3)
    this.velocity = new Float32Array(N * 3)
    this.radius = new Float32Array(N)
    // Where the strand wants to be, and how much of the last move is still to go
    this.goal = new Float32Array(N * 3)
    this.goalRadius = new Float32Array(N)
    this.rest = new Float32Array(N * 3)
    this.restVelocity = new Float32Array(N * 3)
    this.restRadius = new Float32Array(N)
    this.path = new Float32Array(N * 3)
    this.direction = 1
    this.screen = new Float32Array(N * 2)
    this.arch = new Float32Array(N * 3)
    this.normals = new Float32Array(N * 3)

    // Three rows: position and thickness, then the two directions across the strand
    this.strandData = new Float32Array(N * 3 * 4)
    this.strandMap = new DataTexture(this.strandData, N, 3, RGBAFormat, FloatType)
    const rings = new Float32Array(N * RADIAL * 3)
    for (let i = 0; i < N * RADIAL; i++) {
      const angle = ((i % RADIAL) / RADIAL) * TAU
      rings.set([Math.floor(i / RADIAL), Math.cos(angle), Math.sin(angle)], i * 3)
    }
    const index = new Uint16Array(N * RADIAL * 6)
    let k = 0
    for (let i = 0; i < N; i++) {
      const ni = (i + 1) % N
      for (let j = 0; j < RADIAL; j++) {
        const nj = (j + 1) % RADIAL
        const a = i * RADIAL + j
        const b = ni * RADIAL + j
        const c = ni * RADIAL + nj
        const d = i * RADIAL + nj
        index[k++] = a
        index[k++] = d
        index[k++] = b
        index[k++] = b
        index[k++] = d
        index[k++] = c
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(rings, 3))
    // Not read by the shader, but without it three.js falls back to flat shading
    geometry.setAttribute('normal', new BufferAttribute(rings, 3))
    geometry.boundingSphere = new Sphere(new Vector3(), 20)
    geometry.setIndex(new BufferAttribute(index, 1))

    this.material = new MeshPhysicalMaterial({
      color: CHROME,
      metalness: 1,
      roughness: 0.17,
      clearcoat: 1,
      clearcoatRoughness: 0.08
    })
    sweepAlong(this.material, this.strandMap)
    this.strand = new Mesh(geometry, this.material)
    this.strand.customDepthMaterial = sweepAlong(new MeshDepthMaterial(), this.strandMap)
    this.strand.frustumCulled = false
    this.strand.castShadow = true
    this.scene.add(this.strand)

    // The pull tab: a rounded collar around the strand
    const profile = [
      [1.0, -0.5],
      [1.13, -0.48],
      [1.2, -0.4],
      [1.22, 0],
      [1.2, 0.4],
      [1.13, 0.48],
      [1.0, 0.5]
    ].map(([x, y]) => new Vector2(x, y))
    this.tab = new Mesh(
      new LatheGeometry(profile, 48),
      new MeshStandardMaterial({
        color: ACCENT,
        roughness: 0.38,
        metalness: 0.05,
        emissive: ACCENT,
        emissiveIntensity: 0.28
      })
    )
    this.tab.castShadow = true
    this.scene.add(this.tab)
  }

  /**
   * The portrait is a normal <img> underneath this transparent canvas. This
   * invisible copy of its outline hides the parts of the strand that pass
   * behind it. A second, larger sheet catches the strand's shadow on the
   * portrait and the letters.
   */
  buildPortraitProxy() {
    this.mask = new Mesh(new BufferGeometry(), new MeshBasicMaterial({ colorWrite: false }))
    this.mask.renderOrder = -1
    this.shadow = new Mesh(new PlaneGeometry(14, 10), new ShadowMaterial({ opacity: 0.34, depthWrite: false }))
    this.shadow.receiveShadow = true
    this.scene.add(this.mask, this.shadow)
    this.frame = { w: 0, h: 0, x: 0, y: 0 }
  }

  /** Rebuilds the arch when the portrait's size changes. Sizes are in world units. */
  shapeArch(w, h, corner) {
    const f = this.frame
    if (Math.abs(f.w - w) < 0.002 && Math.abs(f.h - h) < 0.002) return
    f.w = w
    f.h = h

    const outline = (PathType, grow) => {
      const hw = w / 2 + grow
      const hh = h / 2 + grow
      const c = corner + grow
      const path = new PathType()
      path.moveTo(0, -hh)
      path.lineTo(hw - c, -hh)
      path.absarc(hw - c, -hh + c, c, -Math.PI / 2, 0, false)
      path.lineTo(hw, hh - hw)
      path.absarc(0, hh - hw, hw, 0, Math.PI, false)
      path.lineTo(-hw, -hh + c)
      path.absarc(-hw + c, -hh + c, c, Math.PI, Math.PI * 1.5, false)
      path.lineTo(0, -hh)
      return path
    }

    this.mask.geometry.dispose()
    this.mask.geometry = new ShapeGeometry(outline(Shape, 0), 48)

    this.thin = w * 0.015
    const spaced = outline(Path, this.thin * 0.9).getSpacedPoints(N)
    // The tab comes to rest on the arch's right shoulder
    const restX = Math.cos(0.7) * (w / 2)
    const restY = h / 2 - w / 2 + Math.sin(0.7) * (w / 2)
    let rest = 0
    let nearest = Infinity
    for (let i = 0; i < N; i++) {
      const d = (spaced[i].x - restX) ** 2 + (spaced[i].y - restY) ** 2
      if (d < nearest) {
        nearest = d
        rest = i
      }
    }
    // Run the arch in whichever direction needs the least travel from the knot
    const place = (direction) => {
      let cost = 0
      for (let i = 0; i < N; i++) {
        const s = spaced[(((rest + direction * (i - this.bead)) % N) + N) % N]
        this.arch[i * 3] = s.x
        this.arch[i * 3 + 1] = s.y
        cost += (s.x - this.knot[i * 3]) ** 2 + (s.y - this.knot[i * 3 + 1]) ** 2
      }
      return cost
    }
    const forward = place(1)
    if (place(-1) > forward) place(1)
  }

  /* -------------------------------------------------------------- targets */

  /**
   * Any element can ask to be held by the strand:
   *   data-strand="portrait"  the opening's knot and arch
   *   data-strand="frame"     a frame around it (data-strand-gap, -radius, -bead)
   *   data-strand="rail"      a line down it that grows as you scroll
   *   data-strand="button"    a line that runs in and wraps around it
   * A frame can also ask for its own data-strand-shape (quilt, window, evening or
   * panic), a data-strand-tint and a data-strand-tab colour.
   * The one closest to the middle of the window wins. In a data-strand-group,
   * the member marked data-strand-active (hovered or focused) comes first.
   */
  chooseTarget() {
    this.scan = (this.scan ?? 0) - 1
    if (this.scan < 0 || !this.active?.isConnected) {
      this.elements = [...document.querySelectorAll('[data-strand]')]
      this.scan = 30
    }
    const midX = window.innerWidth / 2
    const midY = window.innerHeight / 2
    let winner = null
    let best = Infinity
    const picked = new Set()
    for (const el of this.elements) {
      if (el.dataset.strandActive === undefined) continue
      const r = el.getBoundingClientRect()
      const y = (r.top + r.bottom) / 2
      const x = (r.left + r.right) / 2
      if (y > 60 && y < window.innerHeight - 20 && x > 0 && x < window.innerWidth) picked.add(el.dataset.strandGroup)
    }
    for (const el of this.elements) {
      const group = el.dataset.strandGroup
      if (group && picked.has(group) && el.dataset.strandActive === undefined) continue
      const r = el.getBoundingClientRect()
      if (!r.width && !r.height) continue
      if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue
      const away = Math.hypot(Math.max(0, r.left - midX, midX - r.right), Math.max(0, r.top - midY, midY - r.bottom))
      const centre = Math.hypot((r.left + r.right) / 2 - midX, (r.top + r.bottom) / 2 - midY)
      const score = away + centre * 0.15 - (el === this.active ? 60 : 0)
      if (score < best) {
        best = score
        winner = el
      }
    }
    return winner ?? this.active ?? this.elements[0]
  }

  /** Fills this.goal for a frame, rail or button, in world units. */
  followElement(el, switched) {
    const { kind, r, thickness } = this.measure(el)
    const path = this.path
    let beadX
    let beadY
    if (kind === 'rail') {
      const tip = Math.min(r.bottom, Math.max(r.top + 24, window.innerHeight * 0.6))
      // Nearly flat, so front and back read as one line
      linePath(N, r.left, r.top, r.left, tip, thickness * 0.2, path)
      beadX = r.left
      beadY = tip
    } else if (kind === 'button') {
      const gap = 11
      const box = { left: r.left - gap, top: r.top - gap, width: r.width + gap * 2, height: r.height + gap * 2 }
      lineIntoPillPath(N, -60, box, thickness, path)
      // The tab rides in along the line and stops where it meets the button
      const arrive = smooth(1.02, 0.72, (r.top + r.height / 2) / window.innerHeight)
      beadX = mix(-30, box.left - 16, this.reduced ? 1 : arrive)
      beadY = box.top + box.height / 2
    } else if (el.dataset.strandShape) {
      this.followShape(el, r, thickness, switched)
      return
    } else {
      const gap = Number(el.dataset.strandGap ?? 9) + thickness
      const box = { left: r.left - gap, top: r.top - gap, width: r.width + gap * 2, height: r.height + gap * 2 }
      const corner = Number(el.dataset.strandRadius ?? 16) + gap
      framePath(N, box, corner, path)
      beadX = box.left + corner + (box.width - corner * 2) * Number(el.dataset.strandBead ?? 0.86)
      beadY = box.top
    }

    this.layPath(nearestOnPath(N, path, beadX, beadY), thickness, switched)
  }

  /** The frames that belong to one project. The tab's place is part of each story. */
  followShape(el, r, thickness, switched) {
    const path = this.path
    const small = window.innerWidth < 700
    const progress = this.reduced ? 1 : easeInOut(clamp01((this.shapeTime - 0.3) / 2))
    const time = this.reduced ? 0 : this.shapeTime
    const around = (gap) => ({ left: r.left - gap, top: r.top - gap, width: r.width + gap * 2, height: r.height + gap * 2 })
    let start
    if (el.dataset.strandShape === 'quilt') {
      // The tab is the needle: one lap to open the stitches, then slowly on
      const amplitude = small ? 7 : 14
      if (small) thickness = 1.5
      const gap = (small ? 2 : 5) + thickness + amplitude
      quiltPath(N, around(gap), 16 + gap, small ? 28 : 42, amplitude, thickness, progress, path)
      start = (N / 2) * (0.12 + progress + time * 0.02)
    } else if (el.dataset.strandShape === 'window') {
      // The tab is the handle
      thickness *= 1.35
      const gap = 6 + thickness
      const box = around(gap)
      windowPath(N, box, Math.min(64, box.height * 0.17) * progress, thickness, path)
      start = nearestOnPath(N, path, box.left, box.top + box.height * 0.5)
    } else {
      const panic = el.dataset.strandShape === 'panic'
      const amplitude = panic ? (small ? 15 : 30) : small ? 2.5 : 5
      const gap = 6 + thickness + (panic ? 0 : amplitude)
      const box = around(gap)
      const radius = 16 + gap
      framePath(N, box, radius, path)
      start = nearestOnPath(N, path, box.left + box.width * (0.5 + Math.sin(time * 0.5) * 0.3), box.top)
      pulsePath(N, box, radius, panic, amplitude, time, progress, path)
    }
    this.layPath(start, thickness, switched)
  }

  /** Lays the strand along this.path (in pixels) with the tab at `start`. */
  layPath(start, thickness, switched) {
    const { path, unit } = this
    for (let i = 0; i < N; i++) {
      const o = i * 3
      path[o] = (path[o] - this.cx) * unit
      path[o + 1] = -(path[o + 1] - this.cy) * unit
      path[o + 2] *= unit
    }
    if (switched) {
      // Run whichever way round needs the least travel
      this.direction = this.travel(start, 1) <= this.travel(start, -1) ? 1 : -1
    }
    for (let i = 0; i < N; i++) {
      this.samplePath(start + this.direction * (i - this.bead), i * 3)
      this.goalRadius[i] = thickness * unit
    }
  }

  measure(el) {
    return {
      kind: el.dataset.strand,
      r: el.getBoundingClientRect(),
      thickness: window.innerWidth < 700 ? 2.4 : 3
    }
  }

  samplePath(at, o) {
    const s = ((at % N) + N) % N
    const a = Math.floor(s) % N
    const b = (a + 1) % N
    const t = s - Math.floor(s)
    for (let c = 0; c < 3; c++) this.goal[o + c] = mix(this.path[a * 3 + c], this.path[b * 3 + c], t)
  }

  travel(start, direction) {
    let cost = 0
    for (let i = 0; i < N; i += 6) {
      const s = (((Math.round(start) + direction * (i - this.bead)) % N) + N) % N
      cost += (this.path[s * 3] - this.target[i * 3]) ** 2 + (this.path[s * 3 + 1] - this.target[i * 3 + 1]) ** 2
    }
    return cost
  }

  /* -------------------------------------------------------------- actions */

  untangle(from) {
    if (opening.get().solved) return
    this.touched = true
    this.origin = from
    opening.set({ solved: true })
    gsap.to(this, {
      T: 1,
      duration: this.reduced ? 0 : 2.3,
      ease: 'power2.inOut',
      overwrite: 'auto'
    })
  }

  tangle() {
    this.touched = true
    this.origin = this.bead
    opening.set({ solved: false })
    gsap.to(this, { T: 0, duration: this.reduced ? 0 : 1.9, ease: 'power2.inOut', overwrite: 'auto' })
  }

  /* -------------------------------------------------------------- pointer */

  onMove(event) {
    this.pointer.x = event.clientX
    this.pointer.y = event.clientY
    this.pointer.target = event.target
    this.pointer.mouse = event.pointerType === 'mouse'
    if (event.pointerType === 'mouse') {
      this.pointer.nx = (event.clientX / window.innerWidth) * 2 - 1
      this.pointer.ny = (event.clientY / window.innerHeight) * 2 - 1
    }
  }

  onDown(event) {
    this.onMove(event)
    if (event.button > 0) return
    this.findHover(event.pointerType === 'mouse' ? 14 : 26)
    if (this.hover < 0) return
    if (event.pointerType !== 'mouse') {
      // Dragging has to keep scrolling the page on touch, so a tap does the job
      this.tap = { x: event.clientX, y: event.clientY, index: this.hover }
      return
    }
    event.preventDefault()
    this.touched = true
    this.grab = this.hover
    document.documentElement.style.userSelect = 'none'
  }

  onUp(event) {
    if (this.tap && event.type === 'pointerup') {
      const moved = Math.hypot(event.clientX - this.tap.x, event.clientY - this.tap.y)
      if (moved < 10) {
        this.pluck(this.tap.index, 7)
        this.untangle(this.tap.index)
      }
    }
    this.tap = null
    this.release()
  }

  release() {
    this.grab = -1
    document.documentElement.style.userSelect = ''
  }

  pluck(index, strength) {
    this.awake = true
    for (let i = 0; i < N; i++) {
      this.velocity[i * 3 + 2] += strength * Math.exp(-((ringDistance(i, index) / (9 * S)) ** 2))
    }
  }

  findHover(margin) {
    this.hover = -1
    if (this.heroK < 0.6 || !opening.get().revealed) return
    if (this.pointer.target?.closest?.('a, button, header, [role="dialog"]')) return
    let best = Infinity
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(this.screen[i * 2] - this.pointer.x, this.screen[i * 2 + 1] - this.pointer.y)
      const reach = this.radius[i] / this.unit + margin
      if (d > reach) continue
      const z = this.point[i * 3 + 2]
      if (z < -0.05 && this.behindPortrait(i)) continue
      const score = d - z * 20
      if (score < best) {
        best = score
        this.hover = i
      }
    }
  }

  behindPortrait(i) {
    const f = this.frame
    return Math.abs(this.point[i * 3] - f.x) < f.w / 2 && Math.abs(this.point[i * 3 + 1] - f.y) < f.h / 2
  }

  /* ---------------------------------------------------------------- frame */

  resize() {
    const { clientWidth: w, clientHeight: h } = this.container
    if (!w || !h) return
    // Phones report a resize whenever the address bar slides away. Nothing changed for the strand
    if (w === this.width && h === this.height) return
    this.width = w
    this.height = h
    this.renderer.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.unit = (2 * CAMERA_Z * Math.tan((45 * Math.PI) / 360)) / h
    this.cx = w / 2
    this.cy = h / 2
    this.frame && (this.frame.w = 0)
  }

  /** On phones, a strand that just sits there is drawn every other frame, which saves battery and heat. */
  resting() {
    if (this.finePointer || !this.ready) return false
    const y = window.scrollY
    const busy = y !== this.lastY || this.awake || this.heroK > 0.05 || this.shapeTime < 2.5 || this.shape === 'panic'
    this.lastY = y
    this.skipped = !busy && !this.skipped
    return this.skipped
  }

  watchPace(seconds) {
    const { pace } = this
    // Not while the loader opens, and not after a pause such as switching tabs
    if (!this.revealedAt || this.time - this.revealedAt < 1.5 || seconds > 0.25) return
    pace.frames++
    pace.time += seconds
    if (pace.frames < 45) return
    if (pace.time / pace.frames > TOO_SLOW) {
      const easier = EASIER.find((ratio) => ratio < this.renderer.getPixelRatio())
      if (easier) this.renderer.setPixelRatio(easier)
    }
    pace.frames = 0
    pace.time = 0
  }

  tick(time) {
    const rested = this.skipped
    if (this.resting()) return
    if (!rested) this.watchPace(time - this.last)
    const dt = Math.min(0.05, Math.max(0.001, time - this.last))
    this.last = time
    this.time += dt

    this.portrait ??= document.querySelector('.opening-portrait')
    if (!this.portrait?.isConnected) {
      this.portrait = null
      return
    }
    const rect = this.portrait.getBoundingClientRect()
    if (!rect.width) return
    this.shapeArch(rect.width * this.unit, rect.height * this.unit, 20 * this.unit)
    const f = this.frame
    f.x = (rect.left + rect.width / 2 - this.cx) * this.unit
    f.y = -(rect.top + rect.height / 2 - this.cy) * this.unit
    this.portraitOnScreen = rect.bottom > -100

    const next = this.chooseTarget()
    const shape = next.dataset.strandShape
    const switched = !!this.active && (next !== this.active || shape !== this.shape)
    this.active = next
    this.shape = shape
    this.shapeTime = switched ? 0 : this.shapeTime + dt
    const isHero = next.dataset.strand === 'portrait'
    this.heroK += ((isHero ? 1 : 0) - this.heroK) * (this.reduced ? 1 : Math.min(1, dt * 6))
    if (!isHero && this.grab >= 0) this.release()

    if (switched) {
      this.rest.set(this.target)
      this.restRadius.set(this.radius)
    }
    if (isHero) this.followPortrait(dt)
    else this.followElement(next, switched)
    if (switched) this.startMove()
    this.settle(dt)
    this.updatePhysics(dt)
    this.updateSurface()
    this.updateColors(dt)
    this.updateExtras()
    this.updateCursor()

    if (!this.ready) return
    this.renderer.render(this.scene, this.camera)
    if (!opening.get().stageReady) opening.set({ stageReady: true })

    // Nobody touched it: show what it does
    const { revealed, solved } = opening.get()
    if (revealed && !this.revealedAt) this.revealedAt = this.time
    if (!this.touched && !solved && isHero && this.heroK > 0.9 && this.hover < 0 && this.revealedAt && this.time - this.revealedAt > 9) {
      this.untangle(this.bead)
    }
  }

  /** The page changed what it wants held: keep the strand where it is and let it flow over. */
  startMove() {
    for (let i = 0; i < N; i++) {
      const o = i * 3
      this.rest[o] -= this.goal[o]
      this.rest[o + 1] -= this.goal[o + 1]
      this.rest[o + 2] -= this.goal[o + 2]
      this.restRadius[i] -= this.goalRadius[i]
      this.restVelocity[o + 2] += Math.min(1.4, Math.hypot(this.rest[o], this.rest[o + 1])) * 1.6
    }
  }

  /** Critically damped, and quicker near the tab, so the tab leads and the rest follows. */
  settle(dt) {
    const { rest, restVelocity, restRadius, goal, goalRadius, target, radius } = this
    for (let i = 0; i < N; i++) {
      const pace = this.reduced ? 1e3 : mix(9.5, 4.6, ringDistance(i, this.bead) / (N / 2))
      const decay = Math.exp(-pace * dt)
      for (let c = 0; c < 3; c++) {
        const k = i * 3 + c
        const push = (restVelocity[k] + pace * rest[k]) * dt
        rest[k] = (rest[k] + push) * decay
        restVelocity[k] = (restVelocity[k] - pace * push) * decay
        target[k] = goal[k] + rest[k]
      }
      restRadius[i] *= decay
      radius[i] = Math.max(0.004, goalRadius[i] + restRadius[i])
    }
  }

  followPortrait(dt) {
    const { frame: f, goal } = this
    const still = this.reduced ? 0 : 1
    this.look.x += (this.pointer.nx - this.look.x) * Math.min(1, dt * 3)
    this.look.y += (this.pointer.ny - this.look.y) * Math.min(1, dt * 3)

    // It only sways, so the tab always faces the visitor
    this.euler.set(
      -0.12 + this.look.y * 0.16 + Math.sin(this.time * 0.5) * 0.06 * still,
      -0.3 + this.look.x * 0.26 + Math.sin(this.time * 0.37) * 0.14 * still,
      0.1 + Math.sin(this.time * 0.29) * 0.05 * still
    )
    this.q.setFromEuler(this.euler)

    const halfWidth = this.cx * this.unit
    const narrow = this.camera.aspect < 0.8
    const scale = f.w * (narrow ? 0.33 : 0.43) * (1 + this.loose * 0.14)
    const cx = Math.min(f.x + f.w * 0.6, halfWidth - scale * 1.5)
    const cy = f.y + f.h * (narrow ? 0.1 : 0.05) + Math.sin(this.time * 0.9) * 0.05 * still
    // Extra reach for the left loop, so it clears the portrait's far edge
    const reach = cx - 1.5 * scale - (f.x - f.w * 0.66)

    const spread = 0.85
    const v = this.tmp
    for (let i = 0; i < N; i++) {
      const o = i * 3
      v.set(this.knot[o], this.knot[o + 1], this.knot[o + 2]).multiplyScalar(scale).applyQuaternion(this.q)
      const at = i / S
      v.x -= (1 - smooth(8, 44, ringDistance(i, 0) / S)) * reach

      // Only the loop behind the head goes behind the portrait. The stretch by the
      // shoulder stays just in front, or a strand this slim looks cut in half there.
      const front = smooth(62, 78, at) * (1 - smooth(122, 138, at))
      const above = v.z - 0.04
      v.z = mix(v.z, 0.04 + (above + Math.sqrt(above * above + 0.02)) / 2, front)
      // On phones the knot sits further over the photo, so the loop behind the head
      // comes forward later, once it's clear of the edge
      const back = narrow ? smooth(4, 20, at) * (1 - smooth(46, 80, at)) : 0
      const below = v.z + 0.12
      v.z = mix(v.z, -0.12 + (below - Math.sqrt(below * below + 0.02)) / 2, back)

      const u = ringDistance(i, this.origin) / (N / 2)
      const e = easeInOut(clamp01(this.T * (1 + spread) - spread * u))
      const swing = Math.sin(e * Math.PI) * f.w * 0.22
      goal[o] = mix(cx + v.x, f.x + this.arch[o], e)
      goal[o + 1] = mix(cy + v.y, f.y + this.arch[o + 1], e)
      goal[o + 2] = mix(0.05 + v.z, 0, e) + swing
      this.goalRadius[i] = this.thin
    }
  }

  updatePhysics(dt) {
    const { offset, velocity, target, point } = this
    let pull = 0
    if (this.grab >= 0) {
      this.awake = true
      const g = this.grab * 3
      const depth = (CAMERA_Z - point[g + 2]) / CAMERA_Z
      let px = (this.pointer.x - this.cx) * this.unit * depth - target[g]
      let py = -(this.pointer.y - this.cy) * this.unit * depth - target[g + 1]
      pull = Math.hypot(px, py)
      const limit = this.frame.w * 0.9
      if (pull > limit) {
        px *= limit / pull
        py *= limit / pull
      }
      const grip = 1 - Math.exp(-dt * 26)
      for (let i = 0; i < N; i++) {
        const w = Math.exp(-((ringDistance(i, this.grab) / (17 * S)) ** 2))
        if (w < 0.03) continue
        const o = i * 3
        const k = grip * w
        offset[o] += (px * w - offset[o]) * k
        offset[o + 1] += (py * w - offset[o + 1]) * k
        offset[o + 2] += (0.35 * w - offset[o + 2]) * k
        velocity[o] *= 1 - k
        velocity[o + 1] *= 1 - k
        velocity[o + 2] *= 1 - k
      }
    }
    const loosened = this.grab >= 0 && !opening.get().solved ? clamp01(pull / this.frame.w) : 0
    this.loose += (loosened - this.loose) * Math.min(1, dt * 8)

    this.strum(dt)

    // A spring back to shape, plus tension between neighbours so pulls travel as waves
    const steps = 4 * S
    const tension = 2600 * S * S
    const h = dt / steps
    const damping = Math.exp(-h * 3.4)
    const size = N * 3
    if (this.awake) {
      for (let s = 0; s < steps; s++) {
        for (let k = 0; k < size; k++) {
          const x = offset[k]
          const before = offset[k < 3 ? k + size - 3 : k - 3]
          const after = offset[k >= size - 3 ? k + 3 - size : k + 3]
          velocity[k] = (velocity[k] + (tension * (before + after - 2 * x) - 62 * x) * h) * damping
        }
        for (let k = 0; k < size; k++) offset[k] += velocity[k] * h
      }
      let still = this.grab < 0
      for (let k = 0; still && k < size; k++) still = Math.abs(offset[k]) < 1e-4 && Math.abs(velocity[k]) < 1e-3
      if (still) {
        this.awake = false
        offset.fill(0)
        velocity.fill(0)
      }
    }

    for (let i = 0; i < N; i++) {
      const o = i * 3
      point[o] = target[o] + offset[o]
      point[o + 1] = target[o + 1] + offset[o + 1]
      point[o + 2] = target[o + 2] + offset[o + 2]
      const k = CAMERA_Z / (CAMERA_Z - point[o + 2]) / this.unit
      this.screen[i * 2] = this.cx + point[o] * k
      this.screen[i * 2 + 1] = this.cy - point[o + 1] * k
    }

    if (this.grab >= 0 && !opening.get().solved && pull > this.frame.w * 0.62) {
      const from = this.grab
      this.release()
      this.untangle(from)
    }
  }

  /** Brushing past the strand with the mouse sets it humming, like a string. */
  strum(dt) {
    const p = this.pointer
    const vx = (p.x - (p.lastX ?? p.x)) / dt
    const vy = (p.y - (p.lastY ?? p.y)) / dt
    p.lastX = p.x
    p.lastY = p.y
    const speed = Math.hypot(vx, vy)
    if (this.reduced || !p.mouse || this.grab >= 0 || speed < 60) return
    const gain = (Math.min(speed, 1600) / speed) * this.unit * 0.055
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(this.screen[i * 2] - p.x, this.screen[i * 2 + 1] - p.y)
      if (d > 34) continue
      const w = 1 - d / 34
      this.awake = true
      this.velocity[i * 3] += vx * gain * w
      this.velocity[i * 3 + 1] -= vy * gain * w
    }
  }

  /** Hands the strand to the graphics chip, carrying its orientation along so it never twists. */
  updateSurface() {
    const { point, normals, radius } = this
    const data = this.strandData
    let nx = 0
    let ny = 0
    let nz = 1
    for (let i = 0; i < N; i++) {
      const o = i * 3
      const a = ((i + N - 1) % N) * 3
      const b = ((i + 1) % N) * 3
      let tx = point[b] - point[a]
      let ty = point[b + 1] - point[a + 1]
      let tz = point[b + 2] - point[a + 2]
      const tl = Math.hypot(tx, ty, tz) || 1
      tx /= tl
      ty /= tl
      tz /= tl
      if (i === 0 && Math.abs(tz) > 0.9) {
        nx = 1
        nz = 0
      }
      const along = nx * tx + ny * ty + nz * tz
      nx -= along * tx
      ny -= along * ty
      nz -= along * tz
      const nl = Math.hypot(nx, ny, nz) || 1
      nx /= nl
      ny /= nl
      nz /= nl
      normals[o] = nx
      normals[o + 1] = ny
      normals[o + 2] = nz
      const bx = ty * nz - tz * ny
      const by = tz * nx - tx * nz
      const bz = tx * ny - ty * nx
      if (i === this.bead) this.tabAxis.set(tx, ty, tz)
      const k = i * 4
      data[k] = point[o]
      data[k + 1] = point[o + 1]
      data[k + 2] = point[o + 2]
      data[k + 3] = radius[i]
      const across = (N + i) * 4
      data[across] = nx
      data[across + 1] = ny
      data[across + 2] = nz
      const up = (N * 2 + i) * 4
      data[up] = bx
      data[up + 1] = by
      data[up + 2] = bz
    }
    this.closeSeam()
    this.strandMap.needsUpdate = true
  }

  /** After one lap the carried orientation is slightly off; relink the last ring to match the first. */
  closeSeam() {
    const last = (N - 1) * 3
    const n = this.normals
    const p = this.point
    // Angle of ring 0's first vertex measured in the last ring's frame
    const dx = n[0]
    const dy = n[1]
    const dz = n[2]
    let tx = p[0] - p[last]
    let ty = p[1] - p[last + 1]
    let tz = p[2] - p[last + 2]
    const tl = Math.hypot(tx, ty, tz) || 1
    tx /= tl
    ty /= tl
    tz /= tl
    const bx = ty * n[last + 2] - tz * n[last + 1]
    const by = tz * n[last] - tx * n[last + 2]
    const bz = tx * n[last + 1] - ty * n[last]
    const angle = Math.atan2(dx * bx + dy * by + dz * bz, dx * n[last] + dy * n[last + 1] + dz * n[last + 2])
    const shift = ((Math.round((angle / TAU) * RADIAL) % RADIAL) + RADIAL) % RADIAL
    if (shift === this.seam) return
    this.seam = shift
    const index = this.strand.geometry.index
    let k = (N - 1) * RADIAL * 6
    for (let j = 0; j < RADIAL; j++) {
      const nj = (j + 1) % RADIAL
      const a = (N - 1) * RADIAL + j
      const d = (N - 1) * RADIAL + nj
      const b = (j - shift + RADIAL) % RADIAL
      const c = (nj - shift + RADIAL) % RADIAL
      index.array.set([a, d, b, b, d, c], k)
      k += 6
    }
    index.needsUpdate = true
  }

  color(value) {
    if (!this.colors.has(value)) this.colors.set(value, new Color(value))
    return this.colors.get(value)
  }

  /** Each project can lend the strand its own colours. */
  updateColors(dt) {
    const { strandTint, strandTab, strandShape } = this.active.dataset
    const light = getTheme() === 'light'
    const k = this.reduced || light !== this.light ? 1 : 1 - Math.exp(-dt * 3.5)
    this.light = light
    // Polished metal shines white, which would vanish on a light page: use a darker metal there
    this.tint.copy(this.color(strandTint ?? CHROME)).multiplyScalar(!light ? 1 : strandTint ? 0.75 : 0.42)
    this.material.color.lerp(this.tint, k)
    this.scene.environmentIntensity = light ? 0.8 : 1
    // Window frames are brushed aluminium, everything else is polished
    this.material.roughness += ((strandShape === 'window' ? 0.36 : 0.17) - this.material.roughness) * k
    this.tab.material.color.lerp(this.color(strandTab ?? ACCENT), k)
    this.tab.material.emissive.copy(this.tab.material.color)
  }

  updateExtras() {
    const { frame: f, heroK } = this
    const b = this.bead * 3
    const r = this.radius[this.bead]
    this.tab.position.set(this.point[b], this.point[b + 1], this.point[b + 2])
    this.tab.quaternion.setFromUnitVectors(UP, this.tabAxis)
    const active = this.hover >= 0 || this.grab >= 0
    const waiting = heroK > 0.5 && !opening.get().solved
    const pulse = this.reduced || !waiting ? 0 : (Math.sin(this.time * 2.6) + 1) * 0.5
    this.tab.material.emissiveIntensity += ((active ? 0.85 : 0.22 + pulse * 0.3) - this.tab.material.emissiveIntensity) * 0.15
    // The strand is slim, so the tab is chunkier, most of all while it waits to be pulled
    const grow = mix(2, mix(2.3, 1.7, clamp01(this.T)), heroK)
    this.tab.scale.set(r * grow, r * 2 * grow, r * grow)

    this.mask.visible = this.portraitOnScreen
    this.shadow.visible = heroK > 0.02
    this.renderer.shadowMap.autoUpdate = this.shadow.visible
    this.shadow.material.opacity = (this.light ? 0.2 : 0.34) * heroK
    this.mask.position.set(f.x, f.y, 0)
    this.shadow.position.set(f.x, f.y, 0.004)
    const lightX = f.x * heroK
    const lightY = f.y * heroK
    this.key.position.set(lightX - 3, lightY + 5, 6)
    this.key.target.position.set(lightX, lightY, 0)

    // A light that keeps travelling around the finished frame
    const lap = Math.floor(((this.time * 0.11) % 1) * N) * 3
    this.glint.intensity = this.reduced ? 0 : 5 * mix(1, smooth(0.8, 1, this.T), heroK)
    this.glint.position.set(this.point[lap], this.point[lap + 1], 0.45)
  }

  updateCursor() {
    if (!this.finePointer) return
    if (this.grab < 0) this.findHover(12)
    const cursor = this.grab >= 0 ? 'pulling' : this.hover >= 0 ? 'pull' : null
    opening.set({ cursor })
  }

  dispose() {
    gsap.ticker.remove(this.tick)
    gsap.killTweensOf(this)
    window.removeEventListener('resize', this.resize)
    window.removeEventListener('pointermove', this.onMove)
    window.removeEventListener('pointerdown', this.onDown)
    window.removeEventListener('pointerup', this.onUp)
    window.removeEventListener('pointercancel', this.onUp)
    this.release()
    this.renderer.domElement.remove()
    this.prepared.then(() => {
      this.scene.traverse((object) => {
        object.geometry?.dispose()
        object.material?.dispose()
      })
      this.strand.customDepthMaterial.dispose()
      this.strandMap.dispose()
      this.studio.dispose()
      this.renderer.dispose()
    })
    opening.toggle = null
    opening.ripple = null
  }
}
