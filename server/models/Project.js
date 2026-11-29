
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    team: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    brief: {
      type: String,
      required: true,
    },

    script: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Active", "Completed"],
      default: "Active",
    },

    productionFinished: {
      type: Boolean,
      default: false,
    },

    stage: {
      type: String,
      enum: ["Brief", "Script", "Client Approval", "Production"],
      default: "Brief",
    },

    approvalStatus: {
      type: String,
      enum: ["Pending", "Approved", "Revision Requested"],
      default: "Pending",
    },

    revisionFeedback: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
