export const otpEmailTemplate = (otp) => {
  return `
    <div style="
      font-family: Arial, sans-serif;
      max-width: 500px;
      margin: auto;
      padding: 25px;
      background: #f4f4f4;
      border-radius: 10px;
    ">
      <h2 style="color: #2563eb;">
        Welcome to PostSphere!
      </h2>

      <p>Your login verification OTP is:</p>

      <h1 style="
        letter-spacing: 8px;
        color: #111827;
        background: white;
        padding: 15px;
        text-align: center;
        border-radius: 8px;
      ">
        ${otp}
      </h1>

      <p>This OTP is valid for 10 minutes.</p>

      <p style="color: red;">
        Do not share this OTP with anyone.
      </p>

      <hr />

      <p style="color: gray; font-size: 12px;">
        This is an automated email from PostSphere.
      </p>
    </div>
  `;
};

export const postCreatedEmailTemplate = (name, caption) => {
  return `
    <div style="
      font-family: Arial, sans-serif;
      max-width: 500px;
      margin: auto;
      padding: 25px;
      background: #f4f4f4;
      border-radius: 10px;
    ">
      <h2 style="color: #2563eb;">
        Post Created Successfully!
      </h2>

      <p>Hello ${name},</p>

      <p>Your post has been published successfully on PostSphere.</p>

      <h3>Your Caption:</h3>
      <p>${caption}</p>

      <p>Thank you for using PostSphere!</p>
    </div>
  `;
};
