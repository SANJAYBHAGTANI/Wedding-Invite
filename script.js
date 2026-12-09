document.addEventListener("DOMContentLoaded", () => {
    const openBtn = document.getElementById("button");
    const landingPage = document.getElementById("landingPage");
    const openInvite = document.getElementById("openInvite");
    const inviteCardScreen = document.getElementById("inviteCardScreen");
    const programSummary = document.getElementById("ProgramSummary");
    const programsContainer = document.querySelector(".programs-container");
    const programsBgVideo = document.querySelector(".programs-bg video");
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

    const MAX_T = 4;
    let targetT = 0;
    let currentT = 0;
    let touchLastY = null;
    let memoriesActive = false;
    let tailStageActive = false;
    let bgMusicWasPlayingBeforeVideo = false;
    let exitTailCooldown = 0;

    let prevProgramActive = null;
    let prevReelStateKey = "";
    let prevTailStageActive = null;

    function syncMusicIcon() {
        if (!musicBtn || !bgMusic) return;
        musicBtn.src = bgMusic.paused ? pausedIcon : playingIcon;
    }

    function playVideoSafe(videoEl, preferUnmuted = false) {
        if (!videoEl) return;
        videoEl.muted = !preferUnmuted;
        const p = videoEl.play();
        if (p && typeof p.catch === "function") {
            p.catch(() => {
                videoEl.muted = true;
                const pMuted = videoEl.play();
                if (pMuted && typeof pMuted.catch === "function") {
                    pMuted.catch(() => {});
                }
            });
        }
    }

    function pauseVideoSafe(videoEl) {
        if (videoEl && !videoEl.paused) {
            videoEl.pause();
        }
    }

    function syncVideoAndMusic(videoActive, activeVideoEl, otherVideoEl, preferUnmuted = true) {
        if (videoActive) {
            if (bgMusic && !bgMusic.paused) {
                bgMusicWasPlayingBeforeVideo = true;
                bgMusic.pause();
                syncMusicIcon();
            }
            pauseVideoSafe(otherVideoEl);
            if (activeVideoEl && activeVideoEl.paused) {
                playVideoSafe(activeVideoEl, preferUnmuted);
            }
        } else {
            pauseVideoSafe(activeVideoEl);
            if (!memoriesActive && !tailStageActive && bgMusicWasPlayingBeforeVideo && bgMusic) {
                const p = bgMusic.play();
                if (p && typeof p.catch === "function") p.catch(() => {});
                syncMusicIcon();
                bgMusicWasPlayingBeforeVideo = false;
            }
        }
    }

    function syncReelStage(prewarm, active) {
        if (!memoriesSection) return;
        memoriesSection.classList.toggle("is-interactive", active);

        if (active !== memoriesActive) {
            memoriesActive = active;
            syncVideoAndMusic(active, memoriesBgVideo, countdownBgVideo, true);
            return;
        }

        if (!active && memoriesBgVideo && !tailStageActive) {
            if (prewarm) {
                if (memoriesBgVideo.paused) {
                    playVideoSafe(memoriesBgVideo, false);
                }
            } else {
                pauseVideoSafe(memoriesBgVideo);
            }
        }
    }

    function syncProgramVideo(active) {
        if (!programsBgVideo) return;
        if (active) {
            if (programsBgVideo.paused) {
                playVideoSafe(programsBgVideo, false);
            }
        } else {
            pauseVideoSafe(programsBgVideo);
        }
    }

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
            exitTailCooldown = Date.now() + 450;
        }
        window.scrollTo({ top: 0, behavior: "instant" });

        syncVideoAndMusic(isNowActive, countdownBgVideo, memoriesBgVideo, true);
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
                const p = bgMusic.play();
                if (p && typeof p.catch === "function") p.catch(() => {});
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
                const p = bgMusic.play();
                if (p && typeof p.catch === "function") p.catch(() => {});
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
        currentT += (targetT - currentT) * 0.14;
        if (Math.abs(targetT - currentT) < 0.0008) {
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
            programSummary.classList.toggle("is-interactive", currentT >= 1.5 && currentT < 2.35);
        }

        const programActive = currentT >= 1.35 && currentT < 2.35;
        const canEnterTail = Date.now() > exitTailCooldown;
        const prewarmReel = currentT >= 1.95 && currentT < 3.25;
        const showMemories = currentT >= 2.25 && currentT < 3.25;
        const showTailStack = canEnterTail && currentT >= 3.25;

        if (programActive !== prevProgramActive) {
            prevProgramActive = programActive;
            syncProgramVideo(programActive);
        }

        const reelStateKey = `${prewarmReel}-${showMemories}`;
        if (reelStateKey !== prevReelStateKey) {
            prevReelStateKey = reelStateKey;
            syncReelStage(prewarmReel, showMemories);
        }

        if (showTailStack !== prevTailStageActive) {
            prevTailStageActive = showTailStack;
            syncTailStack(showTailStack);
        }

        requestAnimationFrame(animateProgress);
    }

    requestAnimationFrame(animateProgress);

    window.addEventListener("wheel", (e) => {
        if (landingPage && !landingPage.classList.contains("closing")) return;

        if (tailStageActive) {
            const atTop = window.scrollY <= 4;
            if (atTop && e.deltaY < 0) {
                targetT = 3.15;
                currentT = 3.15;
                prevTailStageActive = false;
                prevReelStateKey = "true-true";
                syncTailStack(false);
                syncReelStage(true, true);
                return;
            }
            return;
        }

        if (currentT > 1.75 && currentT < 2.25 && programsContainer) {
            const atTop = programsContainer.scrollTop <= 0;
            const atBottom =
                programsContainer.scrollTop + programsContainer.clientHeight >=
                programsContainer.scrollHeight - 2;

            if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
                return;
            }
        }

        const delta = e.deltaY / 650;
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
            const atTop = window.scrollY <= 6;
            if (atTop && diffY < -4) {
                targetT = 3.15;
                currentT = 3.15;
                prevTailStageActive = false;
                prevReelStateKey = "true-true";
                syncTailStack(false);
                syncReelStage(true, true);
                return;
            }
            return;
        }

        if (currentT > 1.75 && currentT < 2.25 && programsContainer) {
            const atTop = programsContainer.scrollTop <= 0;
            const atBottom =
                programsContainer.scrollTop + programsContainer.clientHeight >=
                programsContainer.scrollHeight - 2;

            if ((diffY > 0 && !atBottom) || (diffY < 0 && !atTop)) {
                return;
            }
        }

        targetT = Math.min(Math.max(targetT + diffY / 185, 0), MAX_T);
    }, { passive: true });

    window.addEventListener("touchend", () => {
        touchLastY = null;
    }, { passive: true });

    window.addEventListener("pointerdown", () => {
        if (memoriesActive && memoriesBgVideo && memoriesBgVideo.muted) {
            playVideoSafe(memoriesBgVideo, true);
        }
        if (tailStageActive && countdownBgVideo && countdownBgVideo.muted) {
            playVideoSafe(countdownBgVideo, true);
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
            exitTailCooldown = 0;
            prevProgramActive = null;
            prevReelStateKey = "";
            prevTailStageActive = null;

            const rootStyle = document.documentElement.style;
            rootStyle.setProperty("--t", "0");
            rootStyle.setProperty("--p1", "0");
            rootStyle.setProperty("--p2", "0");
            rootStyle.setProperty("--p3", "0");
            rootStyle.setProperty("--p4", "0");

            syncReelStage(false, false);
            syncProgramVideo(false);
            syncTailStack(false);
            bgMusicWasPlayingBeforeVideo = false;
            window.scrollTo({ top: 0, behavior: "instant" });
            if (programsContainer) programsContainer.scrollTop = 0;
            if (programSummary) programSummary.classList.remove("is-interactive");
            if (inviteCardScreen) inviteCardScreen.classList.remove("is-interactive");
            if (openInvite) openInvite.classList.remove("is-hidden-layer", "reveal");
            if (landingPage) landingPage.classList.remove("closing");
        });
    }
});