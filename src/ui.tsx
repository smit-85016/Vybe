"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  X,
  Image as Photo,
  Play,
  BookOpen,
  Newspaper,
  MessageCircle,
  AlignLeft,
  Heart,
  Bookmark,
  Ellipsis,
  Plus,
  FolderOpen,
  Globe2,
  ChevronDown,
} from "lucide-react";
import {
  type Item,
  type Format,
  type State,
  topics,
  formats,
  pic,
  pictures,
} from "./catalog";
import { toggle } from "./engine";
export const types = {
  Photo,
  Video: Play,
  Article: BookOpen,
  Discussion: MessageCircle,
  News: Newspaper,
  Text: AlignLeft,
};
export const plurals: Record<Format, string> = {
  Photo: "Photos",
  Video: "Videos",
  Article: "Articles",
  Discussion: "Discussions",
  News: "News",
  Text: "Posts",
};
export const num = (n: number) =>
  n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : String(n);
export const handle = (s: string) => "@" + s.toLowerCase().replace(/\s+/g, ".");
export const dateText = (t: number) =>
  new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function Avatar({
  name,
  n,
  size = 28,
}: {
  name: string;
  n?: number;
  size?: number;
}) {
  return n !== undefined && n >= 0 ? (
    <img
      className="avatar"
      width={size}
      height={size}
      src={"./media/a" + n + ".webp"}
      alt=""
    />
  ) : (
    <span
      className={"avatar initial" + (name === "NASA" ? " nasa" : "")}
      style={{ width: size, height: size, fontSize: size * 0.37 }}
    >
      {name === "NASA" ? (
        <Globe2 size={size * 0.55} />
      ) : (
        name
          .split(/\s+/)
          .slice(0, 2)
          .map((a) => a[0])
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
export function Sheet({
  title,
  close,
  children,
  wide = false,
  kind = "",
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  wide?: boolean;
  kind?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={"sheet " + (wide ? "wide " : "") + kind}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="shell">
        {!wide && (
          <div className="dialogHead">
            <h2>{title}</h2>
            <button className="icon" aria-label="Close" onClick={close}>
              <X />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
export type CardActions = {
  open: (p: Item) => void;
  save: (p: Item) => void;
  like: (p: Item) => void;
  menu: (p: Item) => void;
  creator: (p: Item) => void;
  count: (p: Item) => number;
  comments: (p: Item) => number;
};
function Tile({
  p,
  s,
  a,
  first,
}: {
  p: Item;
  s: State;
  a: CardActions;
  first: boolean;
}) {
  const Icon = types[p.format],
    saved = s.saved.includes(p.id),
    liked = s.liked.includes(p.id),
    has = Boolean(p.cover || p.media);
  const displayName = p.mine ? s.name : p.author;
  return (
    <article className={"tile " + (has ? "" : "words")} data-post={p.id}>
      <div
        className={"poster " + (p.format === "Video" ? "motion" : "")}
        style={has ? { aspectRatio: p.ratio || 1.14 } : undefined}
      >
        <button
          className="coverBtn"
          aria-label={"Open " + p.title}
          onClick={() => a.open(p)}
        >
          {p.cover ? (
            <img
              className="art"
              src={p.cover}
              alt={p.alt || p.title}
              loading={first ? "eager" : "lazy"}
            />
          ) : p.media ? (
            <video
              muted
              playsInline
              className="art"
              src={p.media + "#t=0.1"}
              preload="metadata"
            />
          ) : (
            <span className="wordsText">
              <strong>{p.title}</strong>
              <span>{p.content}</span>
              <em>
                {p.format === "News" && p.created
                  ? dateText(p.created)
                  : p.topic}
              </em>
            </span>
          )}
          <span className="kind">
            <Icon
              size={14}
              fill={p.format === "Video" ? "currentColor" : "none"}
            />
            {p.format === "Article"
              ? "Article"
              : p.format === "Text"
                ? "Post"
                : p.format}
          </span>
          {p.format === "Video" && (
            <span className="play">
              <Play fill="currentColor" strokeWidth={1.2} />
            </span>
          )}
          {p.duration && <span className="duration">{p.duration}</span>}
        </button>
        <button
          aria-label={(saved ? "Unsave " : "Save ") + p.title}
          aria-pressed={saved}
          className={"pin " + (saved ? "pinned" : "")}
          onClick={() => a.save(p)}
        >
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      {has && (
        <button className="tileTitle" onClick={() => a.open(p)}>
          {p.title}
        </button>
      )}
      <div className="tileFoot">
        <button onClick={() => a.creator(p)} className="person">
          <Avatar
            name={displayName}
            n={p.mine ? s.avatar : p.avatar}
            size={25}
          />
          <span>{displayName}</span>
        </button>
        <div className="rowActions">
          {p.format === "Discussion" && (
            <button onClick={() => a.open(p)} aria-label="Replies">
              <MessageCircle size={16} />
              {a.comments(p)}
            </button>
          )}
          <button
            className={liked ? "liked" : ""}
            aria-label={(liked ? "Unlike " : "Like ") + p.title}
            aria-pressed={liked}
            onClick={() => a.like(p)}
          >
            <Heart size={17} fill={liked ? "currentColor" : "none"} />
            {num(a.count(p))}
          </button>
          <button
            aria-label={"Options for " + p.title}
            className="more"
            onClick={() => a.menu(p)}
          >
            <Ellipsis size={19} />
          </button>
        </div>
      </div>
    </article>
  );
}
export function Grid({
  items,
  s,
  a,
}: {
  items: Item[];
  s: State;
  a: CardActions;
}) {
  const [count, setCount] = useState(3);
  useEffect(() => {
    function resize() {
      const w = window.innerWidth;
      setCount(w >= 1780 ? 4 : w >= 1080 ? 3 : w >= 640 ? 2 : 1);
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const cols = Array.from({ length: count }, () => [] as Item[]),
    heights = Array(count).fill(0);
  for (const p of items) {
    const index = heights.indexOf(Math.min(...heights));
    cols[index].push(p);
    heights[index] +=
      p.cover || p.media
        ? 1 / (p.ratio || 1.14) + (p.title.length > 33 ? 0.38 : 0.32)
        : 0.88;
  }
  return (
    <section
      className="waterfall"
      aria-label="Posts"
      style={{ gridTemplateColumns: "repeat(" + count + ",minmax(0,1fr))" }}
    >
      {cols.map((arr, i) => (
        <div className="column" key={i}>
          {arr.map((p, j) => (
            <Tile key={p.id} p={p} s={s} a={a} first={j < 2} />
          ))}
        </div>
      ))}
    </section>
  );
}
export function Tune({
  s,
  apply,
  close,
  tab,
}: {
  s: State;
  apply: (s: Partial<State>) => void;
  close: () => void;
  tab: string;
}) {
  const [v, set] = useState(s),
    [mode, setMode] = useState(tab);
  function flip(k: "interests" | "less" | "muted" | "blocked", id: string) {
    let next = { ...v, [k]: toggle(v[k], id) };
    if (k === "interests") next.muted = v.muted.filter((x) => x !== id);
    if (k === "muted") next.interests = v.interests.filter((x) => x !== id);
    set(next);
  }
  const [confirm, ask] = useState(false);
  return (
    <Sheet title="Tune your feed" close={close} kind="tune">
      <div className="innerTabs">
        {["Interests", "Formats", "Controls"].map((x) => (
          <button
            key={x}
            className={x === mode ? "current" : ""}
            onClick={() => setMode(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="bodyPad">
        {mode === "Interests" && (
          <>
            <p className="muted">
              Pick topics you want to see more often. You can change these
              anytime.
            </p>
            <div className="topicChooser">
              {topics.map((t) => (
                <button
                  key={t}
                  onClick={() => flip("interests", t)}
                  aria-pressed={v.interests.includes(t)}
                >
                  <img src={pic(pictures[t])} alt="" />
                  {t}
                  {v.interests.includes(t) ? <Check /> : <Plus />}
                </button>
              ))}
            </div>
            <div className="spread">
              <b>New discoveries</b>
              <span className="green">{v.variety}%</span>
            </div>
            <input
              type="range"
              aria-label="New discoveries"
              min="0"
              max="50"
              step="10"
              value={v.variety}
              onChange={(e) => set({ ...v, variety: Number(e.target.value) })}
            />
            <div className="spread small">
              <span>More familiar</span>
              <span>More variety</span>
            </div>
          </>
        )}
        {mode === "Formats" && (
          <>
            <p className="muted">
              See fewer posts in the formats you choose. Your topic preferences
              stay the same.
            </p>
            {formats.map((f) => {
              const Icon = types[f];
              return (
                <label className="lineRow" key={f}>
                  <Icon size={19} />
                  {plurals[f]}
                  <span className="right muted small">
                    {v.less.includes(f) ? "Fewer" : "Normal"}
                  </span>
                  <input
                    type="checkbox"
                    checked={v.less.includes(f)}
                    onChange={() => flip("less", f)}
                  />
                </label>
              );
            })}
          </>
        )}
        {mode === "Controls" && (
          <>
            <label className="lineRow">
              <b>Pause learning</b>
              <input
                className="right"
                type="checkbox"
                checked={v.paused}
                onChange={() => set({ ...v, paused: !v.paused })}
              />
            </label>
            <p className="muted small">
              Pause viewing history and recommendations based on activity. Your
              selected interests, likes, saves and blocks are kept.
            </p>
            <h3>Muted topics</h3>
            <div className="chips">
              {topics.map((t) => (
                <button
                  className="chip"
                  key={t}
                  aria-pressed={v.muted.includes(t)}
                  onClick={() => flip("muted", t)}
                >
                  {t}
                  {v.muted.includes(t) && <Check size={15} />}
                </button>
              ))}
            </div>
            {v.blocked.length > 0 && (
              <>
                <h3>Blocked creators</h3>
                {v.blocked.map((n) => (
                  <button
                    key={n}
                    className="lineRow"
                    onClick={() => flip("blocked", n)}
                  >
                    {n.startsWith("u_") ? "Community member" : n}
                    <span className="green right">Unblock</span>
                  </button>
                ))}
              </>
            )}
            {v.hidden.length > 0 && (
              <button
                className="lineRow"
                onClick={() => set({ ...v, hidden: [] })}
              >
                Restore {v.hidden.length} hidden posts
              </button>
            )}
            <button
              className="lineRow warning"
              onClick={() => {
                if (!confirm) ask(true);
                else {
                  set({ ...v, history: [] });
                  ask(false);
                }
              }}
            >
              {confirm
                ? "Confirm clearing viewing history"
                : v.history.length
                  ? "Clear viewing history"
                  : "Viewing history is empty"}
            </button>
          </>
        )}
      </div>
      <div className="dialogFoot">
        <button className="plain" onClick={close}>
          {!s.tuned ? "Skip for now" : "Cancel"}
        </button>
        <button
          className="primary"
          onClick={() =>
            apply({
              interests: v.interests,
              less: v.less,
              paused: v.paused,
              blocked: v.blocked,
              hidden: v.hidden,
              muted: v.muted,
              variety: v.variety,
              history: v.history,
              tuned: true,
            })
          }
        >
          Apply changes
        </button>
      </div>
    </Sheet>
  );
}
type NewPost = {
  title: string;
  content: string;
  topic: string;
  format: Format;
  file?: File;
};
export function Compose({
  close,
  submit,
  discussion,
}: {
  close: () => void;
  submit: (v: NewPost) => Promise<void>;
  discussion?: string;
}) {
  const [v, set] = useState<NewPost>({
    topic: discussion || topics[0],
    title: "",
    content: "",
    format: discussion ? "Discussion" : "Text",
  });
  const [busy, pending] = useState(false),
    [error, fail] = useState(""),
    [url, preview] = useState("");
  const media = v.format === "Photo" || v.format === "Video";
  useEffect(() => {
    if (!v.file) {
      preview("");
      return;
    }
    const src = URL.createObjectURL(v.file);
    preview(src);
    return () => URL.revokeObjectURL(src);
  }, [v.file]);
  return (
    <Sheet
      title={discussion ? "Start a discussion" : "Create a post"}
      close={() => !busy && close()}
      kind="composer"
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          pending(true);
          fail("");
          try {
            await submit(v);
          } catch (err) {
            fail((err as Error).message);
          } finally {
            pending(false);
          }
        }}
      >
        <div className="bodyPad">
          {!discussion && (
            <div className="chips createTypes">
              {(
                ["Text", "Photo", "Video", "Article", "Discussion"] as Format[]
              ).map((f) => {
                const Icon = types[f];
                return (
                  <button
                    key={f}
                    type="button"
                    className="chip"
                    aria-pressed={v.format === f}
                    onClick={() => {
                      set({ ...v, format: f, file: undefined });
                      fail("");
                    }}
                  >
                    <Icon size={16} />
                    {f === "Text" ? "Post" : f}
                  </button>
                );
              })}
            </div>
          )}
          <label className="field">
            Topic
            <div className="select">
              <select
                value={v.topic}
                onChange={(e) => set({ ...v, topic: e.target.value })}
              >
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <ChevronDown size={17} />
            </div>
          </label>
          {media && (
            <label className="upload">
              {url ? (
                v.format === "Photo" ? (
                  <img src={url} alt="Post preview" />
                ) : (
                  <video src={url} controls />
                )
              ) : (
                <FolderOpen size={28} />
              )}
              <b>{v.file?.name || "Choose a " + v.format.toLowerCase()}</b>
              <span>
                {v.format === "Photo" ? "JPG, PNG, WebP" : "MP4, WebM"} · Up to
                25 MB
              </span>
              <input
                aria-label="Choose a file"
                type="file"
                accept={
                  v.format === "Video"
                    ? "video/mp4,video/webm"
                    : "image/webp,image/png,image/jpeg"
                }
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && file.size > 25 * 1024 * 1024) {
                    fail("Choose a file up to 25 MB.");
                    return;
                  }
                  fail("");
                  set({ ...v, file });
                }}
              />
            </label>
          )}
          <label className="field">
            {v.format === "Discussion" ? "Question" : "Title"}
            <input
              placeholder={
                v.format === "Discussion"
                  ? "Ask the community…"
                  : "Give your post a title"
              }
              maxLength={130}
              required
              value={v.title}
              onChange={(e) => set({ ...v, title: e.target.value })}
            />
          </label>
          <label className="field">
            {media ? "Caption (optional)" : "Body"}
            <textarea
              value={v.content}
              onChange={(e) => set({ ...v, content: e.target.value })}
              rows={v.format === "Article" ? 8 : 4}
              required={!media}
              maxLength={6000}
              placeholder={media ? "Describe your post…" : "Tell us more…"}
            />
          </label>
          {error && (
            <p role="alert" className="warning">
              {error}
            </p>
          )}
        </div>
        <div className="dialogFoot">
          <span className="small muted">Only visible in this browser</span>
          <button
            className="primary"
            disabled={
              busy ||
              !v.title.trim() ||
              (!media && !v.content.trim()) ||
              (media && !v.file)
            }
          >
            {busy ? "Saving…" : "Save post"}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
export function ProfileEdit({
  s,
  close,
  save,
}: {
  s: State;
  close: () => void;
  save: (v: Partial<State>) => void;
}) {
  const [name, setName] = useState(s.name),
    [bio, setBio] = useState(s.bio),
    [n, setN] = useState(s.avatar);
  return (
    <Sheet title="Edit profile" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim())
            save({ name: name.trim(), bio: bio.trim(), avatar: n });
        }}
      >
        <div className="bodyPad">
          <p>Choose your avatar</p>
          <div className="chips avatars">
            {[-1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === n}
                aria-label={i < 0 ? "Initials" : "Avatar " + (i + 1)}
                onClick={() => setN(i)}
              >
                <Avatar name={name || "Me"} n={i} size={36} />
              </button>
            ))}
          </div>
          <label className="field">
            Display name
            <input
              value={name}
              required
              maxLength={42}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="field">
            Bio
            <textarea
              rows={3}
              value={bio}
              maxLength={160}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What are you into?"
            />
          </label>
        </div>
        <div className="dialogFoot">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={!name.trim()}>
            Save profile
          </button>
        </div>
      </form>
    </Sheet>
  );
}
