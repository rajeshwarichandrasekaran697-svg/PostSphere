export const API_BASE_URL = "https://postsphere-jeze.onrender.com/api";

export const USER_ROUTES = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  VERIFY_OTP: "/auth/verify-otp",
  RESEND_OTP: "/auth/resend-otp",
  REFRESH: "auth/refresh",
  LOGOUT: "auth/logout",
};

export const POST_ROUTES = {
  GET_ALL: "/posts",
  CREATE: "/posts",
  MY_POSTS: "/posts/my-posts",
};

export const OTP_LENGTH = 6;
export const OTP_EXPIRY_MINUTES = 10;
export const OTP_RESEND_COOLDOWN = 60;
