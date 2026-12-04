import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (to, subject, html) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "PostSphere <onboarding@resend.dev>",
      to: [to],
      subject,
      html,
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log("Email sent successfully:", data.id);
    return data;
  } catch (error) {
    console.log("Email sending failed:", error.message);
    throw error;
  }
};

export default sendEmail;
