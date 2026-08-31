//..ON Calendar..//

const calendarDatesList = document.querySelector(".days");

const calendarMonthYearHeading = document.getElementById("month-year");

//Getting current month and year using date object

const currentDate = new Date();

const currentMonthYear = currentDate.toLocaleString("en-US", {
  month: "long",
  year: "numeric",
});

//Assign current Month year to the Month Year Header

calendarMonthYearHeading.textContent = currentMonthYear;

const firstDateOfMonth = new Date(
  currentDate.getFullYear(),
  currentDate.getMonth(),
  1,
);

const lastDateOfMonthObject = new Date(
  currentDate.getFullYear(),
  currentDate.getMonth() + 1,
  0,
);

const weekdayPositionOfFirstDate = firstDateOfMonth.getDay();

const totalDaysInCurrentMonth = lastDateOfMonthObject.getDate();

const calendarEndPosition =
  weekdayPositionOfFirstDate + totalDaysInCurrentMonth;

//Assign divs the apt dates

for (
  let calendarPosition = weekdayPositionOfFirstDate;
  calendarPosition < calendarEndPosition;
  calendarPosition++
) {
  calendarDatesList.children[calendarPosition].textContent =
    calendarPosition - weekdayPositionOfFirstDate + 1;
}

//Mark Today

let todayDateElement;

for (
  let calendarPosition = weekdayPositionOfFirstDate;
  calendarPosition < calendarEndPosition;
  calendarPosition++
) {
  if (
    calendarDatesList.children[calendarPosition].textContent ===
    JSON.stringify(currentDate.getDate())
  ) {
    todayDateElement = calendarDatesList.children[calendarPosition];
  }
}

todayDateElement.classList.add("today");

//...ON POP-UP...//

const addTaskButton = document.querySelector(".add-task");

const mainContainer = document.querySelector(".container");

const taskPopup = document.querySelector(".popup");

function openTaskPopup() {
  mainContainer.style.display = "none";
  taskPopup.style.display = "flex";
}

function enableAddTaskButton() {
  addTaskButton.addEventListener("click", openTaskPopup);
}

function disableAddTaskButton() {
  addTaskButton.removeEventListener("click", openTaskPopup);
}

//...cancel button...//

const cancelPopupButton = document.querySelector("#cancel-btn");

cancelPopupButton.addEventListener("click", () => {
  taskPopup.style.display = "none";
  mainContainer.style.display = "grid";
});

//...ON TASKS-LIST...//

const taskForm = document.querySelector(".form");

const taskDescriptionInput = document.querySelector("#description");

const taskList = document.querySelector(".tasks");

let pendingTasks = JSON.parse(localStorage.getItem("taskArray")) || [];

refreshTaskList();

taskForm.addEventListener("submit", addNewTask);

function addNewTask(event) {
  event.preventDefault();

  const taskDescription = taskDescriptionInput.value.trim();

  if (taskDescription != "") {
    pendingTasks.push({
      id: Date.now(),
      description: taskDescription,
    });
  }

  localStorage.setItem("taskArray", JSON.stringify(pendingTasks));

  refreshTaskList();

  taskPopup.style.display = "none";

  mainContainer.style.display = "grid";

  taskForm.reset();
}

function refreshTaskList() {
  taskList.innerHTML = "";

  const reversedPendingTasks = [...pendingTasks].reverse();

  reversedPendingTasks.forEach((task) => {
    const taskListItem = createTaskListItem(task);

    taskList.appendChild(taskListItem);
  });
}

function createTaskListItem(task) {
  const taskListItem = document.createElement("li");

  taskListItem.classList.add("t");

  taskListItem.innerHTML = `
  <p>${task.description}</p>

   <div class="btn">

      <button class="x" onclick="deleteTask(${task.id})"><i class="fa-solid fa-xmark"></i></button>

       <button class="check" onclick="completeTask(${task.id})"><i class="fa-solid fa-check"></i></button>

    </div>
  `;

  return taskListItem;
}

//...DELETE TASK...//

let deleteCounter = JSON.parse(localStorage.getItem("deleteCounter")) || 0;
function deleteTask(id) {
  pendingTasks = pendingTasks.filter((task) => {
    return task.id != id;
  });

  localStorage.setItem("taskArray", JSON.stringify(pendingTasks));
  deleteCounter++;
  localStorage.setItem("deleteCounter", JSON.stringify(deleteCounter));
  refreshTaskList();
}

function deleteTaskSuccess(id) {
  pendingTasks = pendingTasks.filter((task) => {
    return task.id != id;
  });

  localStorage.setItem("taskArray", JSON.stringify(pendingTasks));

  refreshTaskList();
}

//...LOCK-BUTTON...//

const lockToggleButton = document.querySelector(".lock-btn");

lockToggleButton.addEventListener("click", changeLockStatus);

function changeLockStatus() {
  if (lockToggleButton.textContent === "UNLOCK") {
    lockToggleButton.textContent = "LOCK";

    lockToggleButton.style.backgroundColor = "blueviolet";

    enableAddTaskButton();
  } else if (lockToggleButton.textContent === "LOCK") {
    lockToggleButton.textContent = "UNLOCK";

    lockToggleButton.style.backgroundColor = "#2BE28A";

    disableAddTaskButton();
  }
}

//..Add SUCCESS TASKS..//
const completedTaskEl = document.querySelector(".completed-tasks");
let completedTasks = JSON.parse(localStorage.getItem("successTasks")) || [];
updateList();

function completeTask(id) {
  let completedTaskId;

  let completedTaskDescription;

  for (let i = 0; i < pendingTasks.length; i++) {
    if (pendingTasks[i].id === id) {
      completedTaskId = pendingTasks[i].id;

      completedTaskDescription = pendingTasks[i].description;
    }
  }

  addTaskToCompletedList(completedTaskId, completedTaskDescription);
}

function addTaskToCompletedList(id, description) {
  completedTasks.push({
    id: id,
    description: description,
  });

  localStorage.setItem("successTasks", JSON.stringify(completedTasks));

  removeCompletedTasksFromPendingList();
}

function removeCompletedTasksFromPendingList() {
  for (let i = 0; i < pendingTasks.length; i++) {
    for (let j = 0; j < completedTasks.length; j++) {
      if (pendingTasks[i].id === completedTasks[j].id) {
        deleteTaskSuccess(pendingTasks[i].id);
        break;
      }
    }
  }
  updateList();
}

function updateList() {
  completedTasks.forEach((task) => {
    const listItem = createList(task);
    completedTaskEl.appendChild(listItem);
  });
}
function createList(task) {
  const taskListItem = document.createElement("li");

  taskListItem.classList.add("t");

  taskListItem.innerHTML = `
  <p>${task.description}</p>

   <div class="btn">
       <button class="check">COMPLETED</button>

    </div>
  `;

  return taskListItem;
}

//....Toggle List...//
const completedSec = document.querySelector(".completed");
const pendingSec = document.querySelector(".pending");

pendingSec.addEventListener("click", () => {
  event.target.classList.add("active");
  taskList.style.display = "block";
  completedTaskEl.style.display = "none";
  completedSec.classList.remove("active");
});
completedSec.addEventListener("click", () => {
  event.target.classList.add("active");
  taskList.style.display = "none";
  completedTaskEl.style.display = "block";
  pendingSec.classList.remove("active");
});

//...RESET LIST...//
function resetDailyTasks() {
  pendingTasks = [];
  completedTasks = [];
  deleteCounter = 0;
  localStorage.setItem("deleteCounter", JSON.stringify(deleteCounter));
  localStorage.setItem("taskArray", JSON.stringify(pendingTasks));
  localStorage.setItem("successTasks", JSON.stringify(completedTasks));
  refreshTaskList();
  completedTaskEl.innerHTML = "";
}
const todayKey = new Date().toDateString();
const lastResetDate = localStorage.getItem("lastResetDate");

if (lastResetDate !== todayKey) {
  resetDailyTasks();

  localStorage.setItem("lastResetDate", todayKey);
}
function scheduleDailyReset() {
  const now = new Date();

  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );

  const timeUntilMidnight = nextMidnight - now;

  setTimeout(() => {
    resetDailyTasks();
    localStorage.setItem("lastResetDate", new Date().toDateString());
    scheduleDailyReset();
  }, timeUntilMidnight);
}

scheduleDailyReset();

//...ASSIGN SUCCESS DAYS...//

let successDays = JSON.parse(localStorage.getItem("successDays")) || [];
function toSuccessArr() {
  const todayId = todayDateElement.id;
  if (
    pendingTasks.length === 0 &&
    completedTasks.length != 0 &&
    deleteCounter === 0
  ) {
    console.log("Enter into Success Day");
    successDays.push({
      todayId,
    });
    localStorage.setItem("successDays", JSON.stringify(successDays));
  }
  addClassSuccess();
}

function addClassSuccess() {
  for (let i = 0; i < successDays.length; i++) {
    for (let j = 0; j < calendarDatesList.children.length; j++) {
      if (successDays[i].todayId === calendarDatesList.children[j].id) {
        calendarDatesList.children[j].classList.add("success");
      }
    }
  }
}
toSuccessArr();

//...RESET SUCCESS DAYS...//
function resetSuccessDays() {
  successDays = [];
  localStorage.setItem("successDays", JSON.stringify(successDays));
  addClassSuccess();
}
const currentMonth = currentDate.toLocaleString("en-US", {
  month: "long",
});
const lastMonth = localStorage.getItem("lastMonth");
if (currentMonth != lastMonth) {
  resetSuccessDays();
  localStorage.setItem("lastMonth", currentMonth);
}
console.log(currentMonth);
function scheduleMonthlyReset() {
  const now = new Date();

  const nextMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1,
    0,
    0,
    0,
    0,
  );

  const timeUntilNextMonth = nextMonth - now;

  setTimeout(() => {
    resetSuccessDays();
    localStorage.setItem(
      "lastMonth",
      new Date().toLocaleString("en-US", { month: "long" }),
    );
    scheduleMonthlyReset();
  }, timeUntilNextMonth);
}

scheduleMonthlyReset();
