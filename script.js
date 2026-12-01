(() => {
  const EMAIL = "shvmsanju@gmail.com";
  const GITHUB_URL = "https://github.com/shivamsanju";

  const sections = Array.from(document.querySelectorAll("main .section"));
  const paletteBackdrop = document.getElementById("palette-backdrop");
  const paletteInput = document.getElementById("palette-input");
  const paletteList = document.getElementById("palette-list");
  const paletteTrigger = document.getElementById("palette-trigger");
  const shortcutLabel = document.getElementById("cmd-shortcut-label");

  const shortcutsBackdrop = document.getElementById("shortcuts-backdrop");
  const shortcutsTrigger = document.getElementById("shortcuts-trigger");
  const shortcutsClose = document.getElementById("shortcuts-close");

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const toastEl = document.getElementById("toast");

  let activeSectionIndex = 0;
  let selectedCommandIndex = 0;
  let lastGPress = 0;
  let toastTimer = null;
  let lastFocusedBeforeModal = null;

  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (!isMac && shortcutLabel) {
    shortcutLabel.textContent = "Ctrl K";
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = EMAIL;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
    }

    if (copyEmailBtn) {
      copyEmailBtn.textContent = "copied";
      setTimeout(() => {
        copyEmailBtn.textContent = "copy";
      }, 1600);
    }
    showToast(`copied ${EMAIL}`);
  }

  function setActiveSection(index) {
    if (index < 0 || index >= sections.length) return;
    activeSectionIndex = index;
    sections.forEach((sec, i) => {
      sec.classList.toggle("is-active-section", i === index);
    });
  }

  function jumpToSection(index) {
    if (index < 0 || index >= sections.length) return;
    setActiveSection(index);
    if (index === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      sections[index].scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Keep active indicator synced during manual scrolling
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = sections.indexOf(visible[0].target);
          if (idx !== -1) setActiveSection(idx);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  const commands = [
    {
      group: "go",
      label: "00 / whoami",
      hint: "1",
      keywords: "top home bio intro shivam sanju bangalore",
      run: () => jumpToSection(0),
    },
    {
      group: "go",
      label: "01 / work & stack",
      hint: "2",
      keywords: "netapp golang go kubernetes vmware pnfs automation",
      run: () => jumpToSection(1),
    },
    {
      group: "go",
      label: "02 / off the clock",
      hint: "3",
      keywords: "hobbies coffee bikes safari fitness masai mara serengeti places",
      run: () => jumpToSection(2),
    },
    {
      group: "go",
      label: "03 / notes, sound & screen",
      hint: "4",
      keywords: "quote songs music dooriyaan kuch khaas movies james bond harry potter breaking bad",
      run: () => jumpToSection(3),
    },
    {
      group: "do",
      label: `Copy email (${EMAIL})`,
      hint: "c",
      keywords: "contact mail email",
      run: () => copyEmail(),
    },
    {
      group: "do",
      label: "Open GitHub (shivamsanju)",
      hint: "↗",
      keywords: "code repositories profile github",
      run: () => window.open(GITHUB_URL, "_blank", "noopener,noreferrer"),
    },
    {
      group: "do",
      label: "Keyboard shortcuts",
      hint: "?",
      keywords: "help vim keys navigation",
      run: () => openShortcuts(),
    },
  ];

  function getFilteredCommands(query) {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => {
      const hay = `${cmd.group} ${cmd.label} ${cmd.keywords}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderPaletteItems() {
    const filtered = getFilteredCommands(paletteInput.value);
    if (selectedCommandIndex >= filtered.length) {
      selectedCommandIndex = Math.max(0, filtered.length - 1);
    }

    paletteList.replaceChildren();

    if (filtered.length === 0) {
      const empty = document.createElement("li");
      empty.className = "palette-empty";
      empty.textContent = "no matching commands";
      paletteList.appendChild(empty);
      return;
    }

    filtered.forEach((cmd, idx) => {
      const li = document.createElement("li");
      li.className = `palette-item${idx === selectedCommandIndex ? " is-selected" : ""}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(idx === selectedCommandIndex));

      const main = document.createElement("span");
      main.className = "palette-item-main";

      const group = document.createElement("span");
      group.className = "palette-item-group";
      group.textContent = cmd.group;

      const label = document.createElement("span");
      label.textContent = cmd.label;

      main.append(group, label);

      const hint = document.createElement("span");
      hint.className = "palette-item-hint";
      hint.textContent = cmd.hint;

      li.append(main, hint);

      li.addEventListener("mouseenter", () => {
        selectedCommandIndex = idx;
        updateSelectedRow();
      });
      li.addEventListener("click", () => {
        closeModals();
        cmd.run();
      });

      paletteList.appendChild(li);
    });
  }

  function updateSelectedRow() {
    const items = paletteList.querySelectorAll(".palette-item");
    items.forEach((el, idx) => {
      const active = idx === selectedCommandIndex;
      el.classList.toggle("is-selected", active);
      el.setAttribute("aria-selected", String(active));
      if (active) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function openPalette() {
    lastFocusedBeforeModal = document.activeElement;
    shortcutsBackdrop.hidden = true;
    paletteBackdrop.hidden = false;
    paletteInput.value = "";
    selectedCommandIndex = 0;
    renderPaletteItems();
    paletteInput.focus();
  }

  function openShortcuts() {
    lastFocusedBeforeModal = document.activeElement;
    paletteBackdrop.hidden = true;
    shortcutsBackdrop.hidden = false;
    shortcutsClose.focus();
  }

  function closeModals() {
    const wasOpen = !paletteBackdrop.hidden || !shortcutsBackdrop.hidden;
    paletteBackdrop.hidden = true;
    shortcutsBackdrop.hidden = true;
    if (wasOpen && lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus();
      lastFocusedBeforeModal = null;
    }
  }

  function isAnyModalOpen() {
    return !paletteBackdrop.hidden || !shortcutsBackdrop.hidden;
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", copyEmail);
  }
  if (paletteTrigger) {
    paletteTrigger.addEventListener("click", openPalette);
  }
  if (shortcutsTrigger) {
    shortcutsTrigger.addEventListener("click", openShortcuts);
  }
  if (shortcutsClose) {
    shortcutsClose.addEventListener("click", closeModals);
  }

  paletteBackdrop.addEventListener("click", (e) => {
    if (e.target === paletteBackdrop) closeModals();
  });
  shortcutsBackdrop.addEventListener("click", (e) => {
    if (e.target === shortcutsBackdrop) closeModals();
  });

  paletteInput.addEventListener("input", () => {
    selectedCommandIndex = 0;
    renderPaletteItems();
  });

  document.addEventListener("keydown", (e) => {
    const isModK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
    if (isModK) {
      e.preventDefault();
      if (paletteBackdrop.hidden) {
        openPalette();
      } else {
        closeModals();
      }
      return;
    }

    if (!paletteBackdrop.hidden) {
      const filtered = getFilteredCommands(paletteInput.value);
      if (e.key === "Escape") {
        e.preventDefault();
        closeModals();
      } else if (e.key === "ArrowDown" || (e.ctrlKey && e.key.toLowerCase() === "n")) {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedCommandIndex = (selectedCommandIndex + 1) % filtered.length;
          updateSelectedRow();
        }
      } else if (e.key === "ArrowUp" || (e.ctrlKey && e.key.toLowerCase() === "p")) {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedCommandIndex = (selectedCommandIndex - 1 + filtered.length) % filtered.length;
          updateSelectedRow();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filtered[selectedCommandIndex];
        if (chosen) {
          closeModals();
          chosen.run();
        }
      }
      return;
    }

    if (!shortcutsBackdrop.hidden) {
      if (e.key === "Escape" || e.key === "?") {
        e.preventDefault();
        closeModals();
      }
      return;
    }

    const target = e.target;
    const isTyping =
      target instanceof HTMLElement &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable);
    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "/") {
      e.preventDefault();
      openPalette();
    } else if (e.key === "?") {
      e.preventDefault();
      openShortcuts();
    } else if (e.key === "j") {
      e.preventDefault();
      jumpToSection(Math.min(activeSectionIndex + 1, sections.length - 1));
    } else if (e.key === "k") {
      e.preventDefault();
      jumpToSection(Math.max(activeSectionIndex - 1, 0));
    } else if (e.key === "G") {
      e.preventDefault();
      jumpToSection(sections.length - 1);
    } else if (e.key === "g") {
      const now = Date.now();
      if (now - lastGPress < 600) {
        e.preventDefault();
        jumpToSection(0);
        lastGPress = 0;
      } else {
        lastGPress = now;
      }
    } else if (e.key === "c") {
      e.preventDefault();
      copyEmail();
    } else if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      jumpToSection(Number(e.key) - 1);
    }
  });
})();
