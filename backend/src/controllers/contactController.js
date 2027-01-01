const { z } = require("zod");
const ContactMessage = require("../models/ContactMessage");

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address"),
  subject: z.string().trim().min(2, "Please enter a subject").max(160),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(3000),
});

async function submitContact(req, res, next) {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const saved = await ContactMessage.create(parsed.data);
    return res.status(201).json({
      success: true,
      id: saved._id,
      message: "Your message has been sent and saved. Thank you for reaching out!",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { submitContact };
