// content.js

(function injectCodeBuddy() {
  if (document.getElementById("code-buddy-container")) return;

  // --- Identify problem from URL ---
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const problemSlug = pathParts[1] || "unknown-problem";
  const STORAGE_KEY = "cb-problems-v1";
  const API_URL = "https://code-buddy-backend-kfl0.onrender.com/api/mentor";

  // Helper: slug -> "Nice Title"
  function slugToTitle(slug) {
    if (!slug || slug === "unknown-problem") return "LeetCode Problem";
    return slug
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  // Base values
  let problemTitle = slugToTitle(problemSlug);
  let difficulty = "Unknown";

  // Helper to wait for SPA-rendered elements
  function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(selector);
      if (existing) return resolve(existing);

      const observer = new MutationObserver(() => {
        const el = document.querySelector(selector);
        if (el) {
          observer.disconnect();
          resolve(el);
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error("Element not found: " + selector));
      }, timeout);
    });
  }

  // --- Create panel container ---
  const container = document.createElement("div");
  container.id = "code-buddy-container";

  Object.assign(container.style, {
    position: "fixed",
    top: "80px",
    right: "16px",
    width: "340px",
    maxHeight: "80vh",
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.15)",
    fontFamily:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: "13px",
    zIndex: "999999",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  });

  // --- Header ---
  const header = document.createElement("div");
  Object.assign(header.style, {
    padding: "8px 10px",
    background: "#0f172a",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  });

  const title = document.createElement("div");
  title.textContent = "Code Buddy 👾";
  Object.assign(title.style, {
    fontWeight: "600",
    fontSize: "13px",
  });

  const collapseBtn = document.createElement("button");
  collapseBtn.textContent = "–";
  Object.assign(collapseBtn.style, {
    border: "none",
    background: "transparent",
    color: "white",
    fontSize: "16px",
    cursor: "pointer",
    padding: "0 4px",
  });

  header.appendChild(title);
  header.appendChild(collapseBtn);

  // --- Body ---
  const body = document.createElement("div");
  body.id = "code-buddy-body";
  Object.assign(body.style, {
    padding: "10px",
    overflowY: "auto",
  });

  // --- Info section ---
  const info = document.createElement("div");
  info.innerHTML = `
    <div style="margin-bottom: 8px;">
      <div style="font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em;">
        CURRENT PROBLEM
      </div>
      <div id="cb-problem-title" style="font-weight: 600; margin-top: 4px; color: #0f172a;">
        ${problemTitle}
      </div>
      <div style="font-size: 12px; margin-top: 2px;">
        Difficulty:
        <span id="cb-problem-difficulty" style="font-weight: 600;">
          ${difficulty}
        </span>
      </div>
      <div style="font-size: 11px; margin-top: 2px; color: #94a3b8;">
        Slug: <code>${problemSlug}</code>
      </div>
      <div id="cb-solved-badge" style="margin-top:6px;font-size:11px;font-weight:600;color:#16a34a;display:none;">
        Solved ✅
      </div>
    </div>
    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 8px 0;" />
  `;

  // --- Steps + status + code feedback ---
  const steps = document.createElement("div");
  steps.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
      <div style="font-weight: 600;">Progress</div>
      <select id="cb-status" style="font-size: 12px; padding: 3px 6px; border-radius: 999px; border: 1px solid #e2e8f0; background: #f8fafc;">
        <option value="not_started">Not started</option>
        <option value="in_progress">In progress</option>
        <option value="solved">Solved</option>
      </select>
    </div>

    <div class="cb-step" data-step="understand" style="margin-bottom: 10px; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f9fafb;">
      <div style="font-weight: 600; margin-bottom: 4px;">1️⃣ Understand the problem</div>
      <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">
        Write the problem in <b>your own words</b>.
      </div>
      <textarea
        id="cb-understand"
        placeholder="Example: We are given an array and need to find..."
        style="width: 100%; min-height: 60px; font-size: 12px; padding: 6px; border-radius: 6px; border: 1px solid #e2e8f0; resize: vertical; box-sizing: border-box; background:white;"
      ></textarea>
    </div>

    <div class="cb-step" data-step="plan" style="margin-bottom: 10px; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f9fafb;">
      <div style="font-weight: 600; margin-bottom: 4px;">2️⃣ Plan the approach (no code)</div>
      <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">
        First think of a <b>brute force</b>, then see if you can optimize.
      </div>
      <textarea
        id="cb-plan"
        placeholder="Brute force: ... Optimized using hashmap / two pointers / etc..."
        style="width: 100%; min-height: 70px; font-size: 12px; padding: 6px; border-radius: 6px; border: 1px solid #e2e8f0; resize: vertical; box-sizing: border-box; background:white;"
      ></textarea>
    </div>

    <div class="cb-step" data-step="reflect" style="margin-bottom: 10px; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f9fafb;">
      <div style="font-weight: 600; margin-bottom: 4px;">3️⃣ Reflect after AC</div>
      <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">
        After <b>Accepted</b>, note the key idea so you never forget it.
      </div>
      <textarea
        id="cb-reflect"
        placeholder="Key idea: maintain prefix sum, or use sliding window..."
        style="width: 100%; min-height: 50px; font-size: 12px; padding: 6px; border-radius: 6px; border: 1px solid #e2e8f0; resize: vertical; box-sizing: border-box; background:white;"
      ></textarea>
    </div>

    <div class="cb-step" data-step="code" style="margin-bottom: 8px; padding: 6px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f9fafb;">
      <div style="font-weight: 600; margin-bottom: 4px;">4️⃣ Code feedback</div>
      <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">
        Paste your current attempt here. Code Buddy will <b>explain mistakes</b> or <b>suggest the next step</b> without fully giving away the solution (unless you ask later).
      </div>
      <textarea
        id="cb-code"
        placeholder="Paste your current LeetCode code here..."
        style="width: 100%; min-height: 110px; font-family: monospace; font-size: 12px; padding: 6px; border-radius: 6px; border: 1px solid #e2e8f0; resize: vertical; box-sizing: border-box; background:white;"
      ></textarea>
    </div>

    <div style="display: flex; gap: 6px; margin-bottom: 6px; flex-wrap: wrap;">
      <button id="cb-explain" style="flex: 1; padding: 4px 6px; border-radius: 8px; border: none; background: #0f172a; color: white; font-size: 12px; cursor: pointer;">
        Explain mistakes
      </button>
      <button id="cb-suggest" style="flex: 1; padding: 4px 6px; border-radius: 8px; border: 1px solid #0f172a; background: white; color: #0f172a; font-size: 12px; cursor: pointer;">
        Suggest next step
      </button>
    </div>

    <div id="cb-ai-response" style="font-size: 12px; background: #f8fafc; border-radius: 8px; padding: 8px; border: 1px solid #e2e8f0; max-height: 150px; overflow-y: auto;">
      <span style="color: #94a3b8;">AI feedback will appear here after you paste code and click a button.</span>
    </div>

    <div style="margin-top: 10px; display: flex; gap: 8px; justify-content: space-between; align-items: center;">
      <div id="cb-status-pill" style="font-size: 11px; color: #64748b;"></div>
      <div style="display: flex; gap: 8px;">
        <button id="cb-clear" style="padding: 4px 8px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 12px; cursor: pointer;">
          Clear
        </button>
        <button id="cb-save" style="padding: 4px 10px; border-radius: 8px; border: none; background: #0f172a; color: white; font-size: 12px; cursor: pointer;">
          Save
        </button>
      </div>
    </div>
  `;

  body.appendChild(info);
  body.appendChild(steps);

  container.appendChild(header);
  container.appendChild(body);
  document.body.appendChild(container);

  // --- Collapse logic ---
  let collapsed = false;
  collapseBtn.addEventListener("click", () => {
    collapsed = !collapsed;
    body.style.display = collapsed ? "none" : "block";
    container.style.height = "auto";
    collapseBtn.textContent = collapsed ? "+" : "–";
  });

  // --- Element references ---
  const understandEl = steps.querySelector("#cb-understand");
  const planEl = steps.querySelector("#cb-plan");
  const reflectEl = steps.querySelector("#cb-reflect");
  const statusSelect = steps.querySelector("#cb-status");
  const statusPill = steps.querySelector("#cb-status-pill");
  const saveBtn = steps.querySelector("#cb-save");
  const clearBtn = steps.querySelector("#cb-clear");

  const codeEl = steps.querySelector("#cb-code");
  const explainBtn = steps.querySelector("#cb-explain");
  const suggestBtn = steps.querySelector("#cb-suggest");
  const aiResponseEl = steps.querySelector("#cb-ai-response");

  const titleElDom = document.getElementById("cb-problem-title");
  const difficultyElDom = document.getElementById("cb-problem-difficulty");
  const solvedBadge = document.getElementById("cb-solved-badge");
  const stepBlocks = steps.querySelectorAll(".cb-step");

  // --- Helpers: status / UI ---
  function statusLabel(value) {
    if (value === "in_progress") return "In progress 🟡";
    if (value === "solved") return "Solved ✅";
    return "Not started ⚪️";
  }

  function updateSolvedBadge() {
    if (!solvedBadge) return;
    solvedBadge.style.display =
      statusSelect.value === "solved" ? "inline-block" : "none";
  }

  function setActiveStep(stepName) {
    stepBlocks.forEach((block) => {
      const isActive = block.dataset.step === stepName;
      block.style.borderColor = isActive ? "#0f172a" : "#e2e8f0";
      block.style.background = isActive ? "#f1f5f9" : "#f9fafb";
    });
  }

  understandEl.addEventListener("focus", () => setActiveStep("understand"));
  planEl.addEventListener("focus", () => setActiveStep("plan"));
  reflectEl.addEventListener("focus", () => {
    setActiveStep("reflect");
    reflectEl.style.outline = "";
  });
  codeEl.addEventListener("focus", () => setActiveStep("code"));
  setActiveStep("understand");

  // --- Load from chrome.storage.sync ---
  function loadData() {
    if (!chrome || !chrome.storage || !chrome.storage.sync) return;

    chrome.storage.sync.get(STORAGE_KEY, (result) => {
      const allProblems = result[STORAGE_KEY] || {};
      const data = allProblems[problemSlug];

      if (data) {
        if (data.understand) understandEl.value = data.understand;
        if (data.plan) planEl.value = data.plan;
        if (data.reflect) reflectEl.value = data.reflect;
        if (data.status) statusSelect.value = data.status;
        if (data.codeDraft) codeEl.value = data.codeDraft;

        if (data.title) {
          problemTitle = data.title;
          if (titleElDom) titleElDom.textContent = data.title;
        } else if (titleElDom) {
          titleElDom.textContent = problemTitle;
        }

        if (data.difficulty) {
          difficulty = data.difficulty;
          if (difficultyElDom) difficultyElDom.textContent = data.difficulty;
        } else if (difficultyElDom) {
          difficultyElDom.textContent = difficulty;
        }
      } else {
        statusSelect.value = "in_progress";
        if (titleElDom) titleElDom.textContent = problemTitle;
        if (difficultyElDom) difficultyElDom.textContent = difficulty;
      }

      statusPill.textContent = statusLabel(statusSelect.value);
      updateSolvedBadge();
    });
  }

  // --- Save to chrome.storage.sync ---
  function saveData() {
    if (!chrome || !chrome.storage || !chrome.storage.sync) return;

    chrome.storage.sync.get(STORAGE_KEY, (result) => {
      const allProblems = result[STORAGE_KEY] || {};

      allProblems[problemSlug] = {
        slug: problemSlug,
        title: problemTitle,
        difficulty,
        understand: understandEl.value,
        plan: planEl.value,
        reflect: reflectEl.value,
        codeDraft: codeEl.value,
        status: statusSelect.value,
        lastUpdated: Date.now(),
      };

      chrome.storage.sync.set({ [STORAGE_KEY]: allProblems }, () => {
        saveBtn.textContent = "Saved ✅";
        statusPill.textContent = statusLabel(statusSelect.value);
        updateSolvedBadge();
        setTimeout(() => (saveBtn.textContent = "Save"), 1200);
      });
    });
  }

  // --- Clear data for this problem ---
  function clearData() {
    if (!chrome || !chrome.storage || !chrome.storage.sync) return;

    chrome.storage.sync.get(STORAGE_KEY, (result) => {
      const allProblems = result[STORAGE_KEY] || {};
      delete allProblems[problemSlug];

      chrome.storage.sync.set({ [STORAGE_KEY]: allProblems }, () => {
        understandEl.value = "";
        planEl.value = "";
        reflectEl.value = "";
        codeEl.value = "";
        statusSelect.value = "not_started";
        statusPill.textContent = statusLabel(statusSelect.value);
        updateSolvedBadge();
        aiResponseEl.innerHTML = `<span style="color: #94a3b8;">AI feedback will appear here after you paste code and click a button.</span>`;
      });
    });
  }

  // --- AI call helper ---
  async function callMentor(mode) {
    const code = codeEl.value.trim();
    if (!code) {
      aiResponseEl.innerHTML = `<span style="color: #f97316;">Paste your code above first.</span>`;
      return;
    }

    aiResponseEl.innerHTML = `<span style="color: #64748b;">Thinking like a mentor...</span>`;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemTitle,
          difficulty,
          problemSlug,
          code,
          mode,
        }),
      });

      if (!res.ok) {
        aiResponseEl.innerHTML = `<span style="color: #ef4444;">Server error (${res.status}). Is the backend running?</span>`;
        return;
      }

      const data = await res.json();
      const reply = data.reply || "No response from mentor.";
      aiResponseEl.textContent = reply;
    } catch (err) {
      console.error("Code Buddy mentor error:", err);
      aiResponseEl.innerHTML = `<span style="color: #ef4444;">Could not reach mentor API. Check if server is running on <code>localhost:4000</code>.</span>`;
    }
  }

  // --- Extract problem title & difficulty from LeetCode page ---
  async function extractProblemInfo() {
    try {
      const lcTitleEl = await waitForElement(
        'div[data-cy="question-title"], h1[data-cy="question-title"]',
        4000
      );
      const t = lcTitleEl.textContent.trim();
      if (t) {
        problemTitle = t;
        if (titleElDom) titleElDom.textContent = problemTitle;
      }
    } catch (e) {
      console.warn("Code Buddy: couldn't find problem title, using slug", e);
      if (titleElDom) titleElDom.textContent = problemTitle;
    }

    try {
      const diffEl = await waitForElement(
        "span[diff], span.bg-olive, span.bg-yellow, span.bg-pink",
        4000
      );
      const raw = diffEl.textContent.trim();
      const match = raw.match(/Easy|Medium|Hard/i);
      if (match) {
        difficulty = match[0];
        if (difficultyElDom) difficultyElDom.textContent = difficulty;
      }
    } catch (e) {
      console.warn("Code Buddy: couldn't find difficulty, leaving as Unknown", e);
      if (difficultyElDom) difficultyElDom.textContent = difficulty;
    }
  }

  // --- Attempt to capture code from LeetCode editor ---
  function captureEditorCode() {
    let best = "";
    const textareas = document.querySelectorAll("textarea");

    textareas.forEach((ta) => {
      // Ignore Code Buddy's own textareas
      if (container.contains(ta)) return;
      if (ta.value && ta.value.length > best.length) {
        best = ta.value;
      }
    });

    if (best && best.length > 0) {
      codeEl.value = best;
    }
  }

  // --- Verdict detection: Accepted + WA/TLE/RE ---
  function observeSubmissionResult() {
    let handledAccepted = false;
    let handledFailure = false;

    const observer = new MutationObserver(() => {
      const text = document.body.innerText || "";
      const hasRuntime = text.includes("Runtime");

      if (!hasRuntime) return; // avoid description stats "Accepted X / Y"

      const hasAccepted = text.includes("Accepted");
      const failureKeywords = [
        "Wrong Answer",
        "Time Limit Exceeded",
        "Runtime Error",
      ];
      const hasFailure = failureKeywords.some((k) => text.includes(k));

      // ✅ Accepted
      if (hasAccepted && !handledAccepted) {
        handledAccepted = true;
        handledFailure = false;

        captureEditorCode();

        statusSelect.value = "solved";
        statusPill.textContent = statusLabel("solved");
        updateSolvedBadge();

        const needsReflection = !reflectEl.value.trim();

        aiResponseEl.innerHTML = `
          <div style="color:#16a34a;font-weight:600;">✅ Accepted!</div>
          <div style="margin-top:4px;">
            Great job. ${
              needsReflection
                ? "Your <b>Reflect</b> box is still empty — write the key idea now while it's fresh."
                : "Nice, you already wrote a reflection. You're building deep memory."
            }
          </div>
        `;

        if (needsReflection) {
          reflectEl.scrollIntoView({ behavior: "smooth", block: "center" });
          reflectEl.style.outline = "2px solid #f97316";
        }

        saveData();
      }

      // ❌ Wrong Answer / TLE / Runtime Error
      if (hasFailure && !handledFailure) {
        handledFailure = true;
        handledAccepted = false;

        captureEditorCode();

        statusSelect.value = "in_progress";
        statusPill.textContent = statusLabel("in_progress");
        updateSolvedBadge();

        aiResponseEl.innerHTML = `
          <div style="color:#dc2626;font-weight:600;">❌ Submission failed</div>
          <div style="margin-top:4px;">
            Debug checklist:
            <ul style="margin-left:16px;margin-top:4px;">
              <li>Re-check edge cases (empty, 1 element, negatives, large inputs)</li>
              <li>Verify loop boundaries and indices</li>
              <li>Think about time complexity (are you doing extra nested loops?)</li>
            </ul>
            Paste your code above (if not already) and click <b>Explain mistakes</b> for a guided review.
          </div>
        `;

        saveData();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // --- Event listeners ---
  saveBtn.addEventListener("click", saveData);
  clearBtn.addEventListener("click", clearData);

  statusSelect.addEventListener("change", () => {
    statusPill.textContent = statusLabel(statusSelect.value);
    updateSolvedBadge();
  });

  explainBtn.addEventListener("click", () => callMentor("mistakes"));
  suggestBtn.addEventListener("click", () => callMentor("suggest"));

  // --- Init ---
  loadData();
  extractProblemInfo();
  observeSubmissionResult();
})();