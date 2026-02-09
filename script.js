// Simple "PowerPoint-style" slide controller with animated effects

const slides = Array.from(document.querySelectorAll(".slide"));
const dots = Array.from(document.querySelectorAll(".dot"));
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const circleOverlay = document.querySelector(".circle-transition");

let currentIndex = 0;
let isTransitioning = false;

function performSlideSwap(newIndex, direction) {
  const currentSlide = slides[currentIndex];
  const nextSlide = slides[newIndex];

  currentSlide.classList.remove("active");
  currentSlide.classList.add(direction === 1 ? "exit-left" : "exit-right");
  nextSlide.classList.remove("exit-left", "exit-right");

  // force reflow to ensure animation runs
  void nextSlide.offsetWidth;
  nextSlide.classList.add("active");

  dots[currentIndex].classList.remove("active");
  dots[newIndex].classList.add("active");

  currentIndex = newIndex;

  // restart per-slide animations if needed
  if (currentIndex === 0) {
    startWelcomeAnimation();
  }
  if (currentIndex === 2) {
    restartAvatarAnimation();
  }
}

function setActiveSlide(newIndex, direction = 1) {
  if (isTransitioning || newIndex === currentIndex) return;
  if (newIndex < 0 || newIndex >= slides.length) return;

  isTransitioning = true;

  // If we have the circle overlay, use it as the main transition
  if (circleOverlay) {
    circleOverlay.classList.remove("circle-transition--hidden", "circle-transition--fade");
    // Trigger reflow so the transition picks up
    void circleOverlay.offsetWidth;
    circleOverlay.classList.add("circle-transition--expand");

    // Swap slides shortly after the circle starts expanding
    setTimeout(() => {
      performSlideSwap(newIndex, direction);
    }, 260);

    const handleTransitionEnd = (event) => {
      if (event.propertyName !== "opacity") return;
      circleOverlay.classList.remove("circle-transition--expand", "circle-transition--fade");
      circleOverlay.classList.add("circle-transition--hidden");
      circleOverlay.removeEventListener("transitionend", handleTransitionEnd);
      isTransitioning = false;
    };

    // Start fading the circle back out
    setTimeout(() => {
      circleOverlay.classList.add("circle-transition--fade");
      circleOverlay.addEventListener("transitionend", handleTransitionEnd);
    }, 520);
  } else {
    // Fallback to original slide motion if overlay missing
    performSlideSwap(newIndex, direction);
    setTimeout(() => {
      const currentSlide = slides[currentIndex];
      currentSlide.classList.remove("exit-left", "exit-right");
      isTransitioning = false;
    }, 750);
  }
}

function nextSlide() {
  const nextIndex = (currentIndex + 1) % slides.length;
  setActiveSlide(nextIndex, 1);
}

function prevSlide() {
  const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
  setActiveSlide(prevIndex, -1);
}

nextBtn.addEventListener("click", nextSlide);
prevBtn.addEventListener("click", prevSlide);

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const target = parseInt(dot.dataset.target, 10) - 1;
    setActiveSlide(target, target > currentIndex ? 1 : -1);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    nextSlide();
  } else if (e.key === "ArrowLeft") {
    prevSlide();
  }
});

// Slide 1: A-Z letter counting then show "WELCOME TO OUR PRESENTATION"

const welcomeEl = document.getElementById("welcome-letters");
const finalWelcomeText = "WELCOME TO OUR PRESENTATION";

function startWelcomeAnimation() {
  if (!welcomeEl) return;

  welcomeEl.textContent = "";

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const iterationsPerLetter = 10; // how many random letters before locking
  let iteration = 0;

  const interval = setInterval(() => {
    let display = "";
    for (let i = 0; i < finalWelcomeText.length; i++) {
      const char = finalWelcomeText[i];

      if (char === " ") {
        display += " ";
        continue;
      }

      if (i < Math.floor(iteration / iterationsPerLetter)) {
        display += finalWelcomeText[i];
      } else {
        const randomIndex = Math.floor(Math.random() * alphabet.length);
        display += alphabet[randomIndex];
      }
    }

    welcomeEl.textContent = display;
    iteration++;

    const totalSteps = finalWelcomeText.replace(/ /g, "").length * iterationsPerLetter + 5;
    if (iteration > totalSteps) {
      clearInterval(interval);
      welcomeEl.textContent = finalWelcomeText;
    }
  }, 50);
}

// Slide 3: restart CSS-based avatar split animation when entering slide

function restartAvatarAnimation() {
  const orbit = document.querySelector(".avatar-orbit");
  const left = document.querySelector(".avatar-split--left");
  const right = document.querySelector(".avatar-split--right");

  if (!orbit || !left || !right) return;

  orbit.style.animation = "none";
  left.style.animation = "none";
  right.style.animation = "none";

  // force reflow
  void orbit.offsetWidth;

  orbit.style.animation = "";
  left.style.animation = "";
  right.style.animation = "";
}

window.addEventListener("load", () => {
  startWelcomeAnimation();
});

