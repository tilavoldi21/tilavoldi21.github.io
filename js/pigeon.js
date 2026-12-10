// Yordamchi funksiya: Egri chiziqli trubka (tomirlar, ichaklar, suyaklar uchun)
function createTube(points, radius, material, tubularSegments = 24, radialSegments = 10) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
    return new THREE.Mesh(geo, material);
}

// 1. TASHQI KO'RINISH (Silliq anatomik tana va patlar)
const featherLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, transparent: true, opacity: 1 });
const featherDark = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, transparent: true, opacity: 1 });
const neckMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x4c1d95, emissiveIntensity: 0.5, metalness: 0.45, roughness: 0.3, transparent: true, opacity: 1 });
const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8, transparent: true, opacity: 1 });
const legMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45, transparent: true, opacity: 1 });

// Aerodinamik tana
const torsoPoints = [
    new THREE.Vector2(0.01, -0.95), new THREE.Vector2(0.22, -0.75),
    new THREE.Vector2(0.46, -0.35), new THREE.Vector2(0.54, 0.15),
    new THREE.Vector2(0.42, 0.58),  new THREE.Vector2(0.01, 0.82)
];
const torsoGeo = new THREE.LatheGeometry(torsoPoints, 28);
torsoGeo.rotateX(Math.PI / 2 - 0.25);
torsoGeo.scale(0.88, 1.0, 1.0);
const torso = new THREE.Mesh(torsoGeo, featherLight);
torso.position.set(0, 0.86, 0.02);
pigeonGroup.add(torso);
registerPart(torso, "torso");

// Bosh va egilgan bo'yin
const headGroup = new THREE.Group();
headGroup.position.set(0, 1.24, 0.68);
pigeonGroup.add(headGroup);

const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.56, 24), neckMat);
neck.position.set(0, 0.21, 0.04); neck.rotation.x = 0.24;
headGroup.add(neck);
registerPart(neck, "neck");

const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), featherLight);
head.scale.set(0.92, 1.0, 1.15);
head.position.set(0, 0.50, 0.14);
headGroup.add(head);
registerPart(head, "head");

const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 16), stripeMat);
beak.position.set(0, 0.46, 0.42); beak.rotation.x = Math.PI / 2 + 0.18;
headGroup.add(beak);
registerPart(beak, "beak");

const cere = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true }));
cere.scale.set(1.15, 0.75, 0.85); cere.position.set(0, 0.50, 0.33);
headGroup.add(cere);

const eyeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, transparent: true });
const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true });
[-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 14), eyeMat);
    eye.position.set(side * 0.16, 0.53, 0.21);
    headGroup.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), pupilMat);
    pupil.position.set(side * 0.185, 0.53, 0.22);
    headGroup.add(pupil);
    registerPart(eye, "eyes");
});

// Qatlamli qoqish patlariga ega qanotlar
const leftWing = new THREE.Group(); leftWing.position.set(-0.40, 0.96, 0.16); pigeonGroup.add(leftWing);
const rightWing = new THREE.Group(); rightWing.position.set(0.40, 0.96, 0.16); pigeonGroup.add(rightWing);

function buildWing(group, side) {
    for (let i = 0; i < 8; i++) {
        const fGeo = new THREE.BoxGeometry(0.03, 0.42 - i * 0.02, 0.18);
        const fMesh = new THREE.Mesh(fGeo, i % 3 === 0 ? stripeMat : featherDark);
        fMesh.position.set(side * (0.06 + i * 0.01), -0.14 - i * 0.015, -0.12 - i * 0.12);
        fMesh.rotation.set(-0.15, side * 0.08, side * 0.18);
        group.add(fMesh);
        if (i === 2) registerPart(fMesh, "wings");
    }
}
buildWing(leftWing, -1);
buildWing(rightWing, 1);

// Yelpig'ichsimon dum patlari
const tailGroup = new THREE.Group();
tailGroup.position.set(0, 0.58, -0.78);
pigeonGroup.add(tailGroup);
for (let i = -3; i <= 3; i++) {
    const tf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.78), i === -3 || i === 3 ? stripeMat : featherDark);
    tf.position.set(i * 0.055, 0, -0.25);
    tf.rotation.set(-0.32, i * 0.07, 0);
    tailGroup.add(tf);
    if (i === 0) registerPart(tf, "tail");
}

// Panjali oyoqlar
[-1, 1].forEach(side => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.46, 12), legMat);
    leg.position.set(side * 0.17, 0.24, -0.05);
    pigeonGroup.add(leg);
    registerPart(leg, "legs");
    [-0.25, 0, 0.25].forEach(ang => {
        const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.16, 8), legMat);
        toe.rotation.set(Math.PI / 2, 0, ang);
        toe.position.set(side * 0.17 + Math.sin(ang) * 0.04, 0.015, 0.02);
        pigeonGroup.add(toe);
    });
});
