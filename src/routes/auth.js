const express = require("express");
const authRouter = express.Router();
const bcrypt = require("bcrypt");
const userModal = require("../models/user");

authRouter.post("/signup", async (req, res) => {
  try {
    const { first_name, email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const userData = {
      first_name,
      password: passwordHash,
      email,
    };
    const user = new userModal(userData);
    const savedUser = await user.save();
    res.send("User created successfully");
    console.log("saved user is", savedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModal.findOne({ email });
    if (!user) {
      return res.send("User not found");
    }
    const isPasswordMatch = await user.validatePassword(password);
    if (!isPasswordMatch) {
      return res.send("Invalid password");
    }
    const token = await user.getJWT();
    console.log("token", token);
    res.cookie("token", token, {
      expires: new Date(Date.now() + 8 * 36000000),
    });
    res.send("Login successful");
  } catch (error) {
    throw new Error(error.message);
  }
});

authRouter.post("/logout", (req, res) => {
  res
    .cookie("token", null, {
      expires: new Date(Date.now()),
    })
    .send("Logout successful");
});

module.exports = { authRouter };
