(function () {
  "use strict";

  const priorityOrder = { high: 0, normal: 1, low: 2 };

  function dateKey(date) {
    const year = String(date.getFullYear()).padStart(4, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function inView(task, view, today) {
    switch (view) {
      case "today":
        return !task.completed && Boolean(task.dueDate) && task.dueDate <= today;
      case "upcoming":
        return !task.completed && task.dueDate > today;
      case "completed":
        return task.completed;
      default:
        return true;
    }
  }

  function compareDates(first, second) {
    if (first === second) return 0;
    if (!first) return 1;
    if (!second) return -1;
    return first < second ? -1 : 1;
  }

  function visibleTasks(tasks, { view, today, query = "", sort = "due" }) {
    const search = query.trim().toLocaleLowerCase();
    return tasks
      .filter((task) => inView(task, view, today) && task.title.toLocaleLowerCase().includes(search))
      .sort((first, second) => {
        if (first.completed !== second.completed) return Number(first.completed) - Number(second.completed);
        const newestFirst = second.createdAt - first.createdAt;
        if (sort === "newest") return newestFirst;
        if (sort === "priority") {
          const priorityDifference = priorityOrder[first.priority] - priorityOrder[second.priority];
          if (priorityDifference) return priorityDifference;
        }
        return compareDates(first.dueDate, second.dueDate) || newestFirst;
      });
  }

  const taskModel = { dateKey, inView, visibleTasks };
  if (typeof module === "object" && module.exports) {
    module.exports = taskModel;
  } else {
    window.taskModel = taskModel;
  }
})();
