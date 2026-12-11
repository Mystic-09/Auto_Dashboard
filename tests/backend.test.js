const test = require('node:test');
const assert = require('node:assert/strict');
const CarSimulation = require('../backend/simulation/carSimulation');

test('accelerates and updates derived values', () => {
    const car = new CarSimulation();

    car.setControls(1, 0);
    const data = car.update();

    assert.ok(data.speed > 0);
    assert.ok(data.rpm > 800);
    assert.ok(data.fuel <= 100);
    assert.ok(data.temperature >= 20);
    assert.equal(data.tempature, data.temperature);
});

test('clamps throttle, brake and maximum speed', () => {
    const car = new CarSimulation();

    car.setControls(5, -1);
    for (let i = 0; i < 2000; i++) {
        car.update();
    }

    assert.equal(car.speed, 240);
});

test('brakes the car and never uses a negative speed', () => {
    const car = new CarSimulation();

    car.setControls(1, 0);
    car.update();
    car.setControls(0, 1);
    car.update();

    assert.equal(car.speed, 0);
});
