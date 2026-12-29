import "./examples.css";
import "./styles.css";
import { getFrameworkExamples } from "./codeExamples";
import { initDeploymentSelector } from "./deploymentExamples";
import { getSiteLocale, initSiteI18n, onSiteLocaleChange, text, type SiteLocale } from "./i18n";

type Cleanup = () => void;
type Mount = (container: HTMLElement) => Promise<Cleanup> | Cleanup;

initSiteI18n();

const backendTabs = [...document.querySelectorAll<HTMLButtonElement>("[data-backend-tab]")];
const backendPanels = [...document.querySelectorAll<HTMLElement>("[data-backend-panel]")];
const backendCodeFile = document.querySelector<HTMLElement>("#backendCodeFile");
for (const tab of backendTabs) {
  tab.addEventListener("click", () => {
    const language = tab.dataset.backendTab;
    for (const item of backendTabs) item.setAttribute("aria-selected", String(item === tab));
    for (const panel of backendPanels) panel.hidden = panel.dataset.backendPanel !== language;
    if (backendCodeFile) backendCodeFile.textContent = language === "python" ? "backend.py" : "backend.js";
  });
}

const frameworks = [
  { id: "vanilla", zh: "原生 JS", en: "Vanilla JS", packageName: "@node-slider-captcha/web-sdk", load: () => import("./demos/vanilla") },
  { id: "react", zh: "React", en: "React", packageName: "@node-slider-captcha/react", load: () => import("./demos/react") },
  { id: "vue", zh: "Vue 3", en: "Vue 3", packageName: "@node-slider-captcha/vue", load: () => import("./demos/vue") },
  { id: "angular", zh: "Angular", en: "Angular", packageName: "@node-slider-captcha/angular", load: () => import("./demos/angular") },
  { id: "svelte", zh: "Svelte 5", en: "Svelte 5", packageName: "@node-slider-captcha/svelte", load: () => import("./demos/svelte") },
  { id: "solid", zh: "SolidJS", en: "SolidJS", packageName: "@node-slider-captcha/solid", load: () => import("./demos/solid") },
  { id: "element", zh: "Web Component", en: "Web Components", packageName: "@node-slider-captcha/element", load: () => import("./demos/element") },
] as const;

type FrameworkId = (typeof frameworks)[number]["id"];

const tabsRoot = document.querySelector<HTMLElement>(".gallery-tabs")!;
const mountRoot = document.querySelector<HTMLElement>("#demoMount")!;
const runtimeName = document.querySelector<HTMLElement>("#runtimeName")!;
const codeFilename = document.querySelector<HTMLElement>("#codeFilename")!;
const codePackage = document.querySelector<HTMLElement>("#codePackage")!;
const runtimeCode = document.querySelector<HTMLElement>("#runtimeCode")!;
let cleanup: Cleanup | null = null;
let selection = 0;
let currentId: FrameworkId = "vanilla";

function frameworkLabel(id: FrameworkId, locale: SiteLocale = getSiteLocale()): string {
  const framework = frameworks.find((item) => item.id === id)!;
  return locale === "zh-CN" ? framework.zh : framework.en;
}

for (const framework of frameworks) {
  const button = document.createElement("button");
  button.type = "button";
  button.role = "tab";
  button.textContent = frameworkLabel(framework.id);
  button.dataset.framework = framework.id;
  button.addEventListener("click", () => void select(framework.id));
  tabsRoot.append(button);
}

async function select(id: FrameworkId): Promise<void> {
  const framework = frameworks.find((item) => item.id === id);
  if (!framework) return;
  currentId = id;
  const current = ++selection;
  cleanup?.();
  cleanup = null;
  mountRoot.innerHTML = `<div class="demo-loading"><span></span><p>${text(`正在加载 ${frameworkLabel(id)} 适配包…`, `Loading the ${frameworkLabel(id)} adapter…`)}</p></div>`;
  runtimeName.textContent = frameworkLabel(id);
  const example = getFrameworkExamples(getSiteLocale())[id];
  codeFilename.textContent = example.filename;
  codePackage.textContent = framework.packageName;
  runtimeCode.textContent = example.code;
  for (const tab of tabsRoot.querySelectorAll<HTMLButtonElement>("button")) tab.setAttribute("aria-selected", String(tab.dataset.framework === id));
  try {
    const module = await framework.load() as { mount: Mount };
    if (current !== selection) return;
    mountRoot.innerHTML = "";
    cleanup = await module.mount(mountRoot);
  } catch (error) {
    if (current !== selection) return;
    mountRoot.innerHTML = `<div class="demo-load-error"><strong>${text("适配示例加载失败", "Failed to load framework demo")}</strong><p>${error instanceof Error ? error.message : String(error)}</p></div>`;
  }
}

const requested = new URLSearchParams(location.search).get("framework");
const initial = frameworks.some((item) => item.id === requested) ? requested as FrameworkId : "vanilla";
void select(initial);
initDeploymentSelector();

onSiteLocaleChange(() => {
  for (const tab of tabsRoot.querySelectorAll<HTMLButtonElement>("button")) {
    const id = tab.dataset.framework as FrameworkId;
    tab.textContent = frameworkLabel(id);
  }
  runtimeCode.textContent = getFrameworkExamples(getSiteLocale())[currentId].code;
  runtimeName.textContent = frameworkLabel(currentId);
  void select(currentId);
});

// Fixed header scroll-spy: all navigation items are anchors in the same document.
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>(".site-nav a[data-section]")];
const tracked = navLinks.map((link) => ({ link, section: document.getElementById(link.dataset.section!) })).filter((item) => item.section);
let scheduled = false;

function updateActiveSection(): void {
  scheduled = false;
  const marker = window.scrollY + 130;
  let active = tracked[0]?.link;
  for (const item of tracked) {
    if (item.section!.offsetTop <= marker) active = item.link;
  }
  for (const link of navLinks) link.classList.toggle("active", link === active);
}

window.addEventListener("scroll", () => {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(updateActiveSection);
}, { passive: true });
window.addEventListener("resize", updateActiveSection, { passive: true });
updateActiveSection();
