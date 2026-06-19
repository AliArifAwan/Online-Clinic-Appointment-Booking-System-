const API_BASE = "";

/* ==========================
   STATE
========================== */

let doctors = [];
let appointments = [];

let selectedDoctor = null;

/* ==========================
   DOM ELEMENTS
========================== */

const patientView = document.getElementById("patient-view");
const doctorView = document.getElementById("doctor-view");
const adminView = document.getElementById("admin-view");

const doctorList = document.getElementById("doctorList");
const appointmentHistory = document.getElementById("appointmentHistory");

const specializationFilter = document.getElementById("specializationFilter");

const doctorSelector = document.getElementById("doctorSelector");

const doctorSchedule = document.getElementById("doctorSchedule");

const adminAppointments = document.getElementById("adminAppointments");

const modal = document.getElementById("bookingModal");

const closeModal = document.getElementById("closeModal");

const doctorNameInput = document.getElementById("doctorName");

const patientNameInput = document.getElementById("patientName");

const slotSelector = document.getElementById("slotSelector");

const confirmBooking = document.getElementById("confirmBooking");

const loadingOverlay = document.getElementById("loadingOverlay");

const toast = document.getElementById("toast");

/* ==========================
   UTILITIES
========================== */

function showLoading() {
  loadingOverlay.classList.remove("hidden");
}

function hideLoading() {
  loadingOverlay.classList.add("hidden");
}

function showToast(message) {
  toast.textContent = message;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

/* ==========================
   API CALLS
========================== */

async function fetchDoctors() {
  const response = await fetch("/api/doctors");

  doctors = await response.json();
}

async function fetchAppointments() {
  const response = await fetch("/api/appointments");

  appointments = await response.json();
}

async function createAppointment(data) {
  const response = await fetch("/api/appointments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return await response.json();
}

async function updateAppointment(appointmentId, status) {
  const response = await fetch(`/api/appointments/${appointmentId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status,
    }),
  });

  return await response.json();
}

/* ==========================
   VIEW SWITCHING
========================== */

function switchView(view) {
  patientView.classList.add("hidden");
  doctorView.classList.add("hidden");
  adminView.classList.add("hidden");

  document
    .querySelectorAll(".nav-btn")
    .forEach((btn) => btn.classList.remove("active"));

  document.querySelector(`[data-view="${view}"]`).classList.add("active");

  if (view === "patient") {
    patientView.classList.remove("hidden");
  }

  if (view === "doctor") {
    doctorView.classList.remove("hidden");
  }

  if (view === "admin") {
    adminView.classList.remove("hidden");
  }
}

/* ==========================
   RENDER DOCTORS
========================== */

function renderDoctors() {
  const selectedSpecialization = specializationFilter.value;

  let filteredDoctors = doctors;

  if (selectedSpecialization !== "All") {
    filteredDoctors = doctors.filter(
      (doctor) => doctor.specialization === selectedSpecialization
    );
  }

  doctorList.innerHTML = "";

  filteredDoctors.forEach((doctor) => {
    const card = document.createElement("div");

    card.className = "doctor-card";

    card.innerHTML = `
                <h3>${doctor.name}</h3>

                <p>
                    Experience:
                    ${doctor.experience}
                </p>

                <div class="specialization-badge">
                    ${doctor.specialization}
                </div>

                <button
                    class="book-btn"
                    onclick="openBookingModal(${doctor.id})"
                >
                    Book Appointment
                </button>
            `;

    doctorList.appendChild(card);
  });
}

/* ==========================
   APPOINTMENT HISTORY
========================== */

function renderAppointmentHistory() {
  appointmentHistory.innerHTML = "";

  if (appointments.length === 0) {
    appointmentHistory.innerHTML = `
            <div class="history-card">
                No appointments yet.
            </div>
        `;

    return;
  }

  appointments
    .slice()
    .reverse()
    .forEach((appointment) => {
      const card = document.createElement("div");

      card.className = "history-card";

      card.innerHTML = `
                <h4>
                    ${appointment.doctorName}
                </h4>

                <p>
                    Patient:
                    ${appointment.patientName}
                </p>

                <p>
                    Slot:
                    ${appointment.slot}
                </p>

                <p>
                    Status:
                    <span class="
                        status
                        ${appointment.status.toLowerCase()}
                    ">
                        ${appointment.status}
                    </span>
                </p>
            `;

      appointmentHistory.appendChild(card);
    });
}

/* ==========================
   DOCTOR DROPDOWN
========================== */

function populateDoctorSelector() {
  doctorSelector.innerHTML = "";

  doctors.forEach((doctor) => {
    const option = document.createElement("option");

    option.value = doctor.id;
    option.textContent = doctor.name;

    doctorSelector.appendChild(option);
  });
}

/* ==========================
   DOCTOR SCHEDULE
========================== */

function renderDoctorSchedule() {
  const doctorId = Number(doctorSelector.value);

  const doctorAppointments = appointments.filter(
    (appointment) => appointment.doctorId === doctorId
  );

  doctorSchedule.innerHTML = "";

  if (doctorAppointments.length === 0) {
    doctorSchedule.innerHTML = `
            <div class="schedule-card">
                No appointments assigned.
            </div>
        `;

    return;
  }

  doctorAppointments.forEach((appointment) => {
    const card = document.createElement("div");

    card.className = "schedule-card";

    card.innerHTML = `
                <h3>
                    ${appointment.patientName}
                </h3>

                <p>
                    Time:
                    ${appointment.slot}
                </p>

                <p>
                    Status:
                    <span class="
                        status
                        ${appointment.status.toLowerCase()}
                    ">
                        ${appointment.status}
                    </span>
                </p>
            `;

    doctorSchedule.appendChild(card);
  });
}

/* ==========================
   ADMIN TABLE
========================== */

function renderAdminTable() {
  adminAppointments.innerHTML = "";

  appointments.forEach((appointment) => {
    const row = document.createElement("tr");

    row.innerHTML = `
                <td>${appointment.id}</td>

                <td>
                    ${appointment.patientName}
                </td>

                <td>
                    ${appointment.doctorName}
                </td>

                <td>
                    ${appointment.specialization}
                </td>

                <td>
                    ${appointment.slot}
                </td>

                <td>
                    <span class="
                        status
                        ${appointment.status.toLowerCase()}
                    ">
                        ${appointment.status}
                    </span>
                </td>

                <td>

                    <button
                        class="approve-btn"
                        onclick="
                            changeStatus(
                                ${appointment.id},
                                'Approved'
                            )
                        "
                    >
                        Approve
                    </button>

                    <button
                        class="cancel-btn"
                        onclick="
                            changeStatus(
                                ${appointment.id},
                                'Cancelled'
                            )
                        "
                    >
                        Cancel
                    </button>

                </td>
            `;

    adminAppointments.appendChild(row);
  });
}

/* ==========================
   MODAL
========================== */

window.openBookingModal = function (doctorId) {
  selectedDoctor = doctors.find((doctor) => doctor.id === doctorId);

  doctorNameInput.value = selectedDoctor.name;

  slotSelector.innerHTML = "";

  selectedDoctor.availableSlots.forEach((slot) => {
    const option = document.createElement("option");

    option.value = slot;
    option.textContent = slot;

    slotSelector.appendChild(option);
  });

  modal.classList.add("show");
};

closeModal.addEventListener("click", () => {
  modal.classList.remove("show");
});

window.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.classList.remove("show");
  }
});

/* ==========================
   BOOK APPOINTMENT
========================== */

confirmBooking.addEventListener("click", async () => {
  const patientName = patientNameInput.value.trim();

  if (!patientName) {
    alert("Please enter patient name.");

    return;
  }

  showLoading();

  try {
    await createAppointment({
      patientName,
      doctorId: selectedDoctor.id,
      slot: slotSelector.value,
    });

    await refreshData();

    modal.classList.remove("show");

    patientNameInput.value = "";

    showToast("Appointment booked successfully!");
  } catch (error) {
    console.error(error);

    alert("Booking failed.");
  }

  hideLoading();
});

/* ==========================
   ADMIN STATUS UPDATE
========================== */

window.changeStatus = async function (appointmentId, status) {
  showLoading();

  try {
    await updateAppointment(appointmentId, status);

    await refreshData();

    showToast(`Appointment ${status}`);
  } catch (error) {
    console.error(error);
  }

  hideLoading();
};

/* ==========================
   REFRESH UI
========================== */

async function refreshData() {
  await fetchAppointments();

  renderAppointmentHistory();
  renderDoctorSchedule();
  renderAdminTable();
}

/* ==========================
   EVENTS
========================== */

specializationFilter.addEventListener("change", renderDoctors);

doctorSelector.addEventListener("change", renderDoctorSchedule);

document.querySelectorAll(".nav-btn").forEach((button) => {
  button.addEventListener("click", () => {
    switchView(button.dataset.view);
  });
});

/* ==========================
   INITIALIZE
========================== */

async function init() {
  showLoading();

  try {
    await fetchDoctors();

    await fetchAppointments();

    renderDoctors();

    renderAppointmentHistory();

    populateDoctorSelector();

    renderDoctorSchedule();

    renderAdminTable();
  } catch (error) {
    console.error("Initialization Error:", error);
  }

  hideLoading();
}

init();
