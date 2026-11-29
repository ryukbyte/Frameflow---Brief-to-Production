import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "../styles/dashboard.css";

const STAGES = ["Brief", "Script", "Client Approval", "Production"];

const FOCUSABLE =
    'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

const ProjectOverlay = ({ project, onClose, children }) => {
    const panelRef = useRef(null);
    const closeRef = useRef(null);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();

        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                onClose();
                return;
            }
            if (e.key === "Tab" && panelRef.current) {
                const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter(
                    (el) => el.offsetParent !== null
                );
                if (!items.length) return;
                if (e.shiftKey && document.activeElement === items[0]) {
                    e.preventDefault();
                    items[items.length - 1].focus();
                } else if (!e.shiftKey && document.activeElement === items[items.length - 1]) {
                    e.preventDefault();
                    items[0].focus();
                }
            }
        };

        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [onClose]);

    return createPortal(
        <div ref={panelRef} className="ff-overlay" role="dialog" aria-modal="true" aria-label={`${project.title} project`}>
            <div className="ff-overlay__bar">
                <p className="ff-label truncate">FRAMEFLOW / {project.title}</p>
                <button ref={closeRef} type="button" onClick={onClose} className="ff-metal-btn">← Back to projects</button>
            </div>
            <div className="ff-overlay__body">
                <div className="mx-auto max-w-[1200px]">{children}</div>
            </div>
        </div>,
        document.body
    );
};

const ProjectStack = ({ projects, renderExpanded, showClient = true }) => {
    const [activeId, setActiveId] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const stackRef = useRef(null);
    const lastFocusId = useRef(null);

    const activeProject = projects.find((p) => p._id === activeId) || null;

    useEffect(() => {
        setSelectedIndex((current) => Math.min(current, Math.max(0, projects.length - 1)));
    }, [projects.length]);

    const moveTo = (index) => {
        setSelectedIndex(Math.max(0, Math.min(index, projects.length - 1)));
    };

    const closeProject = useCallback(() => {
        setActiveId(null);
        requestAnimationFrame(() => {
            const card = [...(stackRef.current?.querySelectorAll(".ff-stack-card") || [])]
                .find((el) => el.dataset.projectId === lastFocusId.current);
            card?.focus({ preventScroll: true });
        });
    }, []);

    const openProject = (id) => {
        lastFocusId.current = id;
        setActiveId(id);
    };

    const onCardKeyDown = (e, index, id) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openProject(id);
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            moveTo(index + 1);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            moveTo(index - 1);
        } else if (e.key === "Home") {
            e.preventDefault();
            moveTo(0);
        } else if (e.key === "End") {
            e.preventDefault();
            moveTo(projects.length - 1);
        }
    };

    return (
        <>
            {projects.length > 0 && (
                <section className="ff-carousel" aria-label="Project carousel">
                    <div ref={stackRef} className="ff-stack" role="group" aria-label="3D project carousel. Use arrow keys or navigation buttons.">
                        {projects.map((project, index) => {
                            const offset = index - selectedIndex;
                            const distance = Math.abs(offset);
                            const currentIndex = STAGES.indexOf(project.stage);
                            const visible = distance <= 2;

                            return (
                                <article
                                    key={project._id}
                                    className="ff-stack-card"
                                    data-metal={index % 6}
                                    data-project-id={project._id}
                                    aria-label={`Open ${project.title} project`}
                                    role="button"
                                    tabIndex={visible ? 0 : -1}
                                    aria-hidden={!visible}
                                    onMouseEnter={() => moveTo(index)}
                                    onFocus={() => moveTo(index)}
                                    onClick={() => openProject(project._id)}
                                    onKeyDown={(e) => onCardKeyDown(e, index, project._id)}
                                    style={{
                                        transform: `translate(-50%, -50%) translateX(${offset * 210}px) translateY(${distance * 12}px) scale(${offset === 0 ? 1 : Math.max(0.72, 0.88 - distance * 0.06)}) rotateY(${offset * -18}deg)`,
                                        zIndex: projects.length - distance,
                                        opacity: visible ? Math.max(0.35, 1 - distance * 0.25) : 0,
                                        pointerEvents: visible ? "auto" : "none",
                                    }}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="ff-label">FRAMEFLOW / PROJECT</p>
                                            <h3 className="ff-display mt-2 line-clamp-2 break-words text-xl leading-tight sm:text-2xl">{project.title}</h3>
                                        </div>
                                        <span className="ff-chip shrink-0">{project.status === "Completed" ? "COMPLETED" : "ACTIVE"}</span>
                                    </div>

                                    <div className={`mt-5 grid gap-4 border-y border-white/15 py-4 ${showClient ? "grid-cols-2" : "grid-cols-1"}`}>
                                        {showClient && <div className="min-w-0"><p className="ff-label">CLIENT</p><p className="mt-1 truncate text-sm text-white/90">{project.client?.name || "Not assigned"}</p></div>}
                                        <div className="min-w-0"><p className="ff-label">PROJECT STAGE</p><p className="mt-1 truncate text-sm font-medium text-white">{project.stage}</p></div>
                                    </div>

                                    <div className="mt-5">
                                        <div className="mb-3 flex items-center justify-between">
                                            <p className="ff-label">WORKFLOW PROGRESS</p>
                                            <span className="text-[10px] text-white/60">{currentIndex >= 0 ? currentIndex + 1 : 0} / 4</span>
                                        </div>
                                        <div className="flex gap-1.5">
                                            {STAGES.map((stage, stageIndex) => <div key={stage} title={stage} className={`h-[5px] flex-1 rounded-full ${stageIndex <= currentIndex ? "bg-gradient-to-b from-white to-[#777] shadow-[0_0_8px_rgba(255,255,255,0.2)]" : "border border-white/20 bg-black/50"}`} />)}
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                                        <p className="truncate text-xs text-white/65">Approval: <span className="text-white">{project.approvalStatus || "Pending"}</span></p>
                                        <span className="shrink-0 text-xs text-white/85">Open workspace ↗</span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <p className="mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-white/35">Hover to explore · Select a project to open</p>
                </section>
            )}

            {activeProject && (
                <ProjectOverlay project={activeProject} onClose={closeProject}>
                    {renderExpanded(activeProject)}
                </ProjectOverlay>
            )}
        </>
    );
};

export default ProjectStack;
