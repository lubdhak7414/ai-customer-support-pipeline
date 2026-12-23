const mongoose = require("mongoose");
const env = require("../src/config/env");
const User = require("../src/models/User");

const run = async () => {
  const email = (process.argv[2] || "").trim().toLowerCase();
  if (!email) {
    throw new Error("Usage: npm run make-admin -- <email>");
  }

  await mongoose.connect(env.mongodbUri);
  const user = await User.findOneAndUpdate({ email }, { role: "admin" });
  if (!user) {
    throw new Error(`No user registered with email ${email}`);
  }
  console.log(`${email} is now an admin`);
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
