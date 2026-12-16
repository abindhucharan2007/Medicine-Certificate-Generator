// Medical Certificate Generator - form handling, validation and certificate generation

const $ = (id) => document.getElementById(id);

const fields = ["patientName", "age", "gender", "diagnosis", "examDate",
                "restStart", "restEnd", "doctorName", "designation"];

// ---------- helpers ----------
function setError(id, message) {
  $(id + "Err").textContent = message;
  $(id).classList.toggle("invalid", message !== "");
}

function clearErrors() {
  fields.forEach((f) => setError(f, ""));
}

// "2026-11-25" -> "25-11-2026"
function formatDate(value) {
  const [y, m, d] = value.split("-");
  return `${d}-${m}-${y}`;
}

// Rest Duration = (Rest End Date - Rest Start Date) + 1 Day
function restDays(startValue, endValue) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const start = new Date(startValue);
  const end = new Date(endValue);
  return Math.round((end - start) / msPerDay) + 1;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// ---------- validation ----------
function validate() {
  clearErrors();
  let ok = true;
  const fail = (id, msg) => { setError(id, msg); ok = false; };

  const name = $("patientName").value.trim();
  if (name === "") fail("patientName", "Patient name is required.");

  const age = $("age").value.trim();
  if (age === "") fail("age", "Age is required.");
  else if (!/^\d+$/.test(age) || Number(age) > 120) fail("age", "Enter a valid age (0-120, numbers only).");

  if ($("gender").value === "") fail("gender", "Select a gender.");

  if ($("diagnosis").value.trim() === "") fail("diagnosis", "Diagnosis / medical details are required.");

  const exam = $("examDate").value;
  if (exam === "") fail("examDate", "Examination date is required.");
  else if (!isValidDate(exam)) fail("examDate", "Invalid date.");

  const start = $("restStart").value;
  const end = $("restEnd").value;
  if (start === "") fail("restStart", "Rest start date is required.");
  else if (!isValidDate(start)) fail("restStart", "Invalid date.");
  if (end === "") fail("restEnd", "Rest end date is required.");
  else if (!isValidDate(end)) fail("restEnd", "Invalid date.");

  if (isValidDate(start) && isValidDate(end) && new Date(end) < new Date(start)) {
    fail("restEnd", "End date cannot be earlier than start date.");
  }

  if ($("doctorName").value.trim() === "") fail("doctorName", "Doctor name is required.");
  if ($("designation").value.trim() === "") fail("designation", "Qualification / designation is required.");

  return ok;
}

// ---------- certificate generation ----------
function generateCertificate() {
  const days = restDays($("restStart").value, $("restEnd").value);

  $("cIssue").textContent = formatDate(new Date().toISOString().slice(0, 10));
  $("cName").textContent = $("patientName").value.trim();
  $("cAge").textContent = $("age").value.trim();
  $("cGender").textContent = $("gender").value;
  $("cExam").textContent = formatDate($("examDate").value);
  $("cDiagnosis").textContent = $("diagnosis").value.trim();
  $("cStart").textContent = formatDate($("restStart").value);
  $("cEnd").textContent = formatDate($("restEnd").value);
  $("cDays").textContent = days + (days === 1 ? " Day" : " Days");
  $("cDoctor").textContent = $("doctorName").value.trim();
  $("cDesignation").textContent = $("designation").value.trim();
  const lic = $("license").value.trim();
  $("cLicense").textContent = lic ? "Reg. No: " + lic : "";

  $("certificate").classList.remove("hidden");
  $("placeholder").classList.add("hidden");
  $("printBtn").disabled = false;

  const status = $("status");
  status.textContent = "Status: Validated & Ready to Print";
  status.className = "status ok";
}

function resetAll() {
  $("certForm").reset();
  clearErrors();
  $("certificate").classList.add("hidden");
  $("placeholder").classList.remove("hidden");
  $("printBtn").disabled = true;
  $("status").textContent = "";
  $("status").className = "status";
}

// ---------- events ----------
$("certForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (validate()) {
    generateCertificate();
  } else {
    $("certificate").classList.add("hidden");
    $("printBtn").disabled = true;
    $("status").textContent = "Status: Please correct the highlighted fields.";
    $("status").className = "status bad";
  }
});

$("resetBtn").addEventListener("click", resetAll);
$("printBtn").addEventListener("click", () => window.print());
