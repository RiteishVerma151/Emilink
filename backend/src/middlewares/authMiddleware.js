import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    //accessing access token
    const access_token = req.cookies.access_token;

    //if access token nhi h toh
    if (!access_token)
      return res.status(401).send({
        success: false,
        message: "Unauthorized User",
      });

    //decoded it

    const decodedAccessToken = jwt.verify(access_token, process.env.JWT_SECRET);
    req.user = decodedAccessToken.userId; //if success
    return next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Token",
    });
  }
};
