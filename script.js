// Get HTML elements
const studentForm = document.getElementById("studentForm");
const studentName = document.getElementById("studentName");
const rollNumber = document.getElementById("rollNumber");
const studentTable = document.getElementById("studentTable");
const attendanceDate = document.getElementById("attendanceDate");
const message = document.getElementById("message");

// Load saved students from browser storage
let students = JSON.parse(localStorage.getItem("students")) || [];

// Set today's date
const today = new Date().toISOString().split("T")[0];
attendanceDate.value = today;

// Get attendance records for the selected date
function getAttendance(student) {
    const date = attendanceDate.value;

    if (!student.attendance) {
        student.attendance = {};
    }

    return student.attendance[date] || "";
}

// Add a new student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = studentName.value.trim();
    const roll = rollNumber.value.trim();

    if (!name || !roll) {
        alert("Please enter all details.");
        return;
    }

    // Check duplicate roll number
    const duplicate = students.some(
        student => student.roll.toLowerCase() === roll.toLowerCase()
    );

    if (duplicate) {
        alert("This roll number already exists.");
        return;
    }

    const newStudent = {
        name: name,
        roll: roll,
        attendance: {}
    };

    students.push(newStudent);

    saveStudents();
    displayStudents();

    studentForm.reset();
});

// Display all students
function displayStudents() {
    studentTable.innerHTML = "";

    students.forEach((student, index) => {
        const status = getAttendance(student);

        // Calculate attendance percentage
        const attendanceValues = Object.values(student.attendance || {});
        const totalDays = attendanceValues.length;
        const presentDays = attendanceValues.filter(
            value => value === "Present"
        ).length;

        const percentage = totalDays === 0
            ? 0
            : ((presentDays / totalDays) * 100).toFixed(1);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(student.roll)}</td>
            <td>${escapeHTML(student.name)}</td>

            <td class="status ${status === "Present" ? "present" : "absent"}">
                ${status || "Not Marked"}
            </td>

            <td>
                <button class="action-btn"
                    onclick="markAttendance(${index}, 'Present')">
                    Present
                </button>

                <button class="action-btn"
                    onclick="markAttendance(${index}, 'Absent')">
                    Absent
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteStudent(${index})">
                    Delete
                </button>
            </td>

            <td>${percentage}%</td>
        `;

        studentTable.appendChild(row);
    });

    updateDashboard();
}

// Prevent HTML entered as a student name from being interpreted as markup
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

// Mark attendance
function markAttendance(index, status) {
    const date = attendanceDate.value;

    if (!date) {
        alert("Please select a date.");
        return;
    }

    if (!students[index].attendance) {
        students[index].attendance = {};
    }

    students[index].attendance[date] = status;

    saveStudents();
    displayStudents();
}

// Delete student
function deleteStudent(index) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (confirmDelete) {
        students.splice(index, 1);

        saveStudents();
        displayStudents();
    }
}

// Save students in browser storage
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Update dashboard
function updateDashboard() {
    const date = attendanceDate.value;

    const total = students.length;

    const present = students.filter(
        student => getAttendance(student) === "Present"
    ).length;

    const absent = students.filter(
        student => getAttendance(student) === "Absent"
    ).length;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("presentCount").textContent = present;
    document.getElementById("absentCount").textContent = absent;
}

// Save attendance button
document.getElementById("saveAttendance").addEventListener("click", function() {
    if (!attendanceDate.value) {
        alert("Please select a date.");
        return;
    }

    saveStudents();
    message.textContent = "Attendance saved successfully!";
});

// Update table when date changes
attendanceDate.addEventListener("change", function() {
    message.textContent = "";
    displayStudents();
});

// Show existing students when the page opens
displayStudents();