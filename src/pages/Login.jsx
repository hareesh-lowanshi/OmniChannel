import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

import loginBg from "../assets/login-bg.jpg";
import loginLogoWhite from "../assets/login-logo-white.png";
import loginPoweredBy from "../assets/login-powered-by.png";
import logoColor from "../assets/logo.webp";
import { loginUser } from "../services/api";
import { getHomePath, getRole, isAuthenticated, isKnownRole, saveAuth } from "../utils/auth";

const inputClass =
  "h-11 w-full rounded-xl border border-[#D4D7E3] bg-slate-50 px-3.5 text-sm text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none " +
  "focus:ring-2 focus:ring-blue-500/20 disabled:opacity-70 sm:h-12";

const labelClass =
  "mb-1.5 block text-sm font-medium leading-6 tracking-normal text-[#0C1421] sm:text-base";

const errorTextClass = "mt-1 text-xs font-medium text-red-600";

const validate = ({ username, password }) => {
  const errors = {};
  if (!username.trim()) errors.username = "Username is required";
  if (!password) errors.password = "Password is required";
  return errors;
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: "", password: "", remember: true });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // api.js redirects here with ?expired=1 when the session ends.
  const expired = new URLSearchParams(location.search).get("expired");
  useEffect(() => {
    if (expired) {
      toast.error("Your session has expired. Please log in again.", { id: "session-expired" });
    }
  }, [expired]);

  // Already logged in -> go to the user's dashboard
  if (isAuthenticated()) {
    return <Navigate to={getHomePath(getRole())} replace />;
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setError("");
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setError("");
    setLoading(true);

    try {
      const data = await loginUser({ username: form.username, password: form.password });

      if (!isKnownRole(data.user.role)) {
        throw new Error("Your account role is not supported. Contact your administrator.");
      }

      saveAuth(data, form.remember);
      toast.success("Logged in successfully.");

      const from = location.state?.from?.pathname;
      navigate(from && from !== "/" ? from : getHomePath(data.user.role), { replace: true });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full overflow-y-auto bg-white font-['Archivo',sans-serif]">
      <div className="grid min-h-screen w-full grid-cols-1 lg:h-full lg:min-h-0 lg:grid-cols-2">
        {/* Left: image panel (edge to edge) */}
        <aside className="relative hidden overflow-hidden bg-[#0a1118] lg:block">
          <img
            src={loginBg}
            alt="Foneswitch Omnichannel"
            className="absolute inset-0 h-full w-full object-cover object-left"
          />

          {/* Top-left white logo + Powered By AI */}
          <div className="absolute left-6 top-5 z-10 flex items-center gap-3">
            <img src={loginLogoWhite} alt="Foneswitch Omnichannel" className="h-10 w-auto" />
            <img src={loginPoweredBy} alt="Powered by AI" className="h-7 w-auto" />
          </div>
        </aside>

        {/* Right: login form (unchanged) */}
        <main className="flex items-center justify-center overflow-y-auto px-5 py-8 sm:px-6 sm:py-10">
          <div className="w-full max-w-[398px]">
            <div className="flex justify-center">
              <img src={logoColor} alt="Foneswitch Omnichannel" className="h-16 w-auto sm:h-20 lg:h-28" />
            </div>

            <div className="mt-5 text-center sm:mt-6">
              <h1 className="text-xl font-semibold leading-[125%] tracking-[-0.02em] text-[#2A2A33] sm:text-2xl lg:text-[28px]">
                Welcome back to
                <br />
                Foneswitch Omnichannel
              </h1>
              <p className="mx-auto mt-2 max-w-[370px] text-xs text-slate-500 sm:text-sm">
                Effortlessly take control of your Chat bots with our next-generation Bot
                management platform.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
              <div>
                <label htmlFor="username" className={labelClass}>
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  disabled={loading}
                  aria-invalid={!!fieldErrors.username}
                  className={inputClass}
                />
                {fieldErrors.username && <p className={errorTextClass}>{fieldErrors.username}</p>}
              </div>

              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                    aria-invalid={!!fieldErrors.password}
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.password && <p className={errorTextClass}>{fieldErrors.password}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={handleChange}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600"
                  />
                  Remember me
                </label>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="font-medium text-blue-600 hover:underline"
                >
                  Forgot Password?
                </a>
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-lg bg-blue-500 text-sm font-medium text-white shadow-sm transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60 sm:h-12"
              >
                {loading ? "Logging in..." : "Log in"}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-slate-600 sm:mt-5">
              Don&apos;t you have an account?{" "}
              <Link to="/signup" className="font-medium text-blue-600 hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}