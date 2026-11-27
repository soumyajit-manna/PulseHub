import emailjs from "@emailjs/nodejs";
import { waitUntil } from "@vercel/functions";

const templateEnvironmentVariables = {
  userWelcome: "EMAILJS_TEMPLATE_USER_WELCOME",
  appointmentBooked: "EMAILJS_TEMPLATE_APPOINTMENT_UPDATE",
  paymentSuccessful: "EMAILJS_TEMPLATE_APPOINTMENT_UPDATE",
  appointmentCancelled: "EMAILJS_TEMPLATE_APPOINTMENT_UPDATE",
  refundProcessed: "EMAILJS_TEMPLATE_APPOINTMENT_UPDATE",
};

const describeEmailError = (error) => {
  if (!error || typeof error !== "object") {
    return String(error);
  }

  const details = {};
  for (const property of ["name", "message", "status", "text", "code"]) {
    const value = error[property];
    if (typeof value === "string" || typeof value === "number") {
      details[property] = value;
    }
  }

  return Object.keys(details).length > 0 ? JSON.stringify(details) : String(error);
};

const formatAppointmentDate = (slotDate) => {
  const [day, month, year] = String(slotDate || "")
    .split("_")
    .map(Number);

  if (!day || !month || !year) {
    return String(slotDate || "Not available");
  }

  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return String(slotDate);
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

export const getAppointmentEmailParams = (appointment) => {
  const amount = Number(appointment.amount);
  const address = appointment.docData?.address || {};

  return {
    appointment_id: String(appointment._id),
    doctor_name: appointment.docData?.name || "Your doctor",
    doctor_speciality: appointment.docData?.speciality || "",
    doctor_address: [address.line1, address.line2].filter(Boolean).join(", "),
    appointment_date: formatAppointmentDate(appointment.slotDate),
    appointment_time: appointment.slotTime || "",
    consultation_fee: Number.isFinite(amount) ? amount.toFixed(2) : "",
    currency: process.env.CURRENCY || "INR",
  };
};

export const scheduleUserNotification = (event, recipient, eventParams = {}) => {
  const templateEnvironmentVariable = templateEnvironmentVariables[event];
  if (!templateEnvironmentVariable) {
    console.error(`[email] Unknown user notification event: ${event}`);
    return;
  }

  if (!recipient?.email) {
    console.warn(`[email] ${event} notification skipped: recipient email is missing`);
    return;
  }

  const requiredEnvironmentVariables = [
    "EMAILJS_SERVICE_ID",
    "EMAILJS_PUBLIC_KEY",
    "EMAILJS_PRIVATE_KEY",
    templateEnvironmentVariable,
  ];
  const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
    (name) => !process.env[name]
  );

  if (missingEnvironmentVariables.length > 0) {
    console.warn(
      `[email] ${event} notification skipped; missing configuration: ${missingEnvironmentVariables.join(", ")}`
    );
    return;
  }

  const templateParams = {
    ...eventParams,
    to_email: recipient.email,
    to_name: recipient.name || "there",
    app_name: "PulseHub",
    frontend_url: process.env.FRONTEND_URL || "",
    support_email: process.env.SUPPORT_EMAIL || "",
  };

  const delivery = Promise.resolve()
    .then(() =>
      emailjs.send(
        process.env.EMAILJS_SERVICE_ID,
        process.env[templateEnvironmentVariable],
        templateParams,
        {
          publicKey: process.env.EMAILJS_PUBLIC_KEY,
          privateKey: process.env.EMAILJS_PRIVATE_KEY,
        }
      )
    )
    .then((response) => {
      console.info(`[email] ${event} notification accepted (${response.status})`);
    })
    .catch((error) => {
      console.error(
        `[email] ${event} notification failed: ${describeEmailError(error)}`
      );
    });

  if (process.env.VERCEL) {
    try {
      waitUntil(delivery);
    } catch (error) {
      console.error(
        `[email] ${event} background scheduling failed: ${describeEmailError(error)}`
      );
      void delivery;
    }
  } else {
    void delivery;
  }
};
