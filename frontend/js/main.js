const speedNeedle = document.getElementById("wijzer");
const speedDisplay = document.getElementById("snelheid");
const rpmNeedle = document.getElementById("toerental-wijzer");
const rpmDisplay = document.getElementById("toerental");
const gearDisplay = document.getElementById("versnelling");
const engineStatus = document.getElementById("motor-status");

const tripDisplay = document.getElementById("dagteller-waarde");
const tripMeter = document.getElementById("dagteller");
const odometerDisplay = document.getElementById("kilometerstand-waarde");
const odometerMeter = document.getElementById("kilometerstand");
const odometerStorageKey = "autoDashboardOdometer";
const tripStorageKey = "autoDashboardTripDistance";

function readStoredDistance(key) {
    try {
        const storedValue = localStorage.getItem(key);
        const distance = storedValue === null ? 0 : Number(storedValue);

        if (Number.isFinite(distance) && distance >= 0) {
            return distance;
        }

        console.warn(`Ongeldige opgeslagen afstand voor ${key}; teller start op nul.`);
        return 0;
    } catch (error) {
        console.error(`Kon opgeslagen afstand voor ${key} niet lezen.`, error);
        return 0;
    }
}

const car = new CarSimulation(
    readStoredDistance(odometerStorageKey),
    readStoredDistance(tripStorageKey)
);
const maxSpeed = 240;
const maxRpm = 8000;
let previousTime = 0;
let lastStorageSave = 0;
let resetButtonWasPressed = false;
let engineButtonWasPressed = false;

function saveDistances() {
    try {
        localStorage.setItem(odometerStorageKey, String(car.odometer));
        localStorage.setItem(tripStorageKey, String(car.tripDistance));
    } catch (error) {
        console.error("Kon de afstandsmeters niet opslaan.", error);
    }
}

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
    const resetButton = controller && controller.buttons[3]
        ? controller.buttons[3].pressed
        : false;
    const engineButton = controller && controller.buttons[0]
        ? controller.buttons[0].pressed
        : false;
    const resetTrip = resetButton && !resetButtonWasPressed;
    const toggleEngine = engineButton && !engineButtonWasPressed;
    resetButtonWasPressed = resetButton;
    engineButtonWasPressed = engineButton;

    if (toggleEngine) {
        car.toggleEngine();
    }
    car.setControls(gas, brake);
    let data = car.update(deltaTime);

    if (resetTrip) {
        car.resetTripDistance();
        data = car.getData();
        saveDistances();
    }

    const speedAngle = -135 + (data.speed / maxSpeed) * 270;
    const rpmAngle = -135 + (data.rpm / maxRpm) * 270;

    speedNeedle.setAttribute("transform", `rotate(${speedAngle} 150 150)`);
    speedDisplay.textContent = data.speed;
    rpmNeedle.setAttribute("transform", `rotate(${rpmAngle} 150 150)`);
    rpmDisplay.textContent = data.rpm;
    gearDisplay.textContent = `G${data.gear}`;
    gearDisplay.setAttribute("aria-label", `Versnelling ${data.gear}`);
    engineStatus.textContent = data.engineRunning
        ? "Motor aan - druk op A om uit te zetten"
        : "Motor uit - druk op A om te starten";
    engineStatus.classList.toggle("motor-status--running", data.engineRunning);
    tripDisplay.textContent = data.tripDistance.toFixed(1).padStart(5, "0");
    odometerDisplay.textContent = Math.floor(data.odometer).toString().padStart(6, "0");
    tripMeter.setAttribute(
        "aria-label",
        `Dagteller: ${data.tripDistance.toFixed(1)} kilometer. Druk op Y om te resetten.`
    );
    odometerMeter.setAttribute(
        "aria-label",
        `Kilometerstand: ${Math.floor(data.odometer)} kilometer`
    );

    if (time - lastStorageSave >= 5000) {
        saveDistances();
        lastStorageSave = time;
    }

    requestAnimationFrame(updateDashboard);
}

window.addEventListener("pagehide", saveDistances);
requestAnimationFrame(updateDashboard);