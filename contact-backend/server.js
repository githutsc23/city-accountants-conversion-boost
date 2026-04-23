import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
console.log(`PASSWORD:${process.env.PASSWORD}`)
app.post("/send", async (req, res) => {
  const { name, email, message, phone, service } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
      },
    });

    const mailText = `
New Consultation Request:

Name: ${name}
Email: ${email}
Phone: ${phone}
Service Interested: ${service}
Message: 
${message || "No additional message provided."}
    `.trim();

    await transporter.sendMail({
      from: email,
      to: process.env.EMAIL,
      subject: `New lead from ${name} - ${service}`,
      text: mailText,
    });

    res.json({ success: true, message: "Email sent successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});