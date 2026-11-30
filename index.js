const headerText = document.querySelector("#header-text");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const portfolioCarousel = document.querySelector("[data-portfolio-carousel]");

const musicPlayer = document.querySelector(".music-player");

if (musicPlayer) {
    const audio = musicPlayer.querySelector(".music-player-audio");
    const toggle = musicPlayer.querySelector(".music-player-toggle");
    const status = musicPlayer.querySelector(".music-player-status");

    toggle.addEventListener("click", async () => {
        if (audio.paused) {
            try {
                await audio.play();
            } catch {
                status.textContent = "Unable to play track";
            }
        } else {
            audio.pause();
        }
    });

    audio.addEventListener("play", () => {
        musicPlayer.classList.add("is-playing");
        toggle.setAttribute("aria-label", "Pause Can I Sit With You by me! <3");
        status.textContent = "";
    });

    audio.addEventListener("pause", () => {
        musicPlayer.classList.remove("is-playing");
        toggle.setAttribute("aria-label", "Play Can I Sit With You by me! <3");
    });

    audio.addEventListener("ended", () => {
        status.textContent = "Track ended";
    });

}

const siteIntro = document.querySelector(".site-intro");
if (siteIntro) {
    const startButton = siteIntro.querySelector(".site-intro-start");
    const skipButton = siteIntro.querySelector(".site-intro-skip");
    const introName = siteIntro.querySelector(".site-intro-name");
    const introWelcome = siteIntro.querySelector(".site-intro-welcome");
    const introAudio = musicPlayer?.querySelector(".music-player-audio");
    const audioStatus = musicPlayer?.querySelector(".music-player-status");
    const homeSection = document.querySelector("#home");
    const introTimers = [];
    let started = false;
    let finished = false;
    let isFadingOut = false;

    const scheduleIntro = (callback, delay) => {
        introTimers.push(window.setTimeout(callback, delay));
    };

    const finishIntro = () => {
        if (finished) {
            return;
        }

        finished = true;
        introTimers.forEach((timer) => window.clearTimeout(timer));
        siteIntro.classList.remove("is-fading-out");
        if (siteIntro.open) {
            siteIntro.close();
        }
        window.scrollTo(0, 0);
        homeSection?.focus({ preventScroll: true });
    };

    const startMusic = () => {
        if (!introAudio || !introAudio.paused) {
            return;
        }

        introAudio.play().catch(() => {
            if (audioStatus) {
                audioStatus.textContent = "Unable to play track. Try the player button after entering.";
            }
        });
    };

    const fadeOutIntro = () => {
        if (finished || isFadingOut) {
            return;
        }

        isFadingOut = true;
        siteIntro.classList.add("is-fading-out");
        scheduleIntro(finishIntro, 800);
    };

    const skipIntro = () => {
        startMusic();
        finishIntro();
    };

    siteIntro.showModal();
    document.documentElement.classList.remove("intro-pending");

    startButton.addEventListener("click", () => {
        if (started) {
            return;
        }

        started = true;
        startMusic();
        startButton.hidden = true;
        skipButton.focus();

        if (prefersReducedMotion) {
            finishIntro();
            return;
        }

        const name = "Olivia D. Sabido";
        const typeNextCharacter = (index) => {
            introName.textContent = name.slice(0, index + 1);
            introName.classList.add("is-visible");
            if (index + 1 < name.length) {
                scheduleIntro(() => typeNextCharacter(index + 1), 100);
            }
        };

        scheduleIntro(() => typeNextCharacter(0), 5000);
        scheduleIntro(() => introWelcome.classList.add("is-visible"), 8000);
        scheduleIntro(() => {
            introName.classList.remove("is-visible");
            introWelcome.classList.remove("is-visible");
        }, 11500);
        scheduleIntro(fadeOutIntro, 15200);
    });

    skipButton.addEventListener("click", skipIntro);
    siteIntro.addEventListener("cancel", (event) => {
        event.preventDefault();
        skipIntro();
    });
}

document.querySelectorAll(".carousel > article").forEach((card) => {
    const images = Array.from(card.querySelectorAll("img[data-animated-src]"));
    if (images.length === 0) {
        return;
    }

    const setAnimated = (animated) => {
        images.forEach((image) => {
            const source = animated ? image.dataset.animatedSrc : image.dataset.poster;
            if (source && image.getAttribute("src") !== source) {
                image.src = source;
            }
        });
    };

    card.addEventListener("pointerenter", () => setAnimated(true));
    card.addEventListener("pointerleave", () => {
        if (!card.matches(":focus-within")) {
            setAnimated(false);
        }
    });
    card.addEventListener("pointercancel", () => setAnimated(false));
    card.addEventListener("focusin", () => setAnimated(true));
    card.addEventListener("focusout", (event) => {
        if (!card.contains(event.relatedTarget) && !card.matches(":hover")) {
            setAnimated(false);
        }
    });
});

const animatedArtworkCarousel = document.querySelector(".carousel[mask]");
if (animatedArtworkCarousel) {
    if ("IntersectionObserver" in window) {
        const carouselObserver = new IntersectionObserver(([entry]) => {
            animatedArtworkCarousel.classList.toggle("is-visible", entry.isIntersecting);
        });
        carouselObserver.observe(animatedArtworkCarousel);
    } else {
        animatedArtworkCarousel.classList.add("is-visible");
    }
}

if (portfolioCarousel) {
    const cards = Array.from(portfolioCarousel.querySelectorAll(".portfolio-card"));
    const previousButton = portfolioCarousel.querySelector(".carousel-previous");
    const nextButton = portfolioCarousel.querySelector(".carousel-next");
    const status = portfolioCarousel.parentElement.querySelector(".carousel-status");
    const positions = {
        "-2": "far-previous",
        "-1": "previous",
        "0": "active",
        "1": "next",
        "2": "far-next",
    };
    let activeIndex = 0;

    const updateCarousel = () => {
        cards.forEach((card, index) => {
            const relativeIndex = (index - activeIndex + cards.length) % cards.length;
            const offset = relativeIndex > Math.floor(cards.length / 2)
                ? relativeIndex - cards.length
                : relativeIndex;
            const isActive = index === activeIndex;

            card.dataset.position = positions[offset];
            card.setAttribute("aria-pressed", String(isActive));
            card.disabled = !isActive;
        });

        status.textContent = `Project ${activeIndex + 1} of ${cards.length}`;
    };

    previousButton.addEventListener("click", () => {
        activeIndex = (activeIndex - 1 + cards.length) % cards.length;
        updateCarousel();
    });

    nextButton.addEventListener("click", () => {
        activeIndex = (activeIndex + 1) % cards.length;
        updateCarousel();
    });

    cards.forEach((card, index) => {
        card.addEventListener("click", () => {
            activeIndex = index;
            updateCarousel();
        });
    });

    updateCarousel();
}

if (headerText) {
    
    const message = Array.from("Olivia D. Sabido");
    const typeDelay = 100;
    const repeatDelay = 10_000;

    const typeMessage = () => {
        headerText.textContent = "";
        let characterIndex = 0;

        const typeNextCharacter = () => {
            headerText.textContent += message[characterIndex];
            characterIndex += 1;

            if (characterIndex < message.length) {
                window.setTimeout(typeNextCharacter, typeDelay);
            } else {
                window.setTimeout(typeMessage, repeatDelay);
            }
        };

        typeNextCharacter();
    };

    if (prefersReducedMotion) {
        headerText.textContent = message.join("");
    } else {
        typeMessage();
    }
}

const parallaxBackground = document.querySelector(".parallax-background");
const parallaxStarFields = document.querySelectorAll(".parallax-star-field");

if (parallaxBackground) {
    let updateScheduled = false;

    const updateParallax = () => {
        updateScheduled = false;

        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0
            ? Math.max(0, Math.min(window.scrollY / maxScroll, 1))
            : 0;
        parallaxBackground.style.setProperty("--parallax-y", `${-50 * progress}px`);
        parallaxBackground.style.setProperty("--parallax-blur", `${3 * progress}px`);
        parallaxBackground.style.setProperty("--parallax-brightness", `${1 - 0.2 * progress}`);

        if (!prefersReducedMotion) {
            parallaxStarFields.forEach((starField) => {
                starField.style.setProperty("--star-parallax-y", `${window.scrollY * 0.18}px`);
            });
        }
    };

    const scheduleParallaxUpdate = () => {
        if (!updateScheduled) {
            updateScheduled = true;
            window.requestAnimationFrame(updateParallax);
        }
    };

    window.addEventListener("scroll", scheduleParallaxUpdate, { passive: true });
    window.addEventListener("resize", scheduleParallaxUpdate);
    window.addEventListener("load", scheduleParallaxUpdate, { once: true });
    updateParallax();
}

if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    let lastSparkleTime = 0;
    let lastSparkleX = 0;
    let lastSparkleY = 0;

    window.addEventListener("pointermove", (event) => {
        const now = performance.now();
        if (now - lastSparkleTime < 55) {
            return;
        }
        const deltaX = event.clientX - lastSparkleX;
        const deltaY = event.clientY - lastSparkleY;
        if (Math.sqrt(deltaX * deltaX + deltaY * deltaY) < 6) {
            return;
        }
        lastSparkleTime = now;
        lastSparkleX = event.clientX;
        lastSparkleY = event.clientY;

        const colors = ["#fffbd8", "#fff4a3", "#d9d8ff", "#a9c8ff", "#f2d5ff"];
        const sparkle = document.createElement("div");
        sparkle.className = "mouse-sparkle";
        sparkle.textContent = "✦";
        sparkle.style.left = `${event.clientX + Math.random() * 24 - 12}px`;
        sparkle.style.top = `${event.clientY + Math.random() * 24 - 12}px`;
        sparkle.style.fontSize = `${16 + Math.random() * 14}px`;
        sparkle.style.color = colors[Math.floor(Math.random() * colors.length)];
        document.body.appendChild(sparkle);

        window.setTimeout(() => sparkle.remove(), 1700);
    }, { passive: true });
}
