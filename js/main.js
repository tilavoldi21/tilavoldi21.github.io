// Asosiy 3D sahna, kamera, yorug'lik va global o'zgaruvchilar
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(3.2, 1.7, 3.4);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 1.5;
controls.maxDistance = 8.0;
controls.target.set(0, 0.8, 0.05);

// Yorug'lik tizimi
const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
dirLight.position.set(4, 8, 5);
scene.add(dirLight);

const backLight = new THREE.DirectionalLight(0x38bdf8, 0.4);
backLight.position.set(-4, 3, -5);
scene.add(backLight);

// Laboratoriya panjarasi (pol)
const gridHelper = new THREE.GridHelper(6, 16, 0x38bdf8, 0x1e293b);
scene.add(gridHelper);

// Global guruhlar va ro'yxatlar
const pigeonGroup = new THREE.Group();
scene.add(pigeonGroup);

const outerParts = [];
const interactiveMeshes = [];

function registerPart(mesh, organId, isOuter = true) {
    mesh.userData = { organId: organId };
    interactiveMeshes.push(mesh);
    if (isOuter) outerParts.push(mesh);
}

// Ekran o'lchami o'zgarganda moslashish
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
