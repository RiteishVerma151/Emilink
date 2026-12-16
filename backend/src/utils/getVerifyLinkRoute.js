export const getVerifyLink = (type,email,otp) => {
    let verifyLink;
  switch (type) {
    case "EMAIL_VERIFICATION":
        verifyLink = `${process.env.FRONTEND_URL}/auth/verifyEmail?email=${encodeURIComponent(email)}&token=${otp}&type=${type}`
        break;

    case "RESET_PASSWORD":
        verifyLink = `${process.env.FRONTEND_URL}/reset-password?email=${encodeURIComponent(email)}&token=${otp}&type=${type}`
        break;
  
    default:
        break;
  }
  return verifyLink
};