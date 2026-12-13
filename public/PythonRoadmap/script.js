/* =====================================================
   Beginner → Builder  -  Main Script
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ===== NAVBAR SCROLL ===== */
  const navbar = document.getElementById("navbar");
  if (navbar) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 60) navbar.classList.add("scrolled");
      else navbar.classList.remove("scrolled");
    }, { passive: true });
  }

  const hamburger = document.getElementById("hamburger");
  const mobileNav = document.getElementById("mobileNav");
  function setMenu(open) {
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.classList.toggle("active", open);
    mobileNav.classList.toggle("active", open);
    mobileNav.inert = !open;
  }
  hamburger.addEventListener("click", () => setMenu(mobileNav.inert));
  mobileNav.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !mobileNav.inert) {
      setMenu(false);
      hamburger.focus();
    }
  });
  matchMedia("(min-width: 769px)").addEventListener("change", () => setMenu(false));

  /* ===== LAZY OPEN ACCORDION & PROGRESS TRACKER ===== */
  const STORAGE_KEY = "py_completed_days";
  const LAST_OPEN_KEY = "py_last_open";
  
  const progressFill = document.getElementById("progressFill");
  const progressCount = document.getElementById("progressCount");
  
  let completed = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    completed = new Set(saved);
  } catch {}

  function updateProgress() {
    const count = [...completed].filter(d => !isNaN(parseInt(d))).length;
    const pct = (count / 30) * 100;
    if (progressFill) progressFill.style.width = pct + "%";
    if (progressCount) progressCount.textContent = `${count} / 30 days`;
  }
  updateProgress();

  // Lazy load map
  const panelContents = {};
  document.querySelectorAll(".day-block").forEach(block => {
    const day = block.dataset.day;
    const panel = block.querySelector(".day-panel");
    if (panel) {
      panelContents[day] = panel.innerHTML;
      panel.innerHTML = "";
    }
    block.dataset.loaded = "false";

    // Set initial check marks
    const btn = block.querySelector(".day-check");
    if (btn && completed.has(day)) {
      btn.setAttribute("aria-pressed", "true");
      btn.textContent = "✓";
      btn.classList.add("checked");
    }
  });

  function openDay(dayNum) {
    const block = document.querySelector(`.day-block[data-day="${dayNum}"]`);
    if (!block) return;
    
    const panel = block.querySelector(".day-panel");
    const wasOpen = block.classList.contains("is-open");
    block.querySelector(".day-toggle").setAttribute("aria-expanded", String(!wasOpen));
    panel.inert = wasOpen;

    // Close all others
    document.querySelectorAll(".day-block.is-open").forEach(b => {
      if (b !== block) {
        b.classList.remove("is-open");
        b.querySelector(".day-toggle").setAttribute("aria-expanded", "false");
        b.querySelector(".day-panel").inert = true;
        const p = b.querySelector(".day-panel");
        p.style.maxHeight = "0px";
      }
    });

    if (!wasOpen) {
      if (block.dataset.loaded === "false") {
        panel.innerHTML = panelContents[dayNum];
        block.dataset.loaded = "true";
      }
      
      block.classList.add("is-open");
      
      // Calculate scroll height
      panel.style.maxHeight = "none";
      const height = panel.scrollHeight;
      panel.style.maxHeight = "0px";
      
      // Force reflow
      void panel.offsetHeight;
      
      panel.style.maxHeight = height + "px";
      localStorage.setItem(LAST_OPEN_KEY, dayNum);
    } else {
      block.classList.remove("is-open");
      panel.style.maxHeight = "0px";
      localStorage.removeItem(LAST_OPEN_KEY);
    }
  }

  const lastOpen = localStorage.getItem(LAST_OPEN_KEY);
  if (lastOpen) openDay(lastOpen);

  // Event Delegation for Accordion Toggles & Check Buttons
  document.getElementById("daysContainer")?.addEventListener("click", (e) => {
    // Check button click
    const checkBtn = e.target.closest(".day-check");
    if (checkBtn) {
      e.stopPropagation();
      const day = checkBtn.dataset.day;
      if (!day) return;

      if (completed.has(day)) {
        completed.delete(day);
        checkBtn.textContent = "○";
        checkBtn.classList.remove("checked");
      } else {
        completed.add(day);
        checkBtn.textContent = "✓";
        checkBtn.classList.add("checked");
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) triggerConfetti(checkBtn);
      }
      checkBtn.setAttribute("aria-pressed", String(completed.has(day)));
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
      updateProgress();
      return;
    }

    // Toggle click
    const toggle = e.target.closest(".day-toggle");
    if (toggle) {
      const block = toggle.closest(".day-block");
      openDay(block.dataset.day);
    }
  });

  function triggerConfetti(target) {
    const rect = target.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const el = document.createElement("div");
      el.style.cssText = `
        position:fixed;
        left:${rect.left + rect.width / 2}px;
        top:${rect.top + rect.height / 2}px;
        width:6px;height:6px;
        border-radius:50%;
        background:${["#3b82f6", "#22d3ee", "#34d399", "#f59e0b", "#a78bfa"][Math.floor(Math.random() * 5)]};
        pointer-events:none;
        z-index:9999;
        transition:all 0.8s cubic-bezier(0.25, 1, 0.5, 1);
      `;
      document.body.appendChild(el);

      requestAnimationFrame(() => {
        el.style.transform = `translate(${(Math.random() - 0.5) * 120}px, ${-40 - Math.random() * 80}px)`;
        el.style.opacity = "0";
      });

      setTimeout(() => el.remove(), 900);
    }
  }

  /* ===== COPY BUTTONS ===== */
  document.addEventListener("click", (e) => {
    if (!e.target.classList.contains("copy-btn")) return;

    const btn = e.target;
    const codeBlock = btn.closest(".code-block");
    const pre = codeBlock?.querySelector("pre");
    if (!pre) return;

    // Use innerText to strip HTML tags from highlighted spans
    const text = pre.innerText || pre.textContent;

    const showSuccess = () => {
      btn.textContent = "Copied ✓";
      btn.classList.add("copied");
      codeBlock.classList.add("flash-green");
      setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
        codeBlock.classList.remove("flash-green");
      }, 1500);
    };

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text.trim()).then(showSuccess).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      const ta = document.createElement("textarea");
      ta.value = text.trim();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showSuccess();
    }
  });

  /* ===== SEARCH WITH DEBOUNCE ===== */
  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  let searchTimeout;

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimeout);
      const q = searchInput.value.toLowerCase().trim();
      
      if (searchClear) {
        if (q.length > 0) searchClear.classList.add("visible");
        else searchClear.classList.remove("visible");
      }

      searchTimeout = setTimeout(() => {
        document.querySelectorAll(".day-block").forEach(block => {
          if (!q) {
            block.style.display = "";
            return;
          }

          const tags = (block.dataset.tags || "").toLowerCase();
          const title = block.querySelector(".day-title")?.textContent.toLowerCase() || "";
          
          // Fallback to searching original content string if not loaded
          const panelContent = block.dataset.loaded === "true" 
            ? block.querySelector(".panel-content")?.textContent.toLowerCase() || ""
            : (panelContents[block.dataset.day] || "").toLowerCase();

          const matches = title.includes(q) || tags.includes(q) || panelContent.includes(q);
          block.style.display = matches ? "" : "none";
        });
        document.getElementById("noLessons").hidden = Boolean(document.querySelector('.day-block:not([style*="display: none"])'));
      }, 120);
    });

    if (searchClear) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input"));
        searchInput.focus();
      });
    }

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    });
  }

  /* ===== SCROLL PROGRESS BAR ===== */
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = pct + "%";
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 500);
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

});
