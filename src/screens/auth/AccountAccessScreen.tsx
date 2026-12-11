import { submitAccountAccess } from "@/modules/session/sessionApi";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch } from "@/app/hooks";
import { Button, Input } from "@/components";
import { normalizeApiError } from "@/lib/http/axiosClient";
import { signedOut } from "@/modules/session/sessionSlice";

const flows = {
  staffInvitation: {
    title: "Accept staff invitation",
    button: "Accept invitation",
    path: "/auth/staff-invitations/accept",
  },
  invitation: {
    title: "Accept organization invitation",
    button: "Accept invitation",
    path: "/auth/owner-invitations/accept",
  },
  recovery: {
    title: "Recover owner access",
    button: "Restore access",
    path: "/auth/owner-recoveries/complete",
  },
  reset: {
    title: "Reset your password",
    button: "Reset password",
    path: "/auth/reset-password",
  },
  forgot: {
    title: "Forgot your password?",
    button: "Send reset link",
    path: "/auth/forgot-password",
  },
};

export default function AccountAccessScreen({
  mode,
}: {
  mode: keyof typeof flows;
}) {
  const flow = flows[mode];
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [token] = useState(() =>
    new URLSearchParams(location.hash.slice(1)).get("token"),
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<{ email: string; password: string; confirmPassword: string }>();
  const isRequest = mode === "forgot";
  const isInvitation = mode === "invitation" || mode === "staffInvitation";
  const requiresConfirmation = mode === "recovery" || mode === "reset";

  useEffect(() => {
    if (token && location.hash) {
      navigate(
        { pathname: location.pathname, search: location.search },
        { replace: true },
      );
    }
  }, [token, location.hash, location.pathname, location.search, navigate]);

  const submit = handleSubmit(async ({ email, password, confirmPassword }) => {
    setError("");
    if (requiresConfirmation && password !== confirmPassword) {
      setError("Enter the same password in both fields.");
      return;
    }
    try {
      await submitAccountAccess(mode, {
        email: email?.trim() ?? "",
        token,
        password,
      });
      if (!isRequest) dispatch(signedOut());
      setMessage(
        isRequest
          ? "If the account is eligible, a reset link will be sent."
          : isInvitation
            ? "Invitation accepted. Sign in with the invited email."
            : "Password updated. Sign in again.",
      );
    } catch (failure) {
      setError(normalizeApiError(failure).message);
    }
  });

  return (
    <div className="space-y-4">
      <h1 className="typo-h2">{flow.title}</h1>
      {message ? (
        <p role="status" className="typo-body">
          {message}
        </p>
      ) : !isRequest && !token ? (
        <p role="alert" className="typo-body">
          Open the one-time link from your email.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {isRequest ? (
            <label className="typo-label block space-y-1.5">
              <span>Email</span>
              <Input
                type="email"
                autoComplete="email"
                required
                {...register("email")}
              />
            </label>
          ) : (
            <>
              {isInvitation && (
                <p className="typo-body">
                  Enter your existing password or choose a password of at least
                  eight characters for a new account.
                </p>
              )}
              <label className="typo-label block space-y-1.5">
                <span>{isInvitation ? "Password" : "New password"}</span>
                <Input
                  type="password"
                  autoComplete={
                    isInvitation ? "current-password" : "new-password"
                  }
                  required
                  minLength={requiresConfirmation ? 8 : 1}
                  maxLength={72}
                  {...register("password")}
                />
              </label>
              {requiresConfirmation && (
                <label className="typo-label block space-y-1.5">
                  <span>Confirm password</span>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    required
                    {...register("confirmPassword")}
                  />
                </label>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-[var(--color-danger)]">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {flow.button}
          </Button>
        </form>
      )}
      <Link className="typo-label text-[var(--color-primary)]" to="/login">
        Back to sign in
      </Link>
    </div>
  );
}
