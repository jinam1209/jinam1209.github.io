// =====================================================
//  내 정보 (이메일, API 콘솔 응답 내용은 여기서 수정)
// =====================================================
const EMAIL = "your-email@example.com";

const API = {
  "/me": {
    name: "홍길동",
    role: "Backend Developer",
    location: "Seoul, KR",
    yearsOfExperience: 1,
    openToWork: true,
    motto: "Make it work, make it right, make it fast.",
  },
  "/skills": {
    language: ["Java", "Kotlin", "SQL"],
    backend: ["Spring Boot", "JPA", "QueryDSL"],
    database: ["MySQL", "Redis"],
    devops: ["AWS", "Docker", "GitHub Actions"],
  },
  "/projects": [
    { id: 1, name: "선착순 쿠폰 발급 시스템", result: "초과 발급 0건, TPS 3x" },
    { id: 2, name: "중고거래 플랫폼 API", result: "검색 1.2s → 80ms" },
    { id: 3, name: "CI/CD 파이프라인", result: "배포 20분 → 3분" },
  ],
};

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 푸터 연도
document.getElementById("year").textContent = new Date().getFullYear();

// ===== 모바일 메뉴 =====
const toggle = document.querySelector(".nav__toggle");
const menu = document.querySelector(".nav__menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.textContent = open ? "Close" : "Menu";
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ===== 다크 모드 (기본은 밝은 화면) =====
const root = document.documentElement;
const themeBtn = document.querySelector(".theme-toggle");
const isDark = () => root.dataset.theme === "dark";
const updateThemeLabel = () => (themeBtn.textContent = isDark() ? "Light" : "Dark");

try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
} catch (e) {}
updateThemeLabel();

themeBtn.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  updateThemeLabel();
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch (e) {}
});

// ===== 스크롤 진행 막대 =====
const progress = document.querySelector(".progress");
function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}
addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// ===== 현재 보고 있는 섹션을 메뉴에 표시 =====
const navLinks = [...menu.querySelectorAll("a")];
const sectionObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.hash === "#" + entry.target.id));
    }),
  { rootMargin: "-45% 0px -50% 0px" }
);
navLinks.forEach((a) => {
  const target = document.querySelector(a.hash);
  if (target) sectionObserver.observe(target);
});

// ===== API 콘솔 =====
const consoleBody = document.querySelector(".console__body");
const consoleCode = consoleBody.querySelector("code");
const statusTime = document.querySelector(".status-time");
const tabs = document.querySelectorAll(".console__tab");
let typingTimer = null;

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// JSON 문자열에 색을 입혀요
function highlight(json) {
  return escapeHtml(json).replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g,
    (match, str, colon, bool) => {
      if (str) return colon ? `<span class="j-key">${str}</span>${colon}` : `<span class="j-str">${str}</span>`;
      if (bool) return `<span class="j-bool">${match}</span>`;
      return `<span class="j-num">${match}</span>`;
    }
  );
}

function request(endpoint) {
  clearInterval(typingTimer);
  tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.endpoint === endpoint));

  const text = JSON.stringify(API[endpoint], null, 2);
  statusTime.textContent = `${12 + Math.floor(Math.random() * 30)} ms`;

  if (reduceMotion) {
    consoleCode.innerHTML = highlight(text);
    return;
  }

  // 한 글자씩 타이핑한 뒤, 끝나면 색을 입혀요
  let i = 0;
  consoleBody.classList.add("typing");
  consoleCode.textContent = "";
  typingTimer = setInterval(() => {
    i += 3;
    consoleCode.textContent = text.slice(0, i);
    consoleBody.scrollTop = consoleBody.scrollHeight;
    if (i >= text.length) {
      clearInterval(typingTimer);
      consoleBody.classList.remove("typing");
      consoleCode.innerHTML = highlight(text);
      consoleBody.scrollTop = 0;
    }
  }, 16);
}

tabs.forEach((tab) => tab.addEventListener("click", () => request(tab.dataset.endpoint)));
request("/me");

// ===== 이메일 복사 =====
const toast = document.querySelector(".toast");
let toastTimer = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

document.querySelectorAll(".js-copy-email").forEach((btn) =>
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast("이메일 주소를 복사했어요 ✓");
    } catch (e) {
      location.href = `mailto:${EMAIL}`;
    }
  })
);

// ===== 주요 프로젝트만 보기 =====
document.querySelector(".js-filter-major").addEventListener("change", (e) => {
  document.querySelectorAll(".project").forEach((p) => {
    p.classList.toggle("is-hidden", e.target.checked && p.dataset.major !== "true");
  });
});

// ===== 스크롤 시 부드럽게 등장 =====
const targets = document.querySelectorAll(
  ".section__head, .info li, .values li, .skill-card, .archive__card, .project, .case, .timeline > li"
);
targets.forEach((el) => el.classList.add("reveal"));

const revealObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    }),
  { threshold: 0.12 }
);
targets.forEach((el) => revealObserver.observe(el));
