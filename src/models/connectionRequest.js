const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
  {
    fromUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    toUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ["ignored", "interested", "accepted", "rejected"],
        message: `{VALUE} is of incorrect type`,
      },
      required: true,
    },
  },
  { timestamps: true }
);

// MongoDB-level rule: the same fromUserId -> toUserId pair can only be saved once.
// (Reverse direction B -> A is still checked in the route with $or.)
connectionRequestSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });

connectionRequestSchema.pre("save", function () {
  const connectionRequestDataToBePushed = this;
  const { fromUserId, toUserId } = connectionRequestDataToBePushed;

  if (fromUserId.equals(toUserId)) {
    //return res.json({ msg: "Connection Request cannot be sent to yourself", fromUserId, toUserId });
    throw new Error("Connection Request cannot be sent to yourself");
  }
});

const connectionRequestModel = mongoose.model("ConnectionRequest", connectionRequestSchema);
module.exports = connectionRequestModel;
