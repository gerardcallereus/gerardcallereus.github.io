(() => {
  const COLOR_SCHEME_KEY = "color-scheme";

  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById("theme-toggle");

  function getSystemScheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyColorScheme(value) {
    if (!metaScheme) return;
    metaScheme.setAttribute("content", value ?? "light dark");
  }

  themeToggle?.addEventListener("click", () => {
    let stored = null;
    try {
      stored = localStorage.getItem(COLOR_SCHEME_KEY);
    } catch {}

    const system = getSystemScheme();
    const current = stored ?? system;
    const target = current === "dark" ? "light" : "dark";

    try {
      if (target === system) {
        localStorage.removeItem(COLOR_SCHEME_KEY);
        applyColorScheme("light dark");
      } else {
        localStorage.setItem(COLOR_SCHEME_KEY, target);
        applyColorScheme(target);
      }
    } catch {
      applyColorScheme(target);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === COLOR_SCHEME_KEY) {
      applyColorScheme(event.newValue ?? "light dark");
    }
  });

  // Filtering and search
  const pills = Array.from(document.querySelectorAll(".filter-pills .pill"));
  const cards = Array.from(document.querySelectorAll(".subject-card"));
  const searchInput = document.getElementById("guide-search");
  const emptyState = document.getElementById("empty-state");
  const resetBtn = document.getElementById("reset-filters-btn");

  let activeFilter = "all";

  function normalizeText(str) {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function applyFilters() {
    const query = normalizeText((searchInput?.value ?? "").trim());
    let visibleCount = 0;

    for (const card of cards) {
      const subject = card.dataset.subject;
      const matchesSubject = activeFilter === "all" || subject === activeFilter;
      const matchesSearch = !query || normalizeText(card.textContent ?? "").includes(query);
      const show = matchesSubject && matchesSearch;

      card.hidden = !show;
      if (show) {
        visibleCount += 1;
        if (query) {
          const details = card.querySelector("details");
          if (details) details.open = true;
        }
      }
    }

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    syncScheduleHighlight();
  }

  const scheduleCells = Array.from(document.querySelectorAll(".schedule-table tbody td"));

  function syncScheduleHighlight() {
    for (const cell of scheduleCells) {
      if (activeFilter === "all") {
        cell.classList.remove("is-dimmed", "is-highlighted");
        continue;
      }
      const matches = cell.dataset.subjectLink === activeFilter;
      cell.classList.toggle("is-highlighted", matches);
      cell.classList.toggle("is-dimmed", !matches);
    }
  }

  for (const btn of document.querySelectorAll(".schedule-table td[data-subject-link] .cell-btn")) {
    btn.addEventListener("click", () => {
      const targetSubject = btn.closest("td")?.dataset.subjectLink;
      if (!targetSubject) return;

      activeFilter = targetSubject;
      if (searchInput) searchInput.value = "";
      for (const item of pills) {
        const isSelected = item.dataset.filter === targetSubject;
        item.classList.toggle("is-active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
      }
      applyFilters();

      const card = cards.find((c) => c.dataset.subject === targetSubject);
      if (card) {
        const details = card.querySelector("details");
        if (details) details.open = true;
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  for (const pill of pills) {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter ?? "all";
      for (const item of pills) {
        const isSelected = item === pill;
        item.classList.toggle("is-active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
      }
      applyFilters();
    });
  }

  searchInput?.addEventListener("input", applyFilters);

  resetBtn?.addEventListener("click", () => {
    activeFilter = "all";
    if (searchInput) searchInput.value = "";
    for (const item of pills) {
      const isAll = item.dataset.filter === "all";
      item.classList.toggle("is-active", isAll);
      item.setAttribute("aria-pressed", String(isAll));
    }
    applyFilters();
  });

  // Expand / collapse all accordions
  const toggleAllBtn = document.getElementById("toggle-all-btn");
  const allDetails = Array.from(document.querySelectorAll("#subjects-accordion details"));

  function syncToggleAllState() {
    if (!toggleAllBtn || allDetails.length === 0) return;
    const allOpen = allDetails.every((d) => d.open);
    toggleAllBtn.setAttribute("aria-expanded", String(allOpen));
  }

  toggleAllBtn?.addEventListener("click", () => {
    const shouldOpen = toggleAllBtn.getAttribute("aria-expanded") !== "true";
    for (const details of allDetails) {
      details.open = shouldOpen;
    }
    syncToggleAllState();
  });

  document.addEventListener(
    "toggle",
    (event) => {
      if (event.target instanceof HTMLDetailsElement && event.target.closest("#subjects-accordion")) {
        syncToggleAllState();
      }
    },
    { capture: true }
  );
})();
