import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const reducedMotion = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/*
  Makes the sidebar's "My Projects" / "Dashboard" links work on every
  dashboard. React Router's <BrowserRouter> changes the URL hash but does
  not scroll to it, so each dashboard calls this once.
  `ready` should become true once the page content (and the #projects
  section) has rendered.
*/
const useHashScroll = (ready = true) => {
    const { hash, key } = useLocation();

    useEffect(() => {
        if (!ready) return;

        const behavior = reducedMotion() ? "auto" : "smooth";

        if (hash === "#projects") {
            document
                .getElementById("projects")
                ?.scrollIntoView({ behavior, block: "start" });
        } else if (!hash) {
            window.scrollTo({ top: 0, behavior });
        }
    }, [ready, hash, key]);
};

export default useHashScroll;
