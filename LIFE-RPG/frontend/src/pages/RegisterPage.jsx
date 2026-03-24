import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { authRegister, useAuth } from "../utils/auth";

export function RegisterPage() {
  const { setToken, setUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authRegister({
        email: email.trim(),
        username: username.trim(),
        password,
        timezoneOffsetMinutes: new Date().getTimezoneOffset(),
      });
      setToken(res.token);
      setUser(res.user);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err?.data?.message || err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(1000px_700px_at_20%_10%,rgba(138,92,255,0.16),transparent_55%),radial-gradient(900px_600px_at_90%_15%,rgba(255,59,151,0.16),transparent_55%),radial-gradient(1000px_600px_at_50%_120%,rgba(255,199,220,0.20),transparent_50%)] dark:bg-[radial-gradient(1000px_700px_at_20%_10%,rgba(255,59,151,0.12),transparent_55%),radial-gradient(900px_600px_at_90%_15%,rgba(138,92,255,0.18),transparent_55%),radial-gradient(1000px_600px_at_50%_120%,rgba(255,199,220,0.08),transparent_50%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid w-full max-w-md gap-4">
          <div className="text-center">
            <div className="font-display text-3xl font-bold tracking-tight">Create your character</div>
            <div className="mt-1 text-sm opacity-70">Your real life, but magical.</div>
          </div>

          <div className="card p-6">
            <form className="grid gap-3" onSubmit={onSubmit}>
              <label className="grid gap-1 text-sm">
                <span className="font-semibold">Email</span>
                <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-semibold">Username</span>
                <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} type="text" required />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-semibold">Password</span>
                <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" minLength={8} required />
              </label>

              {error ? (
                <div className="rounded-xl border border-blush-200/60 bg-blush-50 p-3 text-sm text-blush-800 dark:border-white/10 dark:bg-white/5 dark:text-blush-200">
                  {error}
                </div>
              ) : null}

              <button className="btn-primary mt-2" disabled={loading}>
                {loading ? "Creating…" : "Start adventure"}
              </button>
            </form>
          </div>

          <div className="text-center text-sm opacity-80">
            Already have a save?{" "}
            <Link className="font-semibold text-blush-700 hover:underline dark:text-blush-300" to="/login">
              Login
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

