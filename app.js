const ROLE_PROFILES = {
  frontend: {
    title: "Frontend / Web Developer",
    summary: "Focuses on responsive interfaces, browser performance, component architecture, and accessible UX.",
    requiredSkills: [
      { key: "html", label: "HTML5 & Semantic Markup", aliases: ["html", "html5", "semantic"] },
      { key: "css", label: "CSS3 / Flexbox / Grid", aliases: ["css", "css3", "flexbox", "grid", "tailwind", "sass"] },
      { key: "javascript", label: "JavaScript (ES6+)", aliases: ["javascript", "js", "es6", "typescript", "ts"] },
      { key: "react", label: "React or Component Framework", aliases: ["react", "vue", "angular", "next.js", "nextjs"] },
      { key: "git", label: "Git & GitHub Workflow", aliases: ["git", "github", "version control"] },
      { key: "api", label: "REST APIs & Async Data", aliases: ["api", "rest", "fetch", "json", "axios"] },
      { key: "testing", label: "Testing & Accessibility", aliases: ["testing", "jest", "vitest", "accessibility", "a11y", "wcag"] }
    ]
  },
  data: {
    title: "Junior Data Analyst",
    summary: "Focuses on cleaning datasets, querying relational databases, statistical summaries, and clear dashboards.",
    requiredSkills: [
      { key: "sql", label: "SQL Queries & Joins", aliases: ["sql", "postgres", "mysql", "sqlite", "database"] },
      { key: "python", label: "Python (Pandas / NumPy)", aliases: ["python", "pandas", "numpy", "data analysis"] },
      { key: "spreadsheets", label: "Excel / Spreadsheets", aliases: ["excel", "spreadsheet", "pivot", "sheets"] },
      { key: "viz", label: "Data Visualisation (BI / Charts)", aliases: ["tableau", "power bi", "powerbi", "matplotlib", "seaborn", "dashboard", "visualization", "visualisation"] },
      { key: "stats", label: "Statistics & A/B Basics", aliases: ["statistics", "stats", "probability", "regression", "a/b"] },
      { key: "cleaning", label: "Data Cleaning & Storytelling", aliases: ["cleaning", "etl", "wrangling", "reporting"] }
    ]
  },
  backend: {
    title: "Backend / Java & API Developer",
    summary: "Focuses on server logic, RESTful APIs, relational data modelling, authentication, and deployment.",
    requiredSkills: [
      { key: "java", label: "Java / OOP Fundamentals", aliases: ["java", "oop", "object-oriented", "spring", "spring boot"] },
      { key: "api", label: "REST APIs & HTTP", aliases: ["api", "rest", "restful", "http", "json", "node", "express"] },
      { key: "sql", label: "Relational Databases & SQL", aliases: ["sql", "mysql", "postgresql", "postgres", "database", "jpa", "hibernate"] },
      { key: "git", label: "Git & Code Reviews", aliases: ["git", "github", "gitlab"] },
      { key: "auth", label: "Auth & Security Basics", aliases: ["auth", "authentication", "jwt", "security", "oauth"] },
      { key: "docker", label: "Containers & CI/CD Basics", aliases: ["docker", "ci/cd", "cicd", "linux", "cloud", "github actions"] }
    ]
  },
  product: {
    title: "Associate Product / Tech Analyst",
    summary: "Focuses on user research, problem framing, requirements, metrics tracking, and cross-functional delivery.",
    requiredSkills: [
      { key: "research", label: "User Interviews & Discovery", aliases: ["research", "interview", "user research", "ux", "usability"] },
      { key: "metrics", label: "Product Metrics & Funnels", aliases: ["metrics", "kpi", "analytics", "funnel", "retention", "sql"] },
      { key: "specs", label: "PRDs, User Stories & Roadmaps", aliases: ["prd", "roadmap", "agile", "scrum", "jira", "requirements", "user stories"] },
      { key: "prioritisation", label: "Prioritisation & Trade-offs", aliases: ["prioritisation", "prioritization", "rice", "moscow", "stakeholder"] },
      { key: "communication", label: "Structured Writing & Demos", aliases: ["presentation", "pitch", "documentation", "communication"] }
    ]
  }
};

const SAMPLE_CV = `Final-year undergraduate studying Computer Science & Business.
Coursework and projects:
- Built a responsive campus club web app using HTML, CSS, and JavaScript.
- Used Git and GitHub for team coursework and version control.
- Familiar with basic SQL queries and JSON data.
Goal: Become job-ready in 12 weeks and build strong portfolio projects with measurable outcomes.`;

const form = document.getElementById("compassForm");
const cvTextEl = document.getElementById("cvText");
const targetRoleEl = document.getElementById("targetRole");
const weeklyHoursEl = document.getElementById("weeklyHours");
const cvFileEl = document.getElementById("cvFile");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const emptyStateEl = document.getElementById("emptyState");
const resultsPanelEl = document.getElementById("resultsPanel");
const downloadPlanBtn = document.getElementById("downloadPlanBtn");

let latestPlanMarkdown = "";

function extractSkills(text, roleProfile) {
  const lower = text.toLowerCase();
  const matched = [];
  const missing = [];

  for (const skill of roleProfile.requiredSkills) {
    const found = skill.aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(^|[^a-z0-9+#])${escaped}([^a-z0-9+#]|$)`, "i");
      return pattern.test(lower);
    });

    if (found) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  const score = Math.round((matched.length / roleProfile.requiredSkills.length) * 100);
  return { matched, missing, score };
}

function buildCvTips(text, matched, missing) {
  const tips = [];
  const hasMetrics = /\d+%|\$\d+|\d+\s*(users|students|hours|ms|x\b|projects)/i.test(text);

  if (!hasMetrics) {
    tips.push("Add concrete numbers or outcomes to your project bullets (e.g., page load improvements, number of users, or dataset size).");
  }
  if (missing.length > 0) {
    const topGaps = missing.slice(0, 2).map((s) => s.label).join(" and ");
    tips.push(`Include hands-on proof of ${topGaps} in a pinned GitHub project or case study.`);
  }
  if (matched.length > 0) {
    tips.push(`Lead your summary with verified strengths (${matched.slice(0, 3).map((s) => s.label).join(", ")}) aligned to the job posting.`);
  }
  tips.push("Keep your CV to 1–2 scannable pages with a direct link to live demos, GitHub repositories, and your email.");
  return tips;
}

function buildTwelveWeekRoadmap(roleProfile, missingSkills, hoursPerWeek) {
  const weeks = [];
  const gaps = missingSkills.length > 0 ? missingSkills : roleProfile.requiredSkills;

  for (let week = 1; week <= 12; week += 1) {
    const gap = gaps[(week - 1) % gaps.length];
    let phase = "Foundation & Gap Closing";
    let task = `Study ${gap.label} fundamentals (~${hoursPerWeek}h) and complete 2 small exercises.`;

    if (week >= 5 && week <= 8) {
      phase = "Portfolio Build";
      task = `Apply ${gap.label} inside a real project for ${roleProfile.title} and commit progress to GitHub.`;
    } else if (week >= 9) {
      phase = "Capstone, CV & Interview Prep";
      task = `Polish ${gap.label} evidence, refine your CV bullets, and practice role-specific interview questions.`;
    }

    weeks.push({
      week,
      phase,
      title: `Week ${week}: ${gap.label}`,
      description: task
    });
  }

  return weeks;
}

function formatMarkdownPlan(roleProfile, score, matched, missing, tips, weeks, hoursPerWeek) {
  const lines = [
    `# AI Career Compass — 12-Week Roadmap`,
    ``,
    `- **Target Role:** ${roleProfile.title}`,
    `- **Skill Readiness Score:** ${score}%`,
    `- **Weekly Commitment:** ${hoursPerWeek} hours/week`,
    ``,
    `## Detected Strengths`,
    ...(matched.length ? matched.map((m) => `- ${m.label}`) : ["- None detected yet"]),
    ``,
    `## Priority Skill Gaps`,
    ...(missing.length ? missing.map((m) => `- ${m.label}`) : ["- No major gaps detected against core checklist"]),
    ``,
    `## CV Improvement Tips`,
    ...tips.map((t) => `- ${t}`),
    ``,
    `## 12-Week Plan`,
    ...weeks.map((w) => `- **${w.title}** (${w.phase}): ${w.description}`)
  ];
  return lines.join("\n");
}

function renderResults(roleProfile, analysis, tips, weeks, hoursPerWeek) {
  document.getElementById("roleTitle").textContent = roleProfile.title;
  document.getElementById("roleSummary").textContent = roleProfile.summary;
  document.getElementById("readinessScore").textContent = `${analysis.score}%`;
  document.getElementById("roadmapMeta").textContent =
    `${hoursPerWeek} hrs/week • ${analysis.missing.length} priority skill gap(s) targeted over 12 weeks`;

  const matchedList = document.getElementById("matchedSkills");
  const missingList = document.getElementById("missingSkills");
  matchedList.innerHTML = "";
  missingList.innerHTML = "";

  if (analysis.matched.length === 0) {
    matchedList.innerHTML = `<li class="muted">No core role keywords detected yet—add tools &amp; projects to your CV text.</li>`;
  } else {
    for (const item of analysis.matched) {
      const li = document.createElement("li");
      li.className = "tag tag-match";
      li.textContent = item.label;
      matchedList.appendChild(li);
    }
  }

  if (analysis.missing.length === 0) {
    missingList.innerHTML = `<li class="tag tag-match">All core role skills mentioned!</li>`;
  } else {
    for (const item of analysis.missing) {
      const li = document.createElement("li");
      li.className = "tag tag-gap";
      li.textContent = item.label;
      missingList.appendChild(li);
    }
  }

  const tipsList = document.getElementById("cvTips");
  tipsList.innerHTML = "";
  for (const tip of tips) {
    const li = document.createElement("li");
    li.textContent = tip;
    tipsList.appendChild(li);
  }

  const grid = document.getElementById("roadmapGrid");
  grid.innerHTML = "";
  for (const w of weeks) {
    const card = document.createElement("article");
    card.className = "week-card";
    card.innerHTML = `
      <div class="week-label">${w.phase}</div>
      <h3 class="week-title">${w.title}</h3>
      <p>${w.description}</p>
    `;
    grid.appendChild(card);
  }

  latestPlanMarkdown = formatMarkdownPlan(
    roleProfile,
    analysis.score,
    analysis.matched,
    analysis.missing,
    tips,
    weeks,
    hoursPerWeek
  );

  emptyStateEl.classList.add("hidden");
  resultsPanelEl.classList.remove("hidden");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const cvText = cvTextEl.value.trim();
  if (!cvText) return;

  const roleProfile = ROLE_PROFILES[targetRoleEl.value];
  const hoursPerWeek = Math.max(1, Number(weeklyHoursEl.value) || 10);
  const analysis = extractSkills(cvText, roleProfile);
  const tips = buildCvTips(cvText, analysis.matched, analysis.missing);
  const weeks = buildTwelveWeekRoadmap(roleProfile, analysis.missing, hoursPerWeek);

  renderResults(roleProfile, analysis, tips, weeks, hoursPerWeek);
});

loadSampleBtn.addEventListener("click", () => {
  cvTextEl.value = SAMPLE_CV;
  targetRoleEl.value = "frontend";
  weeklyHoursEl.value = "10";
  form.dispatchEvent(new Event("submit"));
});

cvFileEl.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  cvTextEl.value = await file.text();
});

downloadPlanBtn.addEventListener("click", () => {
  if (!latestPlanMarkdown) return;
  const blob = new Blob([latestPlanMarkdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "career-compass-12-week-plan.md";
  link.click();
  URL.revokeObjectURL(url);
});
