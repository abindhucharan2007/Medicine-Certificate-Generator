
// Medical Certificate Generator
// Form Handling, Validation and Certificate Generation

const $ = (id) => document.getElementById(id);

const fields = [
    "patientName",
    "age",
    "gender",
    "diagnosis",
    "examDate",
    "restStart",
    "restEnd",
    "doctorName",
    "designation"
];

// ---------- Helper Functions ----------

// Display validation errors
function setError(id, message) {
    $(id + "Err").textContent = message;
    $(id).classList.toggle("invalid", message !== "");
}

// Clear all validation errors
function clearErrors() {
    fields.forEach((field) => setError(field, ""));
}

// Format date from YYYY-MM-DD to DD-MM-YYYY
function formatDate(value) {
    const [year, month, day] = value.split("-");
    return `${day}-${month}-${year}`;
}

// Get today's date in local time
function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Calculate inclusive rest duration
function restDays(startValue, endValue) {
    const start = new Date(startValue + "T00:00:00");
    const end = new Date(endValue + "T00:00:00");

    const msPerDay = 24 * 60 * 60 * 1000;

    return Math.round((end - start) / msPerDay) + 1;
}

// Validate date format and actual calendar date
function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
}

// ---------- Form Validation ----------

function validate() {

    clearErrors();

    let ok = true;

    const fail = (id, message) => {
        setError(id, message);
        ok = false;
    };

    // Patient Name
    const name = $("patientName").value.trim();

    if (name === "") {
        fail("patientName", "Patient name is required.");
    }

    // Age
    const age = $("age").value.trim();

    if (age === "") {
        fail("age", "Age is required.");
    }
    else if (
        !/^\d+$/.test(age) ||
        Number(age) > 120
    ) {
        fail("age", "Enter a valid age (0-120, numbers only).");
    }

    // Gender
    if ($("gender").value === "") {
        fail("gender", "Select a gender.");
    }

    // Diagnosis
    if ($("diagnosis").value.trim() === "") {
        fail("diagnosis", "Diagnosis / medical details are required.");
    }

    // Examination Date
    const exam = $("examDate").value;

    if (exam === "") {
        fail("examDate", "Examination date is required.");
    }
    else if (!isValidDate(exam)) {
        fail("examDate", "Invalid examination date.");
    }

    // Rest Start Date
    const start = $("restStart").value;

    if (start === "") {
        fail("restStart", "Rest start date is required.");
    }
    else if (!isValidDate(start)) {
        fail("restStart", "Invalid rest start date.");
    }

    // Rest End Date
    const end = $("restEnd").value;

    if (end === "") {
        fail("restEnd", "Rest end date is required.");
    }
    else if (!isValidDate(end)) {
        fail("restEnd", "Invalid rest end date.");
    }

    // Compare rest dates
    if (
        isValidDate(start) &&
        isValidDate(end) &&
        end < start
    ) {
        fail("restEnd", "End date cannot be earlier than start date.");
    }

    // Doctor Name
    if ($("doctorName").value.trim() === "") {
        fail("doctorName", "Doctor name is required.");
    }

    // Doctor Qualification
    if ($("designation").value.trim() === "") {
        fail("designation", "Qualification / designation is required.");
    }

    return ok;
}

// ---------- Certificate Generation ----------

function generateCertificate() {

    const days = restDays(
        $("restStart").value,
        $("restEnd").value
    );

    // Certificate Issue Date
    $("cIssue").textContent = formatDate(getTodayDate());

    // Patient Details
    $("cName").textContent =
        $("patientName").value.trim();

    $("cAge").textContent =
        $("age").value.trim();

    $("cGender").textContent =
        $("gender").value;

    // Medical Details
    $("cExam").textContent =
        formatDate($("examDate").value);

    $("cDiagnosis").textContent =
        $("diagnosis").value.trim();

    // Rest Details
    $("cStart").textContent =
        formatDate($("restStart").value);

    $("cEnd").textContent =
        formatDate($("restEnd").value);

    $("cDays").textContent =
        days + (days === 1 ? " Day" : " Days");

    // Doctor Details
    $("cDoctor").textContent =
        $("doctorName").value.trim();

    $("cDesignation").textContent =
        $("designation").value.trim();

    // Optional Registration Number
    const license = $("license").value.trim();

    $("cLicense").textContent =
        license ? "Reg. No: " + license : "";

    // Display Certificate
    $("certificate").classList.remove("hidden");

    $("placeholder").classList.add("hidden");

    // Enable Print Button
    $("printBtn").disabled = false;

    // Display Status
    const status = $("status");

    status.textContent =
        "Status: Form Details Checked - Ready for Review";

    status.className = "status ok";
}

// ---------- Reset Function ----------

function resetAll() {

    // Reset Form
    $("certForm").reset();

    // Clear Errors
    clearErrors();

    // Hide Certificate
    $("certificate").classList.add("hidden");

    // Show Placeholder
    $("placeholder").classList.remove("hidden");

    // Disable Print Button
    $("printBtn").disabled = true;

    // Clear Status
    $("status").textContent = "";

    $("status").className = "status";
}

// ---------- Event Listeners ----------

// Generate Certificate
$("certForm").addEventListener("submit", (event) => {

    event.preventDefault();

    if (validate()) {

        generateCertificate();

    } else {

        // Hide previous certificate if validation fails
        $("certificate").classList.add("hidden");

        $("placeholder").classList.remove("hidden");

        $("printBtn").disabled = true;

        const status = $("status");

        status.textContent =
            "Status: Please correct the highlighted fields.";

        status.className = "status bad";
    }

});

// Reset Button
$("resetBtn").addEventListener("click", resetAll);

// Print / Save as PDF Button
$("printBtn").addEventListener("click", () => {
    window.print();
});
