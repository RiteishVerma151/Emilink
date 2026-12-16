export const getDetails = (type, otp, username, verifyLink) => {
  let html, subject;
  switch (type) {
    case "EMAIL_VERIFICATION":
      html = `
  <h2>Email Verification</h2>

  <p>Hello ${username},</p>

  <p>Your verification code is:</p>

  <h1>${otp}</h1>

  <p>This OTP will expire in 5 minutes.</p>

  <p>Or click the link below:</p>

  <a href="${verifyLink}">
    Verify Email
  </a>

  <p>If you didn't create this account, you can ignore this email.</p>
`;
      subject = "Email Verification";
      break;

    case "RESET_PASSWORD":
      html = `
  <h2>Reset Password</h2>

  <p>Hello ${username},</p>

  <p>We received a request to reset your password.</p>

  <p>Or click the link below to reset your password:</p>

  <a href="${verifyLink}">
    Reset Password
  </a>

  <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
`;
      subject = "Reset Password Request"
      break;

    default:
      break;
  }
  return { html, subject };
};
