
export const sendEmail = async (email, subject, html) => {
  try {
    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": process.env.BREVO_API_KEY,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "Emilink",
            email: process.env.EMAIL_USER,
          },
          to: [
            {
              email,
            },
          ],
          subject,
          htmlContent: html,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to send email"
      );
    }

    return data;
  } catch (error) {
    console.error("Brevo Email Error:", error.message);
    throw error;
  }
};
