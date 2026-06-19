const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ----------------------------------
   Doctors Data
---------------------------------- */

const doctors = [
  {
    id: 1,
    name: "Dr. Sarah Johnson",
    specialization: "Cardiologist",
    experience: "12 Years",
    availableSlots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM"],
  },
  {
    id: 2,
    name: "Dr. Michael Lee",
    specialization: "Dermatologist",
    experience: "8 Years",
    availableSlots: ["09:30 AM", "11:30 AM", "01:00 PM", "03:00 PM"],
  },
  {
    id: 3,
    name: "Dr. Emily Davis",
    specialization: "Pediatrician",
    experience: "10 Years",
    availableSlots: ["08:30 AM", "10:30 AM", "12:00 PM", "04:00 PM"],
  },
  {
    id: 4,
    name: "Dr. Robert Wilson",
    specialization: "Neurologist",
    experience: "15 Years",
    availableSlots: ["09:00 AM", "12:00 PM", "01:30 PM", "05:00 PM"],
  },
];

/* ----------------------------------
   Appointment Storage (In Memory)
---------------------------------- */

let appointments = [
  {
    id: 1,
    patientName: "John Doe",
    doctorId: 1,
    doctorName: "Dr. Sarah Johnson",
    specialization: "Cardiologist",
    slot: "10:00 AM",
    status: "Approved",
  },
  {
    id: 2,
    patientName: "Emma Smith",
    doctorId: 2,
    doctorName: "Dr. Michael Lee",
    specialization: "Dermatologist",
    slot: "01:00 PM",
    status: "Pending",
  },
];

let appointmentCounter = appointments.length + 1;

/* ----------------------------------
   API Routes
---------------------------------- */

/* Get Doctors */

app.get("/api/doctors", (req, res) => {
  res.json(doctors);
});

/* Get Appointments */

app.get("/api/appointments", (req, res) => {
  res.json(appointments);
});

/* Create Appointment */

app.post("/api/appointments", (req, res) => {
  const { patientName, doctorId, slot } = req.body;

  const doctor = doctors.find((doc) => doc.id === Number(doctorId));

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "Doctor not found",
    });
  }

  const appointment = {
    id: appointmentCounter++,
    patientName,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialization: doctor.specialization,
    slot,
    status: "Pending",
  };

  appointments.push(appointment);

  res.status(201).json({
    success: true,
    appointment,
  });
});

/* Update Appointment Status */

app.put("/api/appointments/:id", (req, res) => {
  const appointmentId = Number(req.params.id);

  const { status } = req.body;

  const appointment = appointments.find((item) => item.id === appointmentId);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Appointment not found",
    });
  }

  appointment.status = status;

  res.json({
    success: true,
    appointment,
  });
});

/* SPA Fallback */

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Clinic Appointment System Running on http://localhost:${PORT}`);
});
