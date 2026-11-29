
import API from "./api";

// Get projects belonging to the logged-in user
export const getProjects = async () => {
    const response = await API.get("/projects");
    return response.data;
};

// Create a project (Admin)
export const createProject = async (projectData) => {
    const response = await API.post("/projects", projectData);
    return response.data;
};

// Update project script (Admin / Team)
export const updateScript = async (projectId, script) => {
    const response = await API.put(`/projects/${projectId}/script`, {
        script,
    });
    return response.data;
};

// Client approves or requests revisions
export const reviewScript = async (projectId, decision, feedback = "") => {
    const response = await API.put(`/projects/${projectId}/review`, {
        decision,
        feedback,
    });
    return response.data;
};

// Admin updates project stage
export const updateProjectStage = async (projectId, stage) => {
    const response = await API.put(`/projects/${projectId}/stage`, {
        stage,
    });
    return response.data;
};


// Get one project by ID
export const getProjectById = async (projectId) => {
    const response = await API.get(`/projects/${projectId}`);
    return response.data;
};


// Admin edits project details and assignments
export const updateProject = async (projectId, projectData) => {
    const response = await API.put(`/projects/${projectId}`, projectData);
    return response.data;
};

// Admin deletes a project
export const deleteProject = async (projectId) => {
    const response = await API.delete(`/projects/${projectId}`);
    return response.data;
};

// Admin marks production as finished
export const markProductionFinished = async (projectId) => {
    const response = await API.put(`/projects/${projectId}/production-finished`);
    return response.data;
};

// Admin completes the project after production is finished
export const completeProject = async (projectId) => {
    const response = await API.put(`/projects/${projectId}/complete`);
    return response.data;
};
