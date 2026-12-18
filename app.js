const STORAGE_KEY = "habitly-app-data";

const COLORS = [
  { name: "Sky", hex: "#1cb0f6" },
  { name: "Leaf", hex: "#58cc02" },
  { name: "Sun", hex: "#ffc800" },
  { name: "Rose", hex: "#ff86d0" },
  { name: "Violet", hex: "#7a5cff" },
  { name: "Orange", hex: "#ff8a3d" },
  { name: "Teal", hex: "#00a3a3" },
  { name: "Slate", hex: "#5b6b7b" }
];

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftedDate(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

function createInitialData() {
  const today = shiftedDate(0);
  return {
    habits: [
      { id: "h1", name: "Drink 8 glasses of water", dailyTarget: 8, color: "#1cb0f6", createdAt: shiftedDate(-12) },
      { id: "h2", name: "Read 20 pages", dailyTarget: 1, color: "#58cc02", createdAt: shiftedDate(-7) },
      { id: "h3", name: "Morning exercise", dailyTarget: 1, color: "#ff8a3d", createdAt: shiftedDate(-5) }
    ],
    completions: {
      h1: { [shiftedDate(-3)]: 8, [shiftedDate(-2)]: 8, [shiftedDate(-1)]: 8 },
      h2: { [shiftedDate(-4)]: 1, [shiftedDate(-3)]: 1, [shiftedDate(-2)]: 1, [shiftedDate(-1)]: 1 },
      h3: { [shiftedDate(-5)]: 1, [shiftedDate(-4)]: 1 }
    }
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialData();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed.habits) || typeof parsed.completions !== "object") {
      return createInitialData();
    }
    return parsed;
  } catch (error) {
    console.error("Could not load habit data:", error);
    return createInitialData();
  }
}

let data = loadData();
let selectedColor = COLORS[0].hex;

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Could not save habit data:", error);
  }
}

function getCount(habit, day) {
  return data.completions[habit.id]?.[day] || 0;
}

function isDone(habit, day) {
  return getCount(habit, day) >= habit.dailyTarget;
}

function calculateStreak(habit, today = localDateString()) {
  let cursor = new Date(`${today}T12:00:00`);
  if (!isDone(habit, today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (isDone(habit, localDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function formatToday() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function renderWeek(habit) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  let html = "";

  for (let offset = -6; offset <= 0; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const dayString = localDateString(date);
    const done = isDone(habit, dayString);
    const label = new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(date);
    html += `
      <div class="day ${offset === 0 ? "today" : ""}" title="${dayString}">
        <div class="day-dot ${done ? "done" : ""}" style="${done ? `background:${habit.color}` : ""}">&#10003;</div>
        ${label}
      </div>`;
  }
  return html;
}

function render() {
  const today = localDateString();
  document.getElementById("todayLabel").textContent = formatToday();

  const completed = data.habits.filter((habit) => isDone(habit, today)).length;
  const total = data.habits.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  document.getElementById("progressValue").textContent = `${completed} / ${total}`;
  document.getElementById("progressCaption").textContent =
    `${completed} ${completed === 1 ? "habit" : "habits"} completed`;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressRing").style.setProperty("--progress", `${percent * 3.6}deg`);
  document.getElementById("habitCount").textContent =
    `${total} ${total === 1 ? "habit" : "habits"}`;

  const best = data.habits.reduce((maximum, habit) => {
    return Math.max(maximum, calculateStreak(habit, today));
  }, 0);
  document.getElementById("bestStreak").textContent = `${best} ${best === 1 ? "day" : "days"}`;

  const habitList = document.getElementById("habitList");
  if (!data.habits.length) {
    habitList.innerHTML = '<div class="empty-state">No habits yet. Add one to start your routine.</div>';
    return;
  }

  habitList.innerHTML = data.habits.map((habit) => {
    const count = getCount(habit, today);
    const done = isDone(habit, today);
    const streak = calculateStreak(habit, today);
    const initial = escapeHtml(habit.name.trim().charAt(0).toUpperCase());
    return `
      <article class="habit-card">
        <div class="habit-icon" style="background:${habit.color}" aria-hidden="true">${initial}</div>
        <div>
          <h3 class="habit-name">${escapeHtml(habit.name)}</h3>
          <div class="habit-meta streak">Current streak <strong>${streak} ${streak === 1 ? "day" : "days"}</strong></div>
        </div>
        <div class="week" aria-label="Last 7 days">${renderWeek(habit)}</div>
        <div class="habit-actions">
          <button class="count-button ${done ? "complete" : ""}" type="button"
            style="${done ? `background:${habit.color}` : ""}"
            data-action="increment" data-id="${habit.id}">
            ${done ? "Done" : `${count} / ${habit.dailyTarget}`}
          </button>
          <button class="delete-button" type="button" data-action="delete" data-id="${habit.id}"
            aria-label="Delete ${escapeHtml(habit.name)}">&times;</button>
        </div>
      </article>`;
  }).join("");
}

function renderColorOptions() {
  document.getElementById("colorOptions").innerHTML = COLORS.map((color) => `
    <button class="color-option ${color.hex === selectedColor ? "selected" : ""}" type="button"
      style="background:${color.hex}" data-color="${color.hex}"
      aria-label="${color.name}" title="${color.name}">
    </button>
  `).join("");
}

const dialog = document.getElementById("habitDialog");

document.getElementById("openAddButton").addEventListener("click", () => {
  document.getElementById("habitForm").reset();
  document.getElementById("dailyTarget").value = "1";
  document.getElementById("nameError").textContent = "";
  selectedColor = COLORS[0].hex;
  renderColorOptions();
  dialog.showModal();
  document.getElementById("habitName").focus();
});

document.getElementById("closeDialogButton").addEventListener("click", () => dialog.close());
document.getElementById("cancelButton").addEventListener("click", () => dialog.close());

document.getElementById("colorOptions").addEventListener("click", (event) => {
  const button = event.target.closest("[data-color]");
  if (!button) return;
  selectedColor = button.dataset.color;
  renderColorOptions();
});

document.getElementById("habitForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const nameInput = document.getElementById("habitName");
  const targetInput = document.getElementById("dailyTarget");
  const name = nameInput.value.trim();
  const target = Number(targetInput.value);
  const error = document.getElementById("nameError");

  if (!name) {
    error.textContent = "Please enter a habit name.";
    nameInput.focus();
    return;
  }

  const duplicate = data.habits.some((habit) =>
    habit.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
  );
  if (duplicate) {
    error.textContent = "A habit with this name already exists.";
    nameInput.focus();
    return;
  }

  if (!Number.isInteger(target) || target < 1) {
    error.textContent = "Daily target must be at least 1.";
    targetInput.focus();
    return;
  }

  data.habits.push({
    id: `h${Date.now()}`,
    name,
    dailyTarget: target,
    color: selectedColor,
    createdAt: localDateString()
  });
  data.completions = data.completions || {};
  saveData();
  dialog.close();
  render();
});

document.getElementById("habitList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const habit = data.habits.find((item) => item.id === button.dataset.id);
  if (!habit) return;

  if (button.dataset.action === "delete") {
    if (!window.confirm(`Delete "${habit.name}"? This cannot be undone.`)) return;
    data.habits = data.habits.filter((item) => item.id !== habit.id);
    delete data.completions[habit.id];
    saveData();
    render();
    return;
  }

  const today = localDateString();
  data.completions[habit.id] = data.completions[habit.id] || {};
  const current = getCount(habit, today);
  const next = isDone(habit, today) ? 0 : Math.min(habit.dailyTarget, current + 1);
  data.completions[habit.id][today] = next;
  saveData();
  render();
});

render();
