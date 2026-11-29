(function (root) {
  'use strict';

  const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High'];
  const MS_PER_DAY = 86400000;

  function parseUtcDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const utcMs = Date.UTC(year, month - 1, day);
    const date = new Date(utcMs);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return utcMs;
  }

  function validateInput(input) {
    const errors = [];
    const data = input && typeof input === 'object' ? input : {};

    // Title: required, 1-60 chars after trimming
    const rawTitle = typeof data.title === 'string' ? data.title.trim() : '';
    if (rawTitle.length < 1 || rawTitle.length > 60) {
      errors.push('Title must be between 1 and 60 characters.');
    }

    // Due Date: YYYY-MM-DD real calendar date
    const dueMs = parseUtcDate(data.dueDate);
    if (dueMs === null) {
      errors.push('Due date must be a valid date in YYYY-MM-DD format.');
    }

    // Priority: Low, Medium, or High
    if (!ALLOWED_PRIORITIES.includes(data.priority)) {
      errors.push('Priority must be Low, Medium, or High.');
    }

    // Estimated Hours: number 0.5-40
    const hours =
      typeof data.estimatedHours === 'string' && data.estimatedHours.trim() === ''
        ? NaN
        : Number(data.estimatedHours);
    if (!Number.isFinite(hours) || hours < 0.5 || hours > 40) {
      errors.push('Estimated hours must be a number between 0.5 and 40.');
    }

    // Reference Date: YYYY-MM-DD real calendar date
    const refMs = parseUtcDate(data.referenceDate);
    if (refMs === null) {
      errors.push('Reference date must be a valid date in YYYY-MM-DD format.');
    }

    if (errors.length > 0) {
      return { ok: false, errors };
    }

    return {
      ok: true,
      value: {
        title: rawTitle,
        dueMs,
        priority: data.priority,
        estimatedHours: hours,
        refMs,
      },
    };
  }

  function calculateStatus(cleanInput) {
    const daysLeft = Math.round((cleanInput.dueMs - cleanInput.refMs) / MS_PER_DAY);
    const dueSoonLimit = cleanInput.priority === 'High' ? 3 : 2;

    let status;
    if (daysLeft < 0) {
      status = 'OVERDUE';
    } else if (daysLeft <= dueSoonLimit) {
      status = 'DUE SOON';
    } else {
      status = 'ON TRACK';
    }

    return {
      title: cleanInput.title,
      status,
      daysLeft,
    };
  }

  function checkTask(input) {
    const validation = validateInput(input);
    if (!validation.ok) {
      return { ok: false, errors: validation.errors };
    }

    const result = calculateStatus(validation.value);
    return {
      ok: true,
      title: result.title,
      status: result.status,
      daysLeft: result.daysLeft,
    };
  }

  const TaskLogic = {
    validateInput,
    calculateStatus,
    checkTask,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskLogic;
  } else {
    root.TaskLogic = TaskLogic;
  }
})(typeof window !== 'undefined' ? window : globalThis);