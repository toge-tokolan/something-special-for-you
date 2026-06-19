(() => {
  "use strict";

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // ---------- typing effect ----------
  const typingText = qs("#typingText");
  const typingPhrase = "Dear, Kak Tiara";
  let typingIndex = 0;

  function typeGreeting() {
    if (!typingText || typingIndex >= typingPhrase.length) return;
    typingText.textContent += typingPhrase[typingIndex];
    typingIndex += 1;
    window.setTimeout(typeGreeting, 110);
  }

  window.setTimeout(typeGreeting, 550);

  // ---------- decorative background stars ----------
  const backgroundStars = qs("#backgroundStars");

  function createBackgroundStars() {
    if (!backgroundStars) return;

    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 34; index += 1) {
      const star = document.createElement("span");
      star.className = "background-star";
      star.textContent = index % 4 === 0 ? "✦" : "·";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.fontSize = `${7 + Math.random() * 10}px`;
      star.style.animationDelay = `${Math.random() * 2.8}s`;
      star.style.animationDuration = `${2 + Math.random() * 2.5}s`;
      fragment.appendChild(star);
    }
    backgroundStars.appendChild(fragment);
  }

  createBackgroundStars();

  // ---------- scroll progress + lightweight parallax ----------
  const scrollProgress = qs("#scrollProgress");
  let scrollTicking = false;

  function updateScrollEffects() {
    const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = documentHeight > 0 ? (window.scrollY / documentHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    document.documentElement.style.setProperty(
      "--parallax-y",
      `${Math.min(80, window.scrollY * 0.035)}px`
    );

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollEffects);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateScrollEffects();

  // ---------- reveal-on-scroll animation ----------
  const revealItems = qsa(".reveal");
  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      )
    : null;

  revealItems.forEach((item) => {
    if (revealObserver) revealObserver.observe(item);
    else item.classList.add("is-visible");
  });

  // ---------- active navigation link ----------
  const navLinks = qsa(".nav-links a");
  const sectionMap = navLinks
    .map((link) => qs(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;

        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${visible.target.id}`
          );
        });
      },
      { threshold: [0.28, 0.5, 0.7] }
    );

    sectionMap.forEach((section) => navObserver.observe(section));
  }

  // ---------- local image preview for polaroids ----------
  qsa(".photo-input").forEach((input) => {
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file || !file.type.startsWith("image/")) return;

      const reader = new FileReader();
      reader.addEventListener("load", () => {
        const preview = input.closest(".polaroid")?.querySelector(".photo-preview");
        if (!preview) return;

        const image = document.createElement("img");
        image.src = String(reader.result);
        image.alt = "foto kenangan yang dipilih";
        preview.replaceChildren(image);
      });
      reader.readAsDataURL(file);
    });
  });

  // ---------- random supportive messages ----------
  const supportiveMessages = [
    "kamu sudah melakukan yang terbaik hari ini.",
    "jangan terlalu keras kepada dirimu sendiri, ya.",
    "istirahat sebentar bukan berarti menyerah.",
    "semoga hari esok memperlakukanmu dengan lebih lembut.",
    "seseorang di sini percaya kamu bisa melewati semuanya.",
    "jangan lupa makan dan menjaga dirimu.",
    "semoga ada banyak hal baik yang datang kepadamu.",
    "kamu lebih hebat daripada yang kamu pikirkan."
  ];

  const messageButton = qs("#messageButton");
  const messageDisplay = qs("#messageDisplay");
  const messageParticles = qs("#messageParticles");
  let previousMessageIndex = -1;

  function chooseMessageIndex() {
    if (supportiveMessages.length <= 1) return 0;

    let nextIndex = previousMessageIndex;
    while (nextIndex === previousMessageIndex) {
      nextIndex = Math.floor(Math.random() * supportiveMessages.length);
    }
    previousMessageIndex = nextIndex;
    return nextIndex;
  }

  function burstParticles(container, amount, originX = 50, originY = 58) {
    if (!container) return;

    for (let index = 0; index < amount; index += 1) {
      const particle = document.createElement("span");
      particle.className = container.id === "gameParticles"
        ? "game-particle"
        : container.id === "endingStars"
          ? "ending-star"
          : "message-particle";

      particle.textContent = index % 3 === 0 ? "☁" : index % 2 === 0 ? "✦" : "·";
      particle.style.left = `${originX + (Math.random() - 0.5) * 8}%`;
      particle.style.top = `${originY + (Math.random() - 0.5) * 8}%`;
      particle.style.fontSize = `${8 + Math.random() * 13}px`;
      particle.style.setProperty("--x", `${(Math.random() - 0.5) * 180}px`);
      particle.style.setProperty("--y", `${-30 - Math.random() * 150}px`);
      container.appendChild(particle);

      window.setTimeout(() => particle.remove(), 1400);
    }
  }

  messageButton?.addEventListener("click", () => {
    if (!messageDisplay) return;

    messageDisplay.classList.remove("is-changing");
    void messageDisplay.offsetWidth;
    messageDisplay.textContent = supportiveMessages[chooseMessageIndex()];
    messageDisplay.classList.add("is-changing");
    burstParticles(messageParticles, 16);
  });

  // ---------- background music ----------
  // ganti file musik di index.html pada tag <audio id="bgMusic">
  const musicToggle = qs("#musicToggle");
  const musicLabel = qs(".music-label", musicToggle || document);
  const bgMusic = qs("#bgMusic");
  let musicEnabled = false;

  function updateMusicButtonState() {
    if (!musicToggle || !musicLabel) return;

    musicToggle.setAttribute("aria-pressed", String(musicEnabled));
    musicLabel.textContent = musicEnabled ? "music on" : "music off";
  }

  async function startMusic() {
    if (!bgMusic) return;

    try {
      if (bgMusic.readyState === 0) {
        bgMusic.load();
      }

      await bgMusic.play();
      musicEnabled = true;
      updateMusicButtonState();
    } catch (error) {
      musicEnabled = false;
      updateMusicButtonState();
      console.warn("Music playback failed:", error);
    }
  }

  function stopMusic() {
    if (!bgMusic) return;

    bgMusic.pause();
    bgMusic.currentTime = 0;
    musicEnabled = false;
    updateMusicButtonState();
  }

  musicToggle?.addEventListener("click", async () => {
    if (musicEnabled) {
      stopMusic();
      return;
    }

    await startMusic();
  });

  // ---------- catch the stars game ----------
  const gameArea = qs("#gameArea");
  const gameIntro = qs("#gameIntro");
  const gameResult = qs("#gameResult");
  const catchStar = qs("#catchStar");
  const startGameButton = qs("#startGameButton");
  const restartGameButton = qs("#restartGameButton");
  const scoreValue = qs("#scoreValue");
  const timeValue = qs("#timeValue");
  const finalScore = qs("#finalScore");
  const resultMessage = qs("#resultMessage");
  const gameParticles = qs("#gameParticles");

  let score = 0;
  let timeLeft = 20;
  let gameInterval = null;
  let isGameRunning = false;

  function updateGameStats() {
    if (scoreValue) scoreValue.textContent = String(score);
    if (timeValue) timeValue.textContent = String(timeLeft);
  }

  function placeStar() {
    if (!gameArea || !catchStar || !isGameRunning) return;

    const padding = 18;
    const starSize = catchStar.offsetWidth || 58;
    const maxX = Math.max(padding, gameArea.clientWidth - starSize - padding);
    const maxY = Math.max(padding, gameArea.clientHeight - starSize - padding);

    const x = padding + Math.random() * Math.max(0, maxX - padding);
    const y = padding + Math.random() * Math.max(0, maxY - padding);

    catchStar.style.left = `${x}px`;
    catchStar.style.top = `${y}px`;
  }

  function resultText(value) {
    if (value <= 5) {
      return "nggak apa-apa, mungkin bintangnya masih malu bertemu denganmu.";
    }
    if (value <= 12) {
      return "kamu berhasil menangkap cukup banyak kebahagiaan kecil.";
    }
    return "sepertinya bintang-bintang juga senang bertemu denganmu.";
  }

  function endGame() {
    isGameRunning = false;
    window.clearInterval(gameInterval);
    gameInterval = null;

    if (catchStar) catchStar.hidden = true;
    if (finalScore) finalScore.textContent = String(score);
    if (resultMessage) resultMessage.textContent = resultText(score);
    if (gameResult) gameResult.hidden = false;
  }

  function startGame() {
    score = 0;
    timeLeft = 20;
    isGameRunning = true;
    updateGameStats();

    if (gameIntro) gameIntro.hidden = true;
    if (gameResult) gameResult.hidden = true;
    if (catchStar) catchStar.hidden = false;

    window.requestAnimationFrame(placeStar);

    window.clearInterval(gameInterval);
    gameInterval = window.setInterval(() => {
      timeLeft -= 1;
      updateGameStats();

      if (timeLeft <= 0) endGame();
    }, 1000);
  }

  function catchCurrentStar(event) {
    event.preventDefault();
    if (!isGameRunning || !gameArea || !catchStar) return;

    score += 1;
    updateGameStats();

    const areaRect = gameArea.getBoundingClientRect();
    const starRect = catchStar.getBoundingClientRect();
    const originX = ((starRect.left + starRect.width / 2 - areaRect.left) / areaRect.width) * 100;
    const originY = ((starRect.top + starRect.height / 2 - areaRect.top) / areaRect.height) * 100;

    burstParticles(gameParticles, 10, originX, originY);
    placeStar();
  }

  startGameButton?.addEventListener("click", startGame);
  restartGameButton?.addEventListener("click", startGame);
  catchStar?.addEventListener("pointerdown", catchCurrentStar);

  window.addEventListener("resize", () => {
    if (isGameRunning) placeStar();
  });

  // ---------- ending interaction ----------
  const endingButton = qs("#endingButton");
  const endingMessage = qs("#endingMessage");
  const endingStars = qs("#endingStars");

  function createEndingSky() {
    if (!endingStars) return;

    for (let index = 0; index < 70; index += 1) {
      window.setTimeout(() => {
        const star = document.createElement("span");
        star.className = "ending-star";
        star.textContent = index % 5 === 0 ? "✦" : "·";
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${18 + Math.random() * 75}%`;
        star.style.fontSize = `${7 + Math.random() * 16}px`;
        star.style.setProperty("--x", `${(Math.random() - 0.5) * 50}px`);
        star.style.setProperty("--y", `${-25 - Math.random() * 95}px`);
        endingStars.appendChild(star);
        window.setTimeout(() => star.remove(), 1500);
      }, index * 24);
    }
  }

  endingButton?.addEventListener("click", () => {
    if (endingMessage) {
      endingMessage.classList.remove("show");
      void endingMessage.offsetWidth;
      endingMessage.textContent = "i hope this little page made you smile.";
      endingMessage.classList.add("show");
    }
    createEndingSky();
  });

  // make keyboard interaction on polaroid labels feel natural
  qsa(".polaroid").forEach((polaroid) => {
    polaroid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (document.activeElement?.isContentEditable) return;
      event.preventDefault();
      qs(".photo-input", polaroid)?.click();
    });
  });
})();
