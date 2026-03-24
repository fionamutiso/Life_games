import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Shield, Swords, Sparkles, Trash2, Pencil, CheckCircle2 } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../utils/auth";
import { playLevelUpSound } from "../utils/sound";

const DIFF_META = {
  easy: { icon: Shield, label: "Easy", xp: 20, pill: "bg-emerald-100 text-emerald-800 dark:bg-white/10 dark:text-emerald-200" },
  medium: { icon: Sparkles, label: "Medium", xp: 40, pill: "bg-lilac-100 text-lilac-900 dark:bg-white/10 dark:text-lilac-200" },
  hard: { icon: Swords, label: "Hard", xp: 70, pill: "bg-blush-100 text-blush-900 dark:bg-white/10 dark:text-blush-200" },
};

function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={onClose} />
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} className="relative w-full max-w-lg card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-lg font-bold">{title}</div>
              <button className="btn btn-ghost" onClick={onClose}>Close</button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TasksPage() {
  const { token, user, setUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [questType, setQuestType] = useState("daily");
  const [dueAt, setDueAt] = useState("");
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState("");

  const grouped = useMemo(() => {
    const daily = tasks.filter((t) => t.questType === "daily" && !t.isCompleted);
    const longterm = tasks.filter((t) => t.questType === "longterm" && !t.isCompleted);
    const done = tasks.filter((t) => t.isCompleted);
    return { daily, longterm, done };
  }, [tasks]);

  async function refresh() {
    const res = await apiFetch("/api/tasks", { token });
    setTasks(res.tasks || []);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    refresh()
      .catch((e) => active && setError(e?.message || "Failed to load tasks"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setNotes("");
    setDifficulty("easy");
    setQuestType("daily");
    setDueAt("");
    setReminderMinutesBefore("");
    setModalOpen(true);
  }

  function openEdit(t) {
    setEditing(t);
    setTitle(t.title || "");
    setNotes(t.notes || "");
    setDifficulty(t.difficulty || "easy");
    setQuestType(t.questType || "daily");
    setDueAt(t.dueAt ? new Date(t.dueAt).toISOString().slice(0, 16) : "");
    setReminderMinutesBefore(t.reminderMinutesBefore ?? "");
    setModalOpen(true);
  }

  async function saveTask(e) {
    e.preventDefault();
    setError("");
    const payload = {
      title,
      notes,
      difficulty,
      questType,
      dueAt: dueAt ? new Date(dueAt).toISOString() : null,
      reminderMinutesBefore: reminderMinutesBefore === "" ? null : Number(reminderMinutesBefore),
    };

    if (editing?._id) {
      await apiFetch(`/api/tasks/${editing._id}`, { method: "PUT", token, body: payload });
    } else {
      await apiFetch("/api/tasks", { method: "POST", token, body: payload });
    }
    setModalOpen(false);
    await refresh();
  }

  async function removeTask(t) {
    await apiFetch(`/api/tasks/${t._id}`, { method: "DELETE", token });
    await refresh();
  }

  async function completeTask(t) {
    const beforeLevel = user?.level || 1;
    const res = await apiFetch(`/api/tasks/${t._id}/complete`, { method: "POST", token });
    await refresh();
    setUser((u) => ({ ...u, ...res.user }));
    if ((res.user?.level || beforeLevel) > beforeLevel) playLevelUpSound();
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-display text-2xl font-bold">Quests</div>
          <div className="text-sm opacity-70">Daily quests reset each day. Long-term quests stay until you finish them.</div>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add quest
        </button>
      </div>

      {error ? (
        <div className="card p-4 text-sm text-blush-700 dark:text-blush-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="text-sm opacity-70">Opening your quest scroll…</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-lg font-bold">Daily</div>
              <div className="text-xs opacity-70">{grouped.daily.length} quests</div>
            </div>
            <div className="grid gap-2">
              {grouped.daily.length === 0 ? (
                <div className="text-sm opacity-70">No daily quests yet. Add one with a cute difficulty.</div>
              ) : (
                grouped.daily.map((t) => <QuestRow key={t._id} task={t} onEdit={() => openEdit(t)} onDelete={() => removeTask(t)} onComplete={() => completeTask(t)} />)
              )}
            </div>
          </section>

          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-lg font-bold">Long-term</div>
              <div className="text-xs opacity-70">{grouped.longterm.length} quests</div>
            </div>
            <div className="grid gap-2">
              {grouped.longterm.length === 0 ? (
                <div className="text-sm opacity-70">No long-term quests. Add one and make it legendary.</div>
              ) : (
                grouped.longterm.map((t) => <QuestRow key={t._id} task={t} onEdit={() => openEdit(t)} onDelete={() => removeTask(t)} onComplete={() => completeTask(t)} />)
              )}
            </div>
          </section>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit quest" : "New quest"}>
        <form className="grid gap-3" onSubmit={saveTask}>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Title</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Notes</span>
            <textarea className="input min-h-[90px]" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span className="font-semibold">Quest type</span>
              <select className="input" value={questType} onChange={(e) => setQuestType(e.target.value)}>
                <option value="daily">Daily</option>
                <option value="longterm">Long-term</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-semibold">Difficulty</span>
              <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="easy">Easy (+20 XP)</option>
                <option value="medium">Medium (+40 XP)</option>
                <option value="hard">Hard (+70 XP)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span className="font-semibold">Due at (optional)</span>
              <input className="input" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-semibold">Reminder minutes before</span>
              <input className="input" type="number" min="0" max="1440" value={reminderMinutesBefore} onChange={(e) => setReminderMinutesBefore(e.target.value)} placeholder="e.g. 30" />
            </label>
          </div>

          <button className="btn-primary mt-1">{editing ? "Save changes" : "Create quest"}</button>
        </form>
      </Modal>
    </div>
  );
}

function QuestRow({ task, onEdit, onDelete, onComplete }) {
  const meta = DIFF_META[task.difficulty] || DIFF_META.easy;
  const Icon = meta.icon;
  return (
    <div className="rounded-2xl border border-white/60 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="truncate font-semibold">{task.title}</div>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${meta.pill}`}>
              <Icon className="h-3.5 w-3.5" /> {meta.label}
            </span>
            <span className="rounded-full bg-blush-100 px-2 py-0.5 text-xs font-bold text-blush-800 dark:bg-white/10 dark:text-blush-200">
              +{task.xpReward} XP
            </span>
          </div>
          {task.notes ? <div className="mt-1 text-sm opacity-75">{task.notes}</div> : null}
          {task.dueAt ? <div className="mt-1 text-xs opacity-70">Due: {new Date(task.dueAt).toLocaleString()}</div> : null}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button className="btn btn-ghost" onClick={onComplete} aria-label="Complete">
            <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
            <span className="hidden sm:inline">Complete</span>
          </button>
          <button className="btn btn-ghost" onClick={onEdit} aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </button>
          <button className="btn btn-ghost" onClick={onDelete} aria-label="Delete">
            <Trash2 className="h-4 w-4 text-blush-700 dark:text-blush-200" />
          </button>
        </div>
      </div>
    </div>
  );
}

