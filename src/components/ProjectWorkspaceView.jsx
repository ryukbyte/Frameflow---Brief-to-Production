const STAGES = ["Brief", "Script", "Client Approval", "Production"];

/*
  Shows a project's existing information (the same fields ProjectDetails
  shows) using the monochrome glass style. It takes the project object the
  dashboard already loaded, so no extra API call is needed.
  `children` is where the dashboard adds its own content, e.g. messages.

  Optional slots (all default to the original read-only Admin view):
  - notice:         banner shown under the header (save/review results)
  - scriptTitle:    heading of the script section
  - scriptContent:  replaces the script text (e.g. Team's editor)
  - scriptFooter:   shown under the script (e.g. Team's Edit button)
  - approvalFooter: shown at the end of the approval section
                    (e.g. Client's Approve / Request Revisions)
  - feedbackLabel:  label above the revision feedback
*/
const ProjectWorkspaceView = ({
    project,
    showPeople = true,
    notice = null,
    scriptTitle = "Script Development",
    scriptContent = null,
    scriptFooter = null,
    approvalFooter = null,
    feedbackLabel = "Revision Feedback",
    adminActions = null,
    children,
}) => {
    const currentStage = STAGES.indexOf(project.stage);

    const panel = "ff-glass rounded-2xl p-6 md:p-8";

    return (
        <div>
            {/* Header */}
            <section className="mb-8 flex flex-wrap items-start justify-between gap-5">
                <div className="min-w-0">
                    <p className="ff-label">FRAMEFLOW / PROJECT WORKSPACE</p>

                    <h1 className="ff-display mt-4 break-words text-3xl md:text-5xl">
                        {project.title}
                    </h1>

                    <p className="mt-3 text-sm text-white/50">
                        Created {new Date(project.createdAt).toLocaleDateString()}
                    </p>
                </div>

                <span className="ff-chip">{project.stage}</span>
            </section>

            {adminActions && <div className="mb-8">{adminActions}</div>}

            {notice && <div className="mb-8">{notice}</div>}

            {/* Progress */}
            <section className={`${panel} mb-8`}>
                <p className="ff-label">Project Journey</p>

                <div className="mt-6 grid grid-cols-4 gap-2">
                    {STAGES.map((stage, index) => {
                        const completed = index <= currentStage;
                        const active = index === currentStage;

                        return (
                            <div key={stage}>
                                <div
                                    className={`mb-3 h-1.5 rounded-full ${completed ? "bg-white" : "bg-white/15"
                                        }`}
                                />
                                <p
                                    className={`text-[10px] leading-4 md:text-xs ${active
                                            ? "font-semibold text-white"
                                            : completed
                                                ? "text-white/70"
                                                : "text-white/35"
                                        }`}
                                >
                                    {stage}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <section className={panel}>
                        <p className="ff-label">01 / Project Brief</p>
                        <h2 className="mt-3 text-xl font-medium">Creative Direction</h2>
                        <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-white/70">
                            {project.brief || "No brief provided yet."}
                        </p>
                    </section>

                    <section className={panel}>
                        <p className="ff-label">02 / Script</p>
                        <h2 className="mt-3 text-xl font-medium">{scriptTitle}</h2>

                        {scriptContent ? (
                            <div className="mt-5">{scriptContent}</div>
                        ) : (
                            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-white/70">
                                {project.script || "The script has not been added yet."}
                            </p>
                        )}

                        {scriptFooter && <div className="mt-6">{scriptFooter}</div>}
                    </section>

                    <section className={panel}>
                        <p className="ff-label">03 / Client Approval</p>
                        <h2 className="mt-3 text-xl font-medium">Review Status</h2>

                        <p className="mt-5 text-sm text-white/65">
                            Approval status:{" "}
                            <span className="text-white">{project.approvalStatus}</span>
                        </p>

                        {project.revisionFeedback && (
                            <div className="ff-glass-soft mt-5 rounded-xl p-4">
                                <p className="ff-label">{feedbackLabel}</p>
                                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-white/75">
                                    {project.revisionFeedback}
                                </p>
                            </div>
                        )}

                        {approvalFooter && <div className="mt-6">{approvalFooter}</div>}
                    </section>
                </div>

                <aside className="space-y-6">
                    <section className={`${panel} md:p-6`}>
                        <p className="ff-label">Project Details</p>

                        <div className="mt-6 space-y-5">
                            <div>
                                <p className="text-xs text-white/40">Current Stage</p>
                                <p className="mt-1 text-sm text-white">{project.stage}</p>
                            </div>

                            <div>
                                <p className="text-xs text-white/40">Approval</p>
                                <p className="mt-1 text-sm">{project.approvalStatus}</p>
                            </div>

                            <div>
                                <p className="text-xs text-white/40">Created On</p>
                                <p className="mt-1 text-sm">
                                    {new Date(project.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </section>

                    {showPeople && (
                        <section className={`${panel} md:p-6`}>
                            <p className="ff-label">Project People</p>

                            <div className="mt-6 space-y-5">
                                <div>
                                    <p className="ff-label mb-2">Admin</p>
                                    <p className="text-sm">
                                        {project.admin?.name || "Not available"}
                                    </p>
                                </div>

                                <div>
                                    <p className="ff-label mb-2">Client</p>
                                    <p className="text-sm">
                                        {project.client?.name || "Not available"}
                                    </p>
                                </div>

                                <div>
                                    <p className="ff-label mb-3">Team Members</p>

                                    {project.team?.length > 0 ? (
                                        project.team.map((member) => (
                                            <div
                                                key={member._id}
                                                className="ff-glass-soft mb-2 rounded-xl p-3"
                                            >
                                                <p className="text-sm">{member.name}</p>
                                                <p className="mt-1 text-xs text-white/40">
                                                    {member.email}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-white/40">
                                            No team members assigned.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                    )}
                </aside>
            </div>

            {children && <section className="mt-8">{children}</section>}
        </div>
    );
};

export default ProjectWorkspaceView;
