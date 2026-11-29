
const Message = require("../models/Message");
const Project = require("../models/Project");
const mongoose = require("mongoose");

// Send a message
const sendMessage = async (req, res) => {
  try {
    const { content, visibility = "Everyone" } = req.body;
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    if (!["Everyone", "Internal"].includes(visibility)) {
      return res.status(400).json({
        message: "Invalid message visibility",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const userId = req.user._id.toString();

    const isAdmin =
      project.admin.toString() === userId;

    const isTeamMember = project.team.some(
      (memberId) => memberId.toString() === userId
    );

    const isClient =
      project.client.toString() === userId;

    // Only project members can send messages
    if (!isAdmin && !isTeamMember && !isClient) {
      return res.status(403).json({
        message: "You cannot message in this project",
      });
    }

    // Clients cannot send internal messages
    if (visibility === "Internal" && isClient) {
      return res.status(403).json({
        message: "Clients cannot send internal messages",
      });
    }

    const message = await Message.create({
      project: projectId,
      sender: req.user._id,
      content: content.trim(),
      visibility,
    });

    const populatedMessage = await message.populate(
      "sender",
      "name role"
    );

    res.status(201).json({
      message: "Message sent successfully",
      data: populatedMessage,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Retrieve messages
const getMessages = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const userId = req.user._id.toString();

    const isAdmin =
      project.admin.toString() === userId;

    const isTeamMember = project.team.some(
      (memberId) => memberId.toString() === userId
    );

    const isClient =
      project.client.toString() === userId;

    if (!isAdmin && !isTeamMember && !isClient) {
      return res.status(403).json({
        message: "You cannot access this project's messages",
      });
    }

    // Clients can only see messages shared with everyone
    const messageFilter = {
      project: projectId,
    };

    if (isClient) {
      messageFilter.visibility = "Everyone";
    }

    const messages = await Message.find(messageFilter)
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.status(200).json({
      count: messages.length,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
};
