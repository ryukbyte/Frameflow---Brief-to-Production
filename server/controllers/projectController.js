
const Project = require("../models/Project");
const User = require("../models/User");
const Message = require("../models/Message");

// Create a new project
const createProject = async (req, res) => {
    try {
        const { title, clientId, teamIds, brief } = req.body;

        if (!title || !clientId || !brief) {
            return res.status(400).json({
                message: "Title, client and brief are required",
            });
        }

        const client = await User.findById(clientId);

        if (!client || client.role !== "Client") {
            return res.status(400).json({
                message: "Invalid client selected",
            });
        }

        const team = teamIds || [];

        if (!Array.isArray(team)) {
            return res.status(400).json({
                message: "Team members must be an array",
            });
        }

        const teamMembers = await User.find({
            _id: { $in: team },
            role: "Team",
        });

        if (teamMembers.length !== new Set(team).size) {
            return res.status(400).json({
                message: "One or more team members are invalid",
            });
        }

        const project = await Project.create({
            title,
            admin: req.user._id,
            client: clientId,
            team,
            brief,
        });

        res.status(201).json({
            message: "Project created successfully",
            project,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Get all projects belonging to the logged-in user
const getProjects = async (req, res) => {
    try {
        const userId = req.user._id;

        const projects = await Project.find({
            $or: [
                { admin: userId },
                { client: userId },
                { team: userId },
            ],
        })
            .populate("admin", "name email role")
            .populate("client", "name email role")
            .populate("team", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: projects.length,
            projects,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Get one project by ID
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("admin", "name email role")
            .populate("client", "name email role")
            .populate("team", "name email role");

        if (!project) {
            return res.status(404).json({
                message: "Project not found",
            });
        }

        const userId = req.user._id.toString();

        const isAdmin = project.admin._id.toString() === userId;
        const isClient = project.client._id.toString() === userId;

        const isTeamMember = project.team.some(
            (member) => member._id.toString() === userId
        );

        if (!isAdmin && !isClient && !isTeamMember) {
            return res.status(403).json({
                message: "You cannot access this project",
            });
        }

        res.status(200).json({ project });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Update project script
const updateScript = async (req, res) => {
    try {
        const { script } = req.body;
        const projectId = req.params.id;

        if (typeof script !== "string" || !script.trim()) {
            return res.status(400).json({
                message: "Script cannot be empty",
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found",
            });
        }

        const isAdmin = project.admin.toString() === req.user._id.toString();

        const isTeamMember = project.team.some(
            (memberId) => memberId.toString() === req.user._id.toString()
        );

        if (!isAdmin && !isTeamMember) {
            return res.status(403).json({
                message: "You cannot edit this project's script",
            });
        }

        if (project.approvalStatus === "Approved") {
            return res.status(400).json({
                message: "An approved script cannot be edited",
            });
        }

        project.script = script;
        project.stage = "Client Approval";
        project.approvalStatus = "Pending";
        project.revisionFeedback = "";

        await project.save();

        res.status(200).json({
            message: "Script updated successfully",
            project,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Client approves or requests revisions
const reviewScript = async (req, res) => {
    try {
        const { decision, feedback } = req.body;
        const projectId = req.params.id;

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found",
            });
        }

        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only the assigned Client can review this script",
            });
        }

        if (project.stage !== "Client Approval") {
            return res.status(400).json({
                message: "This project is not awaiting client approval",
            });
        }

        if (decision === "Approved") {
            project.approvalStatus = "Approved";
            project.stage = "Production";
            project.revisionFeedback = "";
        } else if (decision === "Revision Requested") {
            if (!feedback || !feedback.trim()) {
                return res.status(400).json({
                    message: "Please provide revision feedback",
                });
            }

            project.approvalStatus = "Revision Requested";
            project.revisionFeedback = feedback.trim();
            project.stage = "Script";
        } else {
            return res.status(400).json({
                message: "Invalid review decision",
            });
        }

        await project.save();

        res.status(200).json({
            message: "Script review submitted successfully",
            project,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Admin updates project stage
const updateProjectStage = async (req, res) => {
    try {
        const { stage } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found",
            });
        }

        if (project.admin.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only the Admin can update the project stage",
            });
        }

        const allowedStages = [
            "Brief",
            "Script",
            "Client Approval",
            "Production",
        ];

        if (!allowedStages.includes(stage)) {
            return res.status(400).json({
                message: "Invalid project stage",
            });
        }

        if (stage === "Production" && project.approvalStatus !== "Approved") {
            return res.status(400).json({
                message: "Client approval is required before production",
            });
        }

        project.stage = stage;
        await project.save();

        res.status(200).json({
            message: "Project stage updated successfully",
            project,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};


// Admin edits project details and assignments
const updateProject = async (req, res) => {
    try {
        const { title, brief, clientId, teamIds } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.admin.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only the project Admin can edit it",
            });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({ message: "Title cannot be empty" });
            }
            project.title = title.trim();
        }

        if (brief !== undefined) {
            if (typeof brief !== "string" || !brief.trim()) {
                return res.status(400).json({ message: "Brief cannot be empty" });
            }
            project.brief = brief.trim();
        }

        if (clientId !== undefined) {
            const client = await User.findOne({ _id: clientId, role: "Client" });
            if (!client) {
                return res.status(400).json({ message: "Invalid Client selected" });
            }
            project.client = client._id;
        }

        if (teamIds !== undefined) {
            if (!Array.isArray(teamIds)) {
                return res.status(400).json({
                    message: "Team members must be an array",
                });
            }

            const teamMembers = await User.find({
                _id: { $in: teamIds },
                role: "Team",
            });

            if (teamMembers.length !== new Set(teamIds).size) {
                return res.status(400).json({
                    message: "One or more Team members are invalid",
                });
            }

            project.team = teamIds;
        }

        await project.save();

        const updatedProject = await Project.findById(project._id)
            .populate("admin", "name email role")
            .populate("client", "name email role")
            .populate("team", "name email role");

        res.status(200).json({
            message: "Project updated successfully",
            project: updatedProject,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin deletes a project and its messages
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.admin.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Only the project Admin can delete it",
            });
        }

        await Message.deleteMany({ project: project._id });
        await project.deleteOne();

        res.status(200).json({
            message: "Project and its messages deleted successfully",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin marks production as finished
const markProductionFinished = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.admin.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only the project Admin can do this" });
        }

        if (project.status === "Completed") {
            return res.status(400).json({ message: "This project is already completed" });
        }

        if (project.stage !== "Production") {
            return res.status(400).json({ message: "The project must be in Production first" });
        }

        project.productionFinished = true;
        await project.save();

        res.status(200).json({
            message: "Production marked as finished",
            project,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin completes the project after production is finished
const completeProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: "Project not found" });
        }

        if (project.admin.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Only the project Admin can complete it" });
        }

        if (project.stage !== "Production" || !project.productionFinished) {
            return res.status(400).json({
                message: "Mark Production as finished before completing this project",
            });
        }

        if (project.status === "Completed") {
            return res.status(400).json({ message: "This project is already completed" });
        }

        project.status = "Completed";
        await project.save();

        res.status(200).json({
            message: "Project completed successfully",
            project,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Export all controller functions
module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateScript,
    reviewScript,
    updateProjectStage,
    updateProject,
    deleteProject,
    markProductionFinished,
    completeProject,
};
