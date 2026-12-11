const GEAR_RATIOS = [3.6, 2.19, 1.41, 1, 0.83];
const FINAL_DRIVE_RATIO = 3.42;
const IDLE_RPM = 800;
const REDLINE_RPM = 6500;
const RPM_CHANGE_RATE = 3000;
const MAX_SPEED = 240;
const VEHICLE = {
    mass: 1500,
    wheelRadius: 0.31,
    rollingResistance: 0.012,
    dragArea: 0.68,
    drivetrainEfficiency: 0.88
};

function calculateEngineRpm(speed, gear, throttle) {
    const speedMetersPerSecond = speed / 3.6;
    const wheelRpm = (
        speedMetersPerSecond / VEHICLE.wheelRadius
    ) * GEAR_RATIOS[gear - 1] * FINAL_DRIVE_RATIO * 60 / (2 * Math.PI);
    const converterSlip = throttle * 1400 * Math.max(0, 1 - speed / 20);

    return Math.max(IDLE_RPM, wheelRpm + converterSlip);
}

function calculateEngineTorque(rpm) {
    if (rpm <= 3500) {
        return 145 + ((rpm - IDLE_RPM) * 65) / 2700;
    }

    return Math.max(130, 210 - (rpm - 3500) * 0.015);
}

class CarSimulation {
    constructor(odometer = 0, tripDistance = 0) {
        this.speed = 0;
        this.rpm = 0;
        this.gear = 1;
        this.maxGear = GEAR_RATIOS.length;
        this.fuel = 100;
        this.temperature = 20;
        this.tempature = this.temperature;
        this.throttle = 0;
        this.brake = 0;
        this.engineRunning = false;
        this.odometer = odometer;
        this.tripDistance = tripDistance;
        this.shiftCooldown = 0;
        this.previousThrottle = 0;
        this.kickdownRequested = false;
    }

    update(deltaTime = 1 / 60) {
        const elapsed = Math.max(0, Math.min(deltaTime, 0.1));
        if (!this.engineRunning || this.throttle < 0.95) {
            this.kickdownRequested = false;
        } else if (this.previousThrottle < 0.95 && this.gear > 1) {
            this.kickdownRequested = true;
        }
        this.previousThrottle = this.throttle;

        const speedMetersPerSecond = this.speed / 3.6;
        const gearRatio = GEAR_RATIOS[this.gear - 1] * FINAL_DRIVE_RATIO;
        const engineTorque = !this.engineRunning
            ? 0
            : this.throttle > 0
                ? calculateEngineTorque(this.rpm) * this.throttle
                : -18;
        const driveForce = (
            engineTorque * gearRatio * VEHICLE.drivetrainEfficiency / VEHICLE.wheelRadius
        );
        const rollingForce = VEHICLE.mass * 9.81 * VEHICLE.rollingResistance;
        const airResistance = 0.5 * 1.225 * VEHICLE.dragArea
            * speedMetersPerSecond * speedMetersPerSecond;
        const brakeForce = this.brake * VEHICLE.mass * 8;
        const acceleration = (
            driveForce - rollingForce - airResistance - brakeForce
        ) / VEHICLE.mass;

        this.speed = Math.max(
            0,
            Math.min(MAX_SPEED, (speedMetersPerSecond + acceleration * elapsed) * 3.6)
        );
        const distanceDriven = (this.speed * elapsed) / 3600;
        this.odometer += distanceDriven;
        this.tripDistance += distanceDriven;

        this.shiftCooldown = Math.max(0, this.shiftCooldown - elapsed);
        const targetRpm = this.engineRunning
            ? calculateEngineRpm(this.speed, this.gear, this.throttle)
            : 0;
        const rpmDifference = targetRpm - this.rpm;
        this.rpm += Math.sign(rpmDifference) * Math.min(
            Math.abs(rpmDifference),
            RPM_CHANGE_RATE * elapsed
        );

        const upshiftRpm = 2000 + this.throttle * 3500;
        const previousGear = this.gear;
        if (this.engineRunning && this.shiftCooldown === 0 && this.kickdownRequested && this.gear > 1) {
            const kickdownRpm = calculateEngineRpm(this.speed, this.gear - 1, this.throttle);
            this.kickdownRequested = false;
            if (kickdownRpm < REDLINE_RPM) {
                this.gear -= 1;
            } else if (this.rpm >= upshiftRpm && this.gear < this.maxGear) {
                this.gear += 1;
            }
        } else if (this.engineRunning && this.shiftCooldown === 0 && this.rpm >= upshiftRpm && this.gear < this.maxGear) {
            this.gear += 1;
        } else if (this.engineRunning && this.shiftCooldown === 0 && this.rpm < 1300 && this.gear > 1) {
            this.gear -= 1;
        }
        if (this.gear !== previousGear) {
            this.shiftCooldown = 0.45;
        }

        if (this.engineRunning) {
            this.fuel = Math.max(0, this.fuel - this.throttle * 0.06 * elapsed);
        }
        this.temperature = Math.min(
            90,
            this.temperature + (this.engineRunning ? this.throttle * 0.6 : 0) * elapsed
        );
        this.tempature = this.temperature;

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
            gear: this.gear,
            fuel: Math.round(this.fuel),
            temperature: Math.round(this.temperature),
            tempature: Math.round(this.tempature),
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