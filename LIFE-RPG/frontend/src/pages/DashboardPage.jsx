import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Trophy, Palette, Sparkles } from "lucide-react";
import { apiFetch } from "../api/client";
import { useAuth } from "../utils/auth";
import { XpBar } from "../components/XpBar";
import { playLevelUpSound } from "../utils/sound";

function themeGradient(theme) {
  if (theme === "midnight") return "from-slate-950 via-indigo-950 to-fuchsia-950";
  if (theme === "mint") return "from-emerald-200 via-teal-200 to-emerald-100";
  if (theme === "lavender") return "from-lilac-100 via-lilac-300 to-blush-100";
  return "from-blush-100 via-blush-200 to-lilac-100";
}

export function DashboardPage() {
  const { token, user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [levelUp, setLevelUp] = useState(false);
  const prevLevel = useMemo(() => user?.level, [user?.level]);

  async function load() {
    const res = await apiFetch("/api/users/dashboard", { token });
    setDashboard(res);
    setUser(res.user);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    load()
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!prevLevel || !user?.level) return;
    if (user.level > prevLevel) {
      setLevelUp(true);
      playLevelUpSound();
      const t = setTimeout(() => setLevelUp(false), 1800);
      return () => clearTimeout(t);
    }
  }, [user?.level, prevLevel]);

  async function setAvatarTheme(theme) {
    const res = await apiFetch("/api/users/avatar", { method: "PUT", token, body: { theme } });
    setUser((u) => ({ ...u, avatar: res.avatar }));
  }

  if (loading && !dashboard) {
    return <div className="text-sm opacity-70">Loading your realm…</div>;
  }

  const u = dashboard?.user || user;
  const active = dashboard?.activeTasks || [];
  const catalog = dashboard?.achievementsCatalog || [];
  const unlocked = new Set(u?.achievementsUnlocked || []);

  return (
    <div className="grid gap-6">
      <AnimatePresence>
        {levelUp && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="card relative overflow-hidden p-5"
          >
            <div className="absolute inset-0 bg-[radial-gradient(600px_220px_at_20%_10%,rgba(255,59,151,0.25),transparent_60%),radial-gradient(500px_200px_at_90%_40%,rgba(138,92,255,0.22),transparent_60%)]" />
            <div className="relative flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/70 dark:bg-white/10">
                <Sparkles className="h-6 w-6 text-blush-600 dark:text-blush-300" />
              </div>
              <div>
                <div className="font-display text-xl font-bold">Level up!</div>
                <div className="text-sm opacity-80">You’re now Level {u?.level}. Your aura is upgrading.</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <XpBar level={u?.level || 1} levelXp={u?.levelXp || 0} nextLevelXp={u?.nextLevelXp || 100} />

          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-display text-lg font-bold">Daily streak</div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/60 px-3 py-1 text-sm dark:bg-white/5">
                  <Flame className="h-4 w-4 text-blush-600 dark:text-blush-300" />
                  <span className="font-semibold">{u?.streakCount || 0}</span>
                </div>
              </div>
              <div className="text-sm opacity-75">
                Complete at least one quest each day to keep the flame. Miss a day and it resets.
              </div>
            </div>

            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-display text-lg font-bold">Quest log</div>
                <div className="rounded-full bg-white/60 px-3 py-1 text-sm font-semibold dark:bg-white/5">
                  {active.length} active
                </div>
              </div>
              {active.length === 0 ? (
                <div className="text-sm opacity-70">No active quests right now. Add one in Quests.</div>
              ) : (
                <div className="grid gap-2">
                  {active.slice(0, 5).map((t) => (
                    <div key={t._id} className="rounded-xl border border-white/60 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate font-semibold">{t.title}</div>
                          <div className="text-xs opacity-70">{t.questType === "daily" ? "Daily" : "Long-term"} • {t.difficulty}</div>
                        </div>
                        <div className="rounded-full bg-blush-100 px-2 py-1 text-xs font-bold text-blush-700 dark:bg-white/10 dark:text-blush-200">
                          +{t.xpReward} XP
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-lg font-bold">Avatar</div>
              <div className="inline-flex items-center gap-2 text-xs opacity-70">
                <Palette className="h-4 w-4" /> Theme
              </div>
            </div>

            <div className={`rounded-2xl p-4 bg-gradient-to-br ${themeGradient(u?.avatar?.theme)}`}>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-white/70 ring-1 ring-white/60 dark:bg-white/10 dark:ring-white/10" />
                <div className="min-w-0">
                  <div className="truncate font-semibold text-slate-900/90 dark:text-slate-100">
                    {u?.username || "Adventurer"}
                  </div>
                  <div className="text-xs opacity-75">Unlocked themes: {(u?.avatar?.unlockedThemes || []).length}</div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {(u?.avatar?.unlockedThemes || ["rose"]).map((theme) => (
                <button
                  key={theme}
                  onClick={() => setAvatarTheme(theme)}
                  className={`btn btn-ghost justify-center capitalize ${u?.avatar?.theme === theme ? "ring-1 ring-blush-300/60 dark:ring-white/10" : ""}`}
                >
                  {theme}
                </button>
              ))}
            </div>

            <div className="mt-3 text-xs opacity-70">Level up to unlock more themes (Lavender L3, Mint L6, Midnight L10).</div>
          </div>

          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-lg font-bold">Badges</div>
              <div className="inline-flex items-center gap-2 text-xs opacity-70">
                <Trophy className="h-4 w-4" /> Achievements
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {catalog.slice(0, 6).map((a) => {
                const on = unlocked.has(a.id);
                return (
                  <div
                    key={a.id}
                    className={`rounded-xl border p-3 text-sm ${on ? "border-blush-200/60 bg-blush-50/70 dark:border-white/10 dark:bg-white/5" : "border-white/60 bg-white/50 opacity-70 dark:border-white/10 dark:bg-white/5"}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="text-lg">{a.icon}</div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{a.title}</div>
                        <div className="text-xs opacity-70">{a.description}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

