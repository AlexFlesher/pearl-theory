const soundToggle = document.getElementById("sound-toggle");

let audioContext;
let wheelSoundFrame;

soundToggle.checked = localStorage.getItem("sound-enabled") !== "false";

function unlockAudio() {
    if (!soundToggle.checked) {
        return;
    }

    try {
        if (!audioContext) {
            audioContext = new AudioContext();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume().catch(() => {});
        }
    } catch {
        // Audio is optional.
    }
}

function playTone(frequency, duration, delay = 0) {
    if (!soundToggle.checked) {
        return;
    }

    unlockAudio();

    if (!audioContext) {
        return;
    }

    try {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = audioContext.currentTime + delay;

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.035, start + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(start);
        oscillator.stop(start + duration);
    } catch {
        // Sound is optional and should never interrupt ordering.
    }
}

soundToggle.addEventListener("change", function () {
    localStorage.setItem("sound-enabled", soundToggle.checked);

    if (soundToggle.checked) {
        unlockAudio();
    } else {
        stopWheelSound();
    }
});

document.addEventListener("click", unlockAudio, true);
document.addEventListener("keydown", unlockAudio, true);

function getWheelTile(wheel) {
    const transform = getComputedStyle(wheel).transform;

    if (transform === "none") {
        return 0;
    }

    const matrix = new DOMMatrixReadOnly(transform);
    const angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    const rotation = (angle + 360) % 360;

    return Math.floor(rotation / 45);
}

function startWheelSound() {
    stopWheelSound();

    if (!soundToggle.checked || typeof DOMMatrixReadOnly === "undefined") {
        return;
    }

    const wheel = document.getElementById("spin-wheel");
    const dialog = document.getElementById("spin-dialog");

    let previousTile = getWheelTile(wheel);
    let lastTick = -Infinity;

    const end = performance.now() + 4500;

    function tick(time) {
        if (!soundToggle.checked || !dialog.open ||
            performance.now() >= end) {
            return;
        }

        const currentTile = getWheelTile(wheel);

        if (currentTile !== previousTile && time - lastTick >= 120) {
            playTone(350, 0.035);
            lastTick = time;
        }

        previousTile = currentTile;
        wheelSoundFrame = requestAnimationFrame(tick);
    }

    wheelSoundFrame = requestAnimationFrame(tick);
}

function stopWheelSound() {
    cancelAnimationFrame(wheelSoundFrame);
}

/* Prize chime */
function playPrizeSound() {
    playTone(523, 0.18);
    playTone(659, 0.18, 0.12);
    playTone(784, 0.35, 0.24);
}

function playCartSound() {
    playTone(620, 0.08);
    playTone(820, 0.12, 0.06);
}

function playQuizSound() {
    playTone(440, 0.16);
    playTone(660, 0.22, 0.14);
}

function playWeatherSound() {
    playTone(587, 0.13);
    playTone(784, 0.25, 0.12);
}

function playOrderSound() {
    playTone(392, 0.14);
    playTone(523, 0.16, 0.11);
    playTone(659, 0.17, 0.23);
    playTone(784, 0.28, 0.36);
}

/* Reset accessibility settings */
document.getElementById("reset-accessibility").addEventListener("click", function () {
    soundToggle.checked = true;
    localStorage.removeItem("sound-enabled");
    stopWheelSound();
});