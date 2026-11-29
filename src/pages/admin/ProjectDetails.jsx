
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProjectById } from "../../services/projectService";
import ProjectMessages from "../../components/ProjectMessages";
import Sidebar from "../../components/Sidebar";

const stages = [
    "Brief",
    "Script",
    "Client Approval",
    "Production",
];

const ProjectDetails = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProject = async () => {
            try {
                const data = await getProjectById(projectId);
                setProject(data.project);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Could not load project details"
                );
            } finally {
                setLoading(false);
            }
        };

        loadProject();
    }, [projectId]);

    const currentStage = project
        ? stages.indexOf(project.stage)
        : 0;

    const glassPanel =
        "rounded-2xl border border-[#6CE5FF]/15 bg-[#1A222B]/40 backdrop-blur-xl shadow-[0_8px_35px_rgba(0,0,0,0.25)]";

    const sectionTitle =
        "text-xs uppercase tracking-[0.25em] text-[#6CE5FF]";

    if (loading) {
        return (
            <main className="min-h-screen bg-[#040506] text-[#DCE6F2] ff-shell">
                <Sidebar />
                <div className="flex min-h-screen items-center justify-center">
                    <p className="text-sm text-[#6CE5FF]">
                        Loading project workspace...
                    </p>
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="min-h-screen bg-[#040506] text-[#DCE6F2] ff-shell">
                <Sidebar />
                <div className="p-8">
                    <p className="text-red-300">
                        {error || "Project not found"}
                    </p>
                    <button
                        onClick={() => navigate("/admin")}
                        className="mt-5 rounded-full border border-[#6CE5FF]/30 px-5 py-2 text-sm text-[#6CE5FF]"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#040506] text-[#DCE6F2] ff-shell">
            <Sidebar />

            {/* Background atmosphere */}
            <div className="pointer-events-none fixed inset-0">
                <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#6CE5FF]/[0.04] blur-[130px]" />
                <div className="absolute -bottom-40 -left-20 h-[400px] w-[400px] rounded-full bg-[#C8A2FF]/[0.05] blur-[120px]" />
            </div>

            <div className="relative z-10 mx-auto max-w-[1500px] px-5 py-8 md:px-10">

                {/* Navigation */}
                <button
                    onClick={() => navigate("/admin")}
                    className="mb-8 flex items-center gap-2 text-sm text-[#DCE6F2]/50 transition hover:text-[#6CE5FF]"
                >
                    <span>←</span>
                    Back to Projects
                </button>

                {/* Project Header */}
                <section className="mb-8">
                    <div className="flex flex-wrap items-start justify-between gap-5">
                        <div>
                            <p className={sectionTitle}>
                                FRAMEFLOW / PROJECT WORKSPACE
                            </p>

                            <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                                {project.title}
                            </h1>

                            <p className="mt-3 text-sm text-[#DCE6F2]/40">
                                Created{" "}
                                {new Date(project.createdAt).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="rounded-full border border-[#6CE5FF]/25 bg-[#6CE5FF]/[0.07] px-5 py-2.5 text-sm text-[#6CE5FF]">
                            {project.stage}
                        </div>
                    </div>
                </section>

                {/* Progress */}
                <section className={`${glassPanel} mb-8 p-6 md:p-8`}>
                    <p className={sectionTitle}>Project Journey</p>

                    <div className="mt-7 grid grid-cols-4 gap-2">
                        {stages.map((stage, index) => {
                            const completed = index <= currentStage;
                            const active = index === currentStage;

                            return (
                                <div key={stage}>
                                    <div
                                        className={`mb-3 h-1.5 rounded-full transition ${completed
                                                ? "bg-[#6CE5FF]"
                                                : "bg-[#DCE6F2]/10"
                                            }`}
                                    />

                                    <p
                                        className={`text-[10px] leading-4 md:text-xs ${active
                                                ? "font-semibold text-[#6CE5FF]"
                                                : completed
                                                    ? "text-[#DCE6F2]/70"
                                                    : "text-[#DCE6F2]/30"
                                            }`}
                                    >
                                        {stage}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Main Workspace */}
                <div className="grid gap-6 lg:grid-cols-3">

                    {/* Left Column */}
                    <div className="space-y-6 lg:col-span-2">

                        {/* Brief */}
                        <section className={`${glassPanel} p-6 md:p-8`}>
                            <p className={sectionTitle}>01 / Project Brief</p>

                            <h2 className="mt-3 text-xl font-medium">
                                Creative Direction
                            </h2>

                            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#DCE6F2]/65">
                                {project.brief || "No brief provided yet."}
                            </p>
                        </section>

                        {/* Script */}
                        <section className={`${glassPanel} p-6 md:p-8`}>
                            <p className={sectionTitle}>02 / Script</p>

                            <h2 className="mt-3 text-xl font-medium">
                                Script Development
                            </h2>

                            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#DCE6F2]/65">
                                {project.script || "The script has not been added yet."}
                            </p>
                        </section>

                        {/* Approval */}
                        <section className={`${glassPanel} p-6 md:p-8`}>
                            <p className={sectionTitle}>03 / Client Approval</p>

                            <h2 className="mt-3 text-xl font-medium">
                                Review Status
                            </h2>

                            <p className="mt-5 text-sm text-[#DCE6F2]/60">
                                Approval status:{" "}
                                <span className="text-[#6CE5FF]">
                                    {project.approvalStatus}
                                </span>
                            </p>

                            {project.revisionFeedback && (
                                <div className="mt-5 rounded-xl border border-[#C8A2FF]/20 bg-[#C8A2FF]/[0.06] p-4">
                                    <p className="text-xs uppercase tracking-wider text-[#C8A2FF]">
                                        Revision Feedback
                                    </p>

                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#DCE6F2]/70">
                                        {project.revisionFeedback}
                                    </p>
                                </div>
                            )}
                        </section>

                    </div>

                    {/* Right Column */}
                    <aside className="space-y-6">

                        {/* Project Details */}
                        <section className={`${glassPanel} p-6`}>
                            <p className={sectionTitle}>Project Details</p>

                            <div className="mt-6 space-y-5">
                                <div>
                                    <p className="text-xs text-[#DCE6F2]/35">
                                        Current Stage
                                    </p>
                                    <p className="mt-1 text-sm text-[#6CE5FF]">
                                        {project.stage}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#DCE6F2]/35">
                                        Approval
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {project.approvalStatus}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#DCE6F2]/35">
                                        Created On
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {new Date(project.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* People */}
                        <section className={`${glassPanel} p-6`}>
                            <p className={sectionTitle}>Project People</p>

                            <div className="mt-6 space-y-5">
                                <div>
                                    <p className="mb-2 text-[10px] uppercase tracking-wider text-[#6CE5FF]">
                                        Admin
                                    </p>
                                    <p className="text-sm">
                                        {project.admin?.name || "Not available"}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-2 text-[10px] uppercase tracking-wider text-[#C8A2FF]">
                                        Client
                                    </p>
                                    <p className="text-sm">
                                        {project.client?.name || "Not available"}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-3 text-[10px] uppercase tracking-wider text-[#7EE8C7]">
                                        Team Members
                                    </p>

                                    {project.team?.length > 0 ? (
                                        project.team.map((member) => (
                                            <div
                                                key={member._id}
                                                className="mb-2 rounded-xl border border-[#DCE6F2]/10 bg-[#040506]/30 p-3"
                                            >
                                                <p className="text-sm">
                                                    {member.name}
                                                </p>
                                                <p className="mt-1 text-xs text-[#DCE6F2]/35">
                                                    {member.email}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-[#DCE6F2]/35">
                                            No team members assigned.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                    </aside>
                </div>

                {/* Communication */}
                <section className="mt-8">
                    <ProjectMessages projectId={project._id} />
                </section>

            </div>
        </main>
    );
};

export default ProjectDetails;
