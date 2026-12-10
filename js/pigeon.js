// Materiallar
const featherLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6, transparent: true, opacity: 1 });
const featherDark = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, transparent: true, opacity: 1 });
const neckMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x3b0764, emissiveIntensity: 0.45, metalness: 0.4, roughness: 0.35, transparent: true, opacity: 1 });
const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8, transparent: true, opacity: 1 });
const legMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45, transparent: true, opacity: 1 });

// 1. TANA
const torsoGeo = new THREE.SphereGeometry(0.62, 24, 24);
torsoGeo.scale(0.82, 0.92, 1.48);
const torso = new THREE.Mesh(torsoGeo, featherLight);
torso.position.set(0, 0.84, 0);
torso.rotation.x = -0.28;
pigeonGroup.add(torso);
registerPart(torso, "torso");

// 2. BOSH VA BO'YIN
const headGroup = new THREE.Group();
headGroup.position.set(0, 1.24, 0.68);
pigeonGroup.add(headGroup);

const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.35, 0.56, 20), neckMat);
neck.position.set(0, 0.21, 0.04);
neck.rotation.x = 0.22;
headGroup.add(neck);
registerPart(neck, "neck");

const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), featherLight);
head.position.set(0, 0.50, 0.14);
headGroup.add(head);
registerPart(head, "head");

// Tumshuq va burun mumchasi
const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 12), stripeMat);
beak.position.set(0, 0.46, 0.42);
beak.rotation.x = Math.PI / 2 + 0.15;
headGroup.add(beak);
registerPart(beak, "beak");

const cere = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true }));
cere.scale.set(1.1, 0.7, 0.8);
cere.position.set(0, 0.50, 0.33);
headGroup.add(cere);

// Ko'zlar
const eyeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, transparent: true });
const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true });
[-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), eyeMat);
    eye.position.set(side * 0.17, 0.53, 0.22);
    headGroup.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), pupilMat);
    pupil.position.set(side * 0.195, 0.53, 0.23);
    headGroup.add(pupil);
    registerPart(eye, "eyes");
});

// 3. QANOTLAR
const leftWing = new THREE.Group();
leftWing.position.set(-0.42, 0.96, 0.15);
pigeonGroup.add(leftWing);

const rightWing = new THREE.Group();
rightWing.position.set(0.42, 0.96, 0.15);
pigeonGroup.add(rightWing);

function buildWing(group, side) {
    const wingMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 1.15), featherDark);
    wingMesh.position.set(side * 0.06, -0.15, -0.45);
    wingMesh.rotation.z = side * 0.15;
    group.add(wingMesh);
    registerPart(wingMesh, "wings");

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.85), stripeMat);
    stripe.position.set(side * 0.065, -0.25, -0.45);
    stripe.rotation.z = side * 0.15;
    group.add(stripe);
}
buildWing(leftWing, -1);
buildWing(rightWing, 1);

// 4. DUM VA OYOQLAR
const tail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.85), featherDark);
tail.position.set(0, 0.55, -0.95);
tail.rotation.x = -0.35;
pigeonGroup.add(tail);
registerPart(tail, "tail");

[-1, 1].forEach(side => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.45, 10), legMat);
    leg.position.set(side * 0.18, 0.24, -0.05);
    pigeonGroup.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.22), legMat);
    foot.position.set(side * 0.18, 0.02, 0.02);
    pigeonGroup.add(foot);
    registerPart(leg, "legs");
});

// ================= ICHKI ORGANLAR VA TIZIMLAR =================
const internalSystems = {
    xray: new THREE.Group(),
    muscles: new THREE.Group(),
    blood: new THREE.Group(),
    respiratory: new THREE.Group(),
    digestive: new THREE.Group()
};

Object.values(internalSystems).forEach(g => {
    g.visible = false;
    pigeonGroup.add(g);
});

// Skelet
const boneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3 });
const keel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.75), boneMat);
keel.position.set(0, 0.65, 0.1);
internalSystems.xray.add(keel);
registerPart(keel, "keel", false);

const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 10), boneMat);
spine.position.set(0, 0.95, -0.1);
spine.rotation.x = Math.PI / 2 - 0.3;
internalSystems.xray.add(spine);
registerPart(spine, "spine", false);

// Muskullar
const muscleMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
const pectoral = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), muscleMat);
pectoral.scale.set(0.85, 0.75, 1.25);
pectoral.position.set(0, 0.72, 0.15);
internalSystems.muscles.add(pectoral);
registerPart(pectoral, "pectoral", false);

// Yurak
const heartMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d });
const heart = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), heartMat);
heart.scale.set(0.9, 1.2, 0.9);
heart.position.set(0, 0.82, 0.32);
internalSystems.blood.add(heart);
registerPart(heart, "heart", false);

// Nafas olish
const lungMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, transparent: true, opacity: 0.85 });
const lungs = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), lungMat);
lungs.scale.set(1.1, 0.7, 1.1);
lungs.position.set(0, 0.96, 0.05);
internalSystems.respiratory.add(lungs);
registerPart(lungs, "lungs", false);

// Ovqat hazm qilish
const crop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
crop.position.set(0, 1.12, 0.55);
internalSystems.digestive.add(crop);
registerPart(crop, "crop", false);

const gizzard = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
gizzard.position.set(0, 0.74, -0.15);
internalSystems.digestive.add(gizzard);
registerPart(gizzard, "gizzard", false);
