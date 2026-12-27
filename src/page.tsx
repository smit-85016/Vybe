"use client";
import { LoadingLogo } from "./loading-logo";
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Home,
  Compass,
  Flame,
  UsersRound,
  Bookmark,
  History,
  Heart,
  Search,
  Plus,
  Bell,
  SlidersHorizontal,
  Ellipsis,
  X,
  LayoutGrid,
  ChevronRight,
  Menu,
  Settings,
  UserRound,
  Check,
  MessageCircle,
  Share2,
  ThumbsDown,
  EyeOff,
  VolumeX,
  ShieldMinus,
  Trash2,
  Info,
  Sparkles,
  Send,
  Copy,
  PenLine,
  ExternalLink,
  RotateCcw,
  Clock3,
} from "lucide-react";
import {
  topics,
  pic,
  pictures,
  defaults,
  library,
  sampleReplies,
  artists,
  ownerOf,
  type State,
  type Item,
  type Reply,
  type Format,
} from "./catalog";
import { related, search, allowed, recommend, toggle } from "./engine";
import {
  Tune,
  Grid,
  Sheet,
  Compose,
  ProfileEdit,
  Avatar,
  dateText,
  handle,
  num,
  types,
  plurals,
  type CardActions,
} from "./ui";
import {
  readDemo,
  saveProfile,
  hideHere,
  addPost,
  addReply,
  removeHere,
  resetHere,
} from "./storage";
const nav = [
  ["For You", Home],
  ["Explore", Compass],
  ["Trending", Flame],
  ["Community", UsersRound],
] as const;
const extra = [
  ["Saved", Bookmark],
  ["Liked", Heart],
  ["History", History],
] as const;
const formatTabs = [
  "All",
  "Photo",
  "Video",
  "Article",
  "Discussion",
  "News",
  "Text",
] as const;
const initialInterests = [
  "Photography",
  "Technology",
  "Design",
  "Music",
  "Travel",
];
type Pop = { key: string; item?: Item; topic?: string };
const isPostHash = () => location.hash.match(/^#post-([A-Za-z0-9_-]+)$/)?.[1];
function ReadText({ text }: { text: string }) {
  return (
    <div className="articleBody">
      {text.split(/\n\n+/).map((line, i) => {
        const [h, ...rest] = line.split("\n");
        return h.startsWith("##") ? (
          <React.Fragment key={i}>
            <h3>{h.slice(2)}</h3>
            <p>{rest.join("\n")}</p>
          </React.Fragment>
        ) : (
          <p key={i}>{line}</p>
        );
      })}
    </div>
  );
}
const createIcon = (f: Format) => {
  const Icon = types[f];
  return <Icon size={17} />;
};
const readTime = (p: Item) =>
  Math.max(1, Math.ceil(p.content.split(/\s+/).length / 170)) + " min read";
export default function App() {
  const [s, setState] = useState(defaults),
    stateRef = useRef(defaults);
  const [posts, updatePosts] = useState<Item[]>([]),
    [replies, updateReplies] = useState<Reply[]>([]),
    [reports, setReports] = useState<string[]>([]);
  const [launched, setLaunched] = useState(false);
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [page, setPage] = useState("For You");
  const [format, filter] = useState<Format | "All">("All"),
    [query, setQuery] = useState(""),
    [drawer, showDrawer] = useState(false);
  const [modal, setModal] = useState<Pop | null>(null),
    [postId, select] = useState(""),
    [profile, viewProfile] = useState<Item | null>(null);
  const [expand, setExpand] = useState(false);
  const [topic, focusTopic] = useState(""),
    [community, setCommunity] = useState("");
  const [lastTopic, setLast] = useState(""),
    [feedSnapshot, snapshot] = useState(defaults),
    [tick, refresh] = useState(0);
  const [writing, setWriting] = useState(""),
    [sending, setSending] = useState(false),
    [busy, working] = useState(false);
  const [toast, flash] = useState<{ text: string; undo?: () => void } | null>(
    null,
  );
  const [searchFocus, setFocus] = useState(false);
  const timer = useRef<number>(undefined),
    searchbox = useRef<HTMLInputElement>(null);
  const detailRef = useRef<HTMLDivElement>(null),
    postStart = useRef(0),
    currentId = useRef(""),
    resetting = useRef(false);
  function notify(text: string, undo?: () => void) {
    clearTimeout(timer.current);
    flash({ text, undo });
    timer.current = window.setTimeout(() => flash(null), undo ? 5500 : 3000);
  }
  function patch(diff: Partial<State>, rerank = false) {
    const value = { ...stateRef.current, ...diff };
    setState(value);
    stateRef.current = value;
    if (rerank) snapshot(value);

    if (!resetting.current)
      void saveProfile(value).catch(() =>
        setError(
          "Storage is full. Recent changes may disappear when you leave.",
        ),
      );
  }
  async function load() {
    try {
      const data = await readDemo();
      const state = data.state;
      stateRef.current = state;
      setState(state);
      snapshot(state);
      updatePosts(data.posts);
      updateReplies(data.replies);
      setReports(data.reported);
      if (data.temporary)
        setError(
          "Temporary session. Allow site storage to keep changes after closing the page.",
        );
    } catch {
      setError(
        "This browser could not restore your changes. Showing the sample feed.",
      );
    } finally {
      setReady(true);
    }
  }
  async function startOver() {
    if (resetting.current) return;
    resetting.current = true;
    working(true);
    try {
      await resetHere();
      location.replace(location.pathname);
    } catch {
      resetting.current = false;
      working(false);
      setModal(null);
      notify("Unable to reset browser storage.");
    }
  }
  const all = useMemo(() => [...posts, ...library], [posts]);
  const visible = all.filter((p) => allowed(p, s) && !reports.includes(p.id)),
    q = query.trim();
  const ranked = useMemo(
    () => recommend(all, feedSnapshot, {}, lastTopic, Date.now()),
    [all, feedSnapshot, lastTopic, tick],
  );
  const selected = launched ? all.find((p) => p.id === postId) : undefined;
  const thread = (p: Item) =>
    [...replies, ...sampleReplies].filter(
      (r) =>
        r.post === p.id &&
        !reports.includes(r.id) &&
        !s.blocked.includes(ownerOf(r)),
    );
  const own = (p: Item) => (p.mine ? s.name : p.author);
  const nameFor = (p: Item) => (p.mine ? s.avatar : p.avatar);
  const unread = !s.tuned && !s.read.includes("intro");
  const actualInterests = (s.tuned ? s.interests : initialInterests).filter(
    (t) => !s.muted.includes(t),
  );
  function leavePost() {
    const v = stateRef.current,
      id = currentId.current;
    currentId.current = "";
    if (id && !v.paused && Date.now() - postStart.current > 7000) {
      patch({
        history: v.history.map((h) =>
          h.id === id ? { ...h, interest: Math.max(0.62, h.interest) } : h,
        ),
      });
    }
  }
  function track(id: string) {
    if (currentId.current === id) return;
    leavePost();
    currentId.current = id;
    postStart.current = Date.now();
    const v = stateRef.current;
    if (!id || v.paused) return;
    patch({
      history: [
        {
          id,
          t: Date.now(),
          interest: Math.max(
            0.2,
            v.history.find((h) => h.id === id)?.interest || 0,
          ),
        },
        ...v.history.filter((h) => h.id !== id),
      ].slice(0, 200),
    });
  }
  function boost(id: string, weight: number) {
    const v = stateRef.current;
    if (v.paused || !v.history.some((h) => h.id === id && h.interest < weight))
      return;
    patch({
      history: v.history.map((h) =>
        h.id === id ? { ...h, interest: weight } : h,
      ),
    });
  }
  function open(p: Item) {
    setModal(null);
    setFocus(false);
    if (location.hash !== "#post-" + p.id)
      window.history.pushState({ vybe: true }, "", "#post-" + p.id);
    select(p.id);
    setWriting("");
    track(p.id);
  }
  function closePost() {
    setModal(null);
    select("");
    leavePost();
    setWriting("");
    if (location.hash)
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search,
      );
  }
  useEffect(() => {
    const route = () => {
      const id = isPostHash() || "";
      select(id);
      setModal(null);
      setWriting("");
      if (!id) leavePost();
    };
    const keys = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !document.querySelector("dialog[open]") &&
        !/INPUT|TEXTAREA|SELECT/.test((e.target as Element)?.tagName)
      ) {
        e.preventDefault();
        searchbox.current?.focus();
      }
    };
    route();
    load();
    window.addEventListener("popstate", route);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("popstate", route);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    if (ready && selected && allowed(selected, stateRef.current))
      track(selected.id);
  }, [postId, ready, selected]);
  useEffect(() => {
    if (!q || s.paused || q.length < 3) return;
    const timer = setTimeout(() => {
      const match = visible.find((p) => search(p, q));
      if (match) setLast(match.topic);
    }, 800);
    return () => clearTimeout(timer);
  }, [q, s.paused]);
  function go(next: string, t = "", person?: Item) {
    closePost();
    setPage(next);
    setExpand(false);
    showDrawer(false);
    setQuery("");
    setFocus(false);
    filter("All");
    setCommunity(next === "Community" ? t : "");
    focusTopic(next === "Topic" ? t : "");
    viewProfile(person || null);
    snapshot(stateRef.current);
    refresh((x) => x + 1);
    window.scrollTo(0, 0);
  }
  function popup(key: string, item?: Item, t?: string) {
    showDrawer(false);
    setFocus(false);
    setModal({ key, item, topic: t });
  }
  function creator(p: Item) {
    go(p.mine ? "My profile" : "Creator", "", p);
  }
  function flip(k: "saved" | "liked" | "follow" | "joined", val: string) {
    const prev = stateRef.current[k];
    const isOn = prev.includes(val);
    patch({ [k]: toggle(prev, val) });
    if (k !== "liked")
      notify(
        {
          saved: isOn ? "Removed from saved" : "Saved to your library",
          follow: isOn ? "Unfollowed" : "Following creator",
          joined: isOn ? "Left community" : "Joined " + val,
        }[k],
      );
  }
  function hide(p: Item, k: "less" | "blocked" | "hidden" | "muted") {
    const val = {
      less: p.format,
      blocked: ownerOf(p),
      hidden: p.id,
      muted: p.topic,
    }[k];
    const undo = { ...stateRef.current };
    const next: Partial<State> = { [k]: toggle(s[k], val) };
    if (k === "muted")
      next.interests = s.interests.filter((t) => t !== p.topic);
    if (k === "blocked") next.follow = s.follow.filter((t) => t !== val);
    patch(next, true);
    if (selected && k !== "less") closePost();
    setModal(null);
    notify(
      k === "less"
        ? s.less.includes(val)
          ? "Normal frequency restored"
          : "Fewer " + plurals[p.format].toLowerCase() + " in For You"
        : k === "blocked"
          ? "Creator blocked"
          : k === "muted"
            ? p.topic + " muted"
            : "Post hidden",
      () =>
        patch(
          { [k]: undo[k], follow: undo.follow, interests: undo.interests },
          true,
        ),
    );
  }
  const a: CardActions = {
    open,
    menu: (p) => popup("options", p),
    creator,
    save: (p) => flip("saved", p.id),
    like: (p) => flip("liked", p.id),
    count: (p) => (p.likes || 0) + Number(s.liked.includes(p.id)),
    comments: (p) => thread(p).length,
  };
  function sendReply(p: Item) {
    if (!writing.trim() || sending) return;
    setSending(true);
    addReply(p.id, writing, s.name)
      .then((reply) => {
        updateReplies((v) => [reply, ...v]);
        boost(p.id, 1);
        setWriting("");
        notify("Comment saved in this browser");
        setTimeout(
          () =>
            detailRef.current
              ?.querySelector("#comments")
              ?.scrollIntoView({ block: "start" }),
          80,
        );
      })
      .catch((e) => notify(e.message))
      .finally(() => setSending(false));
  }
  async function remove(id: string, isPost: boolean) {
    if (busy) return;
    working(true);
    try {
      await removeHere(id, isPost);
      if (isPost) {
        updatePosts((p) => p.filter((x) => x.id !== id));
        updateReplies((r) => r.filter((x) => x.post !== id));
        closePost();
        patch({
          history: s.history.filter((x) => x.id !== id),
          saved: s.saved.filter((x) => x !== id),
          liked: s.liked.filter((x) => x !== id),
        });
      } else updateReplies((r) => r.filter((x) => x.id !== id));
      notify(isPost ? "Post deleted" : "Reply deleted");
      setModal(null);
    } catch (e) {
      notify((e as Error).message);
    } finally {
      working(false);
    }
  }
  async function report(id: string) {
    try {
      await hideHere(id);
      setReports([...reports, id]);
      if (postId === id) closePost();
      setModal(null);
      notify("Hidden in this browser");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  const byIds = (ids: string[]) =>
    ids.map((id) => visible.find((p) => p.id === id)).filter(Boolean) as Item[];
  const active = q ? "Search" : page;
  const feed = (() => {
    switch (active) {
      case "Search":
        return visible.filter((p) => search(p, q));
      case "Topic":
        return visible.filter((p) => p.topic === topic);
      case "Community":
        return visible.filter(
          (p) =>
            p.format === "Discussion" && (!community || p.topic === community),
        );
      case "Creator":
        return visible.filter(
          (p) => profile && ownerOf(p) === ownerOf(profile),
        );
      case "My profile":
        return visible.filter((p) => p.mine);
      case "Explore":
        return [...visible].sort(
          (a, b) =>
            Number(s.interests.includes(a.topic)) -
              Number(s.interests.includes(b.topic)) ||
            Number(!!b.created) - Number(!!a.created),
        );
      case "Trending":
        return byIds([
          "after",
          "alpine",
          "transparent",
          "lanterns",
          "surf",
          "metal",
          "vinyl",
          "bridge",
          "curves",
          "moon",
          "stepwell",
          "coast",
          "skate",
          "silicon",
        ]);
      case "Liked":
        return byIds(s.liked);
      case "History":
        return byIds(s.history.map((h) => h.id));
      case "Saved":
        return byIds(s.saved);
      default:
        return ranked.order.filter(
          (p) => allowed(p, s) && !reports.includes(p.id),
        );
    }
  })();
  const feedItems = feed.filter((p) => format === "All" || p.format === format);
  if (format === "News")
    feedItems.sort((x, y) => (y.created || 0) - (x.created || 0));
  const title =
    active === "Topic"
      ? topic
      : active === "Creator"
        ? profile?.author || "Creator"
        : active === "Search"
          ? "Search results"
          : active;
  const close = () => setModal(null);
  const avatar = <Avatar n={s.avatar} name={s.name} size={37} />;
  const tune = (tab = "Interests") => popup("tune", undefined, tab);
  function navBlock(links: typeof nav | typeof extra) {
    return links.map(([label, Icon]) => (
      <button
        key={label}
        className={"sideLink " + (active === label ? "current" : "")}
        aria-current={active === label ? "page" : undefined}
        onClick={() => go(label)}
      >
        <Icon />
        {label}
      </button>
    ));
  }
  const moreSearch = q
    ? artists.filter(
        (n) =>
          n.toLowerCase().includes(q.toLowerCase()) &&
          visible.some((p) => p.author === n),
      )
    : [];
  const switchTopic = (t: string) => {
    go("Topic", t);
  };
  const clearSearch = () => {
    setQuery("");
    setFocus(false);
    filter("All");
    snapshot(stateRef.current);
  };
  const demoButton = (
    <button
      type="button"
      className="demoLabel"
      aria-label="About this demo"
      onClick={() => popup("about")}
    >
      <Info size={15} />
      Demo
    </button>
  );
  const formatBar =
    active !== "Community" && active !== "My profile" && active !== "Creator";
  return (
    <>
      {!launched && <LoadingLogo ready={ready} onFinish={setLaunched} />}
      {drawer && (
        <button
          className="veil"
          aria-label="Close navigation"
          onClick={() => showDrawer(false)}
        />
      )}
      <aside inert={!launched} className={"sidebar " + (drawer ? "shown" : "")}>
        <div className="sideTop">
          <button
            className="wordmark"
            onClick={() => go("For You")}
            aria-label="VYBE home"
          >
            <img alt="" src="./favicon.svg" />
            VYBE
          </button>
          <button
            className="icon mobileOnly"
            aria-label="Close navigation"
            onClick={() => showDrawer(false)}
          >
            <X />
          </button>
        </div>
        <div className="sideScroll">
          <nav aria-label="Main">{navBlock(nav)}</nav>
          <div className="rule" />
          <nav aria-label="Your library">{navBlock(extra)}</nav>
          <div className="rule" />
          <div className="sideCaption">
            <span>{s.tuned ? "My interests" : "Interests"}</span>
            <button
              title="Choose interests"
              aria-label="Choose interests"
              onClick={() => tune()}
            >
              <Plus size={19} />
            </button>
          </div>
          {actualInterests.map((t) => (
            <button
              className={
                "sideLink interest " + (topic === t && !q ? "current" : "")
              }
              key={t}
              onClick={() => switchTopic(t)}
            >
              <img alt="" src={pic(pictures[t])} />
              {t}
            </button>
          ))}
          {!actualInterests.length && (
            <button className="subtle small" onClick={() => tune()}>
              Pick your interests
            </button>
          )}
        </div>
        <div className="bottomProfile">
          <button onClick={() => go("My profile")}>
            {avatar}
            <span>
              <strong>{s.name}</strong>
              <small>{handle(s.name)}</small>
            </span>
          </button>
          <button
            className="icon"
            onClick={() => popup("account")}
            aria-label="Account options"
          >
            <Ellipsis size={20} />
          </button>
        </div>
      </aside>
      <main className="main" aria-busy={!ready} inert={!launched}>
        <header className="mainHead">
          <button
            className="icon mobileOnly"
            aria-label="Open navigation"
            onClick={() => showDrawer(true)}
          >
            <Menu />
          </button>
          <button
            className="miniBrand"
            aria-label="VYBE home"
            onClick={() => go("For You")}
          >
            <img src="./favicon.svg" alt="" />
            VYBE
          </button>
          <div className="titleSet">
            <h1>{title}</h1>
            {demoButton}
          </div>
          <div className={"searchbox " + (searchFocus ? "focused" : "")}>
            <Search size={20} />
            <input
              aria-label="Search VYBE"
              placeholder="Search VYBE"
              value={query}
              ref={searchbox}
              onFocus={() => setFocus(true)}
              onBlur={() => setTimeout(() => setFocus(false), 150)}
              onChange={(e) => {
                setQuery(e.target.value);
                filter("All");
                window.scrollTo(0, 0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  clearSearch();
                  searchbox.current?.blur();
                }
                if (e.key === "Enter") searchbox.current?.blur();
              }}
            />
            {query ? (
              <button aria-label="Clear search" onClick={clearSearch}>
                <X size={18} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
            {searchFocus && !query && (
              <div className="suggest">
                <b>Discover a topic</b>
                {topics.slice(0, 5).map((t) => (
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    key={t}
                    onClick={() => {
                      go("Topic", t);
                      searchbox.current?.blur();
                    }}
                  >
                    <img src={pic(pictures[t])} alt="" />
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="headActions">
            <button
              className="icon bell"
              aria-label="Notifications"
              onClick={() => {
                popup("alerts");
                patch({
                  read: ["intro"],
                });
              }}
            >
              <Bell size={22} />
              {unread && <i />}
            </button>
            <button
              aria-label="Create"
              className="primary make"
              onClick={() => popup("new")}
            >
              <Plus size={20} strokeWidth={2.3} />
              <span>Create</span>
            </button>
          </div>
        </header>
        <div className="mobileTitle">
          <div className="titleSet">
            <h1>{title}</h1>
            {demoButton}
          </div>
          <button
            className="icon"
            aria-label="Tune feed"
            onClick={() => tune()}
          >
            <SlidersHorizontal size={21} />
          </button>
        </div>

        {error && (
          <p role="status" className="errorBanner">
            {error}
          </p>
        )}
        {active === "Explore" && (
          <section className="feature">
            <h2>Explore topics</h2>
            <div className="topicRail">
              {topics
                .filter((t) => !s.muted.includes(t))
                .map((t) => (
                  <button key={t} onClick={() => switchTopic(t)}>
                    <img src={pic(pictures[t])} alt="" />
                    <span>{t}</span>
                  </button>
                ))}
            </div>
            <div className="spread">
              <h2>Creators to discover</h2>
              <button className="textAction" onClick={() => setExpand(!expand)}>
                {expand ? "Show less" : "View all"}
              </button>
            </div>
            <div className={"peopleRail " + (expand ? "expanded" : "")}>
              {artists.map((name, i) => {
                const item = visible.find((p) => p.author === name);
                return item ? (
                  <div key={name}>
                    <button className="person" onClick={() => creator(item)}>
                      <Avatar name={name} n={i} size={36} />
                      <span>{name}</span>
                    </button>
                    <button
                      className="followSmall"
                      aria-label={
                        (s.follow.includes(name) ? "Unfollow " : "Follow ") +
                        name
                      }
                      onClick={() => flip("follow", name)}
                    >
                      {s.follow.includes(name) ? <Check /> : <Plus />}
                    </button>
                  </div>
                ) : null;
              })}
            </div>
          </section>
        )}
        {active === "Trending" && (
          <div className="special">
            <div>
              <h2>Editor’s picks</h2>
              <p>Selected highlights from the sample collection.</p>
            </div>
          </div>
        )}
        {active === "Community" && (
          <>
            <div className="topicRail">
              {topics
                .filter((t) => !s.muted.includes(t))
                .sort(
                  (a, b) =>
                    Number(s.joined.includes(b)) - Number(s.joined.includes(a)),
                )
                .map((t) => (
                  <button
                    key={t}
                    className={community === t ? "isActive" : ""}
                    onClick={() => setCommunity(community === t ? "" : t)}
                  >
                    <img src={pic(pictures[t])} alt="" />
                    <span>{t}</span>
                  </button>
                ))}
            </div>
            <div className="special">
              <div>
                <h2>{community || "All discussions"}</h2>
                {community && (
                  <button className="subtle" onClick={() => setCommunity("")}>
                    View all discussions
                  </button>
                )}
              </div>
              <div className="chips">
                {community && (
                  <button
                    className="chip"
                    onClick={() => flip("joined", community)}
                  >
                    {s.joined.includes(community) ? "Joined" : "Join community"}
                  </button>
                )}
                <button
                  className="chip"
                  onClick={() =>
                    popup("new", undefined, community || topics[0])
                  }
                >
                  <Plus size={17} />
                  Start discussion
                </button>
              </div>
            </div>
          </>
        )}
        {active === "Topic" && (
          <div className="special">
            <button className="chip" onClick={() => go("Community", topic)}>
              <MessageCircle size={17} />
              Community
            </button>
            <button
              className="chip"
              onClick={() => {
                patch(
                  { interests: toggle(s.interests, topic), tuned: true },
                  true,
                );
                notify("Interests updated");
              }}
            >
              {s.interests.includes(topic) ? (
                <Check size={17} />
              ) : (
                <Plus size={17} />
              )}
              {s.interests.includes(topic) ? "Interested" : "Add interest"}
            </button>
          </div>
        )}
        {active === "Search" && (
          <div className="special">
            <div>
              <h2>
                {feedItems.length}{" "}
                {feedItems.length === 1 ? "result" : "results"} for “{q}”
              </h2>
              {moreSearch.map((name) => (
                <button
                  key={name}
                  className="person"
                  onClick={() =>
                    creator(visible.find((x) => x.author === name)!)
                  }
                >
                  <Avatar name={name} n={artists.indexOf(name)} />
                  {name}
                </button>
              ))}
            </div>
            <button className="chip" onClick={clearSearch}>
              Back to feed
            </button>
          </div>
        )}
        {(active === "Creator" || active === "My profile") && (
          <section className="special profileCard">
            <div className="person">
              <Avatar
                name={active === "Creator" ? profile!.author : s.name}
                n={active === "Creator" ? profile?.avatar : s.avatar}
                size={68}
              />
              <div>
                <h2>{active === "Creator" ? profile!.author : s.name}</h2>
                <p>
                  {active === "Creator" ? profile!.topic : handle(s.name)} ·{" "}
                  {feed.length} posts
                </p>
                {active === "My profile" && s.bio && <p>{s.bio}</p>}
              </div>
            </div>
            {active === "Creator" ? (
              <button
                className="primary"
                onClick={() => flip("follow", ownerOf(profile!))}
              >
                {s.follow.includes(ownerOf(profile!)) ? "Following" : "Follow"}
              </button>
            ) : (
              <button className="chip" onClick={() => popup("edit")}>
                <PenLine size={16} /> Edit profile
              </button>
            )}
          </section>
        )}
        {formatBar && (
          <div className="toolbar">
            <div className="filters" role="group" aria-label="Content format">
              {formatTabs.map((f) => (
                <button
                  className={"chip " + (f === "All" ? "all" : "")}
                  aria-pressed={format === f}
                  key={f}
                  onClick={() => filter(f)}
                >
                  {f === "All" ? (
                    <LayoutGrid size={16} strokeWidth={2.1} />
                  ) : (
                    createIcon(f)
                  )}
                  {f === "All" ? "All" : plurals[f]}
                </button>
              ))}
            </div>
            {active === "History" ? (
              <button className="tuneBtn" onClick={() => tune("Controls")}>
                <Settings size={18} />
                History settings
              </button>
            ) : (
              <button
                className="tuneBtn"
                onClick={() => tune()}
                aria-label="Tune feed"
              >
                <SlidersHorizontal size={18} />
                <span>Tune feed</span>
              </button>
            )}
          </div>
        )}
        {format === "News" && formatBar && (
          <div className="newsNote">
            <CalendarMark />
            Selected news from NASA · Published dates and sources included
          </div>
        )}
        {feedItems.length > 0 ? (
          <Grid items={feedItems} s={s} a={a} />
        ) : (
          <div className="empty">
            <div>
              <Compass size={32} />
            </div>
            <h2>
              {format !== "All"
                ? "No " + plurals[format].toLowerCase() + " here yet"
                : active === "Search"
                  ? "No matching posts"
                  : active === "History" && s.paused
                    ? "History is paused"
                    : active === "My profile"
                      ? "Create your first post"
                      : active === "Saved"
                        ? "Save something for later"
                        : active === "Liked"
                          ? "No likes yet"
                          : active === "History"
                            ? "Your history starts here"
                            : "Nothing to show yet"}
            </h2>
            <p>
              {active === "Search"
                ? "Try a different keyword, creator or topic."
                : active === "Saved"
                  ? "Tap the bookmark on any post to keep it here."
                  : active === "History" && s.paused
                    ? "Resume learning in your feed controls."
                    : "Explore a topic or change your filters."}
            </p>
            <button
              className="primary"
              onClick={() =>
                format !== "All"
                  ? filter("All")
                  : active === "My profile"
                    ? popup("new")
                    : active === "History" && s.paused
                      ? tune("Controls")
                      : go("Explore")
              }
            >
              {format !== "All"
                ? "Show all"
                : active === "My profile"
                  ? "Create post"
                  : active === "History" && s.paused
                    ? "Feed controls"
                    : "Explore"}
            </button>
          </div>
        )}
      </main>
      <nav className="bottomNav" inert={!launched}>
        {[...nav, extra[0]].map(([n, I]) => (
          <button
            key={n}
            className={active === n ? "current" : ""}
            onClick={() => go(n)}
          >
            <I size={21} />
            {n}
          </button>
        ))}
      </nav>
      {launched && ready && postId && !selected && (
        <Sheet title="Post unavailable" close={closePost}>
          <div className="bodyPad">
            The post may have been removed or the link is incorrect.
          </div>
        </Sheet>
      )}
      {selected && (!allowed(selected, s) || reports.includes(selected.id)) && (
        <Sheet title="This post is hidden" close={closePost}>
          <div className="bodyPad">
            <p>Check your muted topics and hidden posts in feed controls.</p>
            <button
              className="chip"
              onClick={() => {
                closePost();
                tune("Controls");
              }}
            >
              Feed controls
            </button>
          </div>
        </Sheet>
      )}
      {selected &&
        allowed(selected, s) &&
        !reports.includes(selected.id) &&
        ((p: Item) => {
          const show = p.cover || p.media,
            liked = s.liked.includes(p.id),
            saved = s.saved.includes(p.id),
            follow = s.follow.includes(ownerOf(p));
          const relatedList = related(p, visible, s);
          return (
            <Sheet
              title={p.title}
              close={closePost}
              wide
              kind={!show ? "noImage" : ""}
              key={p.id}
            >
              <div className="detailView">
                {toast && (
                  <div className="toast" role="status">
                    {toast.text}
                  </div>
                )}
                <button
                  className="closeDetail icon"
                  onClick={closePost}
                  aria-label="Close post"
                >
                  <X />
                </button>
                {show && (
                  <div className="viewer">
                    {p.media ? (
                      <video
                        key={p.id}
                        autoPlay
                        playsInline
                        controls
                        poster={p.cover}
                        onTimeUpdate={(e) => {
                          let v = e.currentTarget;
                          if (
                            !v.paused &&
                            !document.hidden &&
                            v.currentTime / v.duration > 0.6
                          )
                            boost(p.id, 1);
                        }}
                        src={p.media}
                      >
                        {!p.mine && (
                          <track
                            kind="captions"
                            src={
                              p.id === "bridge"
                                ? "./media/bridge.vtt"
                                : "./media/beat.vtt"
                            }
                            label="English"
                            srcLang="en"
                          />
                        )}
                      </video>
                    ) : (
                      <img src={p.cover} alt={p.alt || p.title} />
                    )}
                  </div>
                )}
                <div
                  className="detailBody"
                  ref={detailRef}
                  onScroll={(e) => {
                    let el = e.currentTarget;
                    if (
                      p.format === "Article" &&
                      el.scrollTop + el.clientHeight >= el.scrollHeight - 45 &&
                      Date.now() - postStart.current > 6000
                    )
                      boost(p.id, 1);
                  }}
                >
                  <div className="spread byline">
                    <button className="person" onClick={() => creator(p)}>
                      <Avatar name={own(p)} n={nameFor(p)} size={36} />
                      <b>{own(p)}</b>
                    </button>
                    {!p.mine && (
                      <button
                        className={"textAction " + (follow ? "muted" : "")}
                        onClick={() => flip("follow", ownerOf(p))}
                      >
                        {follow ? "Following" : "+ Follow"}
                      </button>
                    )}
                  </div>
                  <div className="meta">
                    <button onClick={() => switchTopic(p.topic)}>
                      {p.topic}
                    </button>
                    <span>·</span>
                    {p.format === "Article"
                      ? readTime(p)
                      : p.format === "Text"
                        ? "Post"
                        : p.format}
                    {p.created && <span> · {dateText(p.created)}</span>}
                  </div>
                  <h2>{p.title}</h2>
                  <ReadText text={p.content} />
                  {p.source && (
                    <a href={p.source} rel="noreferrer" target="_blank">
                      Read the original NASA release <ExternalLink size={15} />
                    </a>
                  )}
                  <div className="engage">
                    <button
                      className={liked ? "liked" : ""}
                      onClick={() => a.like(p)}
                      aria-label={liked ? "Unlike" : "Like"}
                    >
                      <Heart size={20} fill={liked ? "currentColor" : "none"} />
                      {num(a.count(p))}
                    </button>
                    <button
                      onClick={() => {
                        document
                          .getElementById("comments")
                          ?.scrollIntoView({ behavior: "smooth" });
                        document
                          .getElementById("reply")
                          ?.focus({ preventScroll: true });
                      }}
                      aria-label="Comments"
                    >
                      <MessageCircle size={20} />
                      {a.comments(p)}
                    </button>
                    <button
                      onClick={() => popup("share", p)}
                      aria-label="Share"
                    >
                      <Share2 size={20} />
                    </button>
                    <button
                      className={"right " + (saved ? "green" : "")}
                      onClick={() => a.save(p)}
                      aria-label={saved ? "Unsave" : "Save"}
                    >
                      <Bookmark
                        fill={saved ? "currentColor" : "none"}
                        size={20}
                      />
                    </button>
                    <button aria-label="Post options" onClick={() => a.menu(p)}>
                      <Ellipsis />
                    </button>
                  </div>
                  {p.format !== "Discussion" && relatedList.length > 0 && (
                    <Related list={relatedList} open={open} />
                  )}
                  <section id="comments">
                    <h3>
                      {p.format === "Discussion" ? "Replies" : "Comments"} ·{" "}
                      {a.comments(p)}
                    </h3>
                    <form
                      className="reply"
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendReply(p);
                      }}
                    >
                      <input
                        id="reply"
                        aria-label="Add a comment"
                        placeholder="Comment in this browser…"
                        maxLength={1200}
                        value={writing}
                        onChange={(e) => setWriting(e.target.value)}
                      />
                      <button
                        aria-label="Post comment"
                        title="Post comment"
                        disabled={sending || !writing.trim()}
                      >
                        <Send size={18} />
                      </button>
                    </form>
                    {thread(p).map((r) => (
                      <div className="comment" key={r.id}>
                        <Avatar
                          name={r.mine ? s.name : r.author}
                          n={r.mine ? s.avatar : r.avatar}
                        />
                        <div>
                          <b>{r.mine ? s.name : r.author}</b>
                          <p>{r.content}</p>
                        </div>
                        <button
                          className="right"
                          aria-label={
                            r.mine ? "Delete comment" : "Hide sample comment"
                          }
                          onClick={() =>
                            popup(
                              r.mine ? "deleteReply" : "report",
                              undefined,
                              r.id,
                            )
                          }
                        >
                          {r.mine ? (
                            <Trash2 size={15} />
                          ) : (
                            <ShieldMinus size={14} />
                          )}
                        </button>
                      </div>
                    ))}
                    {!a.comments(p) && (
                      <p className="muted small">Start the conversation.</p>
                    )}
                  </section>
                  {p.format === "Discussion" && relatedList.length > 0 && (
                    <Related list={relatedList} open={open} />
                  )}
                  {!p.mine && (
                    <p className="footnote">
                      {p.source
                        ? "NASA report · Illustrative image"
                        : "From the VYBE starter collection · Sample creator and activity"}
                    </p>
                  )}
                </div>
              </div>
            </Sheet>
          );
        })(selected)}
      {modal?.key === "tune" && (
        <Tune
          s={s}
          tab={modal.topic || "Interests"}
          close={close}
          apply={(diff) => {
            if (diff.paused || diff.history?.length === 0) setLast("");
            patch(diff, true);
            close();
            notify("Feed updated");
            if (active === "For You") {
              filter("All");
              window.scrollTo(0, 0);
            }
          }}
        />
      )}
      {modal?.key === "edit" && (
        <ProfileEdit
          s={s}
          close={close}
          save={(v) => {
            patch(v);
            close();
            notify("Profile updated");
          }}
        />
      )}
      {modal?.key === "new" && (
        <Compose
          close={close}
          discussion={modal.topic}
          submit={async (v) => {
            const post = await addPost(v, s.name);
            updatePosts((old) => [post, ...old]);
            if (s.muted.includes(v.topic))
              patch({ muted: s.muted.filter((x) => x !== v.topic) }, true);
            go(
              v.format === "Discussion" ? "Community" : "My profile",
              v.format === "Discussion" ? v.topic : "",
            );
            notify("Post saved in this browser");
          }}
        />
      )}
      {modal?.key === "alerts" && (
        <Sheet title="Notifications" close={close}>
          <div className="bodyPad">
            <button className="notice" onClick={() => tune()}>
              <SlidersHorizontal />
              <span>
                <b>{s.tuned ? "Your feed preferences" : "Make VYBE yours"}</b>
                <small>
                  {s.tuned
                    ? "Change topics, format preferences and variety."
                    : "Choose interests to personalize your suggestions."}
                </small>
              </span>
            </button>
            <button className="notice" onClick={() => go("Trending")}>
              <Flame />
              <span>
                <b>Editor’s picks</b>
                <small>
                  Browse a collection of stories, photos and short videos.
                </small>
              </span>
            </button>
          </div>
        </Sheet>
      )}
      {modal?.key === "account" && (
        <Sheet title="Demo profile" close={close}>
          <div className="options">
            <button onClick={() => go("My profile")}>
              <UserRound />
              My profile
            </button>
            <button onClick={() => popup("edit")}>
              <PenLine />
              Edit profile
            </button>
            <button onClick={() => popup("following")}>
              <UsersRound />
              Following <span className="right">{s.follow.length}</span>
            </button>
            <button onClick={() => tune("Controls")}>
              <Settings />
              Preferences and history
            </button>
            <button onClick={() => popup("about")}>
              <Info />
              About this demo
            </button>
            <button onClick={() => popup("reset")}>
              <RotateCcw /> Reset demo
            </button>
          </div>
        </Sheet>
      )}
      {modal?.key === "following" && (
        <Sheet title="Following" close={close}>
          <div className="bodyPad">
            {!s.follow.length && (
              <p className="muted">Open a post to follow its creator.</p>
            )}
            {s.follow.map((k) => {
              const p = visible.find((p) => ownerOf(p) === k);
              return (
                <div key={k} className="lineRow">
                  <button disabled={!p} onClick={() => p && creator(p)}>
                    {p?.author || "Unavailable creator"}
                  </button>
                  <button
                    className="right green"
                    onClick={() => flip("follow", k)}
                  >
                    Unfollow
                  </button>
                </div>
              );
            })}
            <button className="chip" onClick={() => go("Explore")}>
              Find creators
            </button>
          </div>
        </Sheet>
      )}

      {modal?.key === "about" && (
        <Sheet title="Explore the VYBE demo" close={close}>
          <div className="bodyPad">
            <p className="muted demoCopy">
              Your interests, posts, files and comments stay in this browser.
              Only the sample stories have public links.
            </p>
            <button
              className="notice"
              onClick={() => {
                go("For You");
                tune();
              }}
            >
              <SlidersHorizontal />
              <span>
                <b>Personalize your feed</b>
                <small>Choose interests and see the order change.</small>
              </span>
            </button>
            <button
              className="notice"
              onClick={() => {
                go("For You");
                setQuery("Riverfront");
              }}
            >
              <Compass />
              <span>
                <b>Explore the Sabarmati Riverfront</b>
                <small>
                  Try a 20-second night photography lesson, then read the field
                  notes.
                </small>
              </span>
            </button>
            <button className="notice" onClick={() => popup("new")}>
              <PenLine />
              <span>
                <b>Create a local post</b>
                <small>Try writing, photography or video.</small>
              </span>
            </button>
            <p className="muted small demoCopy">
              The collection uses sample creators, reactions and comments,
              generated illustrations and original demo media. News cards link
              to the original reports.
            </p>
            <button className="chip" onClick={() => popup("reset")}>
              <RotateCcw size={16} /> Reset demo
            </button>
          </div>
        </Sheet>
      )}
      {modal?.key === "reset" && (
        <Sheet title="Reset this demo?" close={close}>
          <div className="bodyPad copyBlock">
            <p>
              This removes your VYBE demo profile, posts, files, comments, saves
              and history from this browser. You cannot undo this.
            </p>
            <div className="chips">
              <button className="chip" onClick={close}>
                Cancel
              </button>
              <button
                className="primary danger"
                disabled={busy}
                onClick={startOver}
              >
                Reset demo
              </button>
            </div>
          </div>
        </Sheet>
      )}
      {modal?.key === "options" &&
        modal.item &&
        ((p: Item) => (
          <Sheet title="Post options" close={close}>
            <div className="options">
              <button onClick={() => popup("why", p)}>
                <Sparkles />
                Why this post?
              </button>
              <button onClick={() => popup("share", p)}>
                <Share2 />
                Share
              </button>
              <button
                onClick={() => {
                  a.save(p);
                  close();
                }}
              >
                <Bookmark />
                {s.saved.includes(p.id)
                  ? "Remove from saved"
                  : "Save for later"}
              </button>
              <button onClick={() => hide(p, "less")}>
                <EyeOff />
                {s.less.includes(p.format)
                  ? "Restore " + plurals[p.format].toLowerCase()
                  : "Show fewer " + plurals[p.format].toLowerCase()}
              </button>
              {!p.mine && (
                <>
                  <button onClick={() => hide(p, "hidden")}>
                    <ThumbsDown />
                    Not interested
                  </button>
                  <button onClick={() => hide(p, "muted")}>
                    <VolumeX />
                    Mute {p.topic}
                  </button>
                  <button onClick={() => hide(p, "blocked")}>
                    <UserRound />
                    Block {p.author}
                  </button>
                  <button
                    className="warning"
                    onClick={() => popup("report", p)}
                  >
                    <ShieldMinus />
                    Hide for this demo
                  </button>
                </>
              )}
              {p.mine && (
                <button
                  className="warning"
                  onClick={() => popup("deletePost", p)}
                >
                  <Trash2 />
                  Delete post
                </button>
              )}
            </div>
          </Sheet>
        ))(modal.item)}
      {modal?.key === "why" && modal.item && (
        <Sheet title="Why this post?" close={close}>
          <div className="bodyPad copyBlock">
            <p>
              {ranked.reasons[modal.item.id] ||
                "Related to the post you opened."}
            </p>
            <p className="muted">
              {modal.item.topic} · {modal.item.format}
            </p>
            <button className="primary" onClick={() => tune()}>
              Tune feed
            </button>
          </div>
        </Sheet>
      )}
      {modal?.key === "share" && modal.item && (
        <Share
          item={modal.item}
          close={close}
          done={() => boost(modal.item!.id, 0.75)}
        />
      )}

      {modal?.key === "report" && (
        <Sheet title="Hide this item?" close={close}>
          <div className="bodyPad copyBlock">
            <p>
              This hides it in your browser until you reset the demo. No report
              is sent.
            </p>
            <div className="chips">
              <button className="chip" onClick={close}>
                Cancel
              </button>
              <button
                className="primary"
                onClick={() => report(modal.item?.id || modal.topic!)}
              >
                Hide here
              </button>
            </div>
          </div>
        </Sheet>
      )}
      {modal?.key.startsWith("delete") && (
        <Sheet
          title={modal.item ? "Delete post?" : "Delete comment?"}
          close={close}
        >
          <div className="bodyPad">
            <p>
              This will permanently remove{" "}
              {modal.item ? "your post and its replies" : "your comment"}.
            </p>
          </div>
          <div className="dialogFoot">
            <button onClick={close}>Cancel</button>
            <button
              className="primary danger"
              disabled={busy}
              onClick={() =>
                remove(modal.item?.id || modal.topic!, !!modal.item)
              }
            >
              Delete
            </button>
          </div>
        </Sheet>
      )}
      {toast && !selected && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast.text}
          {toast.undo && (
            <button
              onClick={() => {
                toast.undo?.();
                flash(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </>
  );
}
function CalendarMark() {
  return <Clock3 size={17} />;
}
function Related({ list, open }: { list: Item[]; open: (p: Item) => void }) {
  return (
    <section className="related">
      <h3>More on this topic</h3>
      {list.map((p) => (
        <button key={p.id} onClick={() => open(p)}>
          {p.cover ? (
            <img src={p.cover} alt="" />
          ) : (
            <span className="relIcon">{createIcon(p.format)}</span>
          )}
          <span>
            <small>
              {p.format === "Video"
                ? "Watch"
                : p.format === "Discussion"
                  ? "Discuss"
                  : p.format === "Photo"
                    ? "View"
                    : "Read"}
            </small>
            <strong>{p.title}</strong>
          </span>
          <ChevronRight size={17} />
        </button>
      ))}
    </section>
  );
}
function Share({
  item,
  close,
  done,
}: {
  item: Item;
  close: () => void;
  done: () => void;
}) {
  const [copied, set] = useState(false),
    url =
      location.origin +
      location.pathname +
      (item.mine ? "" : "#post-" + item.id),
    field = useRef<HTMLInputElement>(null);
  return (
    <Sheet title={item.mine ? "Share the demo" : "Share post"} close={close}>
      <div className="bodyPad copyBlock">
        <b>{item.title}</b>
        <p className="muted">
          {item.mine
            ? "This post stays in your browser. The link opens the sample feed."
            : "This link opens the sample post. Your comments and profile stay private."}
        </p>
        <label className="field">
          {item.mine ? "Demo link" : "Post link"}
          <input
            ref={field}
            readOnly
            value={url}
            onClick={(e) => e.currentTarget.select()}
          />
        </label>
        <div className="chips">
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                set(true);
                done();
              } catch {
                field.current?.select();
                if (document.execCommand("copy")) {
                  set(true);
                  done();
                }
              }
            }}
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? "Link copied" : "Copy link"}
          </button>
          {typeof navigator.share === "function" && (
            <button
              className="chip"
              onClick={() =>
                navigator
                  .share({ title: item.mine ? "VYBE demo" : item.title, url })
                  .then(done)
                  .catch(() => {})
              }
            >
              Share via…
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}
