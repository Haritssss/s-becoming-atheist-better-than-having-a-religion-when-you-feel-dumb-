"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { createClient } from "@supabase/supabase-js";

// ─── Supabase ─────────────────────────────────────────────────────────────────
// Replace these with your actual values from supabase.com/dashboard
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const supabase = SUPABASE_URL
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

async function dbInsert(table: string, data: Record<string, unknown>) {
  if (!supabase) return;
  try { await supabase.from(table).insert(data); } catch (_) {}
}

// ─── Local storage helpers ────────────────────────────────────────────────────
const getVisitorName = () =>
  typeof window !== "undefined" ? localStorage.getItem("visitor_name") ?? "" : "";
const setVisitorName = (n: string) => localStorage.setItem("visitor_name", n);

const getOrCreateVisitorId = (): string => {
  let id = localStorage.getItem("visitor_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("visitor_id", id);
  }
  return id;
};

function lsGet<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const INTRO_LINES = [
  "wait.",
  "before you enter…",
  "this isn't here to convince you.",
  "not to become atheist.",
  "not to return to religion.",
  "just…",
  "look at the thing you keep avoiding.",
];

const MIRROR_QUESTIONS = [
  "what part of your belief was actually yours?",
  "what part of it was handed to you before you could choose?",
  "would you still believe if there was nothing to be afraid of?",
  "do you want truth, or do you want something to hold?",
  "are you escaping a religion, or escaping something that hurt you?",
  "what would you think if nobody was watching?",
  "who were you before guilt learned your name?",
];

const AUTOPSY_STATEMENTS = [
  { id: "a", text: "i believed because i was afraid." },
  { id: "b", text: "i believed because it gave me something to hold." },
  { id: "c", text: "i believed because everyone around me did." },
  { id: "d", text: "i doubted because i started thinking." },
  { id: "e", text: "i doubted because something hurt me." },
  { id: "f", text: "i miss believing." },
  { id: "g", text: "i hate pretending." },
  { id: "h", text: "i don't want a label." },
  { id: "i", text: "i just want my head to stop fighting itself." },
  { id: "j", text: "i don't know if i want truth or something quieter." },
] as const;

type AutopsyId = typeof AUTOPSY_STATEMENTS[number]["id"];

const AUTOPSY_RESULTS: Record<string, { title: string; text: string }> = {
  fear: {
    title: "the inherited self",
    text: "you didn't choose the belief. you were placed inside it. the hard part isn't losing it — it's realizing it was never fully yours to begin with.",
  },
  meaning: {
    title: "the tired believer",
    text: "you're not faithless. you're exhausted from carrying something heavy in a direction that stopped making sense. that's not failure. that's honesty showing up late.",
  },
  doubt: {
    title: "the quiet doubter",
    text: "you're not rebellious. you're not broken. you started asking questions and found out nobody had prepared answers. that's uncomfortable. it's also real.",
  },
  unlabeled: {
    title: "the unlabeled one",
    text: "you don't need to call it anything tonight. atheist. believer. lost. searching. all those words belong to other people's maps. you're still figuring out the terrain.",
  },
  between: {
    title: "the person between doors",
    text: "you're standing somewhere most people refuse to stand. between what you were told and what you actually feel. it's cold there. it's also the only honest place.",
  },
};

function computeResult(selected: AutopsyId[]) {
  if (selected.includes("a") || selected.includes("c")) return AUTOPSY_RESULTS.fear;
  if (selected.includes("b")) return AUTOPSY_RESULTS.meaning;
  if (selected.includes("d") || selected.includes("e")) return AUTOPSY_RESULTS.doubt;
  if (selected.includes("h") || selected.includes("i")) return AUTOPSY_RESULTS.unlabeled;
  return AUTOPSY_RESULTS.between;
}

const CAGE_WORDS = [
  { word: "fear", line: "fear can wear holy clothes if you grew up inside it. it doesn't feel like fear then. it feels like home." },
  { word: "guilt", line: "guilt follows you into rooms where nobody else is watching. that's how you know it was trained into you, not chosen." },
  { word: "shame", line: "shame is quieter than guilt. it doesn't say what you did wrong. it just says you are wrong." },
  { word: "inherited answers", line: "some answers were placed in you before you knew there were questions. that's not faith. that's just early." },
  { word: "forced certainty", line: "certainty that can't survive a question was never certainty. it was a wall." },
  { word: "pretending", line: "pretending is exhausting. not because it's wrong. because it's lonely." },
  { word: "silence", line: "some silences are peaceful. some are just questions that were told to shut up." },
];

const DOOR_WORDS = [
  { word: "doubt", line: "doubt is not always rebellion. sometimes it's the mind asking to breathe." },
  { word: "honesty", line: "honesty is uncomfortable because the truth often doesn't fit the story you were given." },
  { word: "uncertainty", line: "not knowing is painful. but it's real. and real is something." },
  { word: "loneliness", line: "the loneliness of questioning is real. but so is the loneliness of pretending forever." },
  { word: "chosen meaning", line: "meaning you chose — even if it's small, even if uncertain — is yours in a way inherited meaning never quite is." },
  { word: "freedom", line: "freedom isn't comfortable. it just hurts differently." },
  { word: "peace", line: "peace isn't always conviction. sometimes it's just stopping the fight inside your own head." },
];

const ARCHIVE_FRAGMENTS = [
  "fear can look like faith when you were born inside it.",
  "a belief is only yours when you're allowed to question it.",
  "doubt isn't always rebellion. sometimes it's the mind asking to breathe.",
  "certainty can be comforting. but comfort isn't always true.",
  "losing faith can feel like losing yourself — because sometimes belief became your whole personality.",
  "maybe the question isn't whether god exists. maybe it's why fear has always been louder than love.",
  "not knowing is painful because at least the cage had walls.",
  "some people leave religion and feel free. some feel like they dropped something they needed. both are real.",
  "you were taught answers before you knew you had questions. that's not your fault.",
  "religion isn't always the cage. atheism isn't always the door. sometimes the cage is just fear with a name.",
  "i don't think i want to be right. i think i want to stop feeling guilty for asking.",
  "you can respect where you came from and still not go back.",
];

// ─── Types ────────────────────────────────────────────────────────────────────
type Section =
  | "entrance" | "mirror" | "autopsy" | "cage"
  | "letters" | "archive" | "empty" | "private";

// ─── Shared styles ────────────────────────────────────────────────────────────
const S = {
  heading: {
    fontFamily: "'Georgia', 'Times New Roman', serif",
    color: "rgba(225,215,195,0.88)",
    fontWeight: 300,
    lineHeight: 1.55,
    margin: 0,
  } as React.CSSProperties,
  body: {
    fontFamily: "'Georgia', 'Times New Roman', serif",
    color: "rgba(200,190,168,0.8)",
    fontSize: "0.95rem",
    lineHeight: 1.8,
    margin: 0,
  } as React.CSSProperties,
  dim: {
    fontFamily: "'Georgia', 'Times New Roman', serif",
    color: "rgba(155,145,125,0.55)",
    fontSize: "0.88rem",
    lineHeight: 1.75,
    margin: 0,
  } as React.CSSProperties,
  mono: {
    fontFamily: "'Courier New', Courier, monospace",
    color: "rgba(180,140,80,0.45)",
    fontSize: "0.68rem",
    letterSpacing: "0.18em",
    margin: 0,
  } as React.CSSProperties,
  backBtn: {
    background: "transparent",
    border: "none",
    color: "rgba(150,140,120,0.45)",
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: "0.7rem",
    letterSpacing: "0.14em",
    cursor: "pointer",
    padding: 0,
  } as React.CSSProperties,
  primaryBtn: {
    background: "transparent",
    border: "1px solid rgba(180,140,80,0.3)",
    color: "rgba(200,175,130,0.8)",
    padding: "11px 28px",
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: "0.74rem",
    letterSpacing: "0.15em",
    cursor: "pointer",
    transition: "all 0.3s",
    display: "block",
    width: "100%",
    textAlign: "left" as const,
  } as React.CSSProperties,
};

// ─── Grain overlay ────────────────────────────────────────────────────────────
function Grain() {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 998, pointerEvents: "none",
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.045'/%3E%3C/svg%3E")`,
      backgroundSize: "256px",
    }} />
  );
}

// ─── Mouse spotlight ──────────────────────────────────────────────────────────
function Spotlight() {
  const mx = useMotionValue(-600);
  const my = useMotionValue(-600);
  const sx = useSpring(mx, { stiffness: 70, damping: 22 });
  const sy = useSpring(my, { stiffness: 70, damping: 22 });

  useEffect(() => {
    const fn = (e: MouseEvent) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, [mx, my]);

  return (
    <motion.div style={{
      position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
    }}>
      <motion.div style={{
        position: "absolute",
        width: 600, height: 600,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(180,100,40,0.045) 0%, transparent 68%)",
        transform: "translate(-50%,-50%)",
        left: sx, top: sy,
        pointerEvents: "none",
      }} />
    </motion.div>
  );
}

// ─── Typewriter ───────────────────────────────────────────────────────────────
function Typewriter({ text, speed = 42, delay = 0, onDone }: {
  text: string; speed?: number; delay?: number; onDone?: () => void;
}) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    let i = 0;
    const t = setTimeout(() => {
      const iv = setInterval(() => {
        setOut(text.slice(0, i + 1));
        i++;
        if (i >= text.length) { clearInterval(iv); onDone?.(); }
      }, speed);
      return () => clearInterval(iv);
    }, delay);
    return () => clearTimeout(t);
  }, [text, delay, speed, onDone]);
  return <span>{out}</span>;
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function SectionWrap({ children, onBack, label }: {
  children: React.ReactNode; onBack: () => void; label: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: "easeOut" }}
      style={{ maxWidth: 640, margin: "0 auto", padding: "100px 24px 120px" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", marginBottom: "3.5rem" }}>
        <button onClick={onBack} style={S.backBtn}>← back</button>
        <p style={S.mono}>{label}</p>
      </div>
      {children}
    </motion.div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ ...S.mono, fontSize: "0.62rem", textTransform: "uppercase" as const, letterSpacing: "0.22em", marginBottom: "0.9rem" }}>
      {children}
    </p>
  );
}

// ─── INTRO ────────────────────────────────────────────────────────────────────
function Intro({ onDone }: { onDone: (name: string) => void }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [phase, setPhase] = useState<"lines" | "input">("lines");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const advance = useCallback(() => {
    if (lineIdx < INTRO_LINES.length - 1) {
      setTimeout(() => setLineIdx(i => i + 1), 550);
    } else {
      setTimeout(() => setPhase("input"), 800);
    }
  }, [lineIdx]);

  useEffect(() => {
    if (phase === "input") setTimeout(() => inputRef.current?.focus(), 500);
  }, [phase]);

  const submit = async () => {
    const n = name.trim();
    if (!n || busy) return;
    setBusy(true);
    setVisitorName(n);
    const vid = getOrCreateVisitorId();
    await dbInsert("visitors", { id: vid, name: n });
    setTimeout(() => onDone(n), 400);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 1.2 }}
      style={{
        position: "fixed", inset: 0, background: "#09080700",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        zIndex: 100, padding: "0 28px",
      }}
    >
      <AnimatePresence mode="wait">
        {phase === "lines" && (
          <motion.div
            key={lineIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            style={{ textAlign: "center", maxWidth: 460 }}
          >
            <p style={{
              ...S.heading,
              fontSize: "clamp(1rem, 3.2vw, 1.3rem)",
              color: "rgba(225,215,195,0.82)",
            }}>
              <Typewriter text={INTRO_LINES[lineIdx]} speed={48} onDone={advance} />
            </p>
          </motion.div>
        )}

        {phase === "input" && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            style={{ textAlign: "center", width: "100%", maxWidth: 380 }}
          >
            <p style={{ ...S.dim, marginBottom: "2.2rem", letterSpacing: "0.04em" }}>
              what should this place call you?
            </p>
            <input
              ref={inputRef}
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit()}
              placeholder="type your name"
              style={{
                background: "transparent",
                border: "none",
                borderBottom: "1px solid rgba(180,140,80,0.35)",
                color: "rgba(225,215,195,0.9)",
                fontSize: "1.15rem",
                fontFamily: "'Georgia', serif",
                textAlign: "center",
                width: "100%",
                padding: "12px 0",
                outline: "none",
                letterSpacing: "0.06em",
              }}
            />
            <motion.button
              onClick={submit}
              whileHover={{ opacity: 0.65 }}
              whileTap={{ scale: 0.97 }}
              disabled={!name.trim() || busy}
              style={{
                marginTop: "2.8rem",
                background: "transparent",
                border: "1px solid rgba(180,140,80,0.3)",
                color: "rgba(200,175,130,0.8)",
                padding: "10px 40px",
                fontSize: "0.74rem",
                letterSpacing: "0.2em",
                fontFamily: "'Courier New', monospace",
                cursor: name.trim() ? "pointer" : "default",
                opacity: name.trim() ? 1 : 0.25,
                transition: "opacity 0.3s",
              }}
            >
              {busy ? "entering..." : "enter"}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── ENTRANCE ─────────────────────────────────────────────────────────────────
const NAV_ITEMS: { label: string; target: Section }[] = [
  { label: "begin the autopsy", target: "autopsy" },
  { label: "enter the mirror room", target: "mirror" },
  { label: "open the empty room", target: "empty" },
  { label: "the cage / the door", target: "cage" },
  { label: "letters", target: "letters" },
  { label: "philosophy archive", target: "archive" },
  { label: "private archive", target: "private" },
];

function Entrance({ name, onGo }: { name: string; onGo: (s: Section) => void }) {
  return (
    <motion.section
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      transition={{ duration: 1.6, ease: "easeOut" }}
      style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "80px 24px", textAlign: "center",
      }}
    >
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        style={{ ...S.mono, marginBottom: "3rem", fontSize: "0.66rem" }}
      >
        welcome back, {name}.
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 1.2 }}
        style={{
          ...S.heading,
          fontSize: "clamp(0.95rem, 3.2vw, 1.5rem)",
          maxWidth: 640, marginBottom: "1.6rem",
        }}
      >
        is becoming atheist better than having a religion when you feel dumb?
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        style={{ ...S.dim, maxWidth: 460, marginBottom: "3.5rem" }}
      >
        before you decide what you believe, ask why you needed belief to survive.
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        style={{ ...S.mono, marginBottom: "4rem", fontSize: "0.66rem" }}
      >
        {name}, this place will not answer for you. it will only ask better questions.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.3, duration: 0.9 }}
        style={{ display: "flex", flexDirection: "column", gap: "0.9rem", width: "100%", maxWidth: 300 }}
      >
        {NAV_ITEMS.map(({ label, target }) => (
          <button
            key={target}
            onClick={() => onGo(target)}
            style={S.primaryBtn}
            onMouseEnter={e => {
              (e.target as HTMLButtonElement).style.borderColor = "rgba(180,140,80,0.55)";
              (e.target as HTMLButtonElement).style.color = "rgba(220,200,165,0.95)";
            }}
            onMouseLeave={e => {
              (e.target as HTMLButtonElement).style.borderColor = "rgba(180,140,80,0.3)";
              (e.target as HTMLButtonElement).style.color = "rgba(200,175,130,0.8)";
            }}
          >
            → {label}
          </button>
        ))}
      </motion.div>
    </motion.section>
  );
}

// ─── MIRROR ROOM ──────────────────────────────────────────────────────────────
function MirrorRoom({ name, onBack }: { name: string; onBack: () => void }) {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState<{ q: string; a: string }[]>([]);
  const [done, setDone] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { taRef.current?.focus(); }, [idx]);

  const next = async () => {
    const a = answer.trim();
    const next = [...answers, { q: MIRROR_QUESTIONS[idx], a }];
    setAnswers(next);
    localStorage.setItem("mirror_answers", JSON.stringify(next));
    await dbInsert("mirror_answers", {
      visitor_id: getOrCreateVisitorId(),
      question: MIRROR_QUESTIONS[idx],
      answer: a,
    });
    if (idx < MIRROR_QUESTIONS.length - 1) {
      setAnswer("");
      setIdx(i => i + 1);
    } else {
      setDone(true);
    }
  };

  if (done) return (
    <SectionWrap onBack={onBack} label="mirror room">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
        <p style={S.body}>you answered all seven.</p>
        <p style={{ ...S.dim, marginTop: "1.2rem" }}>
          {name}, i don&apos;t know if that helped. but you looked. that&apos;s something.
        </p>
      </motion.div>
    </SectionWrap>
  );

  return (
    <SectionWrap onBack={onBack} label="mirror room">
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.65 }}
        >
          <p style={{ ...S.mono, marginBottom: "2.5rem", fontSize: "0.66rem" }}>
            mirror {idx + 1} / {MIRROR_QUESTIONS.length}
          </p>
          <p style={{
            ...S.heading,
            fontSize: "clamp(1rem, 2.8vw, 1.25rem)",
            fontStyle: "italic",
            marginBottom: "2.8rem",
          }}>
            &ldquo;{MIRROR_QUESTIONS[idx]}&rdquo;
          </p>
          <textarea
            ref={taRef}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="answer slowly."
            rows={6}
            style={{
              width: "100%",
              background: "rgba(18,15,12,0.65)",
              border: "1px solid rgba(180,140,80,0.13)",
              color: "rgba(215,205,183,0.85)",
              fontFamily: "'Georgia', serif",
              fontSize: "0.95rem",
              padding: "18px",
              resize: "none",
              outline: "none",
              lineHeight: 1.8,
              borderRadius: 0,
            }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1.5rem" }}>
            <button onClick={next} style={{ ...S.primaryBtn, width: "auto" }}>
              {idx < MIRROR_QUESTIONS.length - 1 ? "next mirror →" : "finish"}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </SectionWrap>
  );
}

// ─── BELIEF AUTOPSY ───────────────────────────────────────────────────────────
function BeliefAutopsy({ name, onBack }: { name: string; onBack: () => void }) {
  const [selected, setSelected] = useState<AutopsyId[]>([]);
  const [result, setResult] = useState<{ title: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = (id: AutopsyId) =>
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const submit = async () => {
    if (!selected.length || busy) return;
    setBusy(true);
    const r = computeResult(selected);
    localStorage.setItem("autopsy_result", JSON.stringify(r));
    await dbInsert("autopsy_results", {
      visitor_id: getOrCreateVisitorId(),
      selected_statements: selected,
      result_title: r.title,
      result_text: r.text,
    });
    setTimeout(() => setResult(r), 200);
  };

  if (result) return (
    <SectionWrap onBack={onBack} label="belief autopsy">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
        <p style={{ ...S.mono, marginBottom: "1.5rem", fontSize: "0.62rem" }}>result</p>
        <h2 style={{ ...S.heading, fontSize: "clamp(1.3rem, 4vw, 1.75rem)", marginBottom: "2rem" }}>
          {result.title}
        </h2>
        <p style={{ ...S.body, lineHeight: 1.9, maxWidth: 500 }}>{result.text}</p>
        <p style={{ ...S.dim, marginTop: "2.2rem" }}>
          {name}, this isn&apos;t a diagnosis. it&apos;s just a mirror.
        </p>
      </motion.div>
    </SectionWrap>
  );

  return (
    <SectionWrap onBack={onBack} label="belief autopsy">
      <p style={{ ...S.dim, marginBottom: "2.5rem" }}>
        select what feels true. you don&apos;t have to explain it.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
        {AUTOPSY_STATEMENTS.map(({ id, text }) => {
          const on = selected.includes(id);
          return (
            <motion.button
              key={id}
              onClick={() => toggle(id)}
              whileTap={{ scale: 0.985 }}
              style={{
                background: on ? "rgba(180,140,80,0.07)" : "transparent",
                border: `1px solid ${on ? "rgba(180,140,80,0.42)" : "rgba(160,150,130,0.13)"}`,
                color: on ? "rgba(220,200,165,0.95)" : "rgba(175,165,145,0.58)",
                padding: "15px 20px",
                fontFamily: "'Georgia', serif",
                fontSize: "0.9rem",
                textAlign: "left",
                cursor: "pointer",
                lineHeight: 1.55,
                transition: "all 0.25s",
                borderRadius: 0,
              }}
            >
              {text}
            </motion.button>
          );
        })}
      </div>
      <div style={{ marginTop: "2.5rem", display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={submit}
          disabled={!selected.length || busy}
          style={{
            ...S.primaryBtn, width: "auto",
            opacity: selected.length ? 1 : 0.3,
          }}
        >
          {busy ? "reading..." : "submit"}
        </button>
      </div>
    </SectionWrap>
  );
}

// ─── CAGE / DOOR ──────────────────────────────────────────────────────────────
function CageDoor({ onBack }: { onBack: () => void }) {
  const [hovered, setHovered] = useState<string | null>(null);

  const WordItem = ({ word, line, side }: { word: string; line: string; side: "cage" | "door" }) => {
    const key = `${side}-${word}`;
    const active = hovered === key;
    const color = side === "cage" ? "rgba(200,110,95,0.9)" : "rgba(110,190,150,0.9)";
    return (
      <div>
        <motion.p
          onHoverStart={() => setHovered(key)}
          onHoverEnd={() => setHovered(null)}
          onClick={() => setHovered(active ? null : key)}
          style={{
            color: active ? color : "rgba(170,160,140,0.55)",
            cursor: "pointer",
            fontFamily: "'Georgia', serif",
            fontSize: "0.88rem",
            margin: 0,
            transition: "color 0.3s",
            userSelect: "none",
          }}
        >
          {word}
        </motion.p>
        <AnimatePresence>
          {active && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                ...S.dim, fontSize: "0.78rem", fontStyle: "italic",
                marginTop: "0.5rem", overflow: "hidden",
              }}
            >
              {line}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <SectionWrap onBack={onBack} label="the cage / the door">
      <p style={{ ...S.dim, marginBottom: "3rem" }}>
        hover or tap each word.
      </p>
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "3rem",
        maxWidth: 560,
      }}>
        <div>
          <p style={{ ...S.mono, color: "rgba(185,90,85,0.65)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.22em", marginBottom: "1.8rem" }}>
            the cage
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            {CAGE_WORDS.map(w => <WordItem key={w.word} {...w} side="cage" />)}
          </div>
        </div>
        <div>
          <p style={{ ...S.mono, color: "rgba(90,175,135,0.65)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.22em", marginBottom: "1.8rem" }}>
            the door
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            {DOOR_WORDS.map(w => <WordItem key={w.word} {...w} side="door" />)}
          </div>
        </div>
      </div>
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1.5 }}
        style={{
          ...S.dim, fontStyle: "italic", maxWidth: 480,
          marginTop: "4.5rem", lineHeight: 1.85,
        }}
      >
        &ldquo;religion is not always the cage. atheism is not always the door.
        sometimes the cage is fear. sometimes the door is honesty.&rdquo;
      </motion.p>
    </SectionWrap>
  );
}

// ─── LETTERS ──────────────────────────────────────────────────────────────────
function Letters({ name, onBack }: { name: string; onBack: () => void }) {
  const [mode, setMode] = useState<"before" | "after" | null>(null);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);

  const save = async () => {
    if (!text.trim() || !mode) return;
    localStorage.setItem(`letter_${mode}`, text.trim());
    await dbInsert("letters", {
      visitor_id: getOrCreateVisitorId(),
      letter_type: mode,
      content: text.trim(),
    });
    setSaved(true);
  };

  const PROMPTS = {
    before: "write to the version of you who believed before questioning.",
    after:  "write to the version of you who no longer knows what to believe.",
  };

  if (!mode) return (
    <SectionWrap onBack={onBack} label="letters">
      <p style={{ ...S.dim, marginBottom: "3rem" }}>
        these are private. nobody else will read them.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem", maxWidth: 320 }}>
        {(["before", "after"] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setSaved(false); setText(""); }} style={S.primaryBtn}>
            {m === "before" ? "→ letter to the self before doubt" : "→ letter to the self after doubt"}
          </button>
        ))}
      </div>
    </SectionWrap>
  );

  if (saved) return (
    <SectionWrap onBack={onBack} label="letters">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
        <p style={S.body}>saved.</p>
        <p style={{ ...S.dim, marginTop: "1rem" }}>
          {name}, it&apos;s still there. even if nobody reads it.
        </p>
        <button onClick={() => { setMode(null); setSaved(false); }} style={{ ...S.backBtn, marginTop: "2.2rem", display: "block" }}>
          ← write another
        </button>
      </motion.div>
    </SectionWrap>
  );

  return (
    <SectionWrap onBack={onBack} label="letters">
      <p style={{ ...S.dim, fontStyle: "italic", marginBottom: "2.2rem" }}>
        {PROMPTS[mode]}
      </p>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="..."
        rows={14}
        autoFocus
        style={{
          width: "100%",
          background: "rgba(12,10,8,0.72)",
          border: "1px solid rgba(180,140,80,0.1)",
          color: "rgba(212,202,180,0.85)",
          fontFamily: "'Georgia', serif",
          fontSize: "0.95rem",
          padding: "22px",
          resize: "none",
          outline: "none",
          lineHeight: 1.9,
          borderRadius: 0,
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem", alignItems: "center" }}>
        <button onClick={() => setMode(null)} style={S.backBtn}>← back</button>
        <button
          onClick={save}
          disabled={!text.trim()}
          style={{ ...S.primaryBtn, width: "auto", opacity: text.trim() ? 1 : 0.3 }}
        >
          save quietly
        </button>
      </div>
    </SectionWrap>
  );
}

// ─── PHILOSOPHY ARCHIVE ───────────────────────────────────────────────────────
function ArchiveSection({ onBack }: { onBack: () => void }) {
  const [saved, setSaved] = useState<string[]>(() => lsGet("saved_fragments", []));

  const save = async (frag: string) => {
    if (saved.includes(frag)) return;
    const next = [...saved, frag];
    setSaved(next);
    localStorage.setItem("saved_fragments", JSON.stringify(next));
    await dbInsert("saved_fragments", { visitor_id: getOrCreateVisitorId(), fragment: frag });
  };

  return (
    <SectionWrap onBack={onBack} label="philosophy archive">
      <p style={{ ...S.dim, marginBottom: "3rem" }}>
        tap a fragment to save it to your private archive.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
        {ARCHIVE_FRAGMENTS.map((frag, i) => {
          const on = saved.includes(frag);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.055, duration: 0.55 }}
              onClick={() => save(frag)}
              whileHover={{ borderColor: "rgba(180,140,80,0.3)" }}
              style={{
                background: on ? "rgba(180,140,80,0.055)" : "rgba(18,15,12,0.5)",
                border: `1px solid ${on ? "rgba(180,140,80,0.28)" : "rgba(140,130,110,0.11)"}`,
                padding: "20px 24px",
                cursor: "pointer",
                transition: "all 0.3s",
              }}
            >
              <p style={{ ...S.body, fontStyle: "italic", margin: 0 }}>
                &ldquo;{frag}&rdquo;
              </p>
              {on && (
                <p style={{ ...S.mono, marginTop: "0.7rem", fontSize: "0.6rem" }}>saved</p>
              )}
            </motion.div>
          );
        })}
      </div>
    </SectionWrap>
  );
}

// ─── EMPTY ROOM ───────────────────────────────────────────────────────────────
function EmptyRoom({ onBack }: { onBack: () => void }) {
  const [stayed, setStayed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      transition={{ duration: 2.5 }}
      style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "60px 24px", textAlign: "center",
        position: "relative",
      }}
    >
      <button onClick={onBack} style={{ ...S.backBtn, position: "absolute", top: 28, left: 28 }}>
        ← back
      </button>

      <motion.div
        animate={{ scale: [1, 1.07, 1], opacity: [0.15, 0.24, 0.15] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: 110, height: 110, borderRadius: "50%",
          border: "1px solid rgba(180,140,80,0.28)",
          marginBottom: "4.5rem",
        }}
      />

      <p style={{
        ...S.heading,
        fontSize: "clamp(0.9rem, 2.4vw, 1.1rem)",
        fontStyle: "italic",
        maxWidth: 400,
        marginBottom: "4rem",
        color: "rgba(195,185,163,0.68)",
      }}>
        &ldquo;i don&apos;t know what i believe, but i know pretending hurts.&rdquo;
      </p>

      <AnimatePresence mode="wait">
        {!stayed ? (
          <motion.button
            key="btn"
            exit={{ opacity: 0 }}
            onClick={() => setStayed(true)}
            style={{
              background: "transparent",
              border: "1px solid rgba(180,140,80,0.22)",
              color: "rgba(175,158,128,0.58)",
              padding: "12px 34px",
              fontFamily: "'Courier New', monospace",
              fontSize: "0.74rem",
              letterSpacing: "0.18em",
              cursor: "pointer",
            }}
          >
            stay here
          </motion.button>
        ) : (
          <motion.div
            key="stayed"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4 }}
          >
            <p style={{ ...S.dim, marginBottom: "1.2rem" }}>then stay.</p>
            <p style={{ ...S.dim, opacity: 0.65 }}>
              not every question needs to be solved tonight.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── PRIVATE ARCHIVE ──────────────────────────────────────────────────────────
function PrivateArchive({ name, onBack }: { name: string; onBack: () => void }) {
  const mirrorAnswers = lsGet<{ q: string; a: string }[]>("mirror_answers", []);
  const autopsyResult = lsGet<{ title: string; text: string } | null>("autopsy_result", null);
  const fragments = lsGet<string[]>("saved_fragments", []);
  const letterBefore = typeof window !== "undefined" ? localStorage.getItem("letter_before") : null;
  const letterAfter  = typeof window !== "undefined" ? localStorage.getItem("letter_after")  : null;

  const clear = () => {
    if (!window.confirm("clear all local data?")) return;
    ["visitor_name","visitor_id","mirror_answers","autopsy_result","saved_fragments","letter_before","letter_after"]
      .forEach(k => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <SectionWrap onBack={onBack} label="private archive">
      <p style={{ ...S.dim, marginBottom: "3.5rem" }}>
        this is yours. no one else can see it.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "3.2rem" }}>

        <div>
          <SectionLabel>visitor</SectionLabel>
          <p style={S.body}>{name}</p>
        </div>

        {mirrorAnswers.length > 0 && (
          <div>
            <SectionLabel>mirror answers</SectionLabel>
            {mirrorAnswers.map((a, i) => (
              <div key={i} style={{ marginBottom: "1.8rem" }}>
                <p style={{ ...S.dim, fontStyle: "italic", marginBottom: "0.45rem" }}>
                  &ldquo;{a.q}&rdquo;
                </p>
                <p style={{ ...S.body, opacity: 0.75 }}>{a.a || "—"}</p>
              </div>
            ))}
          </div>
        )}

        {autopsyResult && (
          <div>
            <SectionLabel>autopsy result</SectionLabel>
            <p style={S.body}>{autopsyResult.title}</p>
            <p style={{ ...S.dim, marginTop: "0.5rem", lineHeight: 1.8 }}>{autopsyResult.text}</p>
          </div>
        )}

        {(letterBefore || letterAfter) && (
          <div>
            <SectionLabel>letters</SectionLabel>
            {letterBefore && (
              <>
                <p style={{ ...S.dim, fontStyle: "italic", marginBottom: "0.45rem" }}>before doubt:</p>
                <p style={{ ...S.body, opacity: 0.72, whiteSpace: "pre-wrap" }}>{letterBefore}</p>
              </>
            )}
            {letterAfter && (
              <>
                <p style={{ ...S.dim, fontStyle: "italic", marginTop: "1.8rem", marginBottom: "0.45rem" }}>after doubt:</p>
                <p style={{ ...S.body, opacity: 0.72, whiteSpace: "pre-wrap" }}>{letterAfter}</p>
              </>
            )}
          </div>
        )}

        {fragments.length > 0 && (
          <div>
            <SectionLabel>saved fragments</SectionLabel>
            {fragments.map((f, i) => (
              <p key={i} style={{ ...S.dim, fontStyle: "italic", marginBottom: "0.9rem" }}>
                &ldquo;{f}&rdquo;
              </p>
            ))}
          </div>
        )}

        <div style={{ borderTop: "1px solid rgba(140,130,110,0.1)", paddingTop: "2.2rem" }}>
          <button onClick={clear} style={{
            ...S.primaryBtn,
            width: "auto",
            border: "1px solid rgba(160,75,75,0.28)",
            color: "rgba(175,95,95,0.62)",
          }}>
            clear all data
          </button>
        </div>
      </div>
    </SectionWrap>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ name, current, onGo }: { name: string; current: Section; onGo: (s: Section) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "18px 24px",
      background: "linear-gradient(to bottom, rgba(9,8,7,0.88) 0%, transparent 100%)",
    }}>
      <p style={{ ...S.mono, fontSize: "0.62rem" }}>{name}</p>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ ...S.backBtn, color: "rgba(155,145,120,0.45)" }}
      >
        {open ? "close" : "navigate"}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "absolute", top: "100%", right: 24,
              background: "rgba(11,9,7,0.97)",
              border: "1px solid rgba(140,130,110,0.13)",
              padding: "12px 0", minWidth: 200,
            }}
          >
            {NAV_ITEMS.map(({ label, target }) => (
              <button
                key={target}
                onClick={() => { onGo(target); setOpen(false); }}
                style={{
                  display: "block", width: "100%", background: "transparent", border: "none",
                  color: current === target ? "rgba(200,175,130,0.9)" : "rgba(155,145,125,0.48)",
                  padding: "10px 22px", textAlign: "left",
                  fontFamily: "'Courier New', monospace", fontSize: "0.7rem",
                  letterSpacing: "0.12em", cursor: "pointer",
                  transition: "color 0.2s",
                }}
                onMouseEnter={e => (e.target as HTMLButtonElement).style.color = "rgba(200,175,130,0.9)"}
                onMouseLeave={e => (e.target as HTMLButtonElement).style.color = current === target ? "rgba(200,175,130,0.9)" : "rgba(155,145,125,0.48)"}
              >
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function Page() {
  const [phase, setPhase] = useState<"loading" | "intro" | "main">("loading");
  const [name, setName] = useState("");
  const [section, setSection] = useState<Section>("entrance");

  useEffect(() => {
    const stored = getVisitorName();
    if (stored) {
      setName(stored);
      setPhase("main");
      // update last_seen
      dbInsert("visitors", { id: getOrCreateVisitorId(), last_seen: new Date().toISOString() });
    } else {
      setPhase("intro");
    }
  }, []);

  const handleIntro = (n: string) => {
    setName(n);
    setPhase("main");
  };

  const sections: Record<Section, React.ReactNode> = {
    entrance: <Entrance name={name} onGo={setSection} />,
    mirror:   <MirrorRoom name={name} onBack={() => setSection("entrance")} />,
    autopsy:  <BeliefAutopsy name={name} onBack={() => setSection("entrance")} />,
    cage:     <CageDoor onBack={() => setSection("entrance")} />,
    letters:  <Letters name={name} onBack={() => setSection("entrance")} />,
    archive:  <ArchiveSection onBack={() => setSection("entrance")} />,
    empty:    <EmptyRoom onBack={() => setSection("entrance")} />,
    private:  <PrivateArchive name={name} onBack={() => setSection("entrance")} />,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#09080700", color: "rgba(220,210,190,0.85)", position: "relative", overflowX: "hidden" }}>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { margin: 0; background: #090807; min-height: 100vh; }
        ::placeholder { color: rgba(145,135,115,0.38); }
        textarea::placeholder { color: rgba(145,135,115,0.35); }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(180,140,80,0.18); }
        input:-webkit-autofill { -webkit-box-shadow: 0 0 0 30px #090807 inset !important; -webkit-text-fill-color: rgba(220,210,190,0.85) !important; }
      `}</style>

      <Grain />
      <Spotlight />

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
            style={{ position: "fixed", inset: 0, background: "#090807" }} />
        )}
        {phase === "intro" && (
          <Intro key="intro" onDone={handleIntro} />
        )}
        {phase === "main" && (
          <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
            <Navbar name={name} current={section} onGo={setSection} />
            <AnimatePresence mode="wait">
              <motion.div key={section}>
                {sections[section]}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
