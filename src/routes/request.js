const express = require("express");
const { userAuth } = require("../middlewares/auth");
const { validateEditProfileData } = require("../utils/validation");
const { authRouter } = require("./auth");
const connectionRequestModel = require("../models/connectionRequest");
const userModel = require("../models/user");
const mongoose = require("mongoose");
const connectionRouter = express.Router();

connectionRouter.post("/request/send/:status/:toUserId", userAuth, async (req, res) => {
  try {
    const fromUserId = req.user._id;
    const toUserId = req.params.toUserId;
    const status = req.params.status;

    const allowedStatusTypes = ["ignored", "interested"];
    if (!allowedStatusTypes.includes(status)) {
      return res.status(400).json({ msg: "Invalid Status type", status });
    }

    if (!mongoose.Types.ObjectId.isValid(toUserId)) {
      return res.status(400).json({ msg: "Invalid user id", toUserId });
    }

    //check if thsi toUserId already exist in DB
    const toUser = await userModel.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({ msg: "User not found", toUser });
    }

    //check if request already exists in DB or check this case, if I once sent connection
    // request to elon musk, I should not able to send him again. Smiilarly he should not able to send me again

    const existingConnectionRequest = await connectionRequestModel.findOne({
      $or: [
        //this will work if any of the below condition satisfies
        { fromUserId, toUserId }, //this line checks whether fromUserID already sent the connection request to toUserId
        { fromUserId: toUserId, toUserId: fromUserId }, //checks whthere toUserId sent request to fromUserId
      ],
    });

    if (existingConnectionRequest)
      return res
        .status(400)
        .json({ msg: "Connection request already established", existingConnectionRequest });

    const connectionRequest = new connectionRequestModel({
      fromUserId,
      toUserId,
      status,
    });
    const data = await connectionRequest.save();
    return res
      .status(200)
      .json({ msg: req.user.first_name + " is " + status + " in " + toUser.first_name });
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

connectionRouter.post("/request/review/:status/:requestId", userAuth, async (req, res) => {
  try {
    const { status, requestId } = req.params;
    const loggedInUser = req.user;
    const allowedStatusTypes = ["accepted", "rejected"];

    if (!allowedStatusTypes.includes(status)) {
      return res.status(400).send("This status type is not of interested, rejected");
    }

    const existingConnectionRequest = await connectionRequestModel.findOne({
      _id: requestId,
      toUserId: loggedInUser._id,
      status: "interested",
    });
    console.log(existingConnectionRequest, loggedInUser)
    if (!existingConnectionRequest) {
      return res.status(404).send("Connection request not found");
    }
    existingConnectionRequest.status = status;
    const data = await existingConnectionRequest.save();
    res.json({ message: "Connection request data" + data, status });
  } catch (err) {
    return res.status(400).send(err.message);
  }
});

module.exports = { connectionRouter };
