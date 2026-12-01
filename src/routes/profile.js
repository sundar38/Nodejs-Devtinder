const express = require("express");
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData } = require("../utils/validation");
const profileRouter = express.Router();

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Profile data is not allowed to edit");
      return;
    }

    const loggedInUser = req.user;
    const userDetailsToBeEdited = req.body;

    console.log("before editing", userDetailsToBeEdited);
    Object.keys(userDetailsToBeEdited).forEach(
      (key) => (loggedInUser[key] = userDetailsToBeEdited[key])
    );
    console.log("after editing", userDetailsToBeEdited);

    await loggedInUser.save();
    res.send("User updated successfully");
  } catch (err) {
    res.send(err.message);
  }
});

//forget password

profileRouter.patch("/profile/editPassword", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Profile data is not allowed to edit");
      return;
    }

    const loggedInUser = req.user;
    const userDetailsToBeEdited = req.body;
    loggedInUser.password = userDetailsToBeEdited.password;
    await loggedInUser.save();
    return res.send("Password updated successfully");
  } catch (err) {
    res.send(err.message);
  }
});

module.exports = { profileRouter };
