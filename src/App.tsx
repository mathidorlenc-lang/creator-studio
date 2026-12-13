import { checkImage } from "./imports.ts";
import { publicLinks } from "./public";
import { Share2, Lightbulb, Bug, GitPullRequest } from "lucide-react";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Menu,
  Palette,
  History,
  SlidersHorizontal,
  Compass,
  CircleHelp,
  CodeXml,
  RectangleVertical,
  RectangleHorizontal,
  MonitorDown,
  Globe,
  PanelTop,
  House,
  Sparkles,
  FolderOpen,
  Users,
  Clapperboard,
  Image,
  Video,
  Library,
  Layers,
  BookOpen,
  Wrench,
  Settings,
  Plus,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  HardDrive,
  Check,
  Trash2,
  ArrowUp,
  ArrowDown,
  Star,
  Copy,
  Download,
  Upload,
  MessageCircle,
  Square,
  Send,
  RefreshCw,
  Pencil,
  PanelLeft,
  FileText,
  Film,
  X,
  Play,
  type LucideIcon,
} from "lucide-react";
import "@fontsource-variable/inter";

import tourFR from "../content/translations/tour-fr.json";
import tourEN from "../content/translations/tour-en.json";
import fr from "../content/translations/fr.json";
import en from "../content/translations/en.json";
import type { State, Project, Item, Chat, Account } from "./schema.ts";
import { kinds, duplicate } from "./schema.ts";
import { compose } from "./context.ts";
import type { Catalog } from "./content.ts";
import { Article } from "./Markdown";
import { web, browser, links, temporary } from "./browser";
import identity from "../content/brand.json";
import { preferred } from "./models";

import "./system.css";
import { fields, relations } from "./fields";
const plan = window.studio,
  api = window.studio || browser,
  uid = () => crypto.randomUUID();
const icons: Record<string, LucideIcon> = {
  home: House,
  quick: Compass,

  assistant: Sparkles,
  projects: FolderOpen,
  people: Users,
  episodes: Film,
  scenes: Clapperboard,
  pictures: Image,
  motion: Video,
  refs: Image,
  master: FileText,
  styles: Palette,
  script: FileText,
  skills: Layers,
  tutorials: BookOpen,
  tools: Wrench,
  settings: Settings,
  detail: FileText,
};
const groups = {
  resources: ["home", "skills", "master", "styles"],
  studio: ["assistant", "projects"],
  extra: ["tutorials", "tools", "quick"],
};
type Boot = { data: State; cat: Catalog; brand: string; version: string };
function App({ data: d, cat, brand, version }: Boot) {
  const tour = d.lang === "fr" ? tourFR : tourEN;
  cat = {
    ...cat,
    ...(d.lang === "en" ? cat.english : {}),
    skills: cat.skills.map((s, i) => ({ ...s, description: tour.skills[i] })),
  };
  const [step, slide] = useState(web || d.welcomed ? -1 : 0);
  const [promptLang, setPromptLang] = useState<"fr" | "en" | undefined>();
  const language = promptLang ?? d.lang;
  const welcome = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (step >= 0 && !welcome.current?.open) welcome.current?.showModal();
  }, [step]);

  function finish(start = false) {
    d.welcomed = true;
    welcome.current?.close();
    slide(-1);
    save();
    void flush();
    if (start) go("home");
  }
  function picture(i: number, cls = "", lazy = false) {
    return (
      <img
        className={cls}
        loading={lazy ? "lazy" : "eager"}
        alt={t("alt" + i)}
        src={cat.media[i + ".webp"]}
      />
    );
  }
  const format = "9:16",
    [mode, setMode] = useState<"inside" | "outside" | "">(""),
    [effort, setEffort] = useState("low"),
    [fallback, setFallback] = useState(""),
    [free, setFree] = useState<number>();
  const menu = useRef<HTMLDialogElement>(null);
  brand = identity.name;
  const [, draw] = useState(0),
    refresh = () => draw((n) => n + 1);
  const [page, pageTo] = useState("home"),
    [collapsed, collapse] = useState(false),
    [selected, select] = useState(""),
    [archived, archive] = useState(false),
    [thread, setThread] = useState(""),
    [notice, notify] = useState(""),
    [disk, status] = useState("saved"),
    [working, work] = useState(false),
    [issue, warn] = useState(""),
    [acc, setAcc] = useState<Account>({ status: "busy", models: [] });
  const [dialog, pop] = useState<{
    title: string;
    value?: string;
    action: (value: string) => void;
  } | null>(null);
  const t = (key: string) =>
    (d.lang === "fr" ? fr : en)[key as keyof typeof fr] || key;

  const scheduled = useRef<number>(0);
  const timer = useRef<number>(0),
    pending = useRef(false),
    dirty = useRef(false);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [page, selected]);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      document
        .querySelectorAll<HTMLDetailsElement>(".past[open]")
        .forEach((panel) => {
          if (e instanceof KeyboardEvent || !panel.contains(e.target as Node)) {
            panel.open = false;
            if (e instanceof KeyboardEvent)
              panel.querySelector("summary")?.focus();
          }
        });
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  function toast(key: string) {
    notify(key);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 2700);
  }
  async function flush() {
    if (pending.current) return;
    pending.current = true;
    status("busy");
    try {
      while (dirty.current) {
        dirty.current = false;
        await api.save(d);
      }
      status("saved");
    } catch {
      dirty.current = true;
      status("writeError");
    } finally {
      pending.current = false;
    }
  }
  function save(target?: Project) {
    if (target) target.updated = Date.now();
    refresh();
    dirty.current = true;
    status("busy");
    clearTimeout(scheduled.current);
    scheduled.current = window.setTimeout(flush, 150);
  }
  function go(key: string, id = "") {
    menu.current?.close();
    if (key === "assistant" && !d.chats.length) {
      newChat();
      return;
    }
    if (web && key !== page)
      history.pushState({ page: key }, "", location.href);
    pageTo(key);
    select(id);

    main.current?.scrollTo(0, 0);
  }
  function confirm(action: () => void) {
    pop({ title: "confirm", action });
  }
  function ask(title: string, action: (name: string) => void, value = "") {
    pop({ title, action, value });
  }
  async function account(action = "status") {
    setAcc({ status: "busy", models: [] });
    try {
      const result = plan
        ? await plan.account(action)
        : { status: "offline", models: [] };
      setAcc(result);
      if (action !== "status") {
        d.model = "";
        setEffort("low");
        save();
        if (action === "login" && result.status === "online") setMode("inside");
      }
    } catch {
      setAcc({ status: "network", models: [] });
    }
  }
  useEffect(() => {
    void account();
    if (!web)
      window.studio
        .space()
        .then(setFree)
        .catch(() => {});
    const back = (event: PopStateEvent) => {
      menu.current?.close();
      const value = event.state?.page;
      pageTo(Object.hasOwn(icons, value) ? value : "home");
      select("");
    };
    if (web) window.addEventListener("popstate", back);
    const visibility = () => {
      if (document.hidden && dirty.current) void flush();
    };
    document.addEventListener("visibilitychange", visibility);
    const guard = (e: BeforeUnloadEvent) => {
      if (pending.current || dirty.current) {
        e.preventDefault();
        void flush().then(() => {
          if (!web && !pending.current && !dirty.current) window.close();
        });
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => {
      window.removeEventListener("popstate", back);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("beforeunload", guard);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = d.lang;
  }, [d.lang]);
  const p = d.projects.find((v) => v.id === d.active);
  const c = d.chats.find((x) => x.id === thread) || d.chats[0];
  const active = d.projects.filter((v) => !v.archive);
  const mounted = useRef(false);
  useEffect(() => {
    document.title = t(page) + " · " + brand;
    if (mounted.current) main.current?.focus({ preventScroll: true });
    mounted.current = true;
    main.current?.scrollTo(0, 0);
  }, [page, selected, d.lang]);
  const model = preferred(acc.models, d.model);
  const inside =
    !!plan && mode !== "outside" && acc.status === "online" && !!model;
  const webLinks = web ? links : publicLinks(identity, version);
  const source = webLinks.repository || (web && links.source);
  async function shareSite() {
    const url = webLinks.site;
    if (!url) return;
    if (web && navigator.share) {
      try {
        await navigator.share({ title: brand, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await api.copy(url);
      toast("linkCopied");
    } catch {
      setFallback(url);
    }
  }
  function communityLink(url: string, key: string, Icon: LucideIcon) {
    if (!url) return null;
    return web ? (
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Icon />
        {t(key)}
      </a>
    ) : (
      btn(key, () => open(url), Icon, "link")
    );
  }
  const infoLinks = (
    <div className="sourceLinks">
      {source &&
        (web ? (
          <a href={source} target="_blank" rel="noopener noreferrer">
            <CodeXml />
            {t("source")}
          </a>
        ) : (
          btn("source", () => open(identity.repository), CodeXml)
        ))}
      {web && links.windows && (
        <a href={links.windows} target="_blank" rel="noopener noreferrer">
          <MonitorDown />
          {t("desktop")}
        </a>
      )}
    </div>
  );
  const connected = acc.status === "online";
  const date = (v: number) =>
    new Date(v).toLocaleDateString(d.lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const open = (url: string) => api.open(url).catch(() => toast("error"));
  const copy = (s: string) =>
    api
      .copy(s)
      .then(() => toast("copied"))
      .catch(() => setFallback(s));
  const download = (type: string, data: unknown) =>
    api
      .download({ type, data })
      .then((ok) => {
        if (ok) toast(web ? "downloadHelp" : "saved");
      })
      .catch(() => toast("error"));
  const article = (body: string) => (
    <Article {...{ body, copy, open, media: cat.media, label: t("copy") }} />
  );
  function btn(
    key: string,
    action: () => void,
    Icon?: LucideIcon,
    cls = "",
    disabled = false,
  ) {
    return (
      <button
        key={key}
        className={cls}
        aria-current={cls === "active" ? "page" : undefined}
        title={t(key)}
        aria-label={t(key)}
        onClick={action}
        disabled={disabled}
      >
        {Icon && <Icon />}
        {!cls.includes("icon") && t(key)}
      </button>
    );
  }
  function choose(
    value: string,
    list: string[][],
    change: (v: string) => void,
    label: string,
  ) {
    return (
      <select
        aria-label={t(label)}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {list.map(([id, n]) => (
          <option key={id} value={id}>
            {n}
          </option>
        ))}
      </select>
    );
  }
  function field(
    key: string,
    value: string,
    set: (v: string) => void,
    multi = false,
  ) {
    return (
      <label key={key} className={multi ? "wide" : ""}>
        {t(key)}
        {multi ? (
          <textarea
            rows={key === "script" || key === "prompt" ? 7 : 3}
            maxLength={100000}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        ) : (
          <input
            maxLength={180}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </label>
    );
  }
  function switchProject(id: string, next = "script") {
    d.active = id;
    save();
    go(next);
  }
  function create(next = "script") {
    ask("new", (name) => {
      const project: Project = {
        id: uid(),
        name,
        created: Date.now(),
        updated: Date.now(),
        archive: false,
        fields: {
          format,
          language: d.lang === "fr" ? "Français" : "English",
        },
        items: [],
      };
      d.projects.unshift(project);
      switchProject(project.id, next);
    });
  }
  function pack(v: Project) {
    return {
      version: 1 as const,
      project: v,
      chats: d.chats.filter((x) => x.project === v.id),
    };
  }
  function insert(data: ReturnType<typeof pack>, clone = false) {
    const copy = duplicate(data);
    if (clone) {
      copy.project.name += " (2)";
      copy.project.created = Date.now();
    }
    d.projects.unshift(copy.project);
    d.chats.unshift(...copy.chats);
    switchProject(copy.project.id);
  }
  const restore = () =>
    api
      .restore()
      .then((r) => {
        if (r) {
          if (web) for (const i of r.project.items) delete i.asset;
          insert(r);
        }
      })
      .catch(() => toast("error"));
  const newProject = () => btn("new", () => create(), Plus, "primary");
  const accountBtn = () =>
    btn(
      "connect",
      () => account("login"),
      undefined,
      "white",
      acc.status === "busy" || working,
    );
  function listProjects(home = false) {
    const list = d.projects
      .filter((v) => v.archive === (home ? false : archived))
      .sort((a, b) => b.updated - a.updated)
      .slice(0, home ? 4 : undefined);
    return list.length ? (
      <div className="list">
        {list.map((v) => (
          <button key={v.id} onClick={() => switchProject(v.id)}>
            <span className="tile">
              <FolderOpen />
            </span>
            <strong>{v.name}</strong>
            <small>
              {v.fields.format}　 {date(v.updated)}
            </small>
            <ChevronRight />
          </button>
        ))}
      </div>
    ) : (
      <div className="empty">
        <FolderOpen />
        <h3>{t(!home && archived ? "none" : "emptyProjects")}</h3>
      </div>
    );
  }
  function providerChoice() {
    return choose(
      d.provider || "chatgpt",
      [
        ...cat.tools
          .filter((x) => ["chatgpt", "claude", "gemini"].includes(x.id))
          .map((x) => [x.id, x.name]),
        ["other", t("other")],
      ],
      (id) => {
        d.provider = id as State["provider"];
        save();
      },
      "provider",
    );
  }
  function quick() {
    return (
      <>
        <h1>{t("quickTitle")}</h1>
        <div className="steps">
          {cat.chapters.map((x, i) => {
            const Icon = [Compass, FileText, Image, Video, MessageCircle, Film][
              i
            ];
            return (
              <button key={x.id} onClick={() => go("tutorials", x.id)}>
                <Icon />
                <span>
                  <strong>{x.title}</strong>
                  <small>{x.description}</small>
                </span>
                <ChevronRight />
              </button>
            );
          })}
        </div>
        <details>
          <summary>{t("guideFAQ")}</summary>
          {cat.faq.map((x) => (
            <details key={x.id}>
              <summary>{x.name}</summary>
              <p>{x.description}</p>
            </details>
          ))}
        </details>
      </>
    );
  }
  function home() {
    return (
      <>
        <section className="landing">
          {picture(3, "portrait")}
          <div>
            <h1>
              {t("hero")} <em>{t("headline")}</em>
            </h1>
            <p>{t("intro")}</p>
            <div className="actions">
              {btn("explore", () => go("skills"), Layers, "primary")}
              {btn(
                language === d.lang
                  ? "copyMaster"
                  : t("copyMaster") + " · " + language.toUpperCase(),
                () => copy(cat.director[language]),
                Copy,
              )}
            </div>
            <div className="paths">
              {btn("styles", () => go("styles"), Palette, "link")}
              {btn("tutorials", () => go("tutorials"), BookOpen, "link")}
            </div>
          </div>
        </section>
        <section className="showcase">
          <h2>{t("homeSkills")}</h2>
          <div className="trio">
            {cat.skills.map((x, i) => {
              const Icon = [FileText, Image, Video][i];
              return (
                <button key={x.id} onClick={() => go("skills", x.id)}>
                  <Icon />
                  <strong>{x.name}</strong>
                  <ArrowRight />
                  <span>{x.description}</span>
                </button>
              );
            })}
          </div>
          <div className="distinction">
            <p>{t("difference")}</p>
            {btn("master", () => go("master"), FileText, "link")}
          </div>
          {web && links.windows && (
            <section className="winLinks">
              <p>{t("desktopPitch")}</p>
              <div className="row">
                <a href={links.windows}>
                  <MonitorDown />
                  {t("windows")}
                </a>
                {links.portable !== links.windows && <a href={links.portable}>{t("portable")}</a>}
                <a href={links.checksums}>SHA-256</a>
              </div>
              <small>{t("winNote")}</small>
            </section>
          )}
          <footer className="community">
            <strong>{t("communityTitle")}</strong>
            <p>{t("communityIntro")}</p>
            <div className="quietActions">
              {communityLink(webLinks.repository, "support", Star)}
              {communityLink(webLinks.feature, "suggestIdea", Lightbulb)}
              {communityLink(webLinks.bug, "reportBug", Bug)}
              {webLinks.site && btn("shareSite", shareSite, Share2, "link")}
              {communityLink(webLinks.contribute, "contribute", GitPullRequest)}
            </div>
          </footer>
        </section>
      </>
    );
  }
  function skillText(x: Catalog["skills"][number]) {
    return [
      x.body,
      ...x.resources
        .filter((r) => r.name.endsWith(".md"))
        .map((r) => r.name + "\n" + r.body),
    ].join("\n\n");
  }
  function resources() {
    if (page === "master")
      return (
        <section className="masterReader">
          <h1>{t("masterTitle")}</h1>
          <p>{t("masterDesc")}</p>
          <div className="row">
            {choose(
              language,
              [
                ["fr", "Français"],
                ["en", "English"],
              ],
              (val) => setPromptLang(val as "fr" | "en"),
              "promptLanguage",
            )}
            {btn(
              "copyFull",
              () => copy(cat.director[language]),
              Copy,
              "primary",
            )}
            {btn("openGPT", () => open("https://chatgpt.com"), ArrowUpRight)}
          </div>
          <p>{t("howMaster")}</p>
          {btn(
            "getMaster",
            () => download("master", language),
            Download,
            "link",
          )}
          <details>
            <summary>{t("readMaster")}</summary>
            <div lang={language}>
              {article(cat.director[language].replace(/^# (.*)$/m, "**$1**"))}
            </div>
          </details>
          <p>{t("difference")}</p>
          {btn("explore", () => go("skills"), Layers, "link")}
        </section>
      );
    if (page === "tutorials") {
      const chapter = cat.chapters.find((x) => x.id === selected);
      if (!chapter)
        return (
          <div className="steps">
            {cat.chapters.map((x, i) => (
              <button key={x.id} onClick={() => go("tutorials", x.id)}>
                <b>0{i + 1}</b>
                <span>
                  <strong>{x.name}</strong>
                  <small>{x.description}</small>
                </span>
                {d.completed?.includes(x.id) ? (
                  <Check aria-label={t("completed")} />
                ) : (
                  <ChevronRight />
                )}
              </button>
            ))}
          </div>
        );
      const index = cat.chapters.indexOf(chapter),
        done = d.completed?.includes(chapter.id);
      return (
        <section key={chapter.id} className="reading">
          {btn("tutorials", () => go("tutorials"), BookOpen, "link")}
          <small> · 0{index + 1} / 06</small>
          <h1>{chapter.name}</h1>
          {btn(
            "chapterAsk",
            () =>
              newChat(
                undefined,
                undefined,
                undefined,
                undefined,
                chapter.id,
                chapter.name,
              ),
            Sparkles,
            "link",
            working,
          )}
          {index === 2 && (
            <figure>
              {picture(2)}
              <figcaption>{t("framing")}</figcaption>
            </figure>
          )}
          {article(chapter.body)}
          <details key={chapter.id} className="deeper">
            <summary>{t("deeper")}</summary>
            {article(chapter.advanced)}
            {btn(
              "askMore",
              () =>
                newChat(
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  chapter.id + "-deep",
                  chapter.name + " · " + t("deeper"),
                ),
              Sparkles,
              "link",
              working,
            )}
          </details>
          <div className="row">
            {btn(
              done ? "completed" : "finishChapter",
              () => {
                const ids = d.completed || [];
                d.completed = done
                  ? ids.filter((x) => x !== chapter.id)
                  : [...ids, chapter.id];
                save();
              },
              Check,
              done ? "link" : "primary",
            )}
            {index > 0 &&
              btn(
                "prev",
                () => go("tutorials", cat.chapters[index - 1].id),
                undefined,
                "link",
              )}
            {index < 5 &&
              btn(
                "next",
                () => go("tutorials", cat.chapters[index + 1].id),
                ArrowRight,
                "link",
              )}
          </div>
        </section>
      );
    }
    if (page === "styles")
      return (
        <section className="prism">
          <h1>Prism Glass</h1>
          <p>{t("styleDesc")}</p>
          <small lang="fr">{t("series")}</small>
          {(["jack", "family"] as const).map((id, i) => (
            <section key={id} className="sample">
              <img
                src={cat.media[id + ".png"]}
                alt={t(i ? "familyAlt" : "refAlt")}
                width={941}
                height={1672}
              />
              <div>
                <h2>{t(i ? "sceneExample" : "reference")}</h2>
                <p>{t(i ? "sceneDesc" : "refDesc")}</p>
                <div className="row">
                  {btn(
                    "copyPrompt",
                    () => copy(cat.director[id]),
                    Copy,
                    "primary",
                  )}
                  {!i &&
                    btn(
                      "styleUse",
                      () =>
                        newChat(
                          undefined,
                          undefined,
                          undefined,
                          1,
                          "img2",
                          "Prism Glass",
                          t("styleDraft"),
                        ),
                      Sparkles,
                      "link",
                      working,
                    )}
                </div>
                <details>
                  <summary>{t("showPrompt")} · EN</summary>
                  <pre lang="en">{cat.director[id]}</pre>
                </details>
              </div>
            </section>
          ))}
        </section>
      );
    if (page === "skills")
      return (
        <div className="skillRows" key={selected}>
          <p>{t("useGuide")}</p>
          <small>{t("skillNote")}</small>
          <div className="quietActions">
            {btn(
              "downloadThree",
              () => download("skills", null),
              Download,
              "link",
            )}
            {btn(
              "copyThree",
              () =>
                copy(
                  cat.skills
                    .map(
                      (x, i) =>
                        "# " + (i + 1) + ". " + x.name + "\n\n" + skillText(x),
                    )
                    .join("\n\n---\n\n"),
                ),
              Copy,
              "link",
            )}
          </div>
          {cat.skills
            .map((x, i) => ({ x, i }))
            .sort(
              (a, b) =>
                Number(b.x.id === selected) - Number(a.x.id === selected),
            )
            .map(({ x, i }) => {
              const Icon = [FileText, Image, Video][i];
              return (
                <section key={x.id}>
                  <Icon />
                  <div>
                    <h2>{x.name}</h2>
                    <p>{x.description}</p>
                    <div className="row">
                      {" "}
                      {btn(
                        "copyAll",
                        () => copy(skillText(x)),
                        Copy,
                        "primary",
                      )}
                      {btn(
                        "use",
                        () =>
                          newChat(
                            undefined,
                            undefined,
                            undefined,
                            i,
                            undefined,
                            x.name,
                          ),
                        Sparkles,
                        "",
                        working,
                      )}
                      {btn(
                        "download",
                        () => download("skill", i),
                        Download,
                        "link",
                      )}
                    </div>
                    <details open={selected === x.id || undefined}>
                      <summary>{t("showSkill")}</summary>

                      {article(
                        x.body.replace(
                          /^---\r?\n([\s\S]*?)\r?\n---/,
                          (_, meta: string) =>
                            meta
                              .split(/\r?\n/)
                              .map((line) => "> " + line + "  ")
                              .join("\n"),
                        ),
                      )}
                      {x.resources.map((r) => (
                        <details key={r.name}>
                          <summary>{r.name}</summary>
                          {r.name.endsWith(".md") ? (
                            article(r.body)
                          ) : (
                            <pre>{r.body}</pre>
                          )}
                          {btn("copy", () => copy(r.body), Copy)}
                        </details>
                      ))}
                    </details>
                  </div>
                </section>
              );
            })}
        </div>
      );
    return (
      <>
        <p>{t("toolAccess")}</p>
        {[0, 4].map((start) => (
          <section key={start}>
            <h2>{t(start ? "alternatives" : "method")}</h2>
            <div className="steps">
              {cat.tools.slice(start, start + 4).map((x, i) => (
                <button key={x.id} onClick={() => open(x.url)}>
                  <span>
                    <strong>{x.name}</strong>
                    <small>{tour.tools[start + i]}</small>
                  </span>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </section>
        ))}
        <details>
          <summary>{t("compare")}</summary>
          {cat.tools
            .filter((x) => ["grok", "flow", "seedance"].includes(x.id))
            .map((x) => (
              <section key={x.id}>
                <h3>{x.name}</h3>
                <p>{x.description}</p>
                {btn(
                  t("sourceDate") +
                    " " +
                    new Date(
                      cat.sources[x.source].checked + "T12:00:00Z",
                    ).toLocaleDateString(d.lang, { timeZone: "UTC" }),
                  () => open(cat.sources[x.source].url),
                  ArrowUpRight,
                  "link",
                )}
              </section>
            ))}
        </details>
      </>
    );
  }
  function detail(v: Project) {
    return (
      <>
        <div className="row">
          {btn("export", () => download("project", pack(v)), Download)}
          {btn("duplicate", () => insert(pack(v), true), Copy)}
          {btn(v.archive ? "restore" : "archive", () => {
            v.archive = !v.archive;
            save(v);
            archive(v.archive);
            d.active = "";
            save();
            go("projects");
          })}
          {btn(
            "delete",
            () =>
              confirm(() => {
                d.projects = d.projects.filter((x) => x !== v);
                d.chats = d.chats.filter((x) => x.project !== v.id);
                d.active = "";
                save();
                go("projects");
              }),
            Trash2,
            "danger",
            working,
          )}
        </div>
        <p>
          {t("created")} {date(v.created)}　{t("updated")} {date(v.updated)}
        </p>
        {form(v, v)}
        <h2>{t("chats")}</h2>
        {btn("newChat", () => newChat(v), Plus, "", working)}
        {d.chats
          .filter((x) => x.project === v.id)
          .map((x) => (
            <button
              key={x.id}
              onClick={() => {
                setThread(x.id);
                go("assistant");
              }}
            >
              {x.name}
            </button>
          ))}
      </>
    );
  }
  function form(v: Project, x: Item | Project) {
    const kind = "kind" in x ? x.kind : "detail";
    const essentials = {
      people: ["physical"],
      scenes: ["script"],
      episodes: ["script"],
      pictures: ["prompt"],
      motion: ["prompt"],
      refs: ["notes"],
      detail: ["concept"],
    }[kind];
    const controls = (keys: string[]) =>
      keys.map((key) =>
        key === "progress" ? (
          <label key={key}>
            {t(key)}
            {choose(
              x.fields.progress || "todo",
              ["todo", "doing", "done"].map((k) => [k, t(k)]),
              (s) => {
                x.fields.progress = s;
                save(v);
              },
              key,
            )}
          </label>
        ) : (
          field(
            key,
            x.fields[key] || "",
            (value) => {
              x.fields[key] = value;
              save(v);
            },
            ![
              "language",
              "format",
              "age",
              "style",
              "duration",
              "role",
              "voice",
            ].includes(key),
          )
        ),
      );
    const rest = fields[kind].split(" ").filter((k) => !essentials.includes(k));
    return (
      <>
        <div className={"form " + kind + "Form"}>
          {field("name", x.name, (n) => {
            x.name = n;
            save(v);
          })}
          {controls(essentials)}
        </div>
        {rest.length > 0 && (
          <details className="optional">
            <summary>{t("detailsMore")}</summary>
            <div className="form">{controls(rest)}</div>
          </details>
        )}
      </>
    );
  }
  function add(
    v: Project,
    kind: Item["kind"],
    name: string,
    prompt = "",
    src?: string,
  ) {
    const x: Item = {
      id: uid(),
      name,
      kind,
      fields: { prompt },
      links: [],
      versions: [],
      src,
    };
    v.items.push(x);
    save(v);
    go(kind, x.id);
    return x;
  }
  async function importImages(v: Project, files: File[], link?: Item) {
    try {
      if (
        files.length > 50 ||
        files.reduce((total, file) => total + file.size, 0) > 64000000
      )
        throw Error();
      const images = [];
      for (const f of files) {
        if (f.size > 8e6) throw Error();
        const src = await new Promise<string>((ok, bad) => {
          const r = new FileReader();
          r.onload = () => ok(String(r.result));
          r.onerror = bad;
          r.readAsDataURL(f);
        });
        checkImage(src);
        const img = new window.Image();
        img.src = src;
        await img.decode();
        images.push({ src, name: f.name });
      }
      for (const i of images) {
        const stored = web
          ? { src: i.src }
          : await window.studio.storeImage(i.src);
        const x = add(v, "refs", i.name, "", stored.src);
        if (stored.asset) x.asset = stored.asset;
        if (link) {
          link.links.push(x.id);
          x.links.push(link.id);
        }
      }
      save(v);
      go(link?.kind || "refs", link?.id);
    } catch {
      toast("error");
    }
  }
  const upload = (v: Project, link?: Item) => (
    <label className="upload">
      <Upload />
      {t("importImg")}
      <input
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          void importImages(v, Array.from(e.target.files || []), link);
          e.target.value = "";
        }}
      />
    </label>
  );
  function workspace(v: Project) {
    const kind = page as Item["kind"],
      items = v.items.filter((i) => i.kind === kind),
      x = items.find((i) => i.id === selected);
    const isPrompt = kind === "pictures" || kind === "motion";
    function swap(i: Item, j: Item) {
      const a = v.items.indexOf(i),
        b = v.items.indexOf(j);
      [v.items[a], v.items[b]] = [j, i];
      save(v);
    }
    if (!x)
      return (
        <>
          <div className="between">
            <h2>
              {t(page)} · {items.length}
            </h2>
            <div className="row">
              {kind === "refs"
                ? upload(v)
                : btn(
                    "add",
                    () => ask("name", (n) => add(v, kind, n)),
                    Plus,
                    "primary",
                  )}
              {btn(
                "ask",
                () => newChat(v, undefined, kind),
                Sparkles,
                "",
                working,
              )}
            </div>
          </div>
          {kind === "refs" && <p>{t("limit")}</p>}
          {!items.length ? (
            <div className="empty">{t("nothingYet")}</div>
          ) : (
            <div className="list">
              {items.map((i, n) => (
                <div className="row" key={i.id}>
                  <button className="grow" onClick={() => select(i.id)}>
                    {i.src && <img alt="" className="thumb" src={i.src} />}
                    {n + 1}. {i.name}
                    {kind === "scenes" && (
                      <small>{t(i.fields.progress || "todo")}</small>
                    )}
                    <ChevronRight />
                  </button>
                  {n > 0 &&
                    btn("up", () => swap(i, items[n - 1]), ArrowUp, "icon")}
                  {n < items.length - 1 &&
                    btn("down", () => swap(i, items[n + 1]), ArrowDown, "icon")}
                </div>
              ))}
            </div>
          )}
        </>
      );
    return (
      <>
        <div className="between">
          {btn("back", () => select(""))}
          <div className="row">
            {btn(
              "use",
              () => newChat(v, x, kind),
              Sparkles,
              "primary",
              working,
            )}
            <details className="itemMore">
              <summary aria-label={t("moreActions")}>•••</summary>{" "}
              {btn(
                "delete",
                () =>
                  confirm(() => {
                    v.items = v.items.filter((i) => i !== x);
                    for (const i of v.items) {
                      i.links = i.links.filter((id) => id !== x.id);
                      i.results = i.results?.filter((id) => id !== x.id);
                    }
                    for (const a of d.chats) {
                      a.photos = a.photos.filter((id) => id !== x.id);
                      if (a.focus === x.id) a.focus = "";
                    }
                    save(v);
                    select("");
                  }),
                Trash2,
                "danger",
                working,
              )}
            </details>
          </div>
        </div>
        {x.asset && !x.src && <p role="alert">{t("missing")}</p>}
        {x.src && (
          <>
            <Original key={x.id} item={x} />
            {btn(
              "download",
              () =>
                x.asset && !web
                  ? window.studio
                      .original(x.asset)
                      .then((s) => download("image", s))
                      .catch(() => toast("missing"))
                  : download("image", x.src),
              Download,
            )}
          </>
        )}
        {form(v, x)}
        {isPrompt && (
          <>
            <div className="row">
              {btn(
                "copy",
                () => copy(x.fields.prompt),
                Copy,
                "primary",
                !x.fields.prompt,
              )}
              {btn(
                "version",
                () => {
                  x.versions.unshift(x.fields.prompt);
                  save(v);
                },
                Plus,
                "",
                !x.fields.prompt,
              )}
              {cat.tools
                .filter((a) =>
                  kind === "pictures"
                    ? ["chatgpt", "gemini"].includes(a.id)
                    : ["grok", "flow", "seedance"].includes(a.id),
                )
                .map((a) => btn(a.name, () => open(a.url), ArrowUpRight))}
            </div>
            {x.versions.map((s, i) => (
              <details key={i}>
                <summary>
                  {t("versions")} · {x.versions.length - i}
                </summary>
                <pre>{s}</pre>
                {btn("copy", () => copy(s), Copy)}
                {btn("restore", () => {
                  if (x.fields.prompt) x.versions.unshift(x.fields.prompt);
                  x.fields.prompt = s;
                  save(v);
                })}
              </details>
            ))}
          </>
        )}
        <details className="connections">
          <summary>
            {t("links")} {x.links.length || ""}
          </summary>
          {relations[kind]
            .filter((k) => k === "refs" || v.items.some((i) => i.kind === k))
            .map((k) => (
              <div key={k}>
                <h3>{t(k)}</h3>
                <div className="row">
                  {v.items
                    .filter((i) => i.kind === k)
                    .map((i) => {
                      const linked = x.links.includes(i.id);
                      return (
                        <button
                          key={i.id}
                          aria-pressed={linked}
                          onClick={() => {
                            for (const [a, b] of [
                              [x, i],
                              [i, x],
                            ])
                              a.links = linked
                                ? a.links.filter((key) => key !== b.id)
                                : [...new Set([...a.links, b.id])];
                            save(v);
                          }}
                        >
                          {i.src && (
                            <img alt="" className="thumb" src={i.src} />
                          )}
                          {linked && <Check />}
                          {i.name}
                        </button>
                      );
                    })}
                  {k === "refs"
                    ? upload(v, x)
                    : !v.items.some((i) => i.kind === k) && (
                        <small>{t("none")}</small>
                      )}
                </div>
              </div>
            ))}
          {isPrompt &&
            v.items.some(
              (i) => i.kind === "refs" && i.links.includes(x.id),
            ) && (
              <>
                <h3>{t("result")}</h3>
                <div className="row">
                  {v.items
                    .filter((i) => i.kind === "refs" && i.links.includes(x.id))
                    .map((i) => (
                      <button
                        key={i.id}
                        aria-pressed={x.results?.includes(i.id) || false}
                        onClick={() => {
                          x.results = x.results?.includes(i.id)
                            ? x.results.filter((id) => id !== i.id)
                            : [...(x.results || []), i.id];
                          save(v);
                        }}
                      >
                        <img alt="" className="thumb" src={i.src} />
                        {i.name}
                      </button>
                    ))}
                </div>
              </>
            )}
        </details>
        {kind === "scenes" &&
          v.items
            .filter((i) => isText(i) && i.links.includes(x.id))
            .map((i) => (
              <button key={i.id} onClick={() => go(i.kind, i.id)}>
                {i.name} ↗
              </button>
            ))}
      </>
    );
  }
  function isText(i: Item) {
    return ["pictures", "motion"].includes(i.kind);
  }

  function newChat(
    v?: Project,
    x?: Item,
    kind?: string,
    skill?: number,
    lesson?: string,
    title?: string,
    prefill?: string,
  ) {
    const a: Chat = {
      id: uid(),
      lesson,
      name: title || x?.name || t("newChat"),
      project: v?.id || "",
      focus: x?.id || "",
      photos: [],
      draft: prefill ?? (kind ? t("generate") + " · " + t(kind) + "\n" : ""),
      skills:
        skill !== undefined
          ? [skill]
          : kind
            ? [kind === "motion" ? 2 : kind === "pictures" ? 1 : 0]
            : [],
      messages: [],
    };
    d.chats.unshift(a);
    save();
    setThread(a.id);
    go("assistant");
    warn("");
  }
  async function run(a: Chat, v?: Project, redo = false) {
    if (!plan || !model || working) return;
    const messages = a.messages.slice();
    const last = redo ? messages.pop() : undefined;
    const prior = redo ? messages.pop() : undefined;
    const draft = prior?.content || a.draft,
      photos = prior?.photos || a.photos;
    const photosSelected =
      v?.items
        .filter((i) => i.src && photos.includes(i.id))
        .map(async (i) =>
          i.asset && !web ? await window.studio.original(i.asset) : i.src!,
        ) || [];
    let images: string[];
    try {
      images = await Promise.all(photosSelected);
    } catch {
      toast("missing");
      return;
    }
    if (images.length !== photos.length) {
      toast("missing");
      return;
    }
    if (images.length && !model.vision) {
      toast("noVision");
      return;
    }
    const context = compose(cat, { ...a, draft, messages }, v);
    if (context.instructions.length > 500000) {
      warn("contextLimit");
      return;
    }
    const reply = { role: "assistant" as const, content: "" };
    if (!messages.length && a.name === t("newChat"))
      a.name = draft.slice(0, 55);
    a.messages = [...messages, { role: "user", content: draft, photos }, reply];
    if (!redo) {
      a.draft = "";
      a.awaiting = false;
      a.photos = [];
    }
    work(true);
    warn("");
    refresh();
    let finished = false;
    const off = plan.delta((s) => {
      if (finished) return;
      reply.content += s;
      refresh();
      const box = document.querySelector(".stream");
      if (box)
        requestAnimationFrame(() => {
          box.scrollTop = box.scrollHeight;
        });
    });
    try {
      const { status: result, text: finalText } = await plan.generate({
        ...context,
        images,
        model: model.slug,
        effort: model.efforts.includes(effort) ? effort : undefined,
      });
      finished = true;
      reply.content = finalText;
      warn(result);
      if (result === "unavailable") await account();
      if (["expired", "denied"].includes(result))
        setAcc({ status: result, models: [] });
    } catch {
      warn("service");
    } finally {
      finished = true;
      off();
      if (!reply.content) {
        a.messages = last && prior ? [...messages, prior, last] : messages;
        if (!redo) {
          a.draft = draft;
          a.photos = photos;
        }
      }
      save(v);
      work(false);
    }
  }
  function assistant() {
    const a = c,
      v = d.projects.find((x) => x.id === a?.project);
    if (!inside && mode !== "outside")
      return (
        <section className="connect gateway">
          <Sparkles />
          <h2>{t(!plan ? "webGate" : "gate")}</h2>
          {a?.lesson || a?.skills.length ? <strong>{a.name}</strong> : null}
          {!plan ? (
            <>
              {links.windows && (
                <div className="sourceLinks">
                  <a
                    href={links.windows}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MonitorDown />
                    {t("desktop")}
                  </a>
                </div>
              )}
              <p>{t("unsigned")}</p>
            </>
          ) : (
            <>
              <p>{t("planHint")}</p>
              {!["offline", "disconnected"].includes(acc.status) && (
                <p role="status">{t(acc.status)}</p>
              )}
              {accountBtn()}{" "}
              {btn("reveal", () => go("settings"), Settings, "link")}
            </>
          )}
          <hr />
          <p>{t("startExternal")}</p>
          {btn(
            "prepare",
            () => {
              setMode("outside");
              warn("");
            },
            Copy,
            !plan ? "primary" : "",
          )}
        </section>
      );
    const context = a && compose(cat, a, v);
    const summary =
      context &&
      [
        context.instructions,
        ...context.history.map((m) => m.role + " — " + m.content),
        context.text,
      ].join("\n\n");
    const activeSkills = context?.skills || [];
    if (!a) return btn("newChat", () => newChat(), Plus, "primary");
    const provider = cat.tools.find((x) => x.id === (d.provider || "chatgpt"));
    const receiving = !inside && a.awaiting;
    const transfer = () => {
      if (!a.draft.trim()) return;
      void copy(summary);
      a.awaiting = true;
      save();
      requestAnimationFrame(() =>
        document
          .querySelector(".writeBox")
          ?.scrollIntoView({ block: "nearest" }),
      );
    };
    function submit() {
      if (working || !a.draft.trim()) return;
      if (inside) {
        if (model && connected) void run(a, v);
      } else transfer();
    }
    return (
      <div key={a.id} className="conversation">
        <div className="chatbar">
          {!plan
            ? btn("backward", () => setMode(""), undefined, "link")
            : choose(
                inside ? "inside" : "outside",
                [
                  ["inside", t("inside")],
                  ["outside", t("outside")],
                ],
                (value) => {
                  if (!working) {
                    setMode(value as "inside" | "outside");
                    warn("");
                  }
                },
                "chatMode",
              )}
          {!inside && providerChoice()}
          {v &&
            btn(
              v.name,
              () =>
                switchProject(
                  v.id,
                  v.items.find((x) => x.id === a.focus)?.kind || "script",
                ),
              FolderOpen,
              "link",
            )}
          <span className="grow" />
          {btn("newChat", () => newChat(v), Plus, "icon", working)}
          <details className="past" name="chatMenu">
            <summary aria-label={t("history")} title={t("history")}>
              <History />
            </summary>
            <div>
              {d.chats.map((x) => (
                <button
                  key={x.id}
                  disabled={working}
                  className={a === x ? "active" : ""}
                  onClick={(e) => {
                    e.currentTarget.closest("details")!.open = false;
                    setThread(x.id);
                    warn("");
                  }}
                >
                  {x.name}
                </button>
              ))}
            </div>
          </details>
          <details className="past" name="chatMenu">
            <summary aria-label={t("options")} title={t("options")}>
              <SlidersHorizontal />
            </summary>
            <div>
              <div className="row titleRow">
                <b className="grow">{a.name}</b>
                {btn(
                  "rename",
                  () =>
                    ask(
                      "rename",
                      (n) => {
                        a.name = n;
                        save();
                      },
                      a.name,
                    ),
                  Pencil,
                  "icon",
                  working,
                )}
                {btn(
                  "delete",
                  () =>
                    confirm(() => {
                      d.chats = d.chats.filter((x) => x !== a);
                      save();
                    }),
                  Trash2,
                  "icon danger",
                  working,
                )}
              </div>
              <fieldset disabled={working}>
                <div className="row">
                  {choose(
                    a.project,
                    [["", t("free")], ...d.projects.map((i) => [i.id, i.name])],
                    (id) => {
                      a.project = id;
                      a.focus = "";
                      a.photos = [];
                      save();
                    },
                    "project",
                  )}
                  {v &&
                    choose(
                      a.focus,
                      [
                        ["", t("focus")],
                        ...v.items
                          .filter((i) => !i.src)
                          .map((i) => [i.id, i.name]),
                      ],
                      (id) => {
                        a.focus = id;
                        save();
                      },
                      "focus",
                    )}

                  {!v &&
                    btn(
                      "new",
                      () =>
                        ask("new", (name) => {
                          const id = uid();
                          d.projects.unshift({
                            id,
                            name,
                            fields: { format, language: d.lang },
                            created: Date.now(),
                            updated: Date.now(),
                            archive: false,
                            items: [],
                          });
                          a.project = id;
                          d.active = id;
                          save();
                        }),
                      Plus,
                      "link",
                    )}
                </div>
                {context?.knowledge.length > 0 && (
                  <details className="knowledge">
                    <summary>
                      {t("sourcesUsed")} · {context.knowledge.length}
                    </summary>
                    {context.knowledge.map((v) => (
                      <p key={v}>{v}</p>
                    ))}
                  </details>
                )}
                <details className="skillMenu">
                  <summary>
                    {t("skills")} ·{" "}
                    {activeSkills.map((n) => cat.skills[n].name).join(", ") ||
                      t("auto")}
                  </summary>
                  <p>{t("chooseRole")}</p>
                  {cat.skills.map((s, i) => (
                    <button
                      key={i}
                      aria-pressed={a.skills.includes(i)}
                      onClick={() => {
                        a.skills = a.skills.includes(i)
                          ? a.skills.filter((n) => n !== i)
                          : [...a.skills, i];
                        save();
                      }}
                    >
                      {s.name}
                    </button>
                  ))}
                </details>

                {inside && model && (
                  <details>
                    <summary>
                      {t("advanced")} · {model.name}
                    </summary>
                    <p>{t("economy")}</p>
                    <div className="row">
                      {choose(
                        model.slug,
                        acc.models.map((m) => [m.slug, m.name]),
                        (slug) => {
                          d.model = slug;
                          setEffort("low");
                          save();
                        },
                        "model",
                      )}
                      {model.efforts.length > 0 &&
                        choose(
                          model.efforts.includes(effort) ? effort : "",
                          [
                            ["", t("autoEffort")],
                            ...model.efforts.map((e) => [e, t(e + "Effort")]),
                          ],
                          setEffort,
                          "effort",
                        )}
                      {btn("retry", () => account(), RefreshCw)}
                    </div>
                  </details>
                )}
              </fieldset>
              {!inside &&
                btn(
                  "manual",
                  () => {
                    a.messages.push({ role: "user", content: a.draft });
                    a.draft = "";
                    a.awaiting = false;
                    save(v);
                  },
                  Plus,
                  "link",
                  !a.draft.trim(),
                )}
            </div>
          </details>
        </div>
        <>
          {!a.messages.length && !receiving && (
            <div className="greeting">
              <Sparkles />
              <h1>
                {a.lesson || a.skills.length
                  ? a.name
                  : t(inside ? "helloChat" : "prepare")}
              </h1>
              {!inside && <p>{t("externalHint")}</p>}
              {a.lesson?.startsWith("chapter") &&
                p &&
                !v &&
                !p.archive &&
                btn(
                  t("includeProject") + " · " + p.name,
                  () => {
                    a.project = p.id;
                    save();
                  },
                  Plus,
                  "link",
                )}
            </div>
          )}
          <div
            className={"stream " + (inside ? "live" : "")}
            role="log"
            aria-label={t("chats")}
            aria-busy={working}
          >
            {a.messages.map((m, i) => (
              <div key={i} className={m.role}>
                {m.external && <small>{t("imported")}</small>}
                {v?.items
                  .filter((j) => m.photos?.includes(j.id))
                  .map((j) => (
                    <img alt="" key={j.id} className="thumb" src={j.src} />
                  ))}
                {m.role === "assistant" ? (
                  article(m.content)
                ) : (
                  <div className="plain">{m.content}</div>
                )}
                {m.content && (
                  <div className="row">
                    {btn("copy", () => copy(m.content), Copy, "icon")}
                    {m.role === "assistant" &&
                      !v &&
                      btn(
                        "saveProject",
                        () => {
                          const el =
                            main.current?.querySelector<HTMLDetailsElement>(
                              ".past:last-child",
                            );
                          if (el) {
                            el.open = true;
                            el.scrollIntoView({ block: "nearest" });
                            el.querySelector("select")?.focus();
                          }
                        },
                        Plus,
                        "link",
                        working,
                      )}
                    {m.role === "assistant" && v && (
                      <>
                        {(["pictures", "motion"] as const).map((k) =>
                          btn(
                            t("saveAs") + " · " + t(k),
                            () => {
                              d.active = v.id;
                              const record = add(v, k, a.name, m.content);
                              if (a.focus) {
                                record.links.push(a.focus);
                                v.items
                                  .find((i) => i.id === a.focus)
                                  ?.links.push(record.id);
                                save(v);
                              }
                            },
                            Plus,
                            "link",
                            working,
                          ),
                        )}
                        {btn(
                          "script",
                          () => {
                            v.fields.script = [v.fields.script, m.content]
                              .filter(Boolean)
                              .join("\n");
                            save(v);
                            switchProject(v.id, "script");
                          },
                          Plus,
                          "link",
                          working,
                        )}
                      </>
                    )}
                    {i === a.messages.length - 1 &&
                      inside &&
                      !m.external &&
                      connected &&
                      m.role === "assistant" &&
                      btn(
                        "regen",
                        () => run(a, v, true),
                        RefreshCw,
                        "icon",
                        working,
                      )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {issue && (
            <p role="alert">
              {t(issue)}{" "}
              {issue === "quota" &&
                btn(
                  "manage",
                  () => open("https://chatgpt.com/settings/usage"),
                  ArrowUpRight,
                  "primary",
                )}
            </p>
          )}
          <div className="writeBox">
            {receiving ? (
              <>
                <div className="transfer">
                  <div className="transcript">{a.draft}</div>
                  <p>{t("answerHint")}</p>
                  {provider &&
                    btn(
                      t("open") + " " + provider.name,
                      () => open(provider.url),
                      ArrowUpRight,
                      "primary",
                    )}
                </div>
                <details
                  className="optional"
                  key={a.id + "-reply"}
                  open={!!a.answer || undefined}
                >
                  <summary>{t("optional")}</summary>
                  <textarea
                    key="reply"
                    rows={4}
                    aria-label={t("paste")}
                    placeholder={t("paste")}
                    value={a.answer || ""}
                    maxLength={100000}
                    onChange={(e) => {
                      a.answer = e.target.value;
                      save();
                    }}
                  />
                  <div className="between">
                    {btn(
                      "record",
                      () => {
                        if (a.draft.trim()) {
                          if (a.name === t("newChat"))
                            a.name = a.draft.slice(0, 55);
                          a.messages.push({
                            role: "user",
                            content: a.draft,
                            photos: a.photos,
                          });
                        }
                        a.messages.push({
                          role: "assistant",
                          content: a.answer!,
                          external: true,
                        });
                        a.draft = "";
                        a.answer = "";
                        a.awaiting = false;
                        a.photos = [];
                        save(v);
                        requestAnimationFrame(() =>
                          document
                            .querySelector(".stream > :last-child")
                            ?.scrollIntoView({ block: "start" }),
                        );
                      },
                      Check,
                      "primary",
                      !a.answer?.trim(),
                    )}
                  </div>
                </details>
                {btn(
                  "editAsk",
                  () => {
                    a.awaiting = false;
                    save();
                  },
                  Pencil,
                  "link",
                )}
              </>
            ) : (
              <>
                <textarea
                  key="request"
                  rows={3}
                  aria-label={t("message")}
                  disabled={working}
                  maxLength={30000}
                  placeholder={t(
                    a.lesson?.startsWith("chapter")
                      ? "chapterQuestion"
                      : "chatHint",
                  )}
                  value={a.draft}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing &&
                      !matchMedia("(pointer:coarse)").matches
                    ) {
                      e.preventDefault();
                      submit();
                    }
                  }}
                  onChange={(e) => {
                    a.draft = e.target.value;
                    save();
                  }}
                />
                <div className="between">
                  <div className="row">
                    {inside && model?.vision && (
                      <>
                        {" "}
                        {v?.items.some((i) => i.src) && (
                          <details>
                            <summary>
                              {t(inside && model?.vision ? "attach" : "refs")} ·{" "}
                              {a.photos.length}
                            </summary>
                            {!(inside && model?.vision) && (
                              <p>
                                {t("noVision")} {t("packInfo")}
                              </p>
                            )}
                            {v.items
                              .filter((i) => i.src)
                              .map((i) => (
                                <button
                                  key={i.id}
                                  disabled={
                                    working ||
                                    (!a.photos.includes(i.id) &&
                                      a.photos.length >= 4)
                                  }
                                  aria-pressed={a.photos.includes(i.id)}
                                  onClick={() => {
                                    a.photos = a.photos.includes(i.id)
                                      ? a.photos.filter((id) => id !== i.id)
                                      : [...a.photos, i.id];
                                    save();
                                  }}
                                >
                                  <img alt="" src={i.src} className="thumb" />
                                  {i.name}
                                </button>
                              ))}
                          </details>
                        )}
                      </>
                    )}
                    {!inside &&
                      a.answer &&
                      btn(
                        "pasteReply",
                        () => {
                          a.awaiting = true;
                          save();
                        },
                        MessageCircle,
                        "link",
                      )}
                  </div>
                  {working
                    ? btn("stop", () => plan?.stop(), Square)
                    : btn(
                        inside ? "send" : "copyAsk",
                        submit,
                        inside ? Send : Copy,
                        "primary",
                        !a.draft.trim() || (inside && !model),
                      )}
                </div>
              </>
            )}
          </div>
          <div className="disclosure">
            <small>{t(inside ? "liveHint" : "localHint")}</small>
            <details>
              <summary>{t("sharePreview")}</summary>
              <pre>{summary}</pre>
              {btn("pack", () => copy(summary), Copy)}
            </details>
          </div>
        </>
      </div>
    );
  }
  function settings() {
    return (
      <>
        {btn("replay", () => slide(0), Compass)}
        <h2>{t("language")}</h2>
        {choose(
          d.lang,
          [
            ["fr", "Français"],
            ["en", "English"],
          ],
          (key) => {
            d.lang = key as State["lang"];
            save();
          },
          "language",
        )}
        {!!plan && (
          <>
            <h2>{t("account")}</h2>
            <p>{t("info")}</p>
            <h3>
              {acc.email} {t(acc.status)}
            </h3>
            <div className="row">
              {!connected && accountBtn()}
              {btn(
                "retry",
                () => account(),
                RefreshCw,
                "",
                working || acc.status === "busy",
              )}
              {(connected || acc.email) &&
                btn("logout", () => account("logout"), undefined, "", working)}
              {btn(
                "forget",
                () => confirm(() => account("erase")),
                undefined,
                "danger",
                working || acc.status === "busy",
              )}
            </div>
            <p>
              {btn(
                "manage",
                () => open("https://chatgpt.com/settings/usage"),
                ArrowUpRight,
                "link",
              )}
            </p>
          </>
        )}
        <h2>{t("privacy")}</h2>
        <p>{t(web ? "browserStore" : "diskStore")}</p>
        {free !== undefined && (
          <p>
            {t("freeSpace")} · {(free / 1e9).toFixed(1)} GB
          </p>
        )}
        <p>{t("offsite")}</p>
        {!plan && <p>{t("desktopInfo")}</p>}
        {web && links.checksums && (
          <div className="row">
            <a href={links.windows}>{t("windows")}</a>
            {links.portable !== links.windows && <a href={links.portable}>{t("portable")}</a>}
            <a href={links.checksums}>SHA-256</a>
          </div>
        )}
        <p>
          <small>{t("rights")}</small>
        </p>
        <h2>
          {brand} · {version}
        </h2>
        <p>{t("notice")}</p>
        {btn(
          "erase",
          () => confirm(() => api.erase().catch(() => toast("error"))),
          Trash2,
          "danger",
          working || acc.status === "busy" || disk === "busy",
        )}
      </>
    );
  }
  const tabs = ["script", "people", "scenes", "pictures", "motion"];
  const isWorkspace = [...kinds, "detail", "script"].includes(page);
  const Current = icons[page];
  const navigation = (
    <>
      <div className="brand">
        <span className="logo">
          <i />
          <i />
          <i />
        </span>
        {brand}
      </div>
      <nav>
        {Object.entries(groups).map(([key, links]) => (
          <div key={key}>
            <small>{t(key)}</small>
            {links.map((k) =>
              btn(
                k,
                () => go(k),
                icons[k],
                page === k || (k === "projects" && isWorkspace) ? "active" : "",
              ),
            )}
          </div>
        ))}
      </nav>
      <footer>
        {btn(
          "settings",
          () => go("settings"),
          Settings,
          page === "settings" ? "active" : "",
        )}
        {infoLinks}
      </footer>
    </>
  );
  return (
    <div
      className={"shell " + (collapsed ? "collapsed" : "")}
      style={{ "--accent": identity.accent } as React.CSSProperties}
    >
      <button className="skip" onClick={() => main.current?.focus()}>
        {t("skip")}
      </button>
      <dialog
        className="welcome"
        aria-labelledby="welcomeTitle"
        ref={welcome}
        onCancel={() => finish()}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLSelectElement) return;
          if (e.key === "ArrowRight") slide(Math.min(3, step + 1));
          if (e.key === "ArrowLeft") slide(Math.max(0, step - 1));
        }}
      >
        {step >= 0 && (
          <div className="spread">
            <div className="tourBody">
              <div className="row">
                <strong className="grow">{brand}</strong>
                {btn(
                  d.lang === "fr" ? "FR" : "EN",
                  () => {
                    d.lang = d.lang === "fr" ? "en" : "fr";
                    save();
                  },
                  Globe,
                  "language",
                )}
                {btn("skipTour", () => finish(), undefined, "link")}
              </div>
              <div key={step} aria-live="polite" className="tourText">
                <small>0{step + 1} / 04</small>
                <h2 id="welcomeTitle">{tour.slides[step][0]}</h2>
                {step === 0 && !plan && (
                  <>
                    <p>{t("firstWeb")}</p>
                  </>
                )}
                <p>{tour.slides[step][1]}</p>
                {step === 0 &&
                  !!plan &&
                  (connected ? (
                    <p>
                      <Check /> {t("online")}
                    </p>
                  ) : (
                    <>
                      {accountBtn()}
                      {!["busy", "offline", "disconnected"].includes(
                        acc.status,
                      ) && <p>{t(acc.status)}</p>}
                    </>
                  ))}
              </div>
              <progress value={step + 1} max={4} aria-label={t("progress")} />
              <div className="row">
                {step > 0 && btn("backward", () => slide(step - 1))}
                <span className="grow" />
                <button
                  className="primary"
                  onClick={() => (step === 3 ? finish(true) : slide(step + 1))}
                >
                  {t(
                    step === 0 && !!plan && !connected
                      ? "noLogin"
                      : step === 3
                        ? "begin"
                        : "forward",
                  )}
                  <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
      <aside>{navigation}</aside>
      <dialog className="drawer" ref={menu} aria-label={t("menu")}>
        {btn("close", () => menu.current?.close(), X, "icon")}
        {navigation}
      </dialog>
      <div className="body">
        <header>
          {btn("menu", () => menu.current?.showModal(), Menu, "icon mobile")}
          {btn("studio", () => collapse(!collapsed), PanelLeft, "icon desk")}
          <b className="mobile">{brand}</b>
          <Current />
          {t(page)}
          <span className="grow" />
          {working &&
            page !== "assistant" &&
            btn("stop", () => plan?.stop(), Square)}
          <small className="desk">
            <span className="dot" />
            {t(temporary ? "temporary" : disk)}
          </small>

          {btn(
            d.lang === "fr" ? "FR" : "EN",
            () => {
              d.lang = d.lang === "fr" ? "en" : "fr";
              save();
            },
            Globe,
            "language",
          )}
        </header>
        {temporary && <div role="alert">{t("temporary")}</div>}
        {disk === "writeError" && (
          <div role="alert">
            {t(web ? "webError" : disk)} {btn("retry", flush)}
          </div>
        )}
        <main ref={main} tabIndex={-1}>
          <div className={"wrap " + page}>
            {page === "home" ? (
              home()
            ) : page === "quick" ? (
              quick()
            ) : page === "assistant" ? (
              assistant()
            ) : isWorkspace ? (
              p ? (
                <>
                  <div className="between projectHead">
                    <h1>{p.name}</h1>
                    <div className="row">
                      {btn("refs", () => go("refs"), Image, "link")}
                      {btn("projectMenu", () => go("detail"), Settings, "icon")}
                    </div>
                  </div>
                  <div className="pickSection">
                    {choose(
                      page,
                      tabs.map((k) => [k, t(k)]),
                      (k) => go(k),
                      "creation",
                    )}
                  </div>
                  <div className="tabs workspaceTabs">
                    {tabs.map((k) =>
                      btn(
                        k,
                        () => go(k),
                        undefined,
                        page === k ? "active" : "",
                      ),
                    )}
                  </div>
                  {page === "script" ? (
                    <div className="scriptPage">
                      <textarea
                        aria-label={t("script")}
                        placeholder={t("createStory")}
                        value={p.fields.script || ""}
                        maxLength={100000}
                        onChange={(e) => {
                          p.fields.script = e.target.value;
                          save(p);
                        }}
                      />
                      <div className="between">
                        {btn(
                          "ask",
                          () => newChat(p, undefined, "script"),
                          Sparkles,
                          "primary",
                          working,
                        )}
                        {btn("episodes", () => go("episodes"), Film, "link")}
                      </div>
                    </div>
                  ) : page === "detail" ? (
                    detail(p)
                  ) : (
                    workspace(p)
                  )}
                </>
              ) : (
                <div className="empty">
                  <FolderOpen />
                  <h2>{t("start")}</h2>
                  <p>{t("empty")}</p>
                  {btn("new", () => create(page), Plus, "primary")}
                  {btn("projects", () => go("projects"))}
                </div>
              )
            ) : (
              <>
                <div className="between">
                  {(!selected || page === "skills") &&
                    !["master", "styles"].includes(page) && <h1>{t(page)}</h1>}
                  {page === "projects" && (
                    <div className="row">
                      {btn("import", restore, Upload)}
                      {newProject()}
                    </div>
                  )}
                </div>
                {page === "projects" ? (
                  <>
                    {(archived || d.projects.some((x) => x.archive)) && (
                      <div className="tabs">
                        {btn(
                          "active",
                          () => archive(false),
                          undefined,
                          archived ? "" : "active",
                        )}
                        {btn(
                          "archived",
                          () => archive(true),
                          undefined,
                          archived ? "active" : "",
                        )}
                      </div>
                    )}
                    {listProjects()}
                  </>
                ) : page === "settings" ? (
                  settings()
                ) : (
                  resources()
                )}
              </>
            )}
          </div>
        </main>
        <nav className="dock mobile" aria-label={t("menu")}>
          {["home", "skills", "master", "styles"].map((k) =>
            btn(
              k === "master"
                ? "shortMaster"
                : k === "styles"
                  ? "shortStyles"
                  : k,
              () => go(k),
              icons[k],
              page === k || (k === "projects" && isWorkspace) ? "active" : "",
            ),
          )}
          {btn("more", () => menu.current?.showModal(), Menu)}
        </nav>
      </div>
      <div role="status">{notice && t(notice)}</div>
      {fallback && (
        <dialog
          aria-label={t("copy")}
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => setFallback("")}
        >
          <p>{t("fallback")}</p>
          <textarea
            aria-label={t("copy")}
            readOnly
            autoFocus
            onFocus={(e) => e.target.select()}
            value={fallback}
          />
          {btn("close", () => setFallback(""))}
        </dialog>
      )}
      {dialog && (
        <dialog
          aria-label={t(dialog.title)}
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => pop(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = String(
                new FormData(e.currentTarget).get("name") || "",
              ).trim();
              if (dialog.value !== undefined && !n) return;
              pop(null);
              dialog.action(n);
            }}
          >
            <h2>{t(dialog.title)}</h2>
            {dialog.value !== undefined && (
              <input
                autoFocus
                aria-label={t("name")}
                name="name"
                required
                maxLength={150}
                defaultValue={dialog.value}
                placeholder={t("name")}
                pattern={".*\\S.*"}
              />
            )}
            <div className="row">
              <button type="button" onClick={() => pop(null)}>
                {t("cancel")}
              </button>
              <button
                className={dialog.value === undefined ? "danger" : "primary"}
              >
                {t(
                  dialog.value === undefined
                    ? "delete"
                    : dialog.value
                      ? "save"
                      : "create",
                )}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
function Original({ item }: { item: Item }) {
  const [src, set] = useState(item.src);
  useEffect(() => {
    if (item.asset && !web)
      window.studio
        .original(item.asset)
        .then(set)
        .catch(() => {});
  }, [item.asset]);
  return <img alt={item.name} className="preview" src={src} />;
}
const root = createRoot(document.getElementById("root")!);
root.render(<p>Chargement / Loading…</p>);
api
  .load()
  .then((data: Boot) => root.render(<App {...data} />))
  .catch(() =>
    root.render(
      <p>
        Lecture impossible. Vos données sont préservées. / Cannot read local
        data. Files preserved.
      </p>,
    ),
  );
