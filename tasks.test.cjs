const assert = require("node:assert/strict");
const test = require("node:test");
const { dateKey, visibleTasks } = require("./tasks.js");

const today = "2026-12-15";
const tasks = [
  { title: "Call Sam", dueDate: "2026-12-14", priority: "normal", completed: false, createdAt: 1 },
  { title: "Send agenda", dueDate: today, priority: "high", completed: false, createdAt: 2 },
  { title: "Buy groceries", dueDate: "2026-12-16", priority: "normal", completed: false, createdAt: 3 },
  { title: "Book tickets", dueDate: "", priority: "low", completed: false, createdAt: 4 },
  { title: "Pay invoice", dueDate: today, priority: "high", completed: true, createdAt: 5 },
];

function titles(options) {
  return visibleTasks(tasks, { view: "all", today, ...options }).map((task) => task.title);
}

test("formats local calendar dates with zero-padded months and days", () => {
  assert.equal(dateKey(new Date(2026, 1, 3, 23, 59)), "2026-02-03");
});

test("Today includes overdue tasks, Upcoming requires a future date, and Completed excludes open tasks", () => {
  assert.deepEqual(titles({ view: "today" }), ["Call Sam", "Send agenda"]);
  assert.deepEqual(titles({ view: "upcoming" }), ["Buy groceries"]);
  assert.deepEqual(titles({ view: "completed" }), ["Pay invoice"]);
});

test("search ignores case and surrounding spaces and respects the view", () => {
  assert.deepEqual(titles({ view: "today", query: "  AGENDA " }), ["Send agenda"]);
  assert.deepEqual(titles({ view: "upcoming", query: "agenda" }), []);
});

test("sorts unfinished tasks first and supports all three sort options", () => {
  assert.deepEqual(titles(), ["Call Sam", "Send agenda", "Buy groceries", "Book tickets", "Pay invoice"]);
  assert.deepEqual(titles({ sort: "priority" }), ["Send agenda", "Call Sam", "Buy groceries", "Book tickets", "Pay invoice"]);
  assert.deepEqual(titles({ sort: "newest" }), ["Book tickets", "Buy groceries", "Send agenda", "Call Sam", "Pay invoice"]);
  assert.equal(tasks[0].title, "Call Sam");
});
