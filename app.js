
// =====================================
// TASKFLOW - JAVASCRIPT
// STEP 1: SELECT HTML ELEMENTS
// =====================================

const form = document.getElementById("form");
const input = document.getElementById("text");
const taskList = document.getElementById("list");
const taskCount = document.getElementById("count");

const filterButtons = document.querySelectorAll("[data-filter]");
const clearButton = document.getElementById("clear-completed");

let currentFilter = "all";

// =====================================
// STEP 2: CREATE TASK STORAGE
// =====================================

let tasks = [];
let nextId = 1;

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            tasks = Array.isArray(parsedTasks)
                ? parsedTasks.filter(function(task) {
                    return task &&
                        Number.isFinite(task.id) &&
                        typeof task.text === "string" &&
                        typeof task.completed === "boolean";
                })
                : [];
        } else {
            tasks = [];
        }
    } catch (error) {
        tasks = [];
    }

    nextId = tasks.reduce(function(maxId, task) {
        return Math.max(maxId, task.id);
    }, 0) + 1;

    renderTasks();
}

// =====================================
// STEP 3: ADD A NEW TASK
// =====================================

form.addEventListener("submit", function(event) {

    // Prevent the page from refreshing
    event.preventDefault();

    // Get the text entered by the user
    const taskText = input.value.trim();

    // Do not add empty tasks
    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    // Create a task object
    const newTask = {
        id: nextId++,
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    // Clear the input field
    input.value = "";

});

// =====================================
// STEP 4: DISPLAY TASKS
// =====================================



function renderTasks() {

    taskList.textContent = "";

    // Select tasks according to the active filter
    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(function(task) {
            return !task.completed;
        });
    }

    else if (currentFilter === "done") {
        filteredTasks = tasks.filter(function(task) {
            return task.completed;
        });
    }

    if (filteredTasks.length === 0) {

    const emptyMessage = document.createElement("li");

    emptyMessage.textContent =
        currentFilter === "active"
            ? "No active tasks. You're all caught up!"
            : currentFilter === "done"
                ? "No completed tasks yet."
                : "No tasks yet. Add something to get started!";

    emptyMessage.className = "empty-message";

    taskList.appendChild(emptyMessage);
}
    // Display filtered tasks
    filteredTasks.forEach(function(task) {

        const listItem = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const taskText = document.createElement("span");
        taskText.textContent = task.text;

        if (task.completed) {
            taskText.style.textDecoration = "line-through";
            taskText.style.opacity = "0.5";
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();
            renderTasks();

        });

        listItem.appendChild(checkbox);
        listItem.appendChild(taskText);
        listItem.appendChild(deleteButton);

        taskList.appendChild(listItem);

    });

    // Count unfinished tasks
    const remainingTasks = tasks.filter(function(task) {
        return !task.completed;
    }).length;

    taskCount.textContent = remainingTasks +
        (remainingTasks === 1 ? " task left" : " tasks left");
    clearButton.disabled = !tasks.some(function(task) {
    return task.completed;
});

}


filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        // Update active button styling
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();

    });

});

clearButton.addEventListener("click", function() {

    tasks = tasks.filter(function(task) {
        return !task.completed;
    });

    saveTasks();
    renderTasks();

});


loadTasks();