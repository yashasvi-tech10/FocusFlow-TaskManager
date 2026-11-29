
const taskForm = document.getElementById("task-form");

const taskTitleInput = document.getElementById("task-title");
const taskFrequencyInput = document.getElementById("task-frequency");
const taskCategoryInput = document.getElementById("task-category");
const taskPriorityInput = document.getElementById("task-priority");
const taskDateInput = document.getElementById("task-date");

const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");

const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const progressPercent = document.getElementById("progress-percent");
const progressBar = document.getElementById("progress-bar");

const pageTitle = document.getElementById("page-title");
const sectionTitle = document.getElementById("task-section-title");
const sectionSubtitle = document.getElementById("task-section-subtitle");
const todayDate = document.getElementById("today-date");

const navButtons = document.querySelectorAll(".nav-btn");


// Load saved tasks from browser storage
let tasks = JSON.parse(localStorage.getItem("focusflow-tasks")) || [];


// Current filter
let currentFilter = "all";


// Display today's date
const today = new Date();

todayDate.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// Save tasks
function saveTasks() {

    localStorage.setItem("focusflow-tasks", JSON.stringify(tasks));

}


// Update dashboard statistics
function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    let percentage = 0;

    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

    progressPercent.textContent = percentage + "%";

    progressBar.style.width = percentage + "%";

}


// Create a task card
function createTaskCard(task) {

    const card = document.createElement("div");

    card.className = "task-card";

    if (task.completed) {
        card.classList.add("completed-card");
    }


    // Checkbox button
    const checkButton = document.createElement("button");

    checkButton.className = "check-btn";

    if (task.completed) {
        checkButton.classList.add("checked");
        checkButton.textContent = "✓";
    } else {
        checkButton.textContent = "";
    }


    // Task information
    const taskInfo = document.createElement("div");

    taskInfo.className = "task-info";


    // Task title
    const title = document.createElement("div");

    title.className = "task-title";

    title.textContent = task.title;

    if (task.completed) {
        title.classList.add("completed");
    }


    // Task tags
    const meta = document.createElement("div");

    meta.className = "task-meta";


    // Category tag
    const categoryTag = document.createElement("span");

    categoryTag.className = "tag";

    categoryTag.textContent = task.category;

    meta.appendChild(categoryTag);


    // Frequency tag
    const frequencyTag = document.createElement("span");

    frequencyTag.className = "tag";

    frequencyTag.textContent =
        task.frequency.charAt(0).toUpperCase() +
        task.frequency.slice(1);

    meta.appendChild(frequencyTag);


    // Priority tag
    const priorityTag = document.createElement("span");

    priorityTag.className = "tag priority-" + task.priority;

    priorityTag.textContent =
        task.priority.charAt(0).toUpperCase() +
        task.priority.slice(1) +
        " Priority";

    meta.appendChild(priorityTag);


    // Due date tag
    if (task.dueDate !== "") {

        const dateTag = document.createElement("span");

        dateTag.className = "tag";

        dateTag.textContent = "📅 " + task.dueDate;

        meta.appendChild(dateTag);

    }


    taskInfo.appendChild(title);

    taskInfo.appendChild(meta);


    // Delete button
    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";

    deleteButton.textContent = "✕";

    deleteButton.title = "Delete task";


    // Mark task completed or pending
    checkButton.addEventListener("click", function() {

        task.completed = !task.completed;

        saveTasks();

        displayTasks();

        updateDashboard();

    });


    // Delete task
    deleteButton.addEventListener("click", function() {

        tasks = tasks.filter(function(item) {
            return item.id !== task.id;
        });

        saveTasks();

        displayTasks();

        updateDashboard();

    });


    card.appendChild(checkButton);

    card.appendChild(taskInfo);

    card.appendChild(deleteButton);


    return card;

}


// Display tasks
function displayTasks() {

    taskList.innerHTML = "";


    // Search text
    const searchText = searchInput.value.toLowerCase();


    // Filter tasks
    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            task.category.toLowerCase().includes(searchText);


        let matchesFilter = false;


        if (currentFilter === "all") {

            matchesFilter = true;

        } else if (currentFilter === "completed") {

            matchesFilter = task.completed;

        } else {

            matchesFilter = task.frequency === currentFilter;

        }


        return matchesSearch && matchesFilter;

    });


    // Sort pending tasks before completed tasks
    filteredTasks.sort(function(a, b) {

        return Number(a.completed) - Number(b.completed);

    });


    // Empty state
    if (filteredTasks.length === 0) {

        const emptyState = document.createElement("div");

        emptyState.className = "empty-state";

        emptyState.innerHTML = `
            <div class="empty-icon">✦</div>
            <h3>No tasks found</h3>
            <p>Add a task or try changing your filter.</p>
        `;

        taskList.appendChild(emptyState);

        return;

    }


    // Display each task
    filteredTasks.forEach(function(task) {

        const taskCard = createTaskCard(task);

        taskList.appendChild(taskCard);

    });

}


// Add new task
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const title = taskTitleInput.value.trim();


    if (title === "") {

        alert("Please enter a task!");

        return;

    }


    // Create task object
    const newTask = {

        id: Date.now(),

        title: title,

        frequency: taskFrequencyInput.value,

        category: taskCategoryInput.value,

        priority: taskPriorityInput.value,

        dueDate: taskDateInput.value,

        completed: false

    };


    // Add task to array
    tasks.push(newTask);


    // Save tasks
    saveTasks();


    // Reset form
    taskForm.reset();


    // Refresh UI
    displayTasks();

    updateDashboard();

});


// Search tasks
searchInput.addEventListener("input", function() {

    displayTasks();

});


// Sidebar navigation
navButtons.forEach(function(button) {

    button.addEventListener("click", function() {


        // Change filter
        currentFilter = button.dataset.filter;


        // Update active button
        navButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");


        // Change headings
        const titles = {

            all: "Dashboard",

            daily: "Daily Tasks",

            weekly: "Weekly Tasks",

            monthly: "Monthly Tasks",

            completed: "Completed Tasks"

        };


        pageTitle.textContent = titles[currentFilter];

        sectionTitle.textContent = titles[currentFilter];


        // Change subtitle
        if (currentFilter === "daily") {

            sectionSubtitle.textContent =
                "Your everyday goals and habits.";

        } else if (currentFilter === "weekly") {

            sectionSubtitle.textContent =
                "Things to accomplish this week.";

        } else if (currentFilter === "monthly") {

            sectionSubtitle.textContent =
                "Your bigger goals for this month.";

        } else if (currentFilter === "completed") {

            sectionSubtitle.textContent =
                "Look at everything you have accomplished.";

        } else {

            sectionSubtitle.textContent =
                "Stay consistent and get things done.";

        }


        // Display filtered tasks
        displayTasks();

    });

});


// Initial page load
displayTasks();

updateDashboard();
