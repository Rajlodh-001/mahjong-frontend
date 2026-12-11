import { registerAccount } from "@/modules/session/sessionApi";
import { normalizeApiError } from "@/lib/http/axiosClient";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Button, FormField, Input } from "@/components";

interface RegisterValues {
  email: string;
  password: string;
}

export default function RegisterScreen() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>();

  const onSubmit = async (values: RegisterValues) => {
    try {
      await registerAccount(values.email.trim(), values.password);
      toast.success("Account created. Sign in to continue.");
      navigate("/login");
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <h1 className="typo-h2">Create account</h1>
        <p className="typo-body mt-0.5">
          Register with your email and password.
        </p>
      </div>

      <FormField label="Email" required error={errors.email?.message}>
        <Input
          type="email"
          placeholder="user@example.com"
          maxLength={254}
          error={Boolean(errors.email)}
          {...register("email", {
            required: "Email is required",
            maxLength: { value: 254, message: "Max 254 characters" },
          })}
        />
      </FormField>

      <FormField label="Password" required error={errors.password?.message}>
        <Input
          type="password"
          placeholder="Minimum 8 characters"
          error={Boolean(errors.password)}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Minimum 8 characters" },
            maxLength: { value: 72, message: "Max 72 characters" },
          })}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        Register
      </Button>

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-[var(--color-primary)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
