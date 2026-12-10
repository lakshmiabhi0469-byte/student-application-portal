
const form = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const departmentFilter = document.getElementById("departmentFilter");

let students = JSON.parse(localStorage.getItem("studenthub_records")) || [];
let editingId = null;

// Save records
function saveStudents() {
    localStorage.setItem("studenthub_records", JSON.stringify(students));
}

// Generate student ID
function generateId() {
    return "STU" + Date.now().toString().slice(-8);
}

// Update dashboard
function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("activeStudents").textContent = students.length;
}

// Display student records
function displayStudents() {
    const search = searchInput.value.toLowerCase();
    const department = departmentFilter.value;

    const filtered = students.filter(student => {
        const matchesSearch =
            student.name.toLowerCase().includes(search) ||
            student.email.toLowerCase().includes(search) ||
            student.roll.toLowerCase().includes(search) ||
            student.id.toLowerCase().includes(search);

        const matchesDepartment =
            department === "" || student.department === department;

        return matchesSearch && matchesDepartment;
    });

    if (filtered.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty">No student records found.</td>
            </tr>`;
    } else {
        studentTable.innerHTML = filtered.map(student => `
            <tr>
                <td>${escapeHTML(student.id)}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.department)}</td>
                <td>${escapeHTML(student.semester)}</td>
                <td>
                    <button class="action-btn edit-btn"
                        onclick="editStudent('${student.id}')">Edit</button>
                    <button class="action-btn delete-btn"
                        onclick="deleteStudent('${student.id}')">Delete</button>
                </td>
            </tr>
        `).join("");
    }

    updateDashboard();
}

// Prevent HTML injection in displayed values
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Register or update student
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const student = {
        id: editingId || generateId(),
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim().toLowerCase(),
        phone: document.getElementById("phone").value.trim(),
        dob: document.getElementById("dob").value,
        gender: document.getElementById("gender").value,
        address: document.getElementById("address").value.trim(),
        department: document.getElementById("department").value,
        semester: document.getElementById("semester").value,
        roll: document.getElementById("roll").value.trim(),
        year: document.getElementById("year").value
    };

    const duplicate = students.find(existing =>
        existing.id !== editingId &&
        (existing.email === student.email ||
         existing.roll.toLowerCase() === student.roll.toLowerCase())
    );

    if (duplicate) {
        alert("A student with this email or roll number already exists.");
        return;
    }

    if (editingId) {
        students = students.map(existing =>
            existing.id === editingId ? student : existing
        );
        alert("Student record updated successfully!");
        editingId = null;
    } else {
        students.push(student);
        alert("Student registered successfully! ID: " + student.id);
    }

    saveStudents();
    form.reset();
    document.querySelector(".submit-btn").textContent = "Register Student →";
    displayStudents();
});

// Edit student
function editStudent(id) {
    const student = students.find(item => item.id === id);
    if (!student) return;

    editingId = id;

    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("phone").value = student.phone;
    document.getElementById("dob").value = student.dob;
    document.getElementById("gender").value = student.gender;
    document.getElementById("address").value = student.address;
    document.getElementById("department").value = student.department;
    document.getElementById("semester").value = student.semester;
    document.getElementById("roll").value = student.roll;
    document.getElementById("year").value = student.year;

    document.querySelector(".submit-btn").textContent = "Update Student →";

    document.getElementById("register").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete student
function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student record?")) {
        return;
    }

    students = students.filter(student => student.id !== id);

    if (editingId === id) {
        editingId = null;
        form.reset();
        document.querySelector(".submit-btn").textContent = "Register Student →";
    }

    saveStudents();
    displayStudents();
}

// Search records
searchInput.addEventListener("input", displayStudents);
departmentFilter.addEventListener("change", displayStudents);

// Export CSV
document.getElementById("exportBtn").addEventListener("click", function() {
    if (students.length === 0) {
        alert("No student records available to export.");
        return;
    }

    const columns = [
        "id", "name", "email", "phone", "dob",
        "gender", "address", "department", "semester",
        "roll", "year"
    ];

    const csvCell = value =>
        '"' + String(value ?? "").replace(/"/g, '""') + '"';

    const csv = [
        columns.join(","),
        ...students.map(student =>
            columns.map(column => csvCell(student[column])).join(",")
        )
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student_records.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Initial loading
displayStudents();
