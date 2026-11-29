
const express = require("express");
const router = express.Router();

const {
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
} = require("../controllers/projectController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin edits project details and assignments
router.put("/:id", protect, authorize("Admin"), updateProject);

// Admin deletes a project
router.delete("/:id", protect, authorize("Admin"), deleteProject);

// Create a project (Admin)
router.post("/", protect, authorize("Admin"), createProject);

// Get all projects belonging to the logged-in user
router.get("/", protect, getProjects);

// Get one project by ID
router.get("/:id", protect, getProjectById);

// Update project script
router.put("/:id/script", protect, updateScript);

// Client approves or requests revisions
router.put("/:id/review", protect, reviewScript);

// Admin updates project stage
router.put("/:id/stage", protect, authorize("Admin"), updateProjectStage);

// Admin marks production finished, then completes the project
router.put("/:id/production-finished", protect, authorize("Admin"), markProductionFinished);
router.put("/:id/complete", protect, authorize("Admin"), completeProject);

module.exports = router;
