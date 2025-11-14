const subjects = [
  { name: "Tamil", class: "subject-Tamil" },
  { name: "English", class: "subject-English" },
  { name: "Maths", class: "subject-Maths" },
  { name: "Health Science", class: "subject-HealthScience" },
  { name: "Sinhala", class: "subject-Sinhala" },
  { name: "Islam", class: "subject-Islam" }
];

let selectedGrade = null;

// THEME TOGGLE
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    themeToggle.textContent = isDark ? "🌙 Dark" : "🌞 Light";
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "🌙 Dark";
  }
}

// NOTIFICATION
const notification = document.getElementById("notification");
function notify(msg, err = false) {
  notification.textContent = msg;
  notification.style.background = err ? "#e53935" : "#4caf50";
  notification.classList.add("show");
  setTimeout(() => notification.classList.remove("show"), 2500);
}

// ADMIN
function selectGrade(grade) {
  selectedGrade = grade;
  const section = document.getElementById("subject-section");
  const title = document.getElementById("selected-grade-title");
  const div = document.getElementById("subjects");
  section.classList.remove("hidden");
  title.textContent = `Manage Grade ${grade}`;

  div.innerHTML = subjects.map(
    s => `
      <div class="subject-card ${s.class}" id="sub-${s.name}">
        <h4>${s.name}</h4>
        <input type="file" id="file-${s.name}">
        <textarea id="desc-${s.name}" placeholder="Enter description..."></textarea>
        <button onclick="uploadFile('${s.name}')">Upload</button>
        <div class="files" id="files-${s.name}"></div>
      </div>`
  ).join("");

  subjects.forEach(s => loadAdminFiles(grade, s.name));
}

function uploadFile(subject) {
  const fileInput = document.getElementById(`file-${subject}`);
  const descInput = document.getElementById(`desc-${subject}`);
  const file = fileInput.files[0];
  const desc = descInput.value.trim();
  if (!file || !selectedGrade) return notify("Select file and grade!", true);

  const reader = new FileReader();
  reader.onload = function (e) {
    const all = JSON.parse(localStorage.getItem("data")) || {};
    if (!all[selectedGrade]) all[selectedGrade] = {};
    if (!all[selectedGrade][subject]) all[selectedGrade][subject] = [];
    all[selectedGrade][subject].push({
      name: file.name,
      data: e.target.result,
      type: file.type,
      desc: desc || "No description provided."
    });
    localStorage.setItem("data", JSON.stringify(all));
    fileInput.value = "";
    descInput.value = "";
    notify(`Uploaded ${file.name} to ${subject}`);
    loadAdminFiles(selectedGrade, subject);
  };
  reader.readAsDataURL(file);
}

function loadAdminFiles(grade, subject) {
  const div = document.getElementById(`files-${subject}`);
  const all = JSON.parse(localStorage.getItem("data")) || {};
  const files = all[grade]?.[subject] || [];
  if (files.length === 0) return (div.innerHTML = "<p>No files uploaded.</p>");
  div.innerHTML = files.map(
    (f, i) => `
      <div class="file-item">
        <b>${f.name}</b><br>
        <small>${f.desc}</small><br>
        <button onclick="deleteFile(${grade}, '${subject}', ${i})">Delete</button>
      </div>`
  ).join("");
}

function deleteFile(grade, subject, index) {
  const all = JSON.parse(localStorage.getItem("data")) || {};
  all[grade][subject].splice(index, 1);
  localStorage.setItem("data", JSON.stringify(all));
  notify("File deleted");
  loadAdminFiles(grade, subject);
}

// USER
function userSelectGrade(grade) {
  const sec = document.getElementById("user-subject-section");
  const title = document.getElementById("user-selected-grade-title");
  const div = document.getElementById("user-subjects");
  sec.classList.remove("hidden");
  title.textContent = `Files for Grade ${grade}`;
  div.innerHTML = subjects.map(
    s => `
      <div class="subject-card ${s.class}">
        <h4>${s.name}</h4>
        <div id="user-files-${s.name}"></div>
      </div>`
  ).join("");
  subjects.forEach(s => loadUserFiles(grade, s.name));
}

function loadUserFiles(grade, subject) {
  const div = document.getElementById(`user-files-${subject}`);
  const all = JSON.parse(localStorage.getItem("data")) || {};
  const files = all[grade]?.[subject] || [];
  if (files.length === 0) return (div.innerHTML = "<p>No files available.</p>");
  div.innerHTML = files.map(
    (f, i) => `
    <div class="file-item">
      <b>${f.name}</b><br>
      <small>${f.desc}</small><br>
      ${f.type.startsWith("image/") ? `<img src="${f.data}" style="max-width:100%;border-radius:5px;margin-top:5px;">` : ""}
      ${!f.type.startsWith("image/") ? `<br><button onclick="downloadFile(${grade}, '${subject}', ${i})">Download</button>` : ""}
    </div>`
  ).join("");
}

function downloadFile(grade, subject, index) {
  const all = JSON.parse(localStorage.getItem("data")) || {};
  const f = all[grade][subject][index];
  const link = document.createElement("a");
  link.href = f.data;
  link.download = f.name;
  link.click();
  notify(`Downloading ${f.name}`);
}
