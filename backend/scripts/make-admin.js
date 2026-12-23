const mongoose = require("mongoose");
const { body } = require("express-validator");
const env = require("../src/config/env");
const User = require("../src/models/User");

const run = async () => {
  // Same clean-up as registration, which for example drops dots in Gmail addresses
  const req = { body: { email: (process.argv[2] || "").trim() } };
  const result = await body("email").isEmail().normalizeEmail().run(req);
  const { email } = req.body;
  if (!result.isEmpty()) {
    throw new Error("Usage: npm run make-admin -- <email>");
  }

  await mongoose.connect(env.mongodbUri);
  const user = await User.findOneAndUpdate({ email }, { role: "admin" });
  if (!user) {
    throw new Error(`No user registered with email ${email}`);
  }
  console.log(`${email} is now an admin. Sign in again to see the admin controls.`);
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
