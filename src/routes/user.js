const express = require("express");
const { userAuth } = require("../middlewares/auth");
const connectionRequestModel = require("../models/connectionRequest");
const userRouter = express.Router();

//to get list of all interested user request list

userRouter.get("/user/requests/received/interested", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const interestedConnectionRequestList = await connectionRequestModel
      .find({
        toUserId: loggedInUser._id,
        status: "interested",
      })
      .populate("fromUserId", ["first_name", "email"]);

    // console.log("interested, ConnectionRequestList", interestedConnectionRequestList);
    res.json({ msg: "Connection request list", interestedConnectionRequestList });
  } catch (err) {
    return res.send(400).send(err.message);
  }
});

//to get list of all accepted requests whether this user sent or received
userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const acceptedConnectionRequestList = await connectionRequestModel
      .find({
        $or: [
          {
            fromUserId: loggedInUserId,
            status: "accepted",
          },
          {
            toUserId: loggedInUserId,
            status: "accepted",
          },
        ],
      })
      .populate("fromUserId", ["first_name"]);
    return res.json({ msg: "Accepted connections List", acceptedConnectionRequestList });
  } catch (err) {
    return res.send(400).send(err.msg);
  }
});

module.exports = { userRouter };
