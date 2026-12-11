const test = require('node:test');
const assert = require('node:assert/strict');
const CarSimulation = require('../backend/simulation/carSimulation');

function createRunningCar() {
    const car = new CarSimulation();
    car.toggleEngine();
    return car;
}

test('accelerates and updates derived values', () => {
    const car = createRunningCar();

    car.setControls(1, 0);
    const data = car.update();

    assert.ok(car.speed > 0);
    assert.ok(data.rpm > 0);
    assert.ok(data.fuel <= 100);
    assert.ok(data.temperature >= 20);
    assert.equal(data.tempature, data.temperature);
});

test('acceleration takes longer to build speed', () => {
    const car = createRunningCar();
    car.setControls(1, 0);

    for (let i = 0; i < 60; i++) {
        car.update(1 / 60);
    }

    assert.ok(car.speed > 0);
    assert.ok(car.speed < 30);
});

test('clamps throttle, brake and maximum speed', () => {
    const car = createRunningCar();

    car.setControls(5, -1);
    assert.equal(car.throttle, 1);
    assert.equal(car.brake, 0);

    car.speed = 300;
    car.update(0);
    assert.equal(car.speed, 240);
});

test('brakes the car and never uses a negative speed', () => {
    const car = createRunningCar();

    car.setControls(1, 0);
    car.update();
    car.setControls(0, 1);
    car.update();

    assert.equal(car.speed, 0);
});

test('shifts at lower rpm with light throttle than with full throttle', () => {
    function speedAtFirstShift(throttle) {
        const car = createRunningCar();
        car.setControls(throttle, 0);

        for (let i = 0; i < 10000 && car.gear === 1; i++) {
            car.update();
        }

        assert.ok(car.gear > 1, 'car should shift out of first gear');
        return car.speed;
    }

    assert.ok(speedAtFirstShift(0.2) < speedAtFirstShift(1));
});

test('shifts down when rpm falls and exposes the current gear', () => {
    const car = createRunningCar();
    car.gear = 3;

    const data = car.update();

    assert.equal(data.gear, 2);
});

test('engine rpm follows an upshift without jumping', () => {
    const car = createRunningCar();
    car.speed = 60;
    car.rpm = 5400;
    car.setControls(1, 0);

    const data = car.update(0.1);
    const rpmAfterShift = car.rpm;
    const nextData = car.update(0.1);

    assert.equal(data.gear, 2);
    assert.ok(Math.abs(data.rpm - 5400) <= 300);
    assert.ok(Math.abs(nextData.rpm - rpmAfterShift) <= 300);
});

test('full throttle kicks down one gear without an rpm jump', () => {
    const car = createRunningCar();
    car.speed = 100;
    car.gear = 5;
    car.rpm = 2500;
    car.setControls(1, 0);

    const data = car.update(0.1);
    const rpmAfterKickdown = car.rpm;
    const nextData = car.update(0.1);

    assert.equal(data.gear, 4);
    assert.ok(Math.abs(data.rpm - 2500) <= 300);
    assert.ok(Math.abs(nextData.rpm - rpmAfterKickdown) <= 301);
});

test('the car slows down naturally when coasting', () => {
    const car = createRunningCar();
    car.speed = 60;
    car.gear = 3;

    for (let i = 0; i < 60; i++) {
        car.update(1 / 60);
    }

    assert.ok(car.speed < 60);
});

test('throttle only works while the engine is running', () => {
    const car = new CarSimulation();

    car.setControls(1, 0);
    assert.equal(car.throttle, 0);
    assert.equal(car.toggleEngine(), true);
    car.setControls(1, 0);

    assert.equal(car.throttle, 1);
});
