import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, LogOut, Swords, UserRound, Wand2, CheckSquare2, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../utils/auth";
import { useTheme } from "../utils/theme";
import { apiFetch } from "../api/client";
import clsx from "clsx";

function navClass({ isActive }) {
  return clsx(
    "btn btn-ghost w-full justify-start",
    isActive && "bg-blush-100/70 dark:bg-white/10 ring-1 ring-blush-200/60 dark:ring-white/10"
  );
}

export function AppShell() {
  const { user, logout, token, setUser } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  async function loadNotifications() {
    const res = await apiFetch("/api/notifications", { token, query: { limit: 50 } });
    setNotifications(res.notifications || []);
  }

  useEffect(() => {
    loadNotifications().catch(() => {});
    const t = setInterval(() => loadNotifications().catch(() => {}), 25000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    async function pollDueSoon() {
      try {
        const res = await apiFetch("/api/notifications/due-soon", { token, query: { horizonMinutes: 120 } });
        if (res?.reminders?.length) {
          // Convert reminders into notifications if we don't already have them in the list.
          // UI is in-app (no OS push), so we just refresh list.
          loadNotifications().catch(() => {});
        }
      } catch {
        // ignore
      }
    }
    pollDueSoon();
    const t = setInterval(pollDueSoon, 60000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function markAllRead() {
    const ids = notifications.filter((n) => !n.readAt).map((n) => n._id);
    if (!ids.length) return;
    await apiFetch("/api/notifications/read", { method: "POST", token, body: { ids } });
    await loadNotifications();
  }

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(1200px_600px_at_10%_-10%,rgba(255,59,151,0.20),transparent_55%),radial-gradient(900px_500px_at_110%_10%,rgba(138,92,255,0.18),transparent_55%),radial-gradient(900px_700px_at_60%_120%,rgba(255,199,220,0.22),transparent_50%)] dark:bg-[radial-gradient(1200px_600px_at_10%_-10%,rgba(138,92,255,0.20),transparent_55%),radial-gradient(900px_500px_at_110%_10%,rgba(255,59,151,0.16),transparent_55%),radial-gradient(900px_700px_at_60%_120%,rgba(255,199,220,0.10),transparent_50%)]" />

      <div className="relative mx-auto max-w-6xl px-4 py-6 md:px-6">
        <header className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/70 shadow-soft ring-1 ring-white/60 dark:bg-white/5 dark:ring-white/10">
              <Swords className="h-5 w-5 text-blush-600 dark:text-blush-300" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-xl font-bold tracking-tight">LIFE RPG</div>
              <div className="text-xs opacity-70">Turn tasks into quests. Glow up.</div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button className="btn btn-ghost" onClick={toggle} aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="btn btn-ghost relative" onClick={() => setNotifOpen((v) => !v)} aria-label="Notifications">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-blush-500 px-1 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          <aside className="card h-fit p-4">
            <div className="mb-4 flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-2xl ring-1 ring-white/60 dark:ring-white/10"
                style={{
                  background:
                    user?.avatar?.theme === "midnight"
                      ? "linear-gradient(135deg,#0f172a,#1f1147)"
                      : user?.avatar?.theme === "mint"
                        ? "linear-gradient(135deg,#c8fff4,#94f3d8)"
                        : user?.avatar?.theme === "lavender"
                          ? "linear-gradient(135deg,#efe9ff,#a886ff)"
                          : "linear-gradient(135deg,#ffe4ee,#ff6fae)",
                }}
              />
              <div className="min-w-0">
                <div className="truncate font-semibold">{user?.username || "Adventurer"}</div>
                <div className="text-xs opacity-70">Level {user?.level || 1}</div>
              </div>
            </div>

            <nav className="grid gap-2">
              <NavLink to="/" end className={navClass}>
                <Wand2 className="h-4 w-4" />
                Dashboard
              </NavLink>
              <NavLink to="/tasks" className={navClass}>
                <CheckSquare2 className="h-4 w-4" />
                Quests
              </NavLink>
              <button className="btn btn-ghost w-full justify-start" onClick={() => navigate("/")}>
                <UserRound className="h-4 w-4" />
                Avatar
              </button>
            </nav>
          </aside>

          <main className="min-w-0">
            <Outlet context={{ refreshUser: setUser }} />
          </main>
        </div>

        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="fixed right-4 top-20 z-50 w-[min(420px,calc(100vw-2rem))]"
            >
              <div className="card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-display text-lg font-bold">Notifications</div>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost text-sm" onClick={markAllRead}>
                      Mark read
                    </button>
                    <button className="btn btn-ghost text-sm" onClick={() => setNotifOpen(false)}>
                      Close
                    </button>
                  </div>
                </div>
                <div className="max-h-[50vh] overflow-auto pr-1">
                  {notifications.length === 0 ? (
                    <div className="text-sm opacity-70">No pings yet. Do a quest to wake the world.</div>
                  ) : (
                    <div className="grid gap-2">
                      {notifications.map((n) => (
                        <div
                          key={n._id}
                          className={clsx(
                            "rounded-xl border border-white/60 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5",
                            !n.readAt && "ring-1 ring-blush-200/60 dark:ring-white/10"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="font-semibold">{n.title}</div>
                              {n.body ? <div className="mt-0.5 opacity-75">{n.body}</div> : null}
                            </div>
                            <div className="text-[11px] opacity-60">
                              {new Date(n.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

