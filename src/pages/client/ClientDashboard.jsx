
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
    getProjects,
    reviewScript,
} from "../../services/projectService";
import ProjectMessages from "../../components/ProjectMessages";
import ProjectStack from "../../components/ProjectStack";
import ProjectWorkspaceView from "../../components/ProjectWorkspaceView";
import Sidebar from "../../components/Sidebar";
import useHashScroll from "../../hooks/useHashScroll";
import "../../styles/dashboard.css";

const ClientDashboard = () => {
    const { user, logout } = useAuth();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [feedback, setFeedback] = useState({});
    const [reviewingProject, setReviewingProject] = useState(null);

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

    const handleReview = async (projectId, decision) => {
        setError("");
        setSuccess("");

        try {
            await reviewScript(
                projectId,
                decision,
                feedback[projectId] || ""
            );

            setReviewingProject(null);
            setFeedback((prev) => ({
                ...prev,
                [projectId]: "",
            }));

            setSuccess(
                decision === "Approved"
                    ? "Script approved successfully."
                    : "Revision request sent to the team."
            );

            await loadProjects();
        } catch (err) {
            setError(err.response?.data?.message || "Could not submit review");
        }
    };

    const overviewCards = [
        { label: "My Projects", value: projects.length, caption: "Assigned to you" },
        { label: "Awaiting My Review", value: projects.filter((p) => p.stage === "Client Approval").length, caption: "Scripts waiting for you" },
        { label: "Approved", value: projects.filter((p) => p.approvalStatus === "Approved").length, caption: "Scripts you approved" },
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
        const canReview =
            project.stage === "Client Approval" &&
            project.approvalStatus !== "Approved";

        return (
            <ProjectWorkspaceView
                project={project}
                showPeople={false}
                scriptTitle="Submitted Script"
                feedbackLabel="Previous Feedback"
                notice={hasNotes ? <div className="space-y-3">{notes}</div> : null}
                approvalFooter={
                    <>
                        {canReview && (
                            <div className="border-t border-white/15 pt-6">
                                <p className="ff-label mb-4 text-white/80">Your Decision</p>

                                {reviewingProject === project._id ? (
                                    <div>
                                        <label
                                            htmlFor={`feedback-${project._id}`}
                                            className="ff-label mb-2 block"
                                        >
                                            Requested changes
                                        </label>

                                        <textarea
                                            id={`feedback-${project._id}`}
                                            value={feedback[project._id] || ""}
                                            onChange={(e) =>
                                                setFeedback((prev) => ({
                                                    ...prev,
                                                    [project._id]: e.target.value,
                                                }))
                                            }
                                            rows={5}
                                            placeholder="Explain what changes you would like..."
                                            className="ff-input resize-y"
                                        />

                                        <div className="mt-4 flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleReview(project._id, "Revision Requested")}
                                                disabled={!feedback[project._id]?.trim()}
                                                className="ff-metal-btn"
                                            >
                                                Send Revision Request
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setReviewingProject(null)}
                                                className="ff-metal-btn ff-metal-btn--dark"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleReview(project._id, "Approved")}
                                            className="ff-metal-btn"
                                        >
                                            <span aria-hidden="true">✓ </span>
                                            Approve Script
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setReviewingProject(project._id)}
                                            className="ff-metal-btn ff-metal-btn--dark"
                                        >
                                            Request Revisions
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {project.approvalStatus === "Approved" && (
                            <p className="ff-note rounded-xl p-4 text-sm">
                                <span aria-hidden="true">✓ </span>
                                You approved this script. The project can proceed to production.
                            </p>
                        )}
                    </>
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
                                FRAMEFLOW / CLIENT PORTAL
                            </p>
                        </div>

                        <h1 className="ff-display break-words text-3xl md:text-5xl">
                            Welcome,
                            <span className="ml-2 bg-gradient-to-b from-white via-[#d4d4d4] to-[#8a8a8a] bg-clip-text text-transparent">
                                {user?.name}
                            </span>
                        </h1>

                        <p className="mt-4 text-sm text-white/50">
                            Review your creative projects and share your feedback.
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
                        <h2 className="mt-2 text-2xl font-medium">Review Overview</h2>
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
                        <p className="ff-label">02 / Your creative workspace</p>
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
                            <h3 className="mt-5 text-xl font-medium">No projects assigned</h3>
                            <p className="mt-2 text-sm text-white/45">
                                Your projects will appear here once the Admin assigns them.
                            </p>
                        </div>
                    ) : (
                        <>
                            <ProjectStack
                                projects={projects.filter((project) => project.status !== "Completed")}
                                showClient={false}
                                renderExpanded={renderWorkspace}
                            />
                            {projects.some((project) => project.status === "Completed") && (
                                <div className="mt-12 border-t border-white/15 pt-8">
                                    <p className="ff-label">03 / FINISHED WORK</p>
                                    <h3 className="mt-2 mb-5 text-xl font-medium">Completed Projects</h3>
                                    <ProjectStack
                                        projects={projects.filter((project) => project.status === "Completed")}
                                        showClient={false}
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

export default ClientDashboard;
