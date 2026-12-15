"use strict";

const storageKey = "daylist.tasks.v1";
const { dateKey, inView, visibleTasks } = window.taskModel;
const taskList = document.querySelector("#tasks");
const search = document.querySelector("#search");
const sort = document.querySelector("#sort");
const editor = document.querySelector("#editor");
const form = document.querySelector("#task-form");
const deleteDialog = document.querySelector("#delete-dialog");
const titleInput = form.elements.namedItem("title");
const dateInput = form.elements.namedItem("dueDate");
const priorityInput = form.elements.namedItem("priority");
const navButtons = [...document.querySelectorAll("[data-view]")];
const viewTitles = { all: "All tasks", today: "Today", upcoming: "Upcoming", completed: "Completed" };
const emptyMessages = {
  all: ["No tasks yet", "Add your first task to get started."],
  today: ["Nothing due today", "Tasks due today and overdue tasks appear here."],
  upcoming: ["No upcoming tasks", "Tasks with a future due date appear here."],
  completed: ["No completed tasks", "Check off a task to see it here."],
};
const fullDate = new Intl.DateTimeFormat(undefined, { dateStyle: "full" });
const shortDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
let currentView = "all";
let editingId = null;
let deletingId = null;
let tasks = loadTasks();

function showStorageMessage(message) {
  const element = document.querySelector("#storage-message");
  element.hidden = !message;
  element.textContent = message;
}

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) throw new Error("Invalid task data");
    return saved;
  } catch {
    showStorageMessage("Saved tasks could not be loaded from this browser.");
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    showStorageMessage("");
  } catch {
    showStorageMessage("Changes could not be saved. Keep this tab open to retain them.");
  }
  render();
}

function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label !== undefined) node.textContent = label;
  return node;
}

function actionButton(label, title, handler) {
  const button = element("button", "row-action", label);
  button.type = "button";
  button.setAttribute("aria-label", title);
  button.addEventListener("click", handler);
  return button;
}

function restoreRowFocus(id, selector, index) {
  const rows = [...taskList.children];
  const row = rows.find((item) => item.dataset.id === id) ?? rows[Math.min(index, rows.length - 1)];
  const target = row?.querySelector(selector) ?? document.querySelector("#new-task");
  target.focus();
}

function createRow(task, today, index) {
  const row = element("li", task.completed ? "task is-complete" : "task");
  row.dataset.id = task.id;
  const checkbox = element("input", "complete-toggle");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", (task.completed ? "Reopen " : "Complete ") + task.title);
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks();
    restoreRowFocus(task.id, ".complete-toggle", index);
  });

  const description = element("div", "task-description");
  description.append(element("p", "task-title", task.title));
  if (task.dueDate) {
    const due = element("time", "task-date", shortDate.format(new Date(task.dueDate + "T00:00:00")));
    due.dateTime = task.dueDate;
    if (!task.completed && task.dueDate < today) {
      due.classList.add("overdue");
      due.textContent += " · Overdue";
    }
    description.append(due);
  }

  const priority = element("span", "priority priority-" + task.priority, task.priority);
  const actions = element("div", "row-actions");
  actions.append(
    actionButton("Edit", "Edit " + task.title, () => openEditor(task)),
    actionButton("Delete", "Delete " + task.title, () => {
      deletingId = task.id;
      deleteDialog.returnValue = "";
      document.querySelector("#delete-description").textContent = task.title;
      deleteDialog.showModal();
    }),
  );
  row.append(checkbox, description, priority, actions);
  return row;
}

function render() {
  const now = new Date();
  const today = dateKey(now);
  document.querySelector("#current-date").textContent = fullDate.format(now);
  document.querySelector("#view-title").textContent = viewTitles[currentView];
  for (const button of navButtons) {
    const view = button.dataset.view;
    if (view === currentView) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
    button.querySelector("span").textContent = tasks.filter((task) => inView(task, view, today)).length;
  }

  const completed = tasks.filter((task) => task.completed).length;
  const progress = document.querySelector("#progress");
  progress.max = Math.max(1, tasks.length);
  progress.value = completed;
  document.querySelector("#progress-text").textContent = completed + " of " + tasks.length + " tasks complete";

  const visible = visibleTasks(tasks, { view: currentView, today, query: search.value, sort: sort.value });
  taskList.replaceChildren(...visible.map((task, index) => createRow(task, today, index)));
  document.querySelector("#result-count").textContent = visible.length + (visible.length === 1 ? " task shown" : " tasks shown");
  document.querySelector("#empty").hidden = visible.length > 0;
  const [heading, message] = search.value.trim()
    ? ["No matching tasks", "Try a different search."]
    : emptyMessages[currentView];
  document.querySelector("#empty-title").textContent = heading;
  document.querySelector("#empty-message").textContent = message;
}

function openEditor(task) {
  form.reset();
  titleInput.setCustomValidity("");
  editingId = task?.id ?? null;
  document.querySelector("#editor-title").textContent = task ? "Edit task" : "New task";
  if (task) {
    titleInput.value = task.title;
    dateInput.value = task.dueDate;
    priorityInput.value = task.priority;
  }
  editor.showModal();
}

for (const button of navButtons) {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    render();
  });
}
search.addEventListener("input", render);
sort.addEventListener("change", render);
document.querySelector("#new-task").addEventListener("click", () => openEditor());
document.querySelector("#cancel-edit").addEventListener("click", () => editor.close());
titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity("Enter a task name.");
    titleInput.reportValidity();
    return;
  }
  const fields = { title, dueDate: dateInput.value, priority: priorityInput.value };
  const existing = tasks.find((task) => task.id === editingId);
  if (existing) {
    Object.assign(existing, fields);
  } else {
    tasks.push({
      ...fields,
      id: crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
      completed: false,
      createdAt: Date.now(),
    });
    currentView = "all";
    search.value = "";
  }
  const previousIndex = [...taskList.children].findIndex((row) => row.dataset.id === editingId);
  editor.close();
  saveTasks();
  if (existing) restoreRowFocus(existing.id, ".row-action", previousIndex);
});
deleteDialog.addEventListener("close", () => {
  if (deleteDialog.returnValue === "delete") {
    const index = [...taskList.children].findIndex((row) => row.dataset.id === deletingId);
    tasks = tasks.filter((task) => task.id !== deletingId);
    saveTasks();
    restoreRowFocus(deletingId, ".row-action", index);
  }
  deletingId = null;
});

render();
