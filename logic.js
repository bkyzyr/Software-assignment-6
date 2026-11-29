// logic.js - validation + core logic (no DOM code here)
(function (root) {
  var PRIORITIES = ["Low", "Medium", "High"];

  // ---------- 1. INPUT VALIDATION ----------
  function parseDate(text) {
    if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
    var d = new Date(text + "T00:00:00Z");
      if (d.toISOString().slice(0, 10) !== text) return null;
    return d;
  }

  function validateInput(input) {
    var errors = [];
    var title = String(input.title || "").trim();
    if (title.length === 0) errors.push("Title is required.");
    else if (title.length > 60) errors.push("Title must be 60 characters or fewer.");

    if (PRIORITIES.indexOf(input.priority) === -1) {
      errors.push("Priority must be Low, Medium or High.");
    }

    var hoursText = String(
      input.estimatedHours === undefined || input.estimatedHours === null ? "" : input.estimatedHours
    ).trim();
    var hours = Number(hoursText);
    if (hoursText === "" || isNaN(hours) || hours < 0.5 || hours > 40) {
      errors.push("Estimated hours must be a number from 0.5 to 40.");
    }

    if (!parseDate(input.dueDate)) errors.push("Due date must be a real date in YYYY-MM-DD format.");
    if (!parseDate(input.referenceDate)) errors.push("Reference date must be a real date in YYYY-MM-DD format.");
    return errors;
  }

  // ---------- 2. CORE LOGIC ----------
  function calculateStatus(input) {
    var due = parseDate(input.dueDate);
    var ref = parseDate(input.referenceDate);
    var daysLeft = Math.round((due - ref) / 86400000);
    var threshold = input.priority === "High" ? 3 : 2;
    var status;
    if (daysLeft < 0) status = "OVERDUE";
    else if (daysLeft <= threshold) status = "DUE SOON";
    else status = "ON TRACK";
    return { status: status, daysLeft: daysLeft };
  }

  function checkTask(input) {
    var errors = validateInput(input);
    if (errors.length > 0) return { ok: false, errors: errors };
    var r = calculateStatus(input);
    return { ok: true, title: String(input.title).trim(), status: r.status, daysLeft: r.daysLeft };
  }

  var api = { checkTask: checkTask, validateInput: validateInput, calculateStatus: calculateStatus };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TaskLogic = api;
})(this);