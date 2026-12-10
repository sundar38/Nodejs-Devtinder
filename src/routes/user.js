const express = require("express");
const { userAuth } = require("../middlewares/auth");
const connectionRequestModel = require("../models/connectionRequest");
const userRouter = express.Router();

//to get list of all interested user request list

userRouter.get("/user/requests/interested", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const interestedConnectionRequestList = await connectionRequestModel
      .find({
        toUserId: loggedInUser._id,
        status: "interested",
      })
      .populate("fromUserId", ["first_name", "lastName"]);

   // console.log("interested, ConnectionRequestList", interestedConnectionRequestList);
    res.json({ msg: "Connection request list", interestedConnectionRequestList });
  } catch (err) {
    return res.send(400).send(err.message);
  }
});

module.exports = { userRouter };
