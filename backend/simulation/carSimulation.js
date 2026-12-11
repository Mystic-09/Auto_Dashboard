class CarSimulation {
    constructor(odometer = 0, tripDistance = 0) {
        this.speed = 0;
        this.rpm = 0;
        this.fuel = 100;
        this.temperature = 20;
        this.throttle = 0;
        this.brake = 0;
        this.engineRunning = false;
        this.odometer = odometer;
        this.tripDistance = tripDistance;
    }

    update(deltaTime = 1 / 60) {
        const acceleration = this.engineRunning ? this.throttle * 45 : 0;
        const braking = this.brake * 100;
        const coasting = this.throttle === 0 || !this.engineRunning ? 8 : 0;

        this.speed = Math.max(
            0,
            Math.min(240, this.speed + (acceleration - braking - coasting) * deltaTime)
        );
        const distanceDriven = (this.speed * deltaTime) / 3600;
        this.odometer += distanceDriven;
        this.tripDistance += distanceDriven;

        const targetRpm = this.engineRunning
            ? Math.min(8000, 800 + (this.speed / 240) * 6200 + this.throttle * 1000)
            : 0;
        this.rpm += (targetRpm - this.rpm) * Math.min(1, deltaTime * 3);
        if (this.engineRunning) {
            this.fuel = Math.max(0, this.fuel - this.throttle * 0.06 * deltaTime);
        }
        this.temperature = Math.min(
            90,
            this.temperature + (this.engineRunning ? this.throttle * 0.6 : 0) * deltaTime
        );

        return this.getData();
    }

    resetTripDistance() {
        this.tripDistance = 0;
    }

    toggleEngine() {
        this.engineRunning = !this.engineRunning;
        this.throttle = 0;
        return this.engineRunning;
    }

    setControls(throttle, brake) {
        this.throttle = this.engineRunning
            ? Math.max(0, Math.min(throttle, 1))
            : 0;
        this.brake = Math.max(0, Math.min(brake, 1));
    }

    getData() {
        return {
            speed: Math.round(this.speed),
            rpm: Math.round(this.rpm),
            fuel: Math.round(this.fuel),
            temperature: Math.round(this.temperature),
            odometer: this.odometer,
            tripDistance: this.tripDistance,
            engineRunning: this.engineRunning
        };
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = CarSimulation;
}

if (typeof window !== "undefined") {
    window.CarSimulation = CarSimulation;
}