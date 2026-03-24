import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { authLogin, useAuth } from "../utils/auth";

export function LoginPage() {
  const { setToken, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authLogin({
        email: email.trim(),
        password,
        timezoneOffsetMinutes: new Date().getTimezoneOffset(),
      });
      setToken(res.token);
      setUser(res.user);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.data?.message || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(1000px_700px_at_15%_10%,rgba(255,59,151,0.18),transparent_55%),radial-gradient(900px_600px_at_85%_15%,rgba(138,92,255,0.16),transparent_55%),radial-gradient(1000px_600px_at_50%_120%,rgba(255,199,220,0.20),transparent_50%)] dark:bg-[radial-gradient(1000px_700px_at_15%_10%,rgba(138,92,255,0.20),transparent_55%),radial-gradient(900px_600px_at_85%_15%,rgba(255,59,151,0.14),transparent_55%),radial-gradient(1000px_600px_at_50%_120%,rgba(255,199,220,0.08),transparent_50%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid w-full max-w-md gap-4"
        >
          <div className="text-center">
            <div className="font-display text-3xl font-bold tracking-tight">Welcome back, hero</div>
            <div className="mt-1 text-sm opacity-70">Log in to continue your streak.</div>
          </div>

          <div className="card p-6">
            <form className="grid gap-3" onSubmit={onSubmit}>
              <label className="grid gap-1 text-sm">
                <span className="font-semibold">Email</span>
                <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-semibold">Password</span>
                <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
              </label>

              {error ? (
                <div className="rounded-xl border border-blush-200/60 bg-blush-50 p-3 text-sm text-blush-800 dark:border-white/10 dark:bg-white/5 dark:text-blush-200">
                  {error}
                </div>
              ) : null}

              <button className="btn-primary mt-2" disabled={loading}>
                {loading ? "Logging in…" : "Login"}
              </button>
            </form>
          </div>

          <div className="text-center text-sm opacity-80">
            New here?{" "}
            <Link className="font-semibold text-blush-700 hover:underline dark:text-blush-300" to="/register">
              Create an account
            </Link>
          </div>

          <div className="text-center text-xs opacity-60">
            Demo seed (optional): <span className="font-mono">demo@liferpg.app</span> / <span className="font-mono">Password123!</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

