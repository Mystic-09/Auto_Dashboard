const speedNeedle = document.getElementById("wijzer");
const speedDisplay = document.getElementById("snelheid");
const rpmNeedle = document.getElementById("toerental-wijzer");
const rpmDisplay = document.getElementById("toerental");

const maxSpeed = 240;
const maxRpm = 8000;
let speed = 0;
let previousTime = 0;

function updateDashboard(time) {
    const deltaTime = previousTime
        ? Math.min((time - previousTime) / 1000, 0.1)
        : 0;
    previousTime = time;

    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const controller = gamepads[0];
    const gas = controller && controller.buttons[7]
        ? controller.buttons[7].value
        : 0;
    const brake = controller && controller.buttons[6]
        ? controller.buttons[6].value
        : 0;

    const acceleration = gas * 45;
    const braking = brake * 100;
    const coasting = gas === 0 ? 8 : 0;
    speed = Math.max(0, Math.min(maxSpeed, speed + (acceleration - braking - coasting) * deltaTime));

    const rpm = Math.min(maxRpm, 800 + (speed / maxSpeed) * 6200 + gas * 1000);
    const speedAngle = -135 + (speed / maxSpeed) * 270;
    const rpmAngle = -135 + (rpm / maxRpm) * 270;

    speedNeedle.setAttribute("transform", `rotate(${speedAngle} 150 150)`);
    speedDisplay.textContent = Math.round(speed);
    rpmNeedle.setAttribute("transform", `rotate(${rpmAngle} 150 150)`);
    rpmDisplay.textContent = Math.round(rpm);

    requestAnimationFrame(updateDashboard);
}

requestAnimationFrame(updateDashboard);