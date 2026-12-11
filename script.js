const form = document.getElementById("add-form");
const list = document.getElementById("app-list");
const submitBtn = document.getElementById("submit-btn");
const filterSelect = document.getElementById("filter");      // NEW

let applications = [];
let editingIndex = null;
let currentFilter = "All";                                   // NEW

function saveApplications() {
  localStorage.setItem("applications", JSON.stringify(applications));
}

function loadApplications() {
  const saved = localStorage.getItem("applications");
  if (saved) {
    applications = JSON.parse(saved);
  }
}

function daysUntil(dateString) {                             // NEW
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(dateString + "T00:00:00");
  return Math.round((deadline - today) / (1000 * 60 * 60 * 24));
}

function renderApplications() {
  list.innerHTML = "";

  applications.forEach(function (app, index) {
    if (currentFilter !== "All" && app.status !== currentFilter) {   // NEW
      return;                                                        // NEW
    }                                                                // NEW

    const item = document.createElement("li");

    let urgency = "";                                        // NEW
    let deadlineNote = "";                                   // NEW
    if (app.deadline && app.status === "Wishlist") {         // NEW
      const days = daysUntil(app.deadline);                  // NEW
      if (days < 0) {                                        // NEW
        urgency = "overdue";                                 // NEW
        deadlineNote = " (overdue)";                         // NEW
      } else if (days <= 3) {                                // NEW
        urgency = "soon";                                    // NEW
        deadlineNote = days === 0 ? " (due today)" : " (" + days + "d left)";  // NEW
      }                                                      // NEW
    }                                                        // NEW

    const text = document.createElement("span");
    text.textContent =
      app.company + " - " + app.role +
      " | Deadline: " + (app.deadline || "No deadline") + deadlineNote +   // CHANGED
      " | " + app.status;

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    editBtn.addEventListener("click", function () {
      startEdit(index);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", function () {
      deleteApplication(index);
    });

    if (urgency !== "") {                                    // NEW
      item.classList.add(urgency);                           // NEW
    }                                                        // NEW

    item.appendChild(text);
    item.appendChild(editBtn);
    item.appendChild(deleteBtn);
    list.appendChild(item);
  });

  if (list.children.length === 0) {                          // NEW
    const empty = document.createElement("li");              // NEW
    empty.textContent = "No applications to show.";          // NEW
    list.appendChild(empty);                                 // NEW
  }                                                          // NEW
}

function deleteApplication(index) {
  applications.splice(index, 1);
  saveApplications();

  editingIndex = null;
  submitBtn.textContent = "Add";
  form.reset();

  renderApplications();
}

function startEdit(index) {
  const app = applications[index];

  document.getElementById("company").value = app.company;
  document.getElementById("role").value = app.role;
  document.getElementById("deadline").value = app.deadline;
  document.getElementById("status").value = app.status;

  editingIndex = index;
  submitBtn.textContent = "Save changes";
}

filterSelect.addEventListener("change", function () {        // NEW
  currentFilter = filterSelect.value;                        // NEW
  renderApplications();                                      // NEW
});                                                          // NEW

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const company = document.getElementById("company").value;
  const role = document.getElementById("role").value;
  const deadline = document.getElementById("deadline").value;
  const status = document.getElementById("status").value;

  const newApplication = {
    company: company,
    role: role,
    deadline: deadline,
    status: status
  };

  if (editingIndex === null) {
    applications.push(newApplication);
  } else {
    applications[editingIndex] = newApplication;
    editingIndex = null;
    submitBtn.textContent = "Add";
  }

  saveApplications();
  renderApplications();
  form.reset();
});

loadApplications();
renderApplications();