// test.js - run with: node test.js
const L = require("./logic.js");

const base = {
  title: "Write report",
  dueDate: "2026-12-10",
  priority: "Medium",
  estimatedHours: "4",
  referenceDate: "2026-11-27"
};
const make = (o) => Object.assign({}, base, o);

const tests = [
  ["T01 normal input, far deadline", make({}), r => r.ok && r.status === "ON TRACK" && r.daysLeft === 13],
  ["T02 Medium, 2 days left (boundary)", make({ dueDate: "2026-11-29" }), r => r.ok && r.status === "DUE SOON" && r.daysLeft === 2],
  ["T03 Medium, 3 days left (boundary)", make({ dueDate: "2026-11-30" }), r => r.ok && r.status === "ON TRACK" && r.daysLeft === 3],
  ["T04 High, 3 days left (boundary)", make({ dueDate: "2026-11-30", priority: "High" }), r => r.ok && r.status === "DUE SOON" && r.daysLeft === 3],
  ["T05 due today", make({ dueDate: "2026-11-27" }), r => r.ok && r.status === "DUE SOON" && r.daysLeft === 0],
  ["T06 overdue by one day", make({ dueDate: "2026-11-26" }), r => r.ok && r.status === "OVERDUE" && r.daysLeft === -1],
  ["T07 empty title", make({ title: "   " }), r => !r.ok && r.errors.length === 1 && r.errors[0] === "Title is required."],
  ["T08 impossible date 2026-02-30", make({ dueDate: "2026-02-30" }), r => !r.ok && r.errors.length === 1 && r.errors[0].indexOf("Due date") === 0],
  ["T09 title too long + hours = 0 (two errors at once)", make({ title: "x".repeat(61), estimatedHours: "0" }), r => !r.ok && r.errors.length === 2]
];

let passed = 0;
let total = 0;

function report(name, ok, extra) {
  total++;
  if (ok) passed++;
  console.log((ok ? "PASS  " : "FAIL  ") + name + (ok ? "" : "  -> " + extra));
}

tests.forEach(([name, input, check]) => {
  const result = L.checkTask(input);
  report(name, check(result), JSON.stringify(result));
});

// T10 repeated operation: same input twice, same output, input not changed
const before = JSON.stringify(base);
const a = L.checkTask(base);
const b = L.checkTask(base);
report("T10 repeated run gives identical result", JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(base) === before, JSON.stringify([a, b]));

console.log("\n" + passed + "/" + total + " passed");
process.exit(passed === total ? 0 : 1);