let isFlying = false;
let actionState = 'idle';
let actionTimer = 0;
const grains = [];

// Organ bosilganda ma'lumot oynasini ochish
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.controls-wrapper') || e.target.closest('.top-bar') || e.target.closest('#info-card')) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const visibleMeshes = interactiveMeshes.filter(m => m.visible && m.parent.visible);
    const intersects = raycaster.intersectObjects(visibleMeshes);

    if (intersects.length > 0) {
        const organId = intersects[0].object.userData.organId;
        const info = ORGANS_DB[organId];
        if (info) {
            document.getElementById('organ-system').innerText = info.system;
            document.getElementById('organ-title').innerText = info.title;
            document.getElementById('organ-desc').innerText = info.desc;
            document.getElementById('info-card').style.display = 'block';
        }
    }
});

function closeInfo() {
    document.getElementById('info-card').style.display = 'none';
}

// Qatlamlarni almashtirish
function setLayer(layer, btn) {
    document.querySelectorAll('.controls-wrapper .panel-row:last-child .mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    Object.values(internalSystems).forEach(g => g.visible = false);
    const isNormal = layer === 'normal';

    outerParts.forEach(mesh => {
        if (mesh.material) {
            mesh.material.opacity = isNormal ? 1.0 : 0.16;
            mesh.material.depthWrite = isNormal;
        }
    });

    if (!isNormal && internalSystems[layer]) {
        internalSystems[layer].visible = true;
    }
}

// Don sepish
function feedPigeon() {
    if (isFlying) toggleFly();
    grains.forEach(g => scene.remove(g));
    grains.length = 0;

    const grainGeo = new THREE.SphereGeometry(0.03, 8, 8);
    const grainMat = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 12; i++) {
        const g = new THREE.Mesh(grainGeo, grainMat);
        g.position.set((Math.random() - 0.5) * 0.6, 0.03, 0.8 + Math.random() * 0.5);
        scene.add(g);
        grains.push(g);
    }
    actionState = 'pecking';
    actionTimer = 180;
}

// Suv ichish
function drinkWater() {
    if (isFlying) toggleFly();
    actionState = 'drinking';
    actionTimer = 150;
}

// Uchish
function toggleFly() {
    isFlying = !isFlying;
    actionState = 'idle';
    const flyBtn = document.getElementById('fly-btn');
    if (isFlying) {
        flyBtn.classList.add('active');
    } else {
        flyBtn.classList.remove('active');
        pigeonGroup.position.y = 0;
        leftWing.rotation.z = 0;
        rightWing.rotation.z = 0;
    }
}

// Kabutar ovozi
function playCooSound() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.15);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.45);

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
}

// To'liq ekran
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
    } else {
        document.exitFullscreen();
    }
}

// Asosiy animatsiya tsikli
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Yurak urishi va o'pka nafas olishi
    const pulse = 1 + Math.sin(t * (isFlying ? 25 : 10)) * 0.12;
    heart.scale.set(0.9 * pulse, 1.2 * pulse, 0.9 * pulse);

    const breath = 1 + Math.sin(t * (isFlying ? 12 : 4)) * 0.08;
    lungs.scale.set(1.1 * breath, 0.7 * breath, 1.1 * breath);

    if (isFlying) {
        pigeonGroup.position.y = 1.2 + Math.sin(t * 5) * 0.25;
        leftWing.rotation.z = Math.sin(t * 14) * 0.65;
        rightWing.rotation.z = -Math.sin(t * 14) * 0.65;
        headGroup.rotation.x = -0.15;
    } else if (actionState === 'pecking' && actionTimer > 0) {
        actionTimer--;
        headGroup.rotation.x = Math.abs(Math.sin(t * 12)) * 1.15;
        if (actionTimer % 25 === 0 && grains.length > 0) {
            const eaten = grains.pop();
            scene.remove(eaten);
        }
        if (actionTimer <= 0) { actionState = 'idle'; headGroup.rotation.x = 0; }
    } else if (actionState === 'drinking' && actionTimer > 0) {
        actionTimer--;
        if (actionTimer > 40) {
            headGroup.rotation.x = 1.1; // Kabutar tumshug'ini suvga botirib so'rib ichadi
        } else {
            headGroup.rotation.x = 0;
        }
        if (actionTimer <= 0) { actionState = 'idle'; }
    } else {
        headGroup.position.z = 0.68 + Math.sin(t * 3) * 0.02;
        headGroup.rotation.y = Math.sin(t * 1.2) * 0.15;
    }

    controls.update();
    renderer.render(scene, camera);
}

animate();
