const speedNeedle = document.getElementById("wijzer");
const speedDisplay = document.getElementById("snelheid");
const rpmNeedle = document.getElementById("toerental-wijzer");
const rpmDisplay = document.getElementById("toerental");

const car = new CarSimulation();
const maxSpeed = 240;
const maxRpm = 8000;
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

    car.setControls(gas, brake);
    const data = car.update(deltaTime);

    const speedAngle = -135 + (data.speed / maxSpeed) * 270;
    const rpmAngle = -135 + (data.rpm / maxRpm) * 270;

    speedNeedle.setAttribute("transform", `rotate(${speedAngle} 150 150)`);
    speedDisplay.textContent = data.speed;
    rpmNeedle.setAttribute("transform", `rotate(${rpmAngle} 150 150)`);
    rpmDisplay.textContent = data.rpm;

    requestAnimationFrame(updateDashboard);
}

requestAnimationFrame(updateDashboard);