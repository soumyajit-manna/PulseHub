import validator from "validator";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import userModel from "../models/userModel.js";
import {
  getAppointmentEmailParams,
  scheduleUserNotification,
} from "../services/userEmailService.js";

// API for adding doctor
const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      speciality,
      degree,
      experience,
      about,
      fees,
      address,
    } = req.body;
    const imageFile = req.file;

    // checking for all data to add doctor
    if (
      !name ||
      !email ||
      !password ||
      !speciality ||
      !degree ||
      !experience ||
      !about ||
      !fees ||
      !address
    ) {
      return res.json({ success: false, message: "Missing Details" });
    }

    // validating email foramt
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    // validating strong password
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Please enter a strong password",
      });
    }

    // hashing doctor password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    //upload image to cloudinary
    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "image",
    });
    const imageUrl = imageUpload.secure_url;

    const doctorData = {
      name,
      email,
      image: imageUrl,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees,
      address: JSON.parse(address),
      date: Date.now(),
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();

    res.json({ success: true, message: "Doctor Added" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "This email is already registered" });
  }
};

// API for admin login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(email + password, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get all doctors list for admin panel
const allDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select("-password");
    res.json({ success: true, doctors });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get the patient directory for the admin panel
const patientsAdmin = async (req, res) => {
  try {
    const patients = await userModel
      .find({})
      .select("_id name email phone gender dob")
      .sort({ name: 1 });
    res.json({ success: true, patients });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API for deleting a doctor profile from the admin panel
const deleteDoctor = async (req, res) => {
  try {
    const { docId } = req.body;
    const doctor = await doctorModel.findByIdAndDelete(docId);

    if (!doctor) {
      return res.json({ success: false, message: "Doctor does not exist" });
    }

    res.json({ success: true, message: "Doctor profile deleted" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API to get all appointment list
const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({});
    res.json({ success: true, appointments });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API for appointment cancellation
const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res.json({ success: false, message: "Appointment does not exist" });
    }

    if (appointmentData.cancelled) {
      return res.json({ success: false, message: "Appointment already cancelled" });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
      refundStatus: appointmentData.payment ? "pending" : "none",
    });

    //releasing doctor slot
    const { docId, slotDate, slotTime } = appointmentData;

    const doctorData = await doctorModel.findById(docId);

    if (doctorData) {
      const slots_booked = doctorData.slots_booked;

      if (slots_booked[slotDate]) {
        slots_booked[slotDate] = slots_booked[slotDate].filter(
          (e) => e !== slotTime
        );
        await doctorModel.findByIdAndUpdate(docId, { slots_booked });
      }
    }

    res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API for an admin to confirm that a cancelled appointment refund was issued
const markRefundProcessed = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.json({ success: false, message: "Appointment does not exist" });
    }

    if (!appointmentData.cancelled || !appointmentData.payment) {
      return res.json({
        success: false,
        message: "Only cancelled, paid appointments can be marked as refunded",
      });
    }

    if (appointmentData.refundStatus === "processed") {
      return res.json({ success: true, message: "Refund already marked as processed" });
    }

    const updatedAppointment = await appointmentModel.findByIdAndUpdate(
      appointmentId,
      { refundStatus: "processed" },
      { new: true }
    );

    if (!updatedAppointment) {
      return res.json({ success: false, message: "Appointment does not exist" });
    }

    const appointmentEmailParams = getAppointmentEmailParams(appointmentData);
    scheduleUserNotification("refundProcessed", appointmentData.userData, {
      ...appointmentEmailParams,
      email_subject: "Your appointment refund has been processed",
      notification_type: "Refund processed",
      notification_title: "Your refund has been marked as processed.",
      notification_message:
        `A refund of ${appointmentEmailParams.currency} ${appointmentEmailParams.consultation_fee} has been marked as processed. Please allow 4–5 business days for it to appear in your original payment account.`,
      appointment_status: "Cancelled",
      payment_status: "Paid",
      refund_status: "Processed",
      refund_amount: appointmentEmailParams.consultation_fee,
      refund_timeline:
        "Please allow 4–5 business days for the refund to appear in your original payment account.",
      payment_reference: "Not available",
    });

    res.json({ success: true, message: "Refund marked as processed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get dashboard data for admin panel
const adminDashboard = async (req, res) => {
  try {
    const doctors = await doctorModel.find({});
    const users = await userModel.find({});
    const appointments = await appointmentModel.find({});

    const dashData = {
      doctors: doctors.length,
      appointments: appointments.length,
      patients: users.length,
      latestAppointments: appointments.reverse().slice(0, 5),
    };

    res.json({ success: true, dashData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  addDoctor,
  loginAdmin,
  allDoctors,
  patientsAdmin,
  deleteDoctor,
  appointmentsAdmin,
  appointmentCancel,
  markRefundProcessed,
  adminDashboard,
};
