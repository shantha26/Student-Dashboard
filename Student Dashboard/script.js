let students = JSON.parse(localStorage.getItem("students")) || [];
let editId = null;

const nameInput = document.getElementById("name");
const regInput = document.getElementById("reg");
const deptInput = document.getElementById("dept");
const yearInput = document.getElementById("year");
const marksInput = document.getElementById("marks");

const tbody = document.getElementById("tbody");
const searchInput = document.getElementById("search");
const filterDept = document.getElementById("filterDept");
const filterYear = document.getElementById("filterYear");

const totalEl = document.getElementById("total");
const avgEl = document.getElementById("avg");
const passEl = document.getElementById("pass");
const role = localStorage.getItem("role") || "viewer";


function toggleDark() {
  document.body.classList.toggle("dark");
}

function grade(m) {
  if (m >= 90) return "A";
  if (m >= 75) return "B";
  if (m >= 50) return "C";
  return "Fail";
}

function saveStudent() {
  if (!nameInput.value || !regInput.value || !deptInput.value || !yearInput.value || !marksInput.value) {
    alert("Please fill all fields");
    return;
  }

  const student = {
    id: editId || Date.now(),
    name: nameInput.value,
    reg: regInput.value,
    dept: deptInput.value,
    year: yearInput.value,
    marks: Number(marksInput.value)
  };

  if (editId) {
    students = students.map(s => s.id === editId ? student : s);
  } else {
    students.push(student);
  }

  editId = null;
  clearForm();
  save();
  render();
}

function clearForm() {
  nameInput.value = "";
  regInput.value = "";
  deptInput.value = "";
  yearInput.value = "";
  marksInput.value = "";
}

function editStudent(id) {
  const s = students.find(st => st.id === id);
  nameInput.value = s.name;
  regInput.value = s.reg;
  deptInput.value = s.dept;
  yearInput.value = s.year;
  marksInput.value = s.marks;
  editId = id;
}

function deleteStudent(id) {
  if (!confirm("Delete this record?")) return;
  students = students.filter(s => s.id !== id);
  save();
  render();
}

function save() {
  localStorage.setItem("students", JSON.stringify(students));
}

function render() {
  tbody.innerHTML = "";

  const search = searchInput.value.toLowerCase();
  const fd = filterDept.value;
  const fy = filterYear.value;

  filterDept.innerHTML = `<option value="">All Departments</option>`;
  [...new Set(students.map(s => s.dept))].forEach(d =>
    filterDept.innerHTML += `<option value="${d}">${d}</option>`
  );

  filterYear.innerHTML = `<option value="">All Years</option>`;
  [...new Set(students.map(s => s.year))].forEach(y =>
    filterYear.innerHTML += `<option value="${y}">${y}</option>`
  );

  students
    .filter(s =>
      (!fd || s.dept === fd) &&
      (!fy || s.year === fy) &&
      (s.name.toLowerCase().includes(search) || s.reg.toLowerCase().includes(search))
    )
    .forEach(s => {
      tbody.innerHTML += `
        <tr>
          <td>${s.name}</td>
          <td>${s.reg}</td>
          <td>${s.dept}</td>
          <td>${s.year}</td>
          <td>${s.marks}</td>
          <td>
  <span class="badge ${grade(s.marks)}">
    ${grade(s.marks)}
  </span>
</td>

          <td>
            <button onclick="editStudent(${s.id})">Edit</button>
            <button class="delete" onclick="deleteStudent(${s.id})">Delete</button>
          </td>
        </tr>`;
    });

  updateStats();
}

function updateStats() {
  totalEl.innerText = students.length;
  const sum = students.reduce((a, s) => a + s.marks, 0);
  avgEl.innerText = students.length ? (sum / students.length).toFixed(1) : 0;
  const passCount = students.filter(s => s.marks >= 50).length;
  passEl.innerText = students.length ? Math.round((passCount / students.length) * 100) + "%" : "0%";
}

function exportCSV() {
  let csv = "Name,Reg,Dept,Year,Marks,Grade\n";
  students.forEach(s =>
    csv += `${s.name},${s.reg},${s.dept},${s.year},${s.marks},${grade(s.marks)}\n`
  );

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "students.csv";
  link.click();
}

render();




