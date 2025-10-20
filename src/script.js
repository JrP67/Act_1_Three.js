import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import gsap from 'gsap'
import * as dat from 'lil-gui'

const canvas = document.querySelector('canvas.webgl')

const parameters = {
    color: '#ff0000',
    spin: () =>
    {
        gsap.to(planetA.rotation, { duration: 2, y: planetA.rotation.y + Math.PI * 2 })
        gsap.to(planetB.rotation, { duration: 2, y: planetB.rotation.y + Math.PI * 2 })
        gsap.to(planetTorA.rotation, { duration: 2, y: planetTorA.rotation.y + Math.PI * 2 })
    }
}

const scene = new THREE.Scene()

/**
 * Object
 */
import { MeshStandardMaterial } from 'three'

const material = new THREE.MeshStandardMaterial({ color: parameters.color })
const material1 = new THREE.MeshStandardMaterial({ color: parameters.color })
const material4 = new THREE.MeshStandardMaterial({ color: parameters.color })

const planetTorA = new THREE.Mesh(new THREE.TorusGeometry(1.5, .15, 16, 32), material) // ring for planet A
const planetSphereA = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshStandardMaterial({ color: 'orange' })) // planet A
const planetTorB = new THREE.Mesh(new THREE.TorusGeometry(2, .15, 16, 32), material4) // second ring for planet A (outer)

const planetTorC = new THREE.Mesh(new THREE.TorusGeometry(1.5, .3, 16, 32), material1) // ring for planet B
const planetSphereB = new THREE.Mesh(new THREE.SphereGeometry(.9, 32, 32), new THREE.MeshStandardMaterial({ color: 'orange' })) // planet B

// Create groups so each planet (sphere) carries its rings with it
const planetA = new THREE.Group()
planetSphereA.position.set(0, 0, 0)
planetTorA.position.set(0, 0, 0)
planetTorA.rotation.x = Math.PI * 0.5 // make ring lie on equator
planetTorA.renderOrder = 1
planetTorB.position.set(0, 0, 0)
planetTorB.rotation.x = Math.PI * 0.5
planetA.add(planetSphereA, planetTorA, planetTorB)
planetA.position.x = 5
scene.add(planetA)

const planetB = new THREE.Group()
planetSphereB.position.set(0, 0, 0)
planetTorC.position.set(0, 0, 0)
planetTorC.rotation.x = Math.PI * 0.5
planetB.add(planetSphereB, planetTorC)
planetB.position.x = -5
scene.add(planetB)

/**
 * Particles -> converted to trails for planetA and planetB
 */
const particlesCount = 10000
const positions = new Float32Array(particlesCount * 3)
const particlesGeometry = new THREE.BufferGeometry()

// Points material (shared)
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.03,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    vertexColors: true
})

// Colors buffer
const colors = new Float32Array(particlesCount * 3)

// create two trails (one for planetA, one for planetB)
const groupCount = Math.floor(particlesCount / 2)
const baseColor1 = new THREE.Color('#ff0066') // trail color for planetA
const baseColor2 = new THREE.Color('#00ffff') // trail color for planetB

// Initialize trail buffers: fill with the planets' starting positions and fading colors
for (let i = 0; i < groupCount; i++) {
    const i3 = i * 3
    // start all trail points at planetA position
    positions[i3] = planetA.position.x
    positions[i3 + 1] = planetA.position.y
    positions[i3 + 2] = planetA.position.z

    // fade factor: head (0) -> 1, tail -> 0
    const fade = 1 - i / groupCount
    colors[i3] = baseColor1.r * fade
    colors[i3 + 1] = baseColor1.g * fade
    colors[i3 + 2] = baseColor1.b * fade
}

// second group: offset index in positions/colors arrays (planetB)
for (let i = 0; i < groupCount; i++) {
    const i3 = (groupCount + i) * 3
    positions[i3] = planetB.position.x
    positions[i3 + 1] = planetB.position.y
    positions[i3 + 2] = planetB.position.z

    const fade = 1 - i / groupCount
    colors[i3] = baseColor2.r * fade
    colors[i3 + 1] = baseColor2.g * fade
    colors[i3 + 2] = baseColor2.b * fade
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
const pointsSystem = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(pointsSystem)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 3
camera.position.y = 5
camera.position.z = 7
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Debug
 */
const particleParams = {
    spread: 0.3,
    gravity: 0.0005
}

const spiralParams = {
    speed: 0.4,
    baseRadius: 2.0,
    growth: 0.25,
    verticalAmp: 0.6,
    verticalFreq: 1.0,
    verticalDrift: 0.0
}

const gui = new dat.GUI()

const mainFolder = gui.addFolder('Main Controls')

mainFolder.addColor(parameters, 'color')
    .onChange(() =>
    {
        material.color.set(parameters.color)
        material1.color.set(parameters.color)
        material4.color.set(parameters.color)
    })

mainFolder.add(planetA.position, 'y')
    .min(-3)
    .max(3)
    .step(0.01)
    .name('planets elevation')
    .onChange(() => {
        planetB.position.y = planetA.position.y
    })

mainFolder.add(parameters, 'spin').name('Spin Planets')

const particlesFolder = gui.addFolder('Trail Effects')
particlesFolder.add(particleParams, 'spread', 0, 1, 0.1).name('trail spread')
particlesFolder.add(spiralParams, 'speed', 0.1, 5, 0.1).name('motion speed')

// Particles
particlesMaterial.size = 0.03
particlesMaterial.opacity = 0.9
particleParams.gravity = 0.0005

// Spiral motion
spiralParams.baseRadius = 2.0
spiralParams.growth = 0.25
spiralParams.verticalAmp = 0.6
spiralParams.verticalFreq = 1.0
spiralParams.verticalDrift = 0.0

// Torus parameters
const torusParams = {
    speed: 0.4,
    radius: 5.0,
    inclination: 0.12,
    precession: 0.2,
    selfSpin: 1.5
}

material.wireframe = false
material1.wireframe = false
material4.wireframe = false

planetA.visible = true
planetB.visible = true

// Update the spin parameter function as well
parameters.spin = () => {
    // spin the ring meshes (use current variables)
    gsap.to(planetTorA.rotation, { duration: 2, y: planetTorA.rotation.y + Math.PI * 2 })
    gsap.to(planetTorB.rotation, { duration: 2, y: planetTorB.rotation.y + Math.PI * 2 })
    gsap.to(planetTorC.rotation, { duration: 2, y: planetTorC.rotation.y + Math.PI * 2 })
}

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = clock.getDelta()

    // --- spiral motion for the two planet groups (planetA and planetB) ---
    const angle = elapsedTime * spiralParams.speed
    const radius = spiralParams.baseRadius + spiralParams.growth * elapsedTime

    // planetA: outward spiral
    planetA.position.x = Math.cos(angle) * radius
    planetA.position.z = Math.sin(angle) * radius
    planetA.position.y = Math.sin(angle * spiralParams.verticalFreq) * spiralParams.verticalAmp + spiralParams.verticalDrift * elapsedTime

    // planetB: mirrored / opposite spiral but same direction of motion
    const angle3 = angle + Math.PI
    const radius3 = spiralParams.baseRadius + spiralParams.growth * elapsedTime
    planetB.position.x = Math.cos(angle3) * radius3
    planetB.position.z = Math.sin(angle3) * radius3
    planetB.position.y = Math.sin(angle3 * spiralParams.verticalFreq) * spiralParams.verticalAmp + spiralParams.verticalDrift * elapsedTime

    // --- Rings: keep them attached to their planet and add ring spin / precession so they read as 3D ---
    const ringSpin = torusParams.selfSpin
    planetTorA.rotation.y += ringSpin * deltaTime
    planetTorB.rotation.y += ringSpin * 0.8 * deltaTime
    planetTorC.rotation.y += ringSpin * 1.1 * deltaTime

    // slight wobble tilt for depth
    planetTorA.rotation.x = Math.PI * 0.5 + 0.08 * Math.sin(elapsedTime * 0.7)
    planetTorB.rotation.x = Math.PI * 0.5 + 0.12 * Math.sin(elapsedTime * 0.5 + 1.0)
    planetTorC.rotation.x = Math.PI * 0.5 + 0.06 * Math.sin(elapsedTime * 0.9 + 0.5)

    // --- Trail update: use planet group world positions for particle heads ---
    // First trail: indices [0 .. groupCount-1]
    for (let i = groupCount - 1; i > 0; i--) {
        const dst = i * 3
        const src = (i - 1) * 3
        positions[dst] = positions[src]
        positions[dst + 1] = positions[src + 1]
        positions[dst + 2] = positions[src + 2]

        // color shift
        colors[dst] = colors[src]
        colors[dst + 1] = colors[src + 1]
        colors[dst + 2] = colors[src + 2]
    }
    // insert new head with slight random spread around planetA
    const head0 = 0
    positions[head0] = planetA.position.x + (Math.random() - 0.5) * particleParams.spread
    positions[head0 + 1] = planetA.position.y + (Math.random() - 0.5) * particleParams.spread * 0.5
    positions[head0 + 2] = planetA.position.z + (Math.random() - 0.5) * particleParams.spread

    // recalc colors for group1 (fade along trail)
    for (let i = 0; i < groupCount; i++) {
        const i3 = i * 3
        const fade = 1 - i / groupCount
        colors[i3] = baseColor1.r * fade
        colors[i3 + 1] = baseColor1.g * fade
        colors[i3 + 2] = baseColor1.b * fade
    }

    // Second trail: indices [groupCount .. particlesCount-1]
    for (let i = groupCount + (groupCount - 1); i > groupCount; i--) {
        const dst = i * 3
        const src = (i - 1) * 3
        positions[dst] = positions[src]
        positions[dst + 1] = positions[src + 1]
        positions[dst + 2] = positions[src + 2]

        colors[dst] = colors[src]
        colors[dst + 1] = colors[src + 1]
        colors[dst + 2] = colors[src + 2]
    }
    // insert new head for second trail around planetB
    const head1 = groupCount * 3
    positions[head1] = planetB.position.x + (Math.random() - 0.5) * particleParams.spread
    positions[head1 + 1] = planetB.position.y + (Math.random() - 0.5) * particleParams.spread * 0.5
    positions[head1 + 2] = planetB.position.z + (Math.random() - 0.5) * particleParams.spread

    // recalc colors for group2 (fade along trail)
    for (let i = 0; i < groupCount; i++) {
        const i3 = (groupCount + i) * 3
        const fade = 1 - i / groupCount
        colors[i3] = baseColor2.r * fade
        colors[i3 + 1] = baseColor2.g * fade
        colors[i3 + 2] = baseColor2.b * fade
    }

    // mark buffers updated
    particlesGeometry.attributes.position.needsUpdate = true
    particlesGeometry.attributes.color.needsUpdate = true

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

const ambientLight = new THREE.AmbientLight(0xffffff, 0.45)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7) 
directionalLight.position.set(5, 10, 7)
scene.add(directionalLight)

const fillLight = new THREE.PointLight(0xffeecc, 0.25)
fillLight.position.set(-4, 3, -4)
scene.add(fillLight)

tick()