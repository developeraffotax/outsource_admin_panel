import axios from "axios";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import brandMark from "../../assets/FaviconWhite.svg";
import logo from "../../assets/image.png";
import { API_BASE_URL } from "../../config/api";
import { normalizeRole } from "../../utils/auth";
import { Icon } from "../ui/Icon";
import { PasswordInput } from "../ui/PasswordInput";

type LoginFormData = {
  email: string;
  password: string;
};

type LoginResponse = {
  token: string;
  user: {
    id: string;
    email: string;
    role?: unknown;
  };
};

// What the console is for, listed on the brand panel beside the form.
const CAPABILITIES = [
  "Edit and publish every page of the website",
  "Follow orders and revenue from the checkout",
  "See where visitors and enquiries come from",
];

const CURRENT_YEAR = new Date().getFullYear();

// A 401 here means wrong credentials, not an expired session, so this page
// does not use the shared extractErrorMessage.
const extractLoginErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach the server. Check your connection and try again.";
    }

    const responseData = error.response.data as
      | { error?: unknown; message?: unknown }
      | undefined;

    if (typeof responseData?.error === "string") return responseData.error;
    if (typeof responseData?.message === "string") return responseData.message;
  }

  return "That email and password don't match. Please try again.";
};

const Login = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Sign in · Outsource Accountings Admin";
  }, []);

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    setLoading(true);
    setLoginError(null);

    try {
      const res = await axios.post<LoginResponse>(
        `${API_BASE_URL}/api/auth/login`,
        data,
      );
      const normalizedUser = {
        ...res.data.user,
        role: normalizeRole(res.data.user.role),
      };
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(normalizedUser));
      // "/" sends admins to the dashboard and editors to the content pages.
      navigate("/", { replace: true });
    } catch (error: unknown) {
      setLoginError(extractLoginErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Brand panel: large screens only. */}
      <aside className="cms-auth-brand" aria-label="About this console">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white">
            <img src={brandMark} alt="" className="w-6" />
          </span>
          <div className="leading-tight">
            <p className="m-0 text-sm font-semibold text-white">
              Outsource Accountings
            </p>
            <p className="m-0 text-[0.6875rem] font-medium tracking-[0.04em] text-cms-nav-label uppercase">
              Admin console
            </p>
          </div>
        </div>

        <div className="max-w-md">
          <p className="m-0 text-3xl leading-tight font-semibold tracking-tight text-white xl:text-4xl xl:leading-tight">
            One console for the website, its orders and its enquiries.
          </p>
          <ul className="mt-8 mb-0 list-none space-y-3.5 p-0 text-sm text-cms-nav-text">
            {CAPABILITIES.map((capability) => (
              <li key={capability} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-sm bg-cms-nav-active text-cms-nav-accent">
                  <Icon name="check" size={12} strokeWidth={3} />
                </span>
                {capability}
              </li>
            ))}
          </ul>
        </div>

        <p className="m-0 text-xs text-cms-nav-label">
          © {CURRENT_YEAR} Outsource Accountings · Authorised users only
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-8">
        <form
          className="w-full max-w-sm"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <img
            src={logo}
            alt="Outsource Accountings"
            className="mb-8 h-9 w-auto lg:hidden"
          />

          <p className="m-0 text-[0.6875rem] font-semibold tracking-[0.08em] text-cms-primary uppercase">
            Admin console
          </p>
          <h1 className="mt-2 mb-0 text-2xl font-semibold tracking-tight text-cms-text">
            Sign in to your account
          </h1>
          <p className="mt-1.5 mb-7 text-sm text-cms-text-muted">
            Manage the website content, orders and enquiries.
          </p>

          {loginError && (
            <div className="cms-alert cms-alert-error mb-5" role="alert">
              <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
              <p className="m-0">{loginError}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="login-email" className="cms-label">
                Email address
              </label>
              <input
                id="login-email"
                className="cms-input"
                type="email"
                autoComplete="username"
                autoFocus
                placeholder="you@example.com"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                {...register("email", {
                  required: "Enter your email address",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "That doesn't look like an email address",
                  },
                })}
              />
              {errors.email?.message && (
                <p id="login-email-error" className="cms-field-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="cms-label">
                Password
              </label>
              <PasswordInput
                id="login-password"
                autoComplete="current-password"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                {...register("password", {
                  required: "Enter your password",
                })}
              />
              {errors.password?.message && (
                <p id="login-password-error" className="cms-field-error">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cms-btn-primary mt-6 w-full py-2.5"
          >
            {loading && <span className="cms-spinner" aria-hidden="true" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-6 mb-0 flex items-start gap-2 border-t border-cms-border pt-5 text-xs text-cms-text-subtle">
            <Icon name="lock" size={14} className="mt-px shrink-0" />
            Forgotten your password? Ask an administrator to reset it.
          </p>
        </form>
      </main>
    </div>
  );
};

export default Login;
