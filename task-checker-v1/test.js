'use strict';

const assert = require('assert');
const { checkTask } = require('./logic.js');

const tests = [
  {
    name: '1. Normal case: ON TRACK',
    run() {
      const res = checkTask({
        title: '  Write unit tests  ',
        dueDate: '2026-12-10',
        priority: 'Medium',
        estimatedHours: 3,
        referenceDate: '2026-12-01',
      });
      assert.deepStrictEqual(res, {
        ok: true,
        title: 'Write unit tests',
        status: 'ON TRACK',
        daysLeft: 9,
      });
    },
  },
  {
    name: '2. Normal case: OVERDUE',
    run() {
      const res = checkTask({
        title: 'Submit assignment',
        dueDate: '2026-11-25',
        priority: 'High',
        estimatedHours: 2,
        referenceDate: '2026-11-27',
      });
      assert.deepStrictEqual(res, {
        ok: true,
        title: 'Submit assignment',
        status: 'OVERDUE',
        daysLeft: -2,
      });
    },
  },
  {
    name: '3. Boundary: 0 daysLeft is DUE SOON',
    run() {
      const res = checkTask({
        title: 'Due today',
        dueDate: '2026-11-27',
        priority: 'Low',
        estimatedHours: 0.5,
        referenceDate: '2026-11-27',
      });
      assert.deepStrictEqual(res, {
        ok: true,
        title: 'Due today',
        status: 'DUE SOON',
        daysLeft: 0,
      });
    },
  },
  {
    name: '4. Boundary: 2 daysLeft is DUE SOON for Medium priority',
    run() {
      const res = checkTask({
        title: 'Medium 2-day boundary',
        dueDate: '2026-11-29',
        priority: 'Medium',
        estimatedHours: 40,
        referenceDate: '2026-11-27',
      });
      assert.deepStrictEqual(res, {
        ok: true,
        title: 'Medium 2-day boundary',
        status: 'DUE SOON',
        daysLeft: 2,
      });
    },
  },
  {
    name: '5. Boundary: 3 daysLeft is ON TRACK for Medium, DUE SOON for High',
    run() {
      const medRes = checkTask({
        title: '3 days Medium',
        dueDate: '2026-11-30',
        priority: 'Medium',
        estimatedHours: 5,
        referenceDate: '2026-11-27',
      });
      const highRes = checkTask({
        title: '3 days High',
        dueDate: '2026-11-30',
        priority: 'High',
        estimatedHours: 5,
        referenceDate: '2026-11-27',
      });
      assert.strictEqual(medRes.status, 'ON TRACK');
      assert.strictEqual(highRes.status, 'DUE SOON');
    },
  },
  {
    name: '6. Boundary: Title length 1 and 60 chars succeed, 61 fails',
    run() {
      const oneChar = checkTask({
        title: 'A',
        dueDate: '2026-12-05',
        priority: 'Low',
        estimatedHours: 1,
        referenceDate: '2026-12-01',
      });
      const sixtyChars = checkTask({
        title: 'B'.repeat(60),
        dueDate: '2026-12-05',
        priority: 'Low',
        estimatedHours: 1,
        referenceDate: '2026-12-01',
      });
      const sixtyOneChars = checkTask({
        title: 'C'.repeat(61),
        dueDate: '2026-12-05',
        priority: 'Low',
        estimatedHours: 1,
        referenceDate: '2026-12-01',
      });
      assert.strictEqual(oneChar.ok, true);
      assert.strictEqual(sixtyChars.ok, true);
      assert.strictEqual(sixtyOneChars.ok, false);
    },
  },
  {
    name: '7. Invalid input: Fake calendar date (Feb 30) rejected',
    run() {
      const res = checkTask({
        title: 'Invalid date test',
        dueDate: '2026-02-30',
        priority: 'Low',
        estimatedHours: 4,
        referenceDate: '2026-02-20',
      });
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.status, undefined);
      assert.strictEqual(res.errors.length, 1);
    },
  },
  {
    name: '8. Invalid input: Collects ALL 5 errors at once without status',
    run() {
      const res = checkTask({
        title: '   ',
        dueDate: '2026-13-01',
        priority: 'Urgent',
        estimatedHours: 0,
        referenceDate: 'not-a-date',
      });
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.status, undefined);
      assert.strictEqual(res.errors.length, 5);
    },
  },
  {
    name: '9. Purity / repeated run: Identical inputs produce identical outputs',
    run() {
      const payload = {
        title: '<script>alert("xss")</script>',
        dueDate: '2026-12-01',
        priority: 'High',
        estimatedHours: 8,
        referenceDate: '2026-11-28',
      };
      const first = checkTask(payload);
      const second = checkTask(payload);
      assert.deepStrictEqual(first, second);
      assert.strictEqual(first.title, '<script>alert("xss")</script>');
    },
  },
];

let passed = 0;
for (const test of tests) {
  try {
    test.run();
    console.log(`PASS - ${test.name}`);
    passed++;
  } catch (err) {
    console.log(`FAIL - ${test.name}: ${err.message}`);
  }
}

console.log(`\n${passed}/${tests.length} tests passed.`);
process.exitCode = passed === tests.length ? 0 : 1;