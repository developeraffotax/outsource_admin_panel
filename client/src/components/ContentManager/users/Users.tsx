import axios from "axios";
import { Fragment, useEffect, useState, type FormEvent } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { api } from "../../../utils/api";
import { getCurrentUser, normalizeRole } from "../../../utils/auth";
import { confirm } from "../../../utils/confirm";
import { extractErrorMessage } from "../../../utils/http";
import { toast } from "../../../utils/toast";
import { EmptyState } from "../../ui/EmptyState";
import { Icon } from "../../ui/Icon";
import { PageHeader } from "../../ui/PageHeader";
import { PasswordInput } from "../../ui/PasswordInput";
import RhfTextInput from "../shared/RhfTextInput";

const MIN_PASSWORD_LENGTH = 8;

type ManagedUser = {
  id: string;
  email: string;
  role: "admin" | "user";
};

type CreateUserForm = {
  email: string;
  password: string;
};

type RawApiUser = { id?: unknown; email?: unknown; role?: unknown };

type LoadStatus = "loading" | "ready" | "error";

const normalizeManagedUser = (user: RawApiUser): ManagedUser => ({
  id: typeof user.id === "string" ? user.id : "",
  email: typeof user.email === "string" ? user.email : "",
  role: normalizeRole(user.role),
});

const sortUsersByEmail = (users: ManagedUser[]): ManagedUser[] =>
  [...users].sort((a, b) => a.email.localeCompare(b.email));

const ROLE_LABEL: Record<ManagedUser["role"], string> = {
  admin: "Administrator",
  user: "Editor",
};

const ROLE_ACCESS: Record<ManagedUser["role"], string> = {
  admin: "Everything, including orders, analytics and users",
  user: "Website content only",
};

const ListSkeleton = () => (
  <div className="space-y-3 p-5" aria-hidden="true">
    {[0, 1, 2].map((row) => (
      <div key={row} className="flex items-center gap-3">
        <div className="cms-skeleton h-8 w-8 rounded-md" />
        <div className="flex-1 space-y-2">
          <div className="cms-skeleton h-3.5 w-48 max-w-full" />
          <div className="cms-skeleton h-3 w-32" />
        </div>
      </div>
    ))}
  </div>
);

const Users = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserForm>({
    defaultValues: { email: "", password: "" },
  });

  const currentUserId = getCurrentUser()?.id ?? null;

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState(false);

  // One password form open at a time, under the user it belongs to.
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    api
      .get<{ users?: unknown[] }>("/api/auth/users", {
        signal: controller.signal,
      })
      .then((response) => {
        const loaded = Array.isArray(response.data.users)
          ? response.data.users
              .map((user) => normalizeManagedUser((user ?? {}) as RawApiUser))
              .filter((user) => user.id && user.email)
          : [];
        setUsers(sortUsersByEmail(loaded));
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (axios.isCancel(error)) return;
        setLoadError(extractErrorMessage(error, "Couldn't load the users."));
        setStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((current) => current + 1);
  };

  const onCreateUser: SubmitHandler<CreateUserForm> = async (data) => {
    setAdding(true);

    try {
      const response = await api.post<{ user?: unknown }>(
        "/api/auth/users",
        data,
      );
      const createdUser = normalizeManagedUser(
        (response.data.user ?? {}) as RawApiUser,
      );
      if (!createdUser.id || !createdUser.email) {
        throw new Error("The server sent back an unexpected reply.");
      }

      setUsers((current) =>
        sortUsersByEmail([
          ...current.filter((user) => user.id !== createdUser.id),
          createdUser,
        ]),
      );
      reset();
      toast.success(`${createdUser.email} can now sign in.`);
    } catch (error: unknown) {
      toast.error(extractErrorMessage(error, "Couldn't add the user."));
    } finally {
      setAdding(false);
    }
  };

  const openPasswordForm = (userId: string) => {
    setResetUserId(userId);
    setNewPassword("");
    setPasswordError(null);
  };

  const closePasswordForm = () => {
    setResetUserId(null);
    setNewPassword("");
    setPasswordError(null);
  };

  const savePassword = async (
    event: FormEvent<HTMLFormElement>,
    user: ManagedUser,
  ) => {
    event.preventDefault();

    const password = newPassword.trim();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(
        `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.`,
      );
      return;
    }

    setSavingPassword(true);
    setPasswordError(null);

    try {
      await api.patch(`/api/auth/users/${user.id}/password`, { password });
      closePasswordForm();
      toast.success(`Password changed for ${user.email}.`);
    } catch (error: unknown) {
      toast.error(extractErrorMessage(error, "Couldn't change the password."));
    } finally {
      setSavingPassword(false);
    }
  };

  const deleteUser = async (user: ManagedUser) => {
    const confirmed = await confirm({
      title: `Remove ${user.email}?`,
      message:
        "They will no longer be able to sign in. This can't be undone, but you can add them again later.",
      confirmLabel: "Remove user",
      tone: "danger",
    });
    if (!confirmed) return;

    setDeletingId(user.id);

    try {
      await api.delete(`/api/auth/users/${user.id}`);
      setUsers((current) => current.filter((u) => u.id !== user.id));
      if (resetUserId === user.id) closePasswordForm();
      toast.success(`${user.email} was removed.`);
    } catch (error: unknown) {
      toast.error(extractErrorMessage(error, "Couldn't remove the user."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="People who can sign in to this admin panel."
      />

      <section className="cms-card mb-5" aria-labelledby="add-user-title">
        <div className="cms-card-header">
          <div>
            <h2 id="add-user-title" className="cms-card-title m-0">
              Add a user
            </h2>
            <p className="mt-0.5 mb-0 text-xs text-cms-text-subtle">
              New users are editors: they can change website content, but can't
              see orders, analytics or other users.
            </p>
          </div>
        </div>

        <form
          className="cms-card-body grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-start"
          onSubmit={handleSubmit(onCreateUser)}
          noValidate
        >
          <RhfTextInput
            label="Email address"
            path="email"
            register={register}
            errors={errors}
            type="email"
            autoComplete="off"
            placeholder="name@example.com"
            registerOptions={{
              required: "Enter their email address",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "That doesn't look like an email address",
              },
            }}
          />

          <div>
            <label htmlFor="new-user-password" className="cms-label">
              Password
            </label>
            <PasswordInput
              id="new-user-password"
              autoComplete="new-password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby="new-user-password-help"
              {...register("password", {
                required: "Choose a password for them",
                minLength: {
                  value: MIN_PASSWORD_LENGTH,
                  message: `Use at least ${MIN_PASSWORD_LENGTH} characters`,
                },
              })}
            />
            <p
              id="new-user-password-help"
              className={errors.password ? "cms-field-error" : "cms-hint"}
            >
              {errors.password?.message ??
                `At least ${MIN_PASSWORD_LENGTH} characters. You'll need to pass it on to them yourself.`}
            </p>
          </div>

          {/* The top margin lines the button up with the inputs, below their labels. */}
          <button
            type="submit"
            className="cms-btn-primary md:mt-6.5"
            disabled={adding}
          >
            {adding ? (
              <span className="cms-spinner" aria-hidden="true" />
            ) : (
              <Icon name="plus" size={16} />
            )}
            {adding ? "Adding…" : "Add user"}
          </button>
        </form>
      </section>

      <section className="cms-card" aria-labelledby="user-list-title">
        <div className="cms-card-header">
          <h2
            id="user-list-title"
            className="cms-card-title m-0 flex items-center gap-2"
          >
            People with access
            {status === "ready" && (
              <span className="cms-count">{users.length}</span>
            )}
          </h2>
        </div>

        {status === "loading" && <ListSkeleton />}

        {status === "error" && (
          <EmptyState
            tone="error"
            icon="alert"
            title="Couldn't load the users"
            text={loadError}
            action={
              <button
                type="button"
                className="cms-btn-secondary"
                onClick={retry}
              >
                <Icon name="refresh" size={16} />
                Try again
              </button>
            }
          />
        )}

        {status === "ready" && users.length === 0 && (
          <EmptyState
            icon="users"
            title="No users yet"
            text="Add the first one with the form above."
          />
        )}

        {status === "ready" && users.length > 0 && (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col" className="max-sm:hidden">
                    Role
                  </th>
                  <th scope="col" className="max-lg:hidden">
                    Access
                  </th>
                  <th scope="col" className="text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isCurrentUser = currentUserId === user.id;
                  const isDeleting = deletingId === user.id;
                  const isResetOpen = resetUserId === user.id;
                  const passwordFieldId = `password-${user.id}`;
                  const roleBadge = (
                    <span
                      className={`cms-badge ${
                        user.role === "admin"
                          ? "cms-badge-primary"
                          : "cms-badge-neutral"
                      }`}
                    >
                      {ROLE_LABEL[user.role]}
                    </span>
                  );

                  return (
                    <Fragment key={user.id}>
                      <tr className={isResetOpen ? "bg-cms-surface-soft" : undefined}>
                        <td>
                          <div className="flex items-center gap-3">
                            <span
                              className="cms-avatar bg-cms-primary-soft text-cms-primary"
                              aria-hidden="true"
                            >
                              {user.email.charAt(0)}
                            </span>
                            <div className="min-w-0">
                              <p className="m-0 flex items-center gap-2 font-medium text-cms-text">
                                <span className="[overflow-wrap:anywhere]">{user.email}</span>
                                {isCurrentUser && (
                                  <span className="cms-badge cms-badge-primary">
                                    You
                                  </span>
                                )}
                              </p>
                              {/* Phones: the Role column is hidden, so it sits here. */}
                              <p className="mt-1 mb-0 sm:hidden">{roleBadge}</p>
                            </div>
                          </div>
                        </td>
                        <td className="max-sm:hidden">{roleBadge}</td>
                        <td className="text-cms-text-muted max-lg:hidden">
                          {ROLE_ACCESS[user.role]}
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              className="cms-btn-secondary cms-btn-sm"
                              onClick={() =>
                                isResetOpen
                                  ? closePasswordForm()
                                  : openPasswordForm(user.id)
                              }
                              aria-expanded={isResetOpen}
                              title="Change password"
                            >
                              <Icon name="lock" size={14} />
                              <span className="max-sm:sr-only">
                                Change password
                              </span>
                            </button>

                            <button
                              type="button"
                              className="cms-icon-btn cms-icon-btn-danger"
                              onClick={() => deleteUser(user)}
                              disabled={isDeleting || isCurrentUser}
                              aria-label={`Remove ${user.email}`}
                              title={
                                isCurrentUser
                                  ? "You can't remove your own account"
                                  : "Remove user"
                              }
                            >
                              {isDeleting ? (
                                <span className="cms-spinner" aria-hidden="true" />
                              ) : (
                                <Icon name="trash" size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isResetOpen && (
                        <tr className="bg-cms-surface-soft">
                          <td colSpan={4}>
                            <form
                              className="max-w-2xl py-1.5"
                              onSubmit={(event) => savePassword(event, user)}
                              noValidate
                            >
                              <label htmlFor={passwordFieldId} className="cms-label">
                                New password for {user.email}
                              </label>
                              <div className="flex flex-wrap items-start gap-2">
                                <div className="min-w-56 flex-1">
                                  <PasswordInput
                                    id={passwordFieldId}
                                    autoFocus
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(event) => {
                                      setNewPassword(event.target.value);
                                      setPasswordError(null);
                                    }}
                                    aria-invalid={passwordError ? true : undefined}
                                    aria-describedby={`${passwordFieldId}-help`}
                                  />
                                </div>
                                <button
                                  type="submit"
                                  className="cms-btn-primary"
                                  disabled={savingPassword}
                                >
                                  {savingPassword && (
                                    <span className="cms-spinner" aria-hidden="true" />
                                  )}
                                  {savingPassword ? "Saving…" : "Save password"}
                                </button>
                                <button
                                  type="button"
                                  className="cms-btn-ghost"
                                  onClick={closePasswordForm}
                                  disabled={savingPassword}
                                >
                                  Cancel
                                </button>
                              </div>
                              <p
                                id={`${passwordFieldId}-help`}
                                className={
                                  passwordError ? "cms-field-error" : "cms-hint"
                                }
                              >
                                {passwordError ??
                                  `At least ${MIN_PASSWORD_LENGTH} characters. Their old password stops working straight away.`}
                              </p>
                            </form>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};

export default Users;
