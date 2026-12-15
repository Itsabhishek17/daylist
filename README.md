# Daylist

Daylist is a browser-based task planner built with HTML, CSS, and JavaScript. It runs without a server or dependencies.

## Run locally

Open `index.html` in a current browser. Click **New task**, enter a name, and optionally choose a due date and priority.

## Features

- Create, edit, complete, reopen, and delete tasks.
- Use **Today** to see unfinished tasks due today or overdue, **Upcoming** for future deadlines, and **Completed** to review finished tasks.
- Search by name and sort by due date, priority, or creation time.
- Track completed tasks using the progress bar.
- Keep tasks in the browser with local storage. Data is tied to the browser profile and the page address, so a deployed copy starts with its own task list.

## Run tests

From the project folder, run `node --test` with Node.js 20 or later.

## Host on GitHub Pages

After pushing the project to GitHub, open the repository’s **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/ (root)**, and save. GitHub Pages displays the site link after deployment.
