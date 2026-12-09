const statusElement = document.getElementById("status");
const controllerElement = document.getElementById("controller");
const rtValueElement = document.getElementById("rt-value");
const ltValueElement = document.getElementById("lt-value");
const rtBarElement = document.getElementById("rt-bar");
const ltBarElement = document.getElementById("lt-bar");

function updateController() {
    const controllers = navigator.getGamepads();
    const controller = controllers[0];

    if (!controller) {
        controllerElement.hidden = true;
        statusElement.textContent = "Geen controller gevonden";
        statusElement.className = "status status--disconnected";
        requestAnimationFrame(updateController);
        return;
    }

    controllerElement.hidden = false;
    statusElement.textContent = "Controller verbonden";
    statusElement.className = "status status--connected";

    const gas = controller.buttons[7].value;
    const rem = controller.buttons[6].value;

    rtValueElement.textContent = `${Math.round(gas * 100)}%`;
    ltValueElement.textContent = `${Math.round(rem * 100)}%`;
    rtBarElement.style.width = `${gas * 100}%`;
    ltBarElement.style.width = `${rem * 100}%`;

    requestAnimationFrame(updateController);
}

updateController();