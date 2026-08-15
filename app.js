const STORAGE_KEY = "simple-todos-v1";

const form = document.querySelector("#todoForm");
const input = document.querySelector("#todoInput");
const list = document.querySelector("#todoList");
const emptyState = document.querySelector("#emptyState");
const todoCount = document.querySelector("#todoCount");
const progressText = document.querySelector("#progressText");
const progressPercent = document.querySelector("#progressPercent");
const progressRing = document.querySelector("#progressRing");
const today = document.querySelector("#today");

let todos = loadTodos();

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement("li");
    item.className = `todo-item${todo.completed ? " completed" : ""}`;
    item.dataset.id = todo.id;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "todo-toggle";
    toggle.textContent = "✓";
    toggle.setAttribute("aria-label", todo.completed ? "완료 취소" : "완료로 표시");
    toggle.setAttribute("aria-pressed", String(todo.completed));

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `‘${todo.text}’ 삭제`);

    item.append(toggle, text, deleteButton);
    list.append(item);
  }

  const completedCount = todos.filter((todo) => todo.completed).length;
  const percent = todos.length ? Math.round((completedCount / todos.length) * 100) : 0;

  emptyState.classList.toggle("hidden", todos.length > 0);
  todoCount.textContent = `${todos.length}개`;
  progressPercent.textContent = `${percent}%`;
  progressRing.style.setProperty("--progress", `${percent * 3.6}deg`);
  progressRing.setAttribute("aria-label", `완료율 ${percent}%`);
  progressText.textContent = todos.length
    ? `${todos.length}개 중 ${completedCount}개를 완료했어요.`
    : "작은 일부터 하나씩 시작해 보세요.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) return;

  todos.unshift({ id: createId(), text, completed: false });
  saveTodos();
  render();
  form.reset();
  input.focus();
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;

  if (event.target.closest(".todo-toggle")) {
    todos = todos.map((todo) =>
      todo.id === item.dataset.id ? { ...todo, completed: !todo.completed } : todo,
    );
  } else if (event.target.closest(".delete-button")) {
    todos = todos.filter((todo) => todo.id !== item.dataset.id);
  } else {
    return;
  }

  saveTodos();
  render();
});

today.textContent = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "long",
}).format(new Date());

render();
