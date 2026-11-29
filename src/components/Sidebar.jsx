import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/dashboard.css";

const DESKTOP_QUERY = "(min-width: 768px)";

// Tracks the breakpoint without an effect + setState
const subscribeDesktop = (callback) => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
};
const getDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

/*
  Layout contract (see dashboard.css, section 9):
  - This component writes <html data-ff-sidebar="expanded|collapsed">.
  - CSS turns that into --ff-sidebar-w.
  - The sidebar width AND the page's `.ff-shell` padding both read that
    variable, so content always follows the real sidebar width.
  - Below 768px the variable is 0 and the sidebar is an off-canvas drawer.
*/
const Sidebar = () => {
    const { user, logout } = useAuth();
    const { pathname, hash } = useLocation();

    const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktop, () => true);
    const [collapsed, setCollapsed] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const toggleRef = useRef(null);
    const asideRef = useRef(null);
    const restoreFocus = useRef(false);

    const role = user?.role;

    const dashboardPath = {
        Admin: "/admin",
        Team: "/team",
        Client: "/client",
    }[role] || "/login";

    // The drawer only exists on small screens; on desktop it is always "closed"
    const mobileOpen = drawerOpen && !isDesktop;
    const compact = isDesktop && collapsed;

    // Publish the sidebar state for the shared layout variable
    useEffect(() => {
        const root = document.documentElement;
        root.dataset.ffSidebar = compact ? "collapsed" : "expanded";

        return () => {
            delete root.dataset.ffSidebar;
        };
    }, [compact]);

    // Focus goes back to the menu button AFTER it becomes visible again
    // (a hidden element cannot take focus), hence the effect below.
    const closeDrawer = (returnFocus = false) => {
        restoreFocus.current = returnFocus;
        setDrawerOpen(false);
    };

    useEffect(() => {
        if (!mobileOpen && restoreFocus.current) {
            restoreFocus.current = false;
            toggleRef.current?.focus();
        }
    }, [mobileOpen]);

    // Escape closes the drawer; page scroll is locked while it is open
    useEffect(() => {
        if (!mobileOpen) return undefined;

        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                restoreFocus.current = true;
                setDrawerOpen(false);
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);

        // Move focus into the drawer so keyboard users land in the menu
        asideRef.current?.querySelector("a, button")?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [mobileOpen]);

    const links = [
        { label: "Dashboard", icon: "⌂", path: dashboardPath, active: pathname === dashboardPath && hash !== "#projects" },
        { label: "My Projects", icon: "▣", path: `${dashboardPath}#projects`, active: pathname === dashboardPath && hash === "#projects" },
    ];

    return (
        <>
            {/* Mobile drawer toggle */}
            <button
                ref={toggleRef}
                type="button"
                className="ff-sidebar-toggle"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                aria-controls="ff-sidebar"
                onClick={() => setDrawerOpen(true)}
                style={mobileOpen ? { visibility: "hidden" } : undefined}
            >
                ☰
            </button>

            {mobileOpen && (
                <div
                    className="ff-sidebar-backdrop"
                    aria-hidden="true"
                    onClick={() => closeDrawer(true)}
                />
            )}

            <aside
                id="ff-sidebar"
                ref={asideRef}
                data-open={mobileOpen}
                // Off-screen drawer must not be reachable by keyboard or screen reader
                inert={!isDesktop && !mobileOpen}
                aria-label="Main navigation"
                className="ff-sidebar fixed left-0 top-0 z-50 flex h-dvh flex-col border-r border-white/10 bg-black/60 px-4 py-7 backdrop-blur-2xl shadow-[10px_0_50px_rgba(0,0,0,0.35)]"
            >
                <div className={`mb-12 flex items-center ${compact ? "justify-center" : "justify-between px-2"}`}>
                    {!compact && (
                        <div>
                            <h1 className="text-xl font-semibold tracking-[0.17em] text-[#E4E4E4]">
                                FRAME<span className="text-[#C4C4C4]">FLOW</span>
                            </h1>
                            <p className="mt-2 text-[9px] tracking-[0.3em] text-[#E4E4E4]/35">
                                CREATIVE WORKSPACE
                            </p>
                        </div>
                    )}

                    {compact && (
                        <span className="text-2xl font-bold text-[#C4C4C4]">F.</span>
                    )}

                    {/* Close button, mobile drawer only */}
                    {!isDesktop && (
                        <button
                            type="button"
                            onClick={() => closeDrawer(true)}
                            aria-label="Close navigation menu"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[#C4C4C4] transition hover:bg-white/10"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Collapse control, desktop only */}
                {isDesktop && (
                    <button
                        type="button"
                        onClick={() => setCollapsed(!collapsed)}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="absolute -right-3 top-10 flex h-7 w-7 items-center justify-center rounded-full border border-[#C4C4C4]/30 bg-[#181818] text-[#C4C4C4] shadow-lg transition hover:bg-[#C4C4C4]/15"
                    >
                        {collapsed ? "›" : "‹"}
                    </button>
                )}

                <div className={`mb-9 rounded-2xl border border-[#C4C4C4]/15 bg-gradient-to-br from-[#C4C4C4]/10 to-[#B8B8B8]/[0.04] ${compact ? "p-3 text-center" : "p-4"}`}>
                    {!compact ? (
                        <>
                            <p className="text-[9px] uppercase tracking-[0.25em] text-[#C4C4C4]/70">
                                Signed in as
                            </p>
                            <p className="mt-2 truncate text-sm font-medium text-[#E4E4E4]">
                                {user?.name}
                            </p>
                            <p className="mt-1 text-xs text-[#E4E4E4]/40">
                                {role}
                            </p>
                        </>
                    ) : (
                        <span className="text-lg text-[#C4C4C4]">◉</span>
                    )}
                </div>

                {!compact && (
                    <p className="mb-4 px-3 text-[10px] uppercase tracking-[0.25em] text-[#E4E4E4]/30">
                        Workspace
                    </p>
                )}

                <nav aria-label="Workspace" className="flex flex-col gap-3">
                    {links.map((link) => (
                        <Link
                            key={link.label}
                            to={link.path}
                            title={compact ? link.label : undefined}
                            aria-current={link.active ? "page" : undefined}
                            onClick={() => setDrawerOpen(false)}
                            className={`group flex items-center rounded-xl border transition-all duration-200 ${compact ? "justify-center px-3 py-4" : "gap-4 px-4 py-3"
                                } ${link.active
                                    ? "border-[#C4C4C4]/25 bg-gradient-to-r from-[#C4C4C4]/15 to-[#C4C4C4]/[0.03] text-[#C4C4C4] shadow-[0_0_20px_rgba(196,196,196,0.06)]"
                                    : "border-transparent text-[#E4E4E4]/45 hover:border-[#E4E4E4]/10 hover:bg-white/[0.04] hover:text-[#E4E4E4]"
                                }`}
                        >
                            <span className="text-xl" aria-hidden="true">{link.icon}</span>
                            {compact ? (
                                <span className="sr-only">{link.label}</span>
                            ) : (
                                <span className="text-sm">{link.label}</span>
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="mt-auto">
                    <div className="mb-5 h-px bg-gradient-to-r from-transparent via-[#E4E4E4]/15 to-transparent" />

                    <button
                        type="button"
                        onClick={logout}
                        title={compact ? "Sign out" : undefined}
                        className={`flex w-full items-center rounded-xl text-sm text-[#C7C7C7]/80 transition hover:bg-[#C7C7C7]/10 hover:text-[#C7C7C7] ${compact ? "justify-center px-3 py-4" : "gap-4 px-4 py-3"
                            }`}
                    >
                        <span className="text-xl" aria-hidden="true">↗</span>
                        {compact ? <span className="sr-only">Sign out</span> : "Sign Out"}
                    </button>

                    {!compact && (
                        <p className="mt-7 px-3 text-[9px] tracking-[0.2em] text-[#E4E4E4]/20">
                            FRAMEFLOW © 2026
                        </p>
                    )}
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
