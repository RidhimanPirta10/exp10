const API = "/api/students";
let editMode = false;
let currentEditId = null;

const studentTable = document.getElementById("studentTable");
const countBadge = document.getElementById("countBadge");
const formHeading = document.getElementById("formHeading");
const submitBtn = document.getElementById("submitBtn");
const clearBtn = document.getElementById("clearBtn");
const refreshBtn = document.getElementById("refreshBtn");
const formMsg = document.getElementById("formMsg");
const tableFeedback = document.getElementById("tableFeedback");
const toastContainer = document.getElementById("toastContainer");
const studentForm = document.getElementById("studentForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");
const editIdInput = document.getElementById("editId");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

window.addEventListener("DOMContentLoaded", () => {
  fetchStudents();
});

studentForm.addEventListener("submit", createOrUpdateStudent);
clearBtn.addEventListener("click", clearForm);
refreshBtn.addEventListener("click", fetchStudents);

function showStatusMessage(message, type = "success") {
  formMsg.textContent = message;
  formMsg.className = `status-message visible ${type}`;
  window.clearTimeout(showStatusMessage.timeoutId);
  showStatusMessage.timeoutId = window.setTimeout(() => {
    formMsg.className = "status-message";
    formMsg.textContent = "";
  }, 3000);
}

function createToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  window.setTimeout(() => {
    toast.remove();
  }, 2500);
}

function setLoading(isLoading) {
  tableFeedback.innerHTML = "";
  if (isLoading) {
    const spinner = document.createElement("div");
    spinner.className = "spinner";
    tableFeedback.appendChild(spinner);
  }
}

async function fetchStudents() {
  setLoading(true);
  studentTable.innerHTML = "";
  countBadge.textContent = "0";

  try {
    const response = await fetch(API);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Unable to load students");
    }

    const payload = await response.json();
    const students = payload.data || [];
    renderTable(students);
  } catch (error) {
    tableFeedback.innerHTML = "<div>No records found.</div>";
    createToast(error.message || "Failed to fetch students", "error");
  }
}

function renderTable(students) {
  studentTable.innerHTML = "";
  tableFeedback.innerHTML = "";
  countBadge.textContent = String(students.length);

  if (!students.length) {
    tableFeedback.textContent = "No records found.";
    return;
  }

  students.forEach((student, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(student.name)}</td>
      <td>${escapeHtml(student.email)}</td>
      <td>${escapeHtml(student.course)}</td>
      <td>${new Date(student.createdAt).toLocaleDateString()}</td>
      <td>
        <button type="button" class="action-btn action-btn--edit">✏️ Edit</button>
        <button type="button" class="action-btn action-btn--delete">🗑️ Delete</button>
      </td>
    `;

    const [editButton, deleteButton] = row.querySelectorAll("button");
    editButton.addEventListener("click", () => enterEditMode(student));
    deleteButton.addEventListener("click", () => deleteStudent(student._id, student.name));

    studentTable.appendChild(row);
  });
}

async function createOrUpdateStudent(event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const course = courseInput.value.trim();

  if (!name || !email || !course) {
    showStatusMessage("All fields are required.", "error");
    return;
  }

  if (!emailRegex.test(email)) {
    showStatusMessage("Please enter a valid email address.", "error");
    return;
  }

  const payload = { name, email, course };
  const url = editMode ? `${API}/${currentEditId}` : API;
  const method = editMode ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to save student");
    }

    if (editMode) {
      showStatusMessage("Student updated successfully!", "success");
    } else {
      showStatusMessage("Student added successfully!", "success");
    }

    clearForm();
    fetchStudents();
  } catch (error) {
    showStatusMessage(error.message || "Unable to save student.", "error");
  }
}

async function deleteStudent(id, name) {
  const confirmed = window.confirm(`Are you sure you want to delete ${name}?`);
  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(`${API}/${id}`, { method: "DELETE" });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to delete student");
    }

    createToast("Deleted successfully", "success");
    if (editMode && currentEditId === id) {
      clearForm();
    }
    fetchStudents();
  } catch (error) {
    createToast(error.message || "Failed to delete record", "error");
  }
}

function enterEditMode(student) {
  editMode = true;
  currentEditId = student._id;
  editIdInput.value = student._id;

  nameInput.value = student.name;
  emailInput.value = student.email;
  courseInput.value = student.course;

  formHeading.textContent = "✏️ Edit Student";
  submitBtn.textContent = "Update Student";
  showStatusMessage("You can update the student details now.", "success");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function clearForm() {
  studentForm.reset();
  editMode = false;
  currentEditId = null;
  editIdInput.value = "";
  formHeading.textContent = "Add New Student";
  submitBtn.textContent = "Add Student";
  formMsg.className = "status-message";
  formMsg.textContent = "";
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
