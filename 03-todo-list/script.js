const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");

// Build one task row and attach all its controls
function addTask(text) {
  const li = document.createElement("li");

  // Checkbox: toggles the "done" class (strike-through)
  const check = document.createElement("input");
  check.type = "checkbox";
  check.addEventListener("change", () => li.classList.toggle("done", check.checked));

  const label = document.createElement("span");
  label.textContent = text;

  // Move up: insert this item before its previous sibling
  const up = document.createElement("button");
  up.textContent = "↑";
  up.addEventListener("click", () => {
    if (li.previousElementSibling) list.insertBefore(li, li.previousElementSibling);
  });

  // Move down: insert the next sibling before this item
  const down = document.createElement("button");
  down.textContent = "↓";
  down.addEventListener("click", () => {
    if (li.nextElementSibling) list.insertBefore(li.nextElementSibling, li);
  });

  // Delete: remove this item from the list
  const del = document.createElement("button");
  del.textContent = "Delete";
  del.addEventListener("click", () => li.remove());

  li.append(check, label, up, down, del);
  list.appendChild(li);
}

function handleAdd() {
  const text = input.value.trim();
  if (!text) return;          // ignore empty input
  addTask(text);
  input.value = "";
  input.focus();
}

addBtn.addEventListener("click", handleAdd);
input.addEventListener("keydown", (e) => { if (e.key === "Enter") handleAdd(); });
