
"use strict";

// 1. Get HTML Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const filterButtons = document.querySelectorAll(".filters button");

// 2. Load Tasks from Local Storage
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (error) {
    tasks = [];
}

// Support old tasks created before priority and due date
tasks = tasks.map(function(task) {
    return {
        ...task,
        priority: task.priority || "low",
        dueDate: task.dueDate || ""
    };
});

// 3. Current Filter
let currentFilter = "all";

// 4. Save Tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// 5. Add New Task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        priority: priorityInput.value,
        dueDate: dueDateInput.value,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    priorityInput.value = "medium";

    renderTasks();

});

// 6. Display Tasks
function renderTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.trim().toLowerCase();

    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;

    });

    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent = tasks.length === 0
            ? "No tasks yet. Add your first task!"
            : "No matching tasks found.";

        taskList.appendChild(emptyMessage);

    }

    filteredTasks.forEach(function(task) {

        // Main Task Container
        const taskDiv = document.createElement("div");
        taskDiv.className = "task-item";

        // Task Information
        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        // Task Name
        const taskName = document.createElement("span");
        taskName.className = "task-name";
        taskName.textContent = task.text;

        if (task.completed) {
            taskName.classList.add("completed");
        }

        // Priority Label
        const priorityLabel = document.createElement("span");

        priorityLabel.className = "priority " + task.priority;
        priorityLabel.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1) + " Priority";

        // Due Date Label
        const dueDateLabel = document.createElement("span");
        dueDateLabel.className = "due-date";

        if (task.dueDate) {
            dueDateLabel.textContent = "Due: " + task.dueDate;
        } else {
            dueDateLabel.textContent = "No due date";
        }

        // Task Meta Information
        const taskMeta = document.createElement("div");
        taskMeta.className = "task-meta";

        taskMeta.appendChild(priorityLabel);
        taskMeta.appendChild(dueDateLabel);

        taskInfo.appendChild(taskName);
        taskInfo.appendChild(taskMeta);

        // Action Buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";

        // Complete Button
        const completeBtn = document.createElement("button");

        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed ? "Undo" : "Complete";

        completeBtn.addEventListener("click", function() {
            toggleTask(task.id);
        });

        // Edit Button
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", function() {
            editTask(task.id);
        });

        // Delete Button
        const deleteBtn = document.createElement("button");

        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function() {
            deleteTask(task.id);
        });

        // Add Buttons
        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        // Add Everything to Task Container
        taskDiv.appendChild(taskInfo);
        taskDiv.appendChild(actions);

        taskList.appendChild(taskDiv);

    });

    updateStats();

}

// 7. Complete or Undo Task
function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {

            return {
                ...task,
                completed: !task.completed
            };

        }

        return task;

    });

    saveTasks();
    renderTasks();

}

// 8. Delete Task
function deleteTask(id) {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();

}

// 9. Edit Task
function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (!task) {
        return;
    }

    const updatedText = prompt("Edit your task:", task.text);

    if (updatedText === null) {
        return;
    }

    if (updatedText.trim() === "") {
        alert("Task name cannot be empty!");
        return;
    }

    task.text = updatedText.trim();

    saveTasks();
    renderTasks();

}

// 10. Update Statistics
function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;

}

// 11. Filter Tasks
filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();

    });

});

// 12. Search Tasks
searchInput.addEventListener("input", function() {

    renderTasks();

});

// 13. Display Tasks on Page Load
renderTasks();
