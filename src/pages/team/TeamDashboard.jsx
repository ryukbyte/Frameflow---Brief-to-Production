
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
    getProjects,
    updateScript,
} from "../../services/projectService";
import ProjectMessages from "../../components/ProjectMessages";
import ProjectStack from "../../components/ProjectStack";
import ProjectWorkspaceView from "../../components/ProjectWorkspaceView";
import Sidebar from "../../components/Sidebar";
import useHashScroll from "../../hooks/useHashScroll";
import "../../styles/dashboard.css";

const TeamDashboard = () => {
    const { user, logout } = useAuth();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingProject, setEditingProject] = useState(null);
    const [script, setScript] = useState("");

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

    useEffect(() => {
        loadProjects();
    }, []);

    // Makes the sidebar's "My Projects" link scroll to #projects
    useHashScroll(!loading);

    const handleEdit = (project) => {
        setEditingProject(project._id);
        setScript(project.script || "");
        setError("");
        setSuccess("");
    };

    const handleSaveScript = async (projectId) => {
        setError("");
        setSuccess("");

        try {
            await updateScript(projectId, script);
            setEditingProject(null);
            setSuccess("Script saved successfully and sent for client approval.");
            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Could not save script");
        }
    };

    const overviewCards = [
        { label: "Assigned Projects", value: projects.length, caption: "Projects you are on" },
        { label: "Script Development", value: projects.filter((p) => p.stage === "Script").length, caption: "Scripts in progress" },
        { label: "In Production", value: projects.filter((p) => p.stage === "Production").length, caption: "Approved projects" },
    ];

    // Feedback banners. They are shown on the page AND inside the open
    // project, because the open project covers the whole screen.
    const notes = (
        <>
            {error && (
                <p role="alert" className="ff-note rounded-2xl p-4 text-sm">
                    <span aria-hidden="true">✕ </span>
                    {error}
                </p>
            )}

            {success && (
                <p role="status" className="ff-note rounded-2xl p-4 text-sm">
                    <span aria-hidden="true">✓ </span>
                    {success}
                </p>
            )}
        </>
    );

    const hasNotes = Boolean(error || success);

    const renderWorkspace = (project) => {
        const isEditing = editingProject === project._id;

        return (
            <ProjectWorkspaceView
                project={project}
                showPeople={false}
                feedbackLabel="Client Feedback"
                notice={hasNotes ? <div className="space-y-3">{notes}</div> : null}
                scriptContent={
                    isEditing ? (
                        <div>
                            <label
                                htmlFor={`script-${project._id}`}
                                className="ff-label mb-3 block"
                            >
                                Edit Project Script
                            </label>

                            <textarea
                                id={`script-${project._id}`}
                                value={script}
                                onChange={(e) => setScript(e.target.value)}
                                rows={10}
                                placeholder="Write or update the project script..."
                                className="ff-input resize-y leading-7"
                            />

                            <div className="mt-4 flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => handleSaveScript(project._id)}
                                    disabled={!script.trim()}
                                    className="ff-metal-btn"
                                >
                                    Save &amp; Send for Approval
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setEditingProject(null)}
                                    className="ff-metal-btn ff-metal-btn--dark"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : null
                }
                scriptFooter={
                    isEditing ? null : project.approvalStatus === "Approved" ? (
                        <p className="text-sm text-white/80">
                            <span aria-hidden="true">✓ </span>
                            Client approved this script.
                        </p>
                    ) : (
                        <button
                            type="button"
                            onClick={() => handleEdit(project)}
                            className="ff-metal-btn"
                        >
                            Edit Script →
                        </button>
                    )
                }
            >
                <ProjectMessages projectId={project._id} />
            </ProjectWorkspaceView>
        );
    };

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
                                FRAMEFLOW / CREATIVE STUDIO
                            </p>
                        </div>

                        <h1 className="ff-display break-words text-3xl md:text-5xl">
                            Welcome back,
                            <span className="ml-2 bg-gradient-to-b from-white via-[#d4d4d4] to-[#8a8a8a] bg-clip-text text-transparent">
                                {user?.name}
                            </span>
                        </h1>

                        <p className="mt-4 text-sm text-white/50">
                            Your projects, scripts and creative workflow.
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
                    <div className="mb-6">
                        <p className="ff-label">01 / Workspace intelligence</p>
                        <h2 className="mt-2 text-2xl font-medium">Assignment Overview</h2>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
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
                    <div className="mb-7">
                        <p className="ff-label">02 / Your assignments</p>
                        <h2 className="mt-2 text-2xl font-medium">My Projects</h2>
                        <p className="mt-2 text-sm text-white/45">
                            Hover or focus a card to bring it forward. Swipe or scroll sideways to browse. Select a card to open it.
                        </p>
                    </div>

                    {hasNotes && <div className="mb-5 space-y-3">{notes}</div>}

                    {loading ? (
                        <div className="ff-glass-soft rounded-[24px] p-12 text-center text-white/55">
                            Loading projects...
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="ff-glass-soft rounded-[24px] border-dashed p-14 text-center">
                            <p className="text-4xl text-white/60">✳</p>
                            <h3 className="mt-5 text-xl font-medium">No assignments yet</h3>
                            <p className="mt-2 text-sm text-white/45">
                                Projects assigned to you will appear here.
                            </p>
                        </div>
                    ) : (
                        <>
                            <ProjectStack
                                projects={projects.filter((project) => project.status !== "Completed")}
                                renderExpanded={renderWorkspace}
                            />
                            {projects.some((project) => project.status === "Completed") && (
                                <div className="mt-12 border-t border-white/15 pt-8">
                                    <p className="ff-label">03 / FINISHED WORK</p>
                                    <h3 className="mt-2 mb-5 text-xl font-medium">Completed Projects</h3>
                                    <ProjectStack
                                        projects={projects.filter((project) => project.status === "Completed")}
                                        renderExpanded={renderWorkspace}
                                    />
                                </div>
                            )}
                        </>
                    )}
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

export default TeamDashboard;
