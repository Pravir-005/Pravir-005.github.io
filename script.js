
/* =====================================
   SECTION NAVIGATION
===================================== */

const mainSections = [
    "home",
    "about",
    "skills",
    "explore"
];

const subSections = [
    "tools",
    "research"
];


function showSection(sectionName) {

    mainSections.forEach(id => {
        document.getElementById(id)
            .classList.add("hidden");
    });

    subSections.forEach(id => {
        document.getElementById(id)
            .classList.add("hidden");
    });

    document.getElementById(sectionName)
        .classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


function goBack() {

    subSections.forEach(id => {
        document.getElementById(id)
            .classList.add("hidden");
    });

    mainSections.forEach(id => {
        document.getElementById(id)
            .classList.remove("hidden");
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =====================================
   THEME SWITCHER
===================================== */

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");


function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    // Update browser UI colour scheme
    document.querySelector(
        'meta[name="color-scheme"]'
    ).content = theme;

    // Update icon
    if (theme === "dark") {

        themeIcon.className = "fas fa-sun";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to light theme"
        );

    } else {

        themeIcon.className = "fas fa-moon";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to dark theme"
        );

    }

}


// Load saved preference
const currentTheme =
    localStorage.getItem("portfolio-theme") || "dark";

applyTheme(currentTheme);


// Toggle theme when clicked
themeToggle.addEventListener("click", () => {

    const current =
        document.documentElement.dataset.theme;

    const newTheme =
        current === "dark" ? "light" : "dark";

    applyTheme(newTheme);

    // Save user preference
    localStorage.setItem("portfolio-theme", newTheme);

    // Animate icon
    themeIcon.classList.remove("spin");

    void themeIcon.offsetWidth;

    themeIcon.classList.add("spin");

});


/* =========================================================
   MOTION UPGRADE — scroll reveal, progress bar, and hover glow
   ========================================================= */
(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Reading progress bar
    const progress = document.createElement("div");
    progress.id = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
        progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    // Scroll-triggered reveal; skip animation for reduced-motion preference.
    const revealSelectors = [
        ".section-label", ".section-title", ".section-description",
        ".about-photo-wrap", ".about-card", ".skill-card",
        ".explore-card", ".project-card", ".contact-section",
        ".contact-links", "footer"
    ];
    const revealElements = document.querySelectorAll(revealSelectors.join(","));
    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach(el => el.classList.add("is-visible"));
    } else {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

        revealElements.forEach((el, index) => {
            el.classList.add("motion-reveal");
            if (el.matches(".about-photo-wrap")) el.dataset.motion = "left";
            else if (el.matches(".about-card")) el.dataset.motion = "right";
            else if (el.matches(".explore-card")) el.dataset.motion = "zoom";
            if (el.matches(".skill-card, .explore-card, .project-card")) {
                el.style.transitionDelay = `${(index % 6) * 65}ms`;
            }
            observer.observe(el);
        });

        // Re-check after section navigation makes a previously hidden section visible.
        const originalShowSection = window.showSection;
        if (typeof originalShowSection === "function") {
            window.showSection = function(sectionName) {
                originalShowSection(sectionName);
                requestAnimationFrame(() => {
                    revealElements.forEach(el => {
                        if (el.getClientRects().length && !el.classList.contains("is-visible")) {
                            observer.observe(el);
                        }
                    });
                });
            };
        }
    }

    // Subtle mouse-following highlight on cards and hero (desktop pointer only).
    if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        document.querySelectorAll(".skill-card, .explore-card, .project-card, .about-card")
            .forEach(card => {
                card.addEventListener("pointermove", event => {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
                    card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
                });
            });
        const hero = document.querySelector(".hero");
        if (hero) {
            hero.addEventListener("pointermove", event => {
                const rect = hero.getBoundingClientRect();
                hero.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
                hero.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
            });
        }
    }

    // Mark the current anchor in the navbar.
    const navAnchors = [...document.querySelectorAll(".nav-links a")];
    const sections = navAnchors.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
        const navObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navAnchors.forEach(link => {
                        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
                    });
                }
            });
        }, { rootMargin: "-25% 0px -60% 0px" });
        sections.forEach(section => navObserver.observe(section));
    }
})();


/* =========================================================
   STORY SCROLL + CUSTOM CURSOR
   ========================================================= */
(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Story chapters map to the portfolio's existing sections.
    const chapters = [
        { id: "home", label: "THE INTRODUCTION", number: "01" },
        { id: "about", label: "THE STORY", number: "02" },
        { id: "skills", label: "THE TOOLKIT", number: "03" },
        { id: "explore", label: "THE WORK", number: "04" }
    ];
    const visibleChapters = chapters
        .map(chapter => ({ ...chapter, element: document.getElementById(chapter.id) }))
        .filter(chapter => chapter.element);

    const rail = document.createElement("nav");
    rail.className = "story-rail";
    rail.setAttribute("aria-label", "Portfolio story navigation");
    visibleChapters.forEach(chapter => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.target = chapter.id;
        button.dataset.label = chapter.label;
        button.setAttribute("aria-label", `Go to ${chapter.label.toLowerCase()}`);
        button.addEventListener("click", () => {
            chapter.element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        });
        rail.appendChild(button);
    });
    document.body.appendChild(rail);

    const chapterTag = document.createElement("div");
    chapterTag.className = "story-chapter";
    chapterTag.setAttribute("aria-hidden", "true");
    chapterTag.innerHTML = '<strong>01</strong><span>THE INTRODUCTION</span>';
    document.body.appendChild(chapterTag);

    let activeChapter = visibleChapters[0];
    let tagTimer;
    const activateChapter = chapter => {
        if (!chapter || chapter.id === activeChapter?.id) return;
        activeChapter = chapter;
        const index = visibleChapters.indexOf(chapter);
        rail.querySelectorAll("button").forEach((button, i) => {
            button.classList.toggle("is-active", i === index);
            if (i === index) button.setAttribute("aria-current", "location");
            else button.removeAttribute("aria-current");
        });
        chapterTag.innerHTML = `<strong>${chapter.number}</strong><span>${chapter.label}</span>`;
        chapterTag.classList.add("is-on");
        clearTimeout(tagTimer);
        tagTimer = setTimeout(() => chapterTag.classList.remove("is-on"), 1500);
    };

    const setInitialChapter = () => {
        const first = visibleChapters[0];
        if (first) {
            activeChapter = null;
            activateChapter(first);
        }
    };
    setInitialChapter();

    if ("IntersectionObserver" in window) {
        const storyObserver = new IntersectionObserver(entries => {
            const candidates = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
            if (candidates.length) {
                const chapter = visibleChapters.find(item => item.element === candidates[0].target);
                activateChapter(chapter);
            }
        }, { threshold: [0.2, 0.4, 0.6], rootMargin: "-18% 0px -38% 0px" });
        visibleChapters.forEach(chapter => storyObserver.observe(chapter.element));
    }

    const updateRailVisibility = () => {
        rail.classList.toggle("is-on", window.scrollY > 180);
    };
    window.addEventListener("scroll", updateRailVisibility, { passive: true });
    updateRailVisibility();

    // Gentle scroll-linked depth on hero artwork and portrait.
    if (!reduceMotion) {
        let ticking = false;
        const updateDepth = () => {
            const y = window.scrollY;
            const heroArt = document.querySelector(".hero-decoration");
            const photo = document.querySelector(".about-photo-wrap");
            if (heroArt && y < window.innerHeight * 1.2) {
                heroArt.style.transform = `translate3d(0, ${Math.min(y * 0.13, 95)}px, 0)`;
            }
            if (photo) {
                const rect = photo.getBoundingClientRect();
                const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.035;
                photo.style.setProperty("--story-depth", `${Math.max(-13, Math.min(13, offset))}px`);
            }
            ticking = false;
        };
        window.addEventListener("scroll", () => {
            if (!ticking) {
                requestAnimationFrame(updateDepth);
                ticking = true;
            }
        }, { passive: true });
        updateDepth();
    }

    // Magnetic cursor with a delayed ring and interactive hover state.
    if (finePointer && !reduceMotion) {
        const dot = document.createElement("div");
        const ring = document.createElement("div");
        dot.className = "cursor-dot";
        ring.className = "cursor-ring";
        dot.setAttribute("aria-hidden", "true");
        ring.setAttribute("aria-hidden", "true");
        document.body.append(dot, ring);

        let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
        let cursorFrame = null;
        const renderCursor = () => {
            ringX += (mouseX - ringX) * 0.17;
            ringY += (mouseY - ringY) * 0.17;
            dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
            ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
            cursorFrame = requestAnimationFrame(renderCursor);
        };
        window.addEventListener("pointermove", event => {
            mouseX = event.clientX;
            mouseY = event.clientY;
            dot.classList.add("is-visible");
            ring.classList.add("is-visible");
            if (!cursorFrame) cursorFrame = requestAnimationFrame(renderCursor);
        }, { passive: true });
        document.addEventListener("pointerover", event => {
            if (event.target.closest("a, button, .explore-card, .project-card")) {
                dot.classList.add("is-hover");
                ring.classList.add("is-hover");
            } else {
                dot.classList.remove("is-hover");
                ring.classList.remove("is-hover");
            }
        });
        document.addEventListener("pointerdown", () => ring.classList.add("is-click"));
        document.addEventListener("pointerup", () => ring.classList.remove("is-click"));
        document.addEventListener("pointerleave", () => {
            dot.classList.remove("is-visible");
            ring.classList.remove("is-visible");
        });
    }
})();
