document.addEventListener("DOMContentLoaded", () => {
    const openBtn = document.getElementById("button");
    const landingPage = document.getElementById("landingPage");
    const openInvite = document.getElementById("openInvite");
    const inviteCardScreen = document.getElementById("inviteCardScreen");
    const programSummary = document.getElementById("ProgramSummary");
    const programsContainer = document.querySelector(".programs-container");
    const memoriesSection = document.getElementById("memoriesSection");
    const memoriesBgVideo = document.getElementById("memoriesBgVideo");
    const countdownSection = document.getElementById("CountdownSection");
    const countdownBgVideo = document.getElementById("countdownBgVideo");
    const endPageScreen = document.getElementById("endPageScreen");
    const scrollToCard = document.getElementById("scrollToCard");
    const bgMusic = document.getElementById("bgMusic");
    const musicBtn = document.getElementById("musicBtn");
    const topLogo = document.getElementById("topLogo") || document.querySelector(".top-logo");

    const cdDays = document.getElementById("cdDays");
    const cdHours = document.getElementById("cdHours");
    const cdMinutes = document.getElementById("cdMinutes");
    const cdSeconds = document.getElementById("cdSeconds");

    const WEDDING_TARGET_DATE = new Date("2027-02-23T00:00:00+05:30").getTime();

    const playingIcon = "output-onlinegiftools.gif";
    const pausedIcon = "muteIcon.gif";

    // 0: OpenInvite, 1: inviteCardScreen, 2: ProgramSummary, 3: memories, 4+: Countdown + EndPage linked scroll
    const MAX_T = 4;
    let targetT = 0;
    let currentT = 0;
    let touchLastY = null;
    let memoriesActive = false;
    let tailStageActive = false;
    let bgMusicWasPlayingBeforeVideo = false;

    function syncMusicIcon() {
        if (!musicBtn || !bgMusic) return;
        musicBtn.src = bgMusic.paused ? pausedIcon : playingIcon;
    }

    async function playUnmutedVideo(videoEl) {
        if (!videoEl) return;
        try {
            videoEl.muted = false;
            await videoEl.play();
        } catch (_) {
            videoEl.muted = true;
            await videoEl.play().catch(() => {});
        }
    }

    function syncVideoAndMusic(videoActive, activeVideoEl, otherVideoEl) {
        if (videoActive) {
            if (bgMusic && !bgMusic.paused) {
                bgMusicWasPlayingBeforeVideo = true;
                bgMusic.pause();
                syncMusicIcon();
            }
            if (otherVideoEl) {
                otherVideoEl.pause();
            }
            playUnmutedVideo(activeVideoEl);
        } else {
            if (activeVideoEl) {
                activeVideoEl.pause();
            }
            if (!memoriesActive && !tailStageActive && bgMusicWasPlayingBeforeVideo && bgMusic) {
                bgMusic.play().catch(() => {});
                syncMusicIcon();
                bgMusicWasPlayingBeforeVideo = false;
            }
        }
    }

    function syncMemoriesPanel(isNowActive) {
        if (!memoriesSection || isNowActive === memoriesActive) return;
        memoriesActive = isNowActive;
        memoriesSection.classList.toggle("is-interactive", isNowActive);
        syncVideoAndMusic(isNowActive, memoriesBgVideo, countdownBgVideo);
    }

    // Countdown + EndPage ko ek saath connected rakhta hai taaki scroll beech mein na toote
    function syncTailStack(isNowActive) {
        if (isNowActive === tailStageActive) return;
        tailStageActive = isNowActive;

        if (countdownSection) {
            countdownSection.classList.toggle("is-interactive", isNowActive);
            countdownSection.classList.toggle("show-countdown", isNowActive);
        }
        if (endPageScreen) {
            endPageScreen.classList.toggle("is-active", isNowActive);
        }

        document.documentElement.classList.toggle("end-page-open", isNowActive);
        document.body.classList.toggle("end-page-open", isNowActive);

        if (!isNowActive) {
            window.scrollTo(0, 0);
        }

        syncVideoAndMusic(isNowActive, countdownBgVideo, memoriesBgVideo);
    }

    function updateCountdown() {
        if (!cdDays || !cdHours || !cdMinutes || !cdSeconds) return;

        const diff = Math.max(0, WEDDING_TARGET_DATE - Date.now());
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        cdDays.textContent = String(days).padStart(2, "0");
        cdHours.textContent = String(hours).padStart(2, "0");
        cdMinutes.textContent = String(minutes).padStart(2, "0");
        cdSeconds.textContent = String(seconds).padStart(2, "0");
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    if (openBtn && landingPage && openInvite) {
        openBtn.addEventListener("click", () => {
            if (bgMusic) {
                bgMusic.play().catch(() => {});
                syncMusicIcon();
            }
            landingPage.classList.add("closing");
            openInvite.classList.add("reveal");
        });
    }

    if (musicBtn && bgMusic) {
        musicBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            bgMusicWasPlayingBeforeVideo = false;
            if (bgMusic.paused) {
                bgMusic.play().catch(() => {});
            } else {
                bgMusic.pause();
            }
            syncMusicIcon();
        });
        bgMusic.addEventListener("play", syncMusicIcon);
        bgMusic.addEventListener("pause", syncMusicIcon);
        syncMusicIcon();
    }

    function animateProgress() {
        currentT += (targetT - currentT) * 0.095;
        if (Math.abs(targetT - currentT) < 0.0005) {
            currentT = targetT;
        }

        const p1 = Math.min(Math.max(currentT, 0), 1);
        const p2 = Math.min(Math.max(currentT - 1, 0), 1);
        const p3 = Math.min(Math.max(currentT - 2, 0), 1);
        const p4 = Math.min(Math.max(currentT - 3, 0), 1);

        const rootStyle = document.documentElement.style;
        rootStyle.setProperty("--t", currentT.toFixed(4));
        rootStyle.setProperty("--p1", p1.toFixed(4));
        rootStyle.setProperty("--p2", p2.toFixed(4));
        rootStyle.setProperty("--p3", p3.toFixed(4));
        rootStyle.setProperty("--p4", p4.toFixed(4));

        if (openInvite) {
            openInvite.classList.toggle("is-hidden-layer", currentT > 0.75);
        }
        if (inviteCardScreen) {
            inviteCardScreen.classList.toggle("is-interactive", currentT > 0.45 && currentT < 1.55);
        }
        if (programSummary) {
            programSummary.classList.toggle("is-interactive", currentT >= 1.55 && currentT < 2.35);
        }

        const showMemories = currentT >= 2.25 && currentT < 3.25;
        const showTailStack = currentT >= 3.25;

        syncMemoriesPanel(showMemories);
        syncTailStack(showTailStack);

        requestAnimationFrame(animateProgress);
    }
    requestAnimationFrame(animateProgress);

    window.addEventListener("wheel", (e) => {
        if (landingPage && !landingPage.classList.contains("closing")) return;

        // Jab Countdown + EndPage stacked scroll mein hon tab normal scroll chalne dein;
        // sirf bilkul top par upar scroll karne par memories stage par wapas aayein
        if (tailStageActive) {
            const atTop = window.scrollY <= 2;
            if (!(atTop && e.deltaY < 0)) {
                return;
            }
        }

        if (currentT > 1.85 && currentT < 2.25 && programsContainer) {
            const atTop = programsContainer.scrollTop <= 0;
            const atBottom =
                programsContainer.scrollTop + programsContainer.clientHeight >=
                programsContainer.scrollHeight - 2;

            if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
                return;
            }
        }

        const delta = e.deltaY / 850;
        targetT = Math.min(Math.max(targetT + delta, 0), MAX_T);
    }, { passive: true });

    window.addEventListener("touchstart", (e) => {
        if (e.touches.length > 0) {
            touchLastY = e.touches[0].clientY;
        }
    }, { passive: true });

    window.addEventListener("touchmove", (e) => {
        if (landingPage && !landingPage.classList.contains("closing")) return;
        if (touchLastY === null || e.touches.length === 0) return;

        const currentY = e.touches[0].clientY;
        const diffY = touchLastY - currentY;
        touchLastY = currentY;

        if (tailStageActive) {
            const atTop = window.scrollY <= 2;
            if (!(atTop && diffY < 0)) {
                return;
            }
        }

        if (currentT > 1.85 && currentT < 2.25 && programsContainer) {
            const atTop = programsContainer.scrollTop <= 0;
            const atBottom =
                programsContainer.scrollTop + programsContainer.clientHeight >=
                programsContainer.scrollHeight - 2;

            if ((diffY > 0 && !atBottom) || (diffY < 0 && !atTop)) {
                return;
            }
        }

        targetT = Math.min(Math.max(targetT + diffY / 290, 0), MAX_T);
    }, { passive: true });

    window.addEventListener("touchend", () => {
        touchLastY = null;
    }, { passive: true });

    window.addEventListener("pointerdown", () => {
        if (memoriesActive && memoriesBgVideo && memoriesBgVideo.muted) {
            playUnmutedVideo(memoriesBgVideo);
        }
        if (tailStageActive && countdownBgVideo && countdownBgVideo.muted) {
            playUnmutedVideo(countdownBgVideo);
        }
    }, { passive: true });

    if (scrollToCard) {
        scrollToCard.addEventListener("click", () => {
            targetT = 1;
        });
    }

    if (topLogo) {
        topLogo.addEventListener("click", () => {
            targetT = 0;
            currentT = 0;
            const rootStyle = document.documentElement.style;
            rootStyle.setProperty("--t", "0");
            rootStyle.setProperty("--p1", "0");
            rootStyle.setProperty("--p2", "0");
            rootStyle.setProperty("--p3", "0");
            rootStyle.setProperty("--p4", "0");

            syncMemoriesPanel(false);
            syncTailStack(false);
            bgMusicWasPlayingBeforeVideo = false;
            window.scrollTo(0, 0);
            if (programsContainer) programsContainer.scrollTop = 0;
            if (programSummary) programSummary.classList.remove("is-interactive");
            if (inviteCardScreen) inviteCardScreen.classList.remove("is-interactive");
            if (openInvite) openInvite.classList.remove("is-hidden-layer", "reveal");
            if (landingPage) landingPage.classList.remove("closing");
        });
    }
});