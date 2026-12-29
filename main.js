const bgm = new Audio("bgm/bgm.mp3");
bgm.loop = true;
bgm.volume = 0.8;

function playBackgroundMusic() {
    bgm.play().then(() => {
        document.removeEventListener("pointerdown", playBackgroundMusic);
        document.removeEventListener("keydown", playBackgroundMusic);
    }).catch(error => {
        if (error.name !== "NotAllowedError") {
            console.error("Could not play background music.", error);
        }
    });
}

bgm.addEventListener("error", () => {
    console.error("Could not load background music.", bgm.error);
});
playBackgroundMusic();
document.addEventListener("pointerdown", playBackgroundMusic);
document.addEventListener("keydown", playBackgroundMusic);

const container = document.getElementById("carContainer");
const killCount = document.getElementById("killCount");

let car = document.getElementById("car");
let x = -150;
let direction = 1;
let speed = 4;
let isExploding = false;
let explosionCount = 0;
let y = 0;
let verticalVelocity = 0;
let rotation = 0;
let rocketUntil = 0;

const kaboomSound = new Audio("sfx/kaboom.mp3");
const carSound = new Audio("sfx/car.mp3");
const clickSound = new Audio("sfx/click.mp3");
carSound.loop = true;

document.addEventListener("click", event => {
    if (!event.target.closest("button, a")) return;
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});
});

function setCarSound(isRotating) {
    if (isRotating) {
        if (carSound.paused) carSound.play().catch(() => {});
    } else if (!carSound.paused) {
        carSound.pause();
        carSound.currentTime = 0;
    }
}

function updateCarTransform() {
    car.style.transform = `scaleX(${direction}) rotate(${rotation}deg)`;
    car.style.bottom = `${y}px`;
}

function spawnCar() {
    const spawnFromLeft = Math.random() < 0.5;
    x = spawnFromLeft ? -150 : container.clientWidth;
    direction = spawnFromLeft ? 1 : -1;
    y = 0;
    verticalVelocity = 0;
    rotation = 0;
    rocketUntil = 0;
    setCarSound(false);
    car.style.left = `${x}px`;
    updateCarTransform();
}

car.addEventListener('click', () => {
    if (isExploding) return;
    isExploding = true;
    explosionCount += 1;
    killCount.textContent = `killcount: ${explosionCount}`;
    if (explosionCount === 3) {
        killCount.classList.add("visible");
    }
    rocketUntil = 0;
    setCarSound(false);
    kaboomSound.currentTime = 0;
    kaboomSound.play();
    car.src = "images/kaboom.gif";
    car.style.transform = "scaleX(1)";

    setTimeout(() => {
        car.style.display = "none";

        setTimeout(() => {
            spawnCar();
            car.src = "images/car.png";
            car.style.display = "block";
            isExploding = false;
        }, 500);
    }, 800);
});

function drive() {
    if (!isExploding) {
        const now = performance.now();
        const aggressiveSpeed = speed + explosionCount * 1.2;
        const isRocket = now < rocketUntil;
        setCarSound(isRocket);
        x += aggressiveSpeed * direction * (isRocket ? 2.4 : 1);

        if (isRocket) {
            y += verticalVelocity;
            verticalVelocity += 0.35;
            rotation += 12 * direction;

            if (y > container.clientHeight - 90) {
                y = container.clientHeight - 90;
                verticalVelocity = -Math.abs(verticalVelocity) * 0.9;
            }

            if (y < 0) {
                y = 0;
                verticalVelocity = Math.abs(verticalVelocity) + 2;
            }

            if (Math.random() < 0.025 + explosionCount * 0.004) {
                direction *= -1;
            }
        } else {
            y = 0;
            rotation = 0;
        }

        const maxX = container.clientWidth;

        if (x > maxX) {
            x = -150;
            direction = 1;
        }

        if (x < -150) {
            x = maxX;
            direction = -1;
        }

        car.style.left = `${x}px`;
        updateCarTransform();
    }

    requestAnimationFrame(drive);
}

function randomDrift() {
    const turnChance = Math.min(0.5, 0.2 + explosionCount * 0.06);
    if (Math.random() < turnChance) {
        direction *= -1;
    }

    if (explosionCount > 0 && Math.random() < Math.min(0.15 + explosionCount * 0.05, 0.65)) {
        rocketUntil = performance.now() + 1200 + Math.random() * 1800;
        verticalVelocity = -7 - explosionCount * 0.5;
    }

    updateCarTransform();
    const nextTurn = Math.max(350, 3000 - explosionCount * 220) + Math.random() * 1800;
    setTimeout(randomDrift, nextTurn);
}

spawnCar();
drive();
randomDrift();