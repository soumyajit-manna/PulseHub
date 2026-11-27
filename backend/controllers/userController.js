import validator from "validator";
import bcrypt from "bcrypt";
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import razorpay from "razorpay";
import {
  getAppointmentEmailParams,
  scheduleUserNotification,
} from "../services/userEmailService.js";

//API to register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.json({ success: false, message: "Missing Details" });
    }

    //validating email format
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Enter a valid email" });
    }

    //validating strong password
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Enter a strong password",
      });
    }

    //hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userData = {
      name,
      email,
      password: hashedPassword,
    };

    const newUser = new userModel(userData);
    const user = await newUser.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    const frontendUrl = process.env.FRONTEND_URL || "";
    scheduleUserNotification("userWelcome", user, {
      login_url: frontendUrl ? `${frontendUrl.replace(/\/+$/, "")}/login` : "",
    });
    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "This email is already registered" });
  }
};

//API for user login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User does not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get user profile data
const getProfile = async (req, res) => {
  try {
    const { userId } = req.body;
    const userData = await userModel.findById(userId).select("-password");

    res.json({ success: true, userData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API to update user profile
const updateProfile = async (req, res) => {
  try {
    const { userId, name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;
    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: "Data Missing" });
    }

    await userModel.findByIdAndUpdate(userId, {
      name,
      phone,
      address: JSON.parse(address),
      dob,
      gender,
    });

    if (imageFile) {
      // upload image to cloudinary
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      const imageURL = imageUpload.secure_url;

      await userModel.findByIdAndUpdate(userId, { image: imageURL });
    }

    res.json({ success: true, message: "Profile Updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API to book appointment
const bookAppointment = async (req, res) => {
  try {
    const { userId, docId, slotDate, slotTime } = req.body;
    const docData = await doctorModel.findById(docId).select("-password");

    if (!docData) {
      return res.json({ success: false, message: "Doctor does not exist" });
    }

    if (!docData.available) {
      return res.json({ success: false, message: "Doctor not available" });
    }
    let slots_booked = docData.slots_booked;

    // checking for slot availablity
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) {
        return res.json({ success: false, message: "Slot not available" });
      } else {
        slots_booked[slotDate].push(slotTime);
      }
    } else {
      slots_booked[slotDate] = [];
      slots_booked[slotDate].push(slotTime);
    }

    const userData = await userModel.findById(userId).select("-password");

    delete docData.slots_booked;

    const appointmentData = {
      userId,
      docId,
      userData,
      docData,
      amount: docData.fees,
      slotTime,
      slotDate,
      date: Date.now(),
    };

    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    //save new slots data in docdata
    await doctorModel.findByIdAndUpdate(docId, { slots_booked });
    const appointmentEmailParams = getAppointmentEmailParams(newAppointment);
    scheduleUserNotification(
      "appointmentBooked",
      userData,
      {
        ...appointmentEmailParams,
        email_subject: `Your appointment is booked — ${appointmentEmailParams.appointment_date}`,
        notification_type: "Appointment booked",
        notification_title: "Your appointment is booked.",
        notification_message:
          "Your appointment is reserved. Payment is pending; if you have not paid online, open My Appointments to complete the payment.",
        appointment_status: "Booked",
        payment_status: "Pending",
        refund_status: "Not applicable",
        payment_reference: "Not applicable",
        refund_amount: "Not applicable",
        refund_timeline: "Not applicable",
      }
    );
    res.json({ success: true, message: "Appointment Booked" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API to get user appointments for frontend my-appointments page
const listAppointment = async (req, res) => {
  try {
    const { userId } = req.body;
    const appointments = await appointmentModel.find({ userId });
    res.json({ success: true, appointments });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//API to cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const { userId, appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res.json({ success: false, message: "Appointment does not exist" });
    }

    //verify appointment user
    if (appointmentData.userId !== userId) {
      return res.json({ success: false, message: "Unauthorized Action" });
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

    const appointmentEmailParams = getAppointmentEmailParams(appointmentData);
    scheduleUserNotification(
      "appointmentCancelled",
      appointmentData.userData,
      {
        ...appointmentEmailParams,
        email_subject: "Your appointment cancellation is confirmed",
        notification_type: "Appointment cancelled",
        notification_title: "Your appointment has been cancelled.",
        notification_message: appointmentData.payment
          ? `Your cancellation is recorded. A refund of ${appointmentEmailParams.currency} ${appointmentEmailParams.consultation_fee} is pending and will be handled through the payment provider. We will email you when it is marked processed.`
          : "Your cancellation is recorded. No payment was made, so no refund is required.",
        appointment_status: "Cancelled",
        payment_status: appointmentData.payment ? "Paid" : "Not paid",
        refund_status: appointmentData.payment ? "Pending" : "Not required",
        payment_reference: "Not available",
        refund_amount: appointmentData.payment
          ? appointmentEmailParams.consultation_fee
          : "Not applicable",
        refund_timeline: appointmentData.payment
          ? "We will notify you when the refund is marked processed."
          : "Not applicable",
      }
    );
    res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const razorpayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
// API to make payment of appointment using razorpay
const paymentRazorpay = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData || appointmentData.cancelled) {
      return res.json({
        success: false,
        message: "Appointment cancelled or not found",
      });
    }

    // create options for razorpay payment
    const options = {
      amount: appointmentData.amount * 100,
      currency: process.env.CURRENCY,
      receipt: appointmentId,
    };

    // creation of an order
    const order = await razorpayInstance.orders.create(options);

    res.json({ success: true, order });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to verify payment of razorpay
const verifyRazorpay = async (req, res) => {
  try {
    const { razorpay_order_id } = req.body;
    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);

    if (orderInfo.status === "paid") {
      const appointmentData = await appointmentModel.findById(orderInfo.receipt);
      if (!appointmentData) {
        return res.json({ success: false, message: "Appointment does not exist" });
      }

      const paymentUpdate = { payment: true };
      if (appointmentData.cancelled && appointmentData.refundStatus !== "processed") {
        paymentUpdate.refundStatus = "pending";
      }

      await appointmentModel.findByIdAndUpdate(orderInfo.receipt, {
        ...paymentUpdate,
      });
      if (!appointmentData.payment) {
        const appointmentEmailParams =
          getAppointmentEmailParams(appointmentData);
        const paymentReference = orderInfo.id || razorpay_order_id;
        const paymentAmount = `${appointmentEmailParams.currency} ${appointmentEmailParams.consultation_fee}`;
        scheduleUserNotification(
          "paymentSuccessful",
          appointmentData.userData,
          {
            ...appointmentEmailParams,
            email_subject: appointmentData.cancelled
              ? "Payment received for your cancelled appointment"
              : "Payment confirmed for your appointment",
            notification_type: "Payment successful",
            notification_title: appointmentData.cancelled
              ? "Payment received; this appointment is cancelled."
              : "Your payment was successful.",
            notification_message: appointmentData.cancelled
              ? `We received your ${paymentAmount} payment after this appointment was cancelled. A refund is pending and will be handled through the payment provider. Payment reference: ${paymentReference}.`
              : `Your payment of ${paymentAmount} has been verified and your appointment is confirmed. Payment reference: ${paymentReference}.`,
            payment_reference: paymentReference,
            payment_status: "Successful",
            appointment_status: appointmentData.cancelled
              ? "Cancelled"
              : "Confirmed",
            refund_status: appointmentData.cancelled
              ? "Pending"
              : "Not applicable",
            refund_amount: appointmentData.cancelled
              ? appointmentEmailParams.consultation_fee
              : "Not applicable",
            refund_timeline: appointmentData.cancelled
              ? "We will notify you when the refund is marked processed."
              : "Not applicable",
          }
        );
      }
      res.json({ success: true, message: "Payment Successful" });
    } else {
      res.json({ success: false, message: "Payment Failed" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  paymentRazorpay,
  verifyRazorpay,
};
