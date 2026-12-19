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
userRouter.get("/user/accepted/connections", userAuth, async (req, res) => {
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

userRouter.get("/user/feed", userAuth, async (req, res) => {
  const loggedInUserId = req.user._id;
  const page = parseInt(req.query.page) || 1;
  let limit = parseInt(req.query.limit) || 2;

  limit = limit > 50 ? 50 : limit;
  const skip = (page - 1) * limit;

  // this below query gives us all the connection request sent from this loggedin user id, received to this loggedin user id
  const connectionRequestList = await connectionRequestModel.find({
    $or: [{ fromUserId: loggedInUserId }, { toUserId: loggedInUserId }],
  });

  //this above list, we should not show these in feed right

  const uniqueConnectionRequestList = new Set();
  connectionRequestList.forEach((req) => {
    uniqueConnectionRequestList.add(req.fromUserId.toString());
    uniqueConnectionRequestList.add(req.toUserId.toString());
  });
  const uniqueConnectionRequestListQuery = await connectionRequestModel
    .find({
      $and: [
        { _id: { $nin: Array.from(uniqueConnectionRequestList) } },
        { _id: { $ne: loggedInUserId } },
      ],
    })
    .populate([
      { path: "fromUserId", select: "first_name" },
      { path: "toUserId", select: "first_name" },
    ])
    .skip(skip)
    .limit(limit);

  return res.json({ msg: "all connections list", uniqueConnectionRequestListQuery });
});

module.exports = { userRouter };
