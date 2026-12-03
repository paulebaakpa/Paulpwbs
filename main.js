document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. MOBILE NAVIGATION
     ======================================================================== */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");

  const setMenuOpen = (isOpen) => {
    if (!hamburger || !navLinks) return;
    navLinks.classList.toggle("show", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
    hamburger.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    hamburger.textContent = isOpen ? "✕" : "☰";
  };

  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      const isOpen = !navLinks.classList.contains("show");
      setMenuOpen(isOpen);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!navLinks.classList.contains("show")) return;
      if (event.target.closest(".nav")) return;
      setMenuOpen(false);
    });
  }

  /* ========================================================================
     2. DARK MODE WITH LOCALSTORAGE & SYSTEM PREFERENCE
     ======================================================================== */
  const darkModeToggle = document.getElementById("darkModeToggle");

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark", isDark);
    if (darkModeToggle) {
      darkModeToggle.textContent = isDark ? "☀️" : "🌙";
      darkModeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  };

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }

  darkModeToggle?.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem("theme", nextTheme);
    applyTheme(nextTheme);
  });

  /* ========================================================================
     3. SCROLL REVEAL & STAT COUNTERS
     ======================================================================== */
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("active"));
  } else if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  const counters = document.querySelectorAll(".counter[data-target]");

  const animateCounter = (el) => {
    const target = Number(el.dataset.target);
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = `${target}+`;
      return;
    }

    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.floor(progress * target));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}+`;
      }
    };

    requestAnimationFrame(step);
  };

  if (counters.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((counter) => counterObserver.observe(counter));
    }
  }

  /* ========================================================================
     4. SCROLL PROGRESS, ACTIVE SECTION LINKS & BACK TO TOP
     ======================================================================== */
  const backToTop = document.getElementById("backToTop");
  const progressBar = document.getElementById("scrollProgress");
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const handleScroll = () => {
    const scrollY = window.scrollY;

    if (backToTop) {
      backToTop.classList.toggle("show", scrollY > 400);
    }

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(100, Math.max(0, (scrollY / scrollable) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }

    if (sections.length > 0 && navAnchors.length > 0) {
      let currentId = "";
      sections.forEach((sec) => {
        if (scrollY >= sec.offsetTop - 140) {
          currentId = sec.getAttribute("id");
        }
      });

      navAnchors.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
      });
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ========================================================================
     5. PROJECT FILTERING & LIVE SEARCH
     ======================================================================== */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const searchInput = document.getElementById("projectSearch");
  const projectCards = document.querySelectorAll(".project-card");
  const filterCount = document.getElementById("projectCount");

  if (projectCards.length > 0 && (filterButtons.length > 0 || searchInput)) {
    let activeFilter = "all";

    const updateProjectCards = () => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visibleCount = 0;

      projectCards.forEach((card) => {
        const cardText = card.textContent.toLowerCase();
        const cardTags = Array.from(card.querySelectorAll(".tag")).map((t) =>
          t.textContent.trim().toLowerCase()
        );

        const matchesFilter = activeFilter === "all" || cardTags.includes(activeFilter);
        const matchesQuery = !query || cardText.includes(query);
        const show = matchesFilter && matchesQuery;

        card.style.display = show ? "" : "none";
        if (show) visibleCount += 1;
      });

      if (filterCount) {
        filterCount.textContent = `Showing ${visibleCount} of ${projectCards.length} projects`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter.toLowerCase();
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        updateProjectCards();
      });
    });

    searchInput?.addEventListener("input", updateProjectCards);
    updateProjectCards();
  }

  /* ========================================================================
     6. CLIPBOARD COPY & CONTACT FORM (DRAFT + FORMSPREE SUBMIT)
     ======================================================================== */
  document.querySelectorAll("[data-copy]").forEach((el) => {
    el.addEventListener("click", async () => {
      const textToCopy = el.dataset.copy;
      if (!textToCopy || !navigator.clipboard) return;
      try {
        await navigator.clipboard.writeText(textToCopy);
        const prev = el.textContent;
        el.textContent = "Copied!";
        setTimeout(() => {
          el.textContent = prev;
        }, 1600);
      } catch (_) {
        // Ignore clipboard permission errors in restricted contexts
      }
    });
  });

  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : "Send Message";
    const draftKey = "paul-eba-contact-draft";
    const fields = contactForm.querySelectorAll("input[name], textarea[name]");

    try {
      const savedDraft = JSON.parse(sessionStorage.getItem(draftKey) || "{}");
      fields.forEach((field) => {
        if (field.name.startsWith("_")) return;
        if (savedDraft[field.name]) field.value = savedDraft[field.name];
      });
    } catch (_) {
      // Ignore storage errors
    }

    contactForm.addEventListener("input", () => {
      const draft = {};
      fields.forEach((field) => {
        if (!field.name.startsWith("_")) draft[field.name] = field.value;
      });
      sessionStorage.setItem(draftKey, JSON.stringify(draft));
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        formStatus.textContent = "Please fill in your name, a valid email address, and your message.";
        contactForm.reportValidity();
        return;
      }

      const endpoint = contactForm.getAttribute("action");
      const nameInput = contactForm.querySelector("#name");
      const sender = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "there";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }
      formStatus.textContent = "";

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" }
        });

        if (response.ok) {
          formStatus.textContent = `Thanks, ${sender}! Your project inquiry has been sent.`;
          contactForm.reset();
          sessionStorage.removeItem(draftKey);
        } else {
          const data = await response.json().catch(() => ({}));
          formStatus.textContent =
            data.errors && data.errors.length > 0
              ? data.errors.map((err) => err.message).join(", ")
              : "Something went wrong sending your message. Please try again.";
        }
      } catch (_) {
        formStatus.textContent = "Network error—please check your connection and try again.";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  }
});

/* ========================================================================
     7. PRINCIPLE CARDS ACCORDION (about.html)
     ======================================================================== */
  const principleCards = document.querySelectorAll(".principle-card");
  if (principleCards.length > 0) {
    principleCards.forEach((card) => {
      card.addEventListener("toggle", () => {
        if (!card.open) return;
        principleCards.forEach((other) => {
          if (other !== card) other.open = false;
        });
      });
    });
  }