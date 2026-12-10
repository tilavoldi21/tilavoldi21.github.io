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
// ================= ICHKI ORGANLAR TIZIMLARI =================
const internalSystems = {
    xray: new THREE.Group(),
    muscles: new THREE.Group(),
    blood: new THREE.Group(),
    respiratory: new THREE.Group(),
    digestive: new THREE.Group()
};
Object.values(internalSystems).forEach(g => { g.visible = false; pigeonGroup.add(g); });

// 2. HAQIQIY SKELET TIZIMI
const boneMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });

// Bosh suyagi va ko'z kosasi
const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), boneMat);
skull.scale.set(0.85, 0.9, 1.2); skull.position.set(0, 1.73, 0.82);
internalSystems.xray.add(skull);

// S-simon egilgan bo'yin va ko'krak umurtqalari
const spineTube = createTube([
    [0, 1.68, 0.78], [0, 1.48, 0.65], [0, 1.25, 0.58],
    [0, 1.05, 0.35], [0, 0.96, 0.0],  [0, 0.82, -0.45], [0, 0.66, -0.82]
], 0.032, boneMat, 32);
internalSystems.xray.add(spineTube);
registerPart(spineTube, "spine", false);

// 6 juft egilgan qovurg'alar
for (let i = 0; i < 6; i++) {
    const zPos = 0.28 - i * 0.11;
    [-1, 1].forEach(side => {
        const rib = createTube([
            [0, 0.95 - i * 0.02, zPos],
            [side * 0.26, 0.86 - i * 0.02, zPos + 0.02],
            [side * 0.22, 0.64 - i * 0.01, zPos + 0.06],
            [0, 0.56, zPos + 0.08]
        ], 0.013, boneMat, 16);
        internalSystems.xray.add(rib);
    });
}

// Qayiqsimon egilgan To'sh suyagi (Kil)
const keelShape = new THREE.Shape();
keelShape.moveTo(0, 0.22);
keelShape.quadraticCurveTo(0.35, 0.18, 0.55, 0.02);
keelShape.quadraticCurveTo(0.25, -0.18, -0.28, -0.10);
keelShape.lineTo(0, 0.22);
const keelGeo = new THREE.ExtrudeGeometry(keelShape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 });
keelGeo.rotateY(Math.PI / 2);
const keel = new THREE.Mesh(keelGeo, boneMat);
keel.position.set(-0.012, 0.56, 0.12);
internalSystems.xray.add(keel);
registerPart(keel, "keel", false);

// Qanot va oyoq suyaklari
[-1, 1].forEach(side => {
    const wingBone = createTube([
        [side * 0.22, 0.96, 0.22], [side * 0.36, 0.85, -0.05], [side * 0.32, 0.76, 0.18], [side * 0.35, 0.68, -0.35]
    ], 0.018, boneMat, 18);
    internalSystems.xray.add(wingBone);

    const legBone = createTube([
        [side * 0.16, 0.72, -0.15], [side * 0.18, 0.48, 0.02], [side * 0.17, 0.24, -0.06], [side * 0.17, 0.02, 0.04]
    ], 0.018, boneMat, 18);
    internalSystems.xray.add(legBone);
});

// 3. MUSKUL TIZIMI (Ko'krak, yelka va son mushaklari)
const muscleMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 });
[-1, 1].forEach(side => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 20), muscleMat);
    pec.scale.set(0.65, 0.85, 1.45);
    pec.position.set(side * 0.16, 0.66, 0.14);
    pec.rotation.z = side * -0.25;
    internalSystems.muscles.add(pec);
    registerPart(pec, "pectoral", false);

    const thighMuscle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), muscleMat);
    thighMuscle.scale.set(0.8, 1.4, 1.0);
    thighMuscle.position.set(side * 0.20, 0.58, -0.12);
    internalSystems.muscles.add(thighMuscle);
});
// 4. QON AYLANISH TIZIMI (4 kamerali yurak + Arteriya va Vena tomirlari)
const arteryMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, roughness: 0.3 });
const veinMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1e3a8a, roughness: 0.3 });

const heart = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 18), arteryMat);
heart.rotation.x = Math.PI + 0.2;
heart.position.set(0.02, 0.78, 0.28);
internalSystems.blood.add(heart);
registerPart(heart, "heart", false);

// Aorta, uyqu, qanot va oyoq arteriyalari
const aorta = createTube([[0.02, 0.86, 0.28], [0.04, 0.94, 0.22], [0, 0.90, -0.15], [0, 0.74, -0.55]], 0.018, arteryMat);
const carotid = createTube([[0.03, 0.92, 0.25], [0.02, 1.35, 0.62], [0.02, 1.68, 0.78]], 0.012, arteryMat);
const venaCava = createTube([[-0.03, 0.85, 0.26], [-0.03, 1.35, 0.60], [-0.03, 0.72, -0.50]], 0.015, veinMat);
internalSystems.blood.add(aorta, carotid, venaCava);

[-1, 1].forEach(side => {
    const wingArt = createTube([[0.02, 0.90, 0.24], [side * 0.34, 0.88, 0.05], [side * 0.36, 0.74, -0.25]], 0.01, arteryMat);
    const legArt = createTube([[0, 0.76, -0.25], [side * 0.16, 0.52, -0.05], [side * 0.17, 0.15, -0.02]], 0.01, arteryMat);
    internalSystems.blood.add(wingArt, legArt);
});

// 5. NAFAS OLISH TIZIMI (Kekirdak, O'pka va Havo xaltachalari)
const tracheaMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
const lungMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 });
const airSacMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.1 });

const trachea = createTube([[0, 1.65, 0.82], [0, 1.32, 0.66], [0, 0.98, 0.32]], 0.022, tracheaMat);
internalSystems.respiratory.add(trachea);

const lungs = new THREE.Group();
[-1, 1].forEach(side => {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), lungMat);
    lung.scale.set(0.65, 0.85, 1.4);
    lung.position.set(side * 0.14, 0.94, 0.05);
    lungs.add(lung);
});
internalSystems.respiratory.add(lungs);
registerPart(lungs.children[0], "lungs", false);
registerPart(lungs.children[1], "lungs", false);

// Havo xaltachalari (oldingi va orqa)
const sacPositions = [
    [0, 1.05, 0.42, 0.13], [-0.18, 0.82, 0.18, 0.14], [0.18, 0.82, 0.18, 0.14],
    [-0.16, 0.74, -0.28, 0.18], [0.16, 0.74, -0.28, 0.18]
];
sacPositions.forEach(p => {
    const sac = new THREE.Mesh(new THREE.SphereGeometry(p[3], 14, 14), airSacMat);
    sac.scale.set(0.85, 0.9, 1.35);
    sac.position.set(p[0], p[1], p[2]);
    internalSystems.respiratory.add(sac);
});

// 6. OVQAT HAZM QILISH TIZIMI (Qizilo'ngach, Jig'ildon, Bezli/Muskulli oshqozon va Ichaklar)
const gutMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.45 });
const cropMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
const gizzardMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 });

const esophagus = createTube([[0, 1.66, 0.85], [0, 1.35, 0.72], [0, 1.12, 0.56], [0, 0.88, 0.25]], 0.024, gutMat);
internalSystems.digestive.add(esophagus);

const crop = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 18), cropMat);
crop.scale.set(1.15, 0.95, 0.95);
crop.position.set(0, 1.12, 0.58);
internalSystems.digestive.add(crop);
registerPart(crop, "crop", false);

const gizzard = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), gizzardMat);
gizzard.scale.set(0.85, 1.1, 1.15);
gizzard.position.set(0, 0.74, -0.05);
internalSystems.digestive.add(gizzard);
registerPart(gizzard, "gizzard", false);

// Buralgan ichaklar va kloaka
const intestines = createTube([
    [0, 0.70, -0.08], [0.12, 0.65, -0.22], [-0.12, 0.68, -0.32],
    [0.10, 0.62, -0.44], [-0.08, 0.64, -0.56], [0, 0.60, -0.74]
], 0.026, gutMat, 40);
internalSystems.digestive.add(intestines);
