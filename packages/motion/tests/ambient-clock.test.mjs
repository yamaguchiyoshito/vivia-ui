import test from 'node:test';
import assert from 'node:assert/strict';
import {createAmbientClock} from '../ambient-clock.js';

test('clock counts active time in seconds and ignores gaps across repeated pauses', () => {
  const clock = createAmbientClock();
  assert.equal(clock.tick(0), 0);
  assert.equal(clock.tick(1000), 1);
  clock.pause();
  assert.equal(clock.tick(90000), 1);
  assert.equal(clock.tick(91000), 2);
  clock.pause();
  clock.pause();
  assert.equal(clock.tick(200000), 2);
  assert.equal(clock.tick(200250), 2.25);
  assert.equal(clock.seconds, 2.25);
  assert.equal(createAmbientClock(42).seconds, 42);
});

test('initial time is a finite nonnegative number, with invalid inputs reset to zero', () => {
  for (const initial of [-1, NaN, Infinity, -Infinity, '43', null]) {
    const clock = createAmbientClock(initial);
    assert.equal(clock.seconds, 0);
    assert.equal(clock.tick(500), 0);
  }
});

test('invalid ticks do not replace the last valid timestamp or resume a paused clock', () => {
  const clock = createAmbientClock(2.5);
  clock.tick(1000);
  for (const invalid of [NaN, Infinity, -Infinity, '1500', null]) {
    assert.equal(clock.tick(invalid), 2.5);
  }
  assert.equal(clock.tick(1500), 3);
  clock.pause();
  assert.equal(clock.tick(NaN), 3);
  assert.equal(clock.tick(50000), 3);
  assert.equal(clock.tick(51000), 4);
});

test('equal or earlier timestamps keep elapsed time and rebase the next interval', () => {
  const clock = createAmbientClock();
  clock.tick(4000);
  assert.equal(clock.tick(5000), 1);
  assert.equal(clock.tick(5000), 1);
  assert.equal(clock.tick(2000), 1);
  assert.equal(clock.tick(2250), 1.25);
});
