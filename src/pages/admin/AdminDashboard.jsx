
import { useEffect, useState } from "react";
import { getUsers, registerUser, updateUser } from "../../services/authService";
import Sidebar from "../../components/Sidebar";
import ProjectStack from "../../components/ProjectStack";
import ProjectWorkspaceView from "../../components/ProjectWorkspaceView";
import ProjectMessages from "../../components/ProjectMessages";
import useHashScroll from "../../hooks/useHashScroll";
import { useAuth } from "../../context/AuthContext";
import "../../styles/dashboard.css";

import { getProjects, createProject, updateProject, deleteProject, markProductionFinished, completeProject } from "../../services/projectService";

const AdminDashboard = () => {
    const { user, logout } = useAuth();

    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [showClientForm, setShowClientForm] = useState(false);
    const [clientForm, setClientForm] = useState({
        name: "",
        email: "",
        password: "",
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingUserId, setEditingUserId] = useState("");
    const [userEditForm, setUserEditForm] = useState({
        name: "",
        email: "",
        password: "",
    });
    const [editingProjectId, setEditingProjectId] = useState("");
    const [editForm, setEditForm] = useState({
        title: "",
        clientId: "",
        teamIds: [],
        brief: "",
    });

    const [form, setForm] = useState({
        title: "",
        clientId: "",
        teamIds: [],
        brief: "",
    });

    const loadProjects = async () => {
        try {
            const data = await getProjects();
            setProjects(data.projects || []);
        } catch (err) {
            setError(err.response?.data?.message || "Could not load projects");
        } finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const data = await getUsers();
            setUsers(data);
        } catch (err) {
            setError(err.response?.data?.message || "Could not load users");
        }
    };

    useEffect(() => {
        loadProjects();
        loadUsers();
    }, []);

    // Makes the sidebar's "My Projects" link scroll to #projects
    useHashScroll(!loading);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            await createProject(form);

            setForm({
                title: "",
                clientId: "",
                teamIds: [],
                brief: "",
            });

            setShowForm(false);
            setSuccess("Project created successfully.");
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Project creation failed");
        }
    };

    const startEditProject = (project) => {
        setEditingProjectId(project._id);
        setEditForm({
            title: project.title || "",
            clientId: project.client?._id || "",
            teamIds: (project.team || []).map((member) => member._id),
            brief: project.brief || "",
        });
        setError("");
        setSuccess("");
    };

    const handleSaveProject = async (e) => {
        e.preventDefault();
        try {
            await updateProject(editingProjectId, editForm);
            setEditingProjectId("");
            setSuccess("Project updated successfully.");
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Project update failed");
        }
    };

    const handleDeleteProject = async (project) => {
        if (!window.confirm(`Delete "${project.title}"? This will also delete its project messages.`)) {
            return;
        }

        try {
            await deleteProject(project._id);
            setSuccess("Project deleted successfully.");
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Project deletion failed");
        }
    };

    const handleMarkProductionFinished = async (project) => {
        setError("");
        setSuccess("");
        try {
            await markProductionFinished(project._id);
            setSuccess("Production marked as finished. You can now complete this project.");
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Could not mark production as finished");
        }
    };

    const handleCompleteProject = async (project) => {
        setError("");
        setSuccess("");
        try {
            await completeProject(project._id);
            setSuccess("Project completed successfully.");
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Could not complete project");
        }
    };

    const handleCreateClient = async () => {
        setError("");
        setSuccess("");

        if (!clientForm.name.trim() || !clientForm.email.trim() || clientForm.password.length < 6) {
            setError("Enter the Client's name, email, and a password of at least 6 characters.");
            return;
        }

        try {
            await registerUser(
                clientForm.name.trim(),
                clientForm.email.trim(),
                clientForm.password
            );

            setClientForm({ name: "", email: "", password: "" });
            setShowClientForm(false);
            await loadUsers();
            setSuccess("Client account created. You can assign this Client to a project separately.");
        } catch (err) {
            setError(err.response?.data?.message || "Client account creation failed");
        }
    };

    const startEditUser = (account) => {
        setEditingUserId(account._id);
        setUserEditForm({
            name: account.name || "",
            email: account.email || "",
            password: "",
        });
        setError("");
        setSuccess("");
    };

    const handleSaveUser = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!userEditForm.name.trim() || !userEditForm.email.trim()) {
            setError("Name and email are required.");
            return;
        }

        if (userEditForm.password && userEditForm.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            const { password, ...accountDetails } = userEditForm;
            const updates = password
                ? { ...accountDetails, password }
                : accountDetails;

            await updateUser(editingUserId, updates);
            setEditingUserId("");
            setUserEditForm({ name: "", email: "", password: "" });
            await loadUsers();
            setSuccess("Account updated successfully.");
        } catch (err) {
            setError(err.response?.data?.message || "Account update failed");
        }
    };

    const clients = users.filter((u) => u.role === "Client");
    const teamMembers = users.filter((u) => u.role === "Team");

    const productionCount = projects.filter(
        (p) => p.stage === "Production"
    ).length;

    const approvalCount = projects.filter(
        (p) => p.stage === "Client Approval"
    ).length;

    const overviewCards = [
        { label: "Total Projects", value: projects.length, caption: "Your creative workspace" },
        { label: "Awaiting Approval", value: approvalCount, caption: "Client review stage" },
        { label: "In Production", value: productionCount, caption: "Approved projects" },
        { label: "Team Members", value: teamMembers.length, caption: "Available accounts" },
    ];

    const formLabel = "ff-label mb-2 block";

    return (
        <main className="ff-dash ff-shell relative min-h-screen overflow-x-clip text-white">
            <Sidebar />

            <div className="relative z-10 mx-auto max-w-[1400px] px-5 py-7 md:px-10 md:py-10">

                {/* Header */}
                <header className="mb-12 flex flex-wrap items-center justify-between gap-6">
                    <div className="min-w-0">
                        <div className="mb-4 flex items-center gap-3">
                            <span className="h-px w-9 bg-gradient-to-r from-transparent to-white" />
                            <p className="ff-label text-white/80">
                                FRAMEFLOW / CONTROL CENTER
                            </p>
                        </div>

                        <h1 className="ff-display break-words text-3xl md:text-5xl">
                            Welcome back,
                            <span className="ml-2 bg-gradient-to-b from-white via-[#d4d4d4] to-[#8a8a8a] bg-clip-text text-transparent">
                                {user?.name}
                            </span>
                        </h1>

                        <p className="mt-4 text-sm text-white/50">
                            Your creative operations, refined into one workspace.
                        </p>
                    </div>

                    <button
                        onClick={logout}
                        className="ff-metal-btn ff-metal-btn--dark"
                    >
                        Sign out ↗
                    </button>
                </header>

                {/* Overview */}
                <section className="mb-14">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="ff-label">01 / Workspace intelligence</p>
                            <h2 className="mt-2 text-2xl font-medium">Project Overview</h2>
                        </div>

                        <span className="ff-chip">
                            <span aria-hidden="true">●</span> Workspace active
                        </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {overviewCards.map((card) => (
                            <div
                                key={card.label}
                                className="ff-glass rounded-[26px] p-6 transition duration-300 hover:-translate-y-1 hover:border-white/30"
                            >
                                <p className="ff-label">{card.label}</p>
                                <h3 className="mt-6 text-5xl font-light tracking-tight text-white">
                                    {card.value}
                                </h3>
                                <p className="mt-4 text-xs text-white/50">{card.caption}</p>
                                <div className="mt-6 h-[2px] w-full bg-gradient-to-r from-white/70 via-white/20 to-transparent" />
                            </div>
                        ))}
                    </div>
                </section>

                {/* Projects */}
                <section id="projects" className="ff-glass scroll-mt-6 rounded-[30px] p-5 md:p-8">
                    <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
                        <div>
                            <p className="ff-label">02 / Creative operations</p>
                            <h2 className="mt-2 text-2xl font-medium">Your Projects</h2>
                            <p className="mt-2 text-sm text-white/45">
                                Hover or focus a card to bring it forward. Swipe or scroll sideways to browse. Select a card to open it.
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                setShowForm(!showForm);
                                setError("");
                                setSuccess("");
                            }}
                            className="ff-metal-btn"
                        >
                            {showForm ? "Close Form −" : "+ New Project"}
                        </button>
                    </div>

                    {/* Feedback */}
                    {error && (
                        <p role="alert" className="ff-note mb-5 rounded-2xl p-4 text-sm">
                            <span aria-hidden="true">✕ </span>
                            {error}
                        </p>
                    )}

                    {success && (
                        <p role="status" className="ff-note mb-5 rounded-2xl p-4 text-sm">
                            <span aria-hidden="true">✓ </span>
                            {success}
                        </p>
                    )}

                    {/* Create Project Form */}
                    {showForm && (
                        <form
                            onSubmit={handleCreateProject}
                            className="ff-glass-soft mb-8 rounded-[24px] p-6 md:p-9"
                        >
                            <p className="ff-label">New workspace project</p>

                            <h3 className="mb-8 mt-2 text-2xl font-medium">
                                Create a Project
                            </h3>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="md:col-span-2">
                                    <label htmlFor="project-title" className={formLabel}>
                                        Project Title
                                    </label>
                                    <input
                                        id="project-title"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="Enter project name"
                                        required
                                        className="ff-input"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="project-client" className={formLabel}>
                                        Assign Client
                                    </label>
                                    <select
                                        id="project-client"
                                        name="clientId"
                                        value={form.clientId}
                                        onChange={handleChange}
                                        required
                                        className="ff-input"
                                    >
                                        <option value="">Select a Client</option>
                                        {clients.map((client) => (
                                            <option key={client._id} value={client._id}>
                                                {client.name} ({client.email})
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        type="button"
                                        className="ff-metal-btn ff-metal-btn--dark mt-3"
                                        onClick={() => setShowClientForm((value) => !value)}
                                    >
                                        {showClientForm ? "Cancel" : "+ Add New Client"}
                                    </button>

                                    {showClientForm && (
                                        <div className="ff-glass-soft mt-4 space-y-3 rounded-2xl p-4">
                                            <p className="ff-label">CREATE CLIENT ACCOUNT</p>
                                            <input
                                                className="ff-input"
                                                placeholder="Client name"
                                                value={clientForm.name}
                                                onChange={(e) => setClientForm((prev) => ({ ...prev, name: e.target.value }))}
                                            />
                                            <input
                                                type="email"
                                                className="ff-input"
                                                placeholder="Client email"
                                                value={clientForm.email}
                                                onChange={(e) => setClientForm((prev) => ({ ...prev, email: e.target.value }))}
                                            />
                                            <input
                                                type="password"
                                                className="ff-input"
                                                placeholder="Temporary password (minimum 6 characters)"
                                                value={clientForm.password}
                                                onChange={(e) => setClientForm((prev) => ({ ...prev, password: e.target.value }))}
                                            />
                                            <button
                                                type="button"
                                                className="ff-metal-btn"
                                                onClick={handleCreateClient}
                                            >
                                                Create Client Account
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="project-team" className={formLabel}>
                                        Assign Team
                                    </label>
                                    <select
                                        id="project-team"
                                        multiple
                                        value={form.teamIds}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                teamIds: Array.from(
                                                    e.target.selectedOptions,
                                                    (option) => option.value
                                                ),
                                            }))
                                        }
                                        className="ff-input min-h-[120px]"
                                    >
                                        {teamMembers.map((member) => (
                                            <option key={member._id} value={member._id} className="p-2">
                                                {member.name} ({member.email})
                                            </option>
                                        ))}
                                    </select>
                                    <p className="mt-2 text-xs text-white/40">
                                        Hold Cmd to select multiple members.
                                    </p>
                                </div>

                                <div className="md:col-span-2">
                                    <label htmlFor="project-brief" className={formLabel}>
                                        Project Brief
                                    </label>
                                    <textarea
                                        id="project-brief"
                                        name="brief"
                                        value={form.brief}
                                        onChange={handleChange}
                                        placeholder="Describe the project requirements..."
                                        required
                                        rows={5}
                                        className="ff-input resize-y"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="ff-metal-btn mt-7">
                                Create Project →
                            </button>
                        </form>
                    )}

                    {/* Project stack */}
                    {loading ? (
                        <div className="ff-glass-soft rounded-[24px] p-12 text-center text-white/55">
                            Loading your projects...
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="ff-glass-soft rounded-[24px] border-dashed p-14 text-center">
                            <p className="text-4xl text-white/60">✳</p>
                            <h3 className="mt-5 text-xl font-medium">
                                Nothing in production yet.
                            </h3>
                            <p className="mt-2 text-sm text-white/45">
                                Create your first project to begin your workflow.
                            </p>
                        </div>
                    ) : (
                        <ProjectStack
                            projects={projects.filter((project) => project.status !== "Completed")}
                            renderExpanded={(project) => (
                                <ProjectWorkspaceView
                                    project={project}
                                    adminActions={
                                        <div className="ff-glass-soft rounded-2xl p-5">
                                            {project.status !== "Completed" && (
                                                <div className="mb-5 flex flex-wrap items-center gap-3 border-b border-white/15 pb-5">
                                                    {project.stage === "Production" && !project.productionFinished && (
                                                        <button
                                                            type="button"
                                                            className="ff-metal-btn"
                                                            onClick={() => handleMarkProductionFinished(project)}
                                                        >
                                                            Mark Production Finished
                                                        </button>
                                                    )}

                                                    {project.stage === "Production" && (
                                                        <button
                                                            type="button"
                                                            className="ff-metal-btn"
                                                            disabled={!project.productionFinished}
                                                            onClick={() => handleCompleteProject(project)}
                                                            title={!project.productionFinished ? "Mark production as finished first" : "Complete this project"}
                                                        >
                                                            Complete Project
                                                        </button>
                                                    )}

                                                    {project.productionFinished && (
                                                        <p className="w-full text-xs text-white/55">
                                                            Production finished. This project is ready to be completed.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {editingProjectId === project._id ? (
                                                <form onSubmit={handleSaveProject} className="space-y-4">
                                                    <p className="ff-label">EDIT PROJECT</p>
                                                    <input
                                                        className="ff-input"
                                                        value={editForm.title}
                                                        onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                                                        placeholder="Project title"
                                                        required
                                                    />
                                                    <select
                                                        className="ff-input"
                                                        value={editForm.clientId}
                                                        onChange={(e) => setEditForm((prev) => ({ ...prev, clientId: e.target.value }))}
                                                        required
                                                    >
                                                        <option value="">Select Client</option>
                                                        {clients.map((client) => (
                                                            <option key={client._id} value={client._id}>{client.name} ({client.email})</option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        multiple
                                                        className="ff-input min-h-[110px]"
                                                        value={editForm.teamIds}
                                                        onChange={(e) => setEditForm((prev) => ({
                                                            ...prev,
                                                            teamIds: Array.from(e.target.selectedOptions, (option) => option.value),
                                                        }))}
                                                    >
                                                        {teamMembers.map((member) => (
                                                            <option key={member._id} value={member._id}>{member.name} ({member.email})</option>
                                                        ))}
                                                    </select>
                                                    <textarea
                                                        className="ff-input min-h-[120px]"
                                                        value={editForm.brief}
                                                        onChange={(e) => setEditForm((prev) => ({ ...prev, brief: e.target.value }))}
                                                        placeholder="Project brief"
                                                        required
                                                    />
                                                    <div className="flex flex-wrap gap-3">
                                                        <button type="submit" className="ff-metal-btn">Save Changes</button>
                                                        <button type="button" className="ff-metal-btn ff-metal-btn--dark" onClick={() => setEditingProjectId("")}>Cancel</button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <button type="button" className="ff-metal-btn" onClick={() => startEditProject(project)}>Edit Project</button>
                                                    <button type="button" className="ff-metal-btn ff-metal-btn--dark" onClick={() => handleDeleteProject(project)}>Delete Project</button>
                                                </div>
                                            )}
                                        </div>
                                    }
                                >
                                    <ProjectMessages projectId={project._id} />
                                </ProjectWorkspaceView>
                            )}
                        />
                    )}

                    {!loading && projects.some((project) => project.status === "Completed") && (
                        <div className="mt-12 border-t border-white/15 pt-8">
                            <p className="ff-label">03 / FINISHED WORK</p>
                            <h3 className="mt-2 mb-5 text-xl font-medium">Completed Projects</h3>
                            <ProjectStack
                                projects={projects.filter((project) => project.status === "Completed")}
                                renderExpanded={(project) => (
                                    <ProjectWorkspaceView project={project}>
                                        <ProjectMessages projectId={project._id} />
                                    </ProjectWorkspaceView>
                                )}
                            />
                        </div>
                    )}
                </section>

                <section className="mt-16" id="accounts">
                    <div className="mb-7">
                        <p className="ff-label">ACCOUNT ADMINISTRATION</p>
                        <h2 className="mt-2 text-2xl font-light tracking-wide text-white">
                            Manage Accounts
                        </h2>
                        <p className="mt-2 text-sm text-white/45">
                            Update Client and Team account details.
                        </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        {[
                            { title: "CLIENT ACCOUNTS", members: clients },
                            { title: "TEAM ACCOUNTS", members: teamMembers },
                        ].map((group) => (
                            <div key={group.title} className="ff-glass-soft rounded-2xl p-5">
                                <h3 className="ff-label mb-5">{group.title}</h3>

                                {group.members.length === 0 ? (
                                    <p className="text-sm text-white/40">No accounts available.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {group.members.map((account) => (
                                            <div key={account._id} className="rounded-xl border border-white/10 p-4">
                                                {editingUserId === account._id ? (
                                                    <form onSubmit={handleSaveUser} className="space-y-3">
                                                        <input
                                                            className="ff-input"
                                                            value={userEditForm.name}
                                                            onChange={(e) => setUserEditForm((prev) => ({ ...prev, name: e.target.value }))}
                                                            placeholder="Name"
                                                            required
                                                        />
                                                        <input
                                                            type="email"
                                                            className="ff-input"
                                                            value={userEditForm.email}
                                                            onChange={(e) => setUserEditForm((prev) => ({ ...prev, email: e.target.value }))}
                                                            placeholder="Email"
                                                            required
                                                        />
                                                        <input
                                                            type="password"
                                                            className="ff-input"
                                                            value={userEditForm.password}
                                                            onChange={(e) => setUserEditForm((prev) => ({ ...prev, password: e.target.value }))}
                                                            placeholder="New password (leave blank to keep current)"
                                                        />
                                                        <div className="flex flex-wrap gap-3">
                                                            <button type="submit" className="ff-metal-btn">Save Account</button>
                                                            <button
                                                                type="button"
                                                                className="ff-metal-btn ff-metal-btn--dark"
                                                                onClick={() => setEditingUserId("")}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </form>
                                                ) : (
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <p className="text-sm text-white">{account.name}</p>
                                                            <p className="mt-1 break-all text-xs text-white/45">{account.email}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="ff-metal-btn ff-metal-btn--dark"
                                                            onClick={() => startEditUser(account)}
                                                        >
                                                            Edit
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                <footer className="mt-16 border-t border-white/15 pt-7 text-center">
                    <p className="ff-label text-white/35">
                        FRAMEFLOW · CREATIVE WORKFLOW MANAGEMENT
                    </p>
                    <p className="mt-2 text-[9px] tracking-widest text-white/20">
                        DESIGNED TO MOVE IDEAS FORWARD
                    </p>
                </footer>
            </div>
        </main>
    );
};

export default AdminDashboard;
