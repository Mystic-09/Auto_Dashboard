// Class aanmaken + variabelen initialiseren
class CarSimulation {
    constructor() {
        this.speed = 0;
        this.rpm = 800;
        this.fuel = 100;
        this.tempature = 20;
        this.throttle = 0;
        this.brake = 0;
    }

    update() {
        // sneller gaan
        this.speed += this.throttle * 0.15;

        // afremmen
        this.speed -= this.brake * 0.25;

        // snelheid begrenzen
        this.speed = Math.max(0, Math.min(this.speed, 220));

        // toerental berekenen
        this.rpm = rpmRound(
            800 + this.speed * 35
        );

        // brandstofverbruik berekenen
        if (this.throttle > 0) {
            this.fuel -= this.throttle * 0.001;
        }

        this.fuel = Math.max(0, this.fuel);

        // temperatuur berekenen

        if (this.tempature < 90) {
            this.temperatur += 0.01;
        }

        return this.getData();
    }

    setControls(throttle, brake) {
        this.throttle = math.max(0, Math.min(throttle, 1));
        this.brake = math.max(0, Math.min(brake, 1));
    }

    getData() {
        return {
            speed: math.round(this.speed),
            rpm: this.rpm,
            fuel: math.round(this.fuel),
            tempature: math.round(this.tempature)
        };
    }
}

module.exports = CarSimulation;