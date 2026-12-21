import axios from "axios";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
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
    <main className="cms-auth-shell">
      <div className="w-full max-w-sm">
        <img
          src={logo}
          alt="Outsource Accounting"
          className="mx-auto mb-6 h-9 w-auto"
        />

        <form
          className="cms-auth-card"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <h1 className="m-0 text-xl font-semibold tracking-tight text-cms-text">
            Sign in
          </h1>
          <p className="mt-1 mb-6 text-sm text-cms-text-muted">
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
        </form>

        <p className="mt-5 mb-0 text-center text-xs text-cms-text-subtle">
          Forgotten your password? Ask an administrator to reset it.
        </p>
      </div>
    </main>
  );
};

export default Login;
