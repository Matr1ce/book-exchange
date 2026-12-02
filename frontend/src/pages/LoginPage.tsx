import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/Button";
import { InputField } from "../components/ui/FormField";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/books");
    } catch (err) {
      setError(getErrorMessage(err, "Невірний email або пароль"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-sand bg-ivory p-8 shadow-xs">
      <div className="mb-6 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
          З поверненням
        </span>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
          Вхід в акаунт
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          Увійдіть, щоб керувати своєю книжковою полицею та обмінами.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <InputField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="anna@bookswap.com"
          required
        />

        <InputField
          label="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Вхід..." : "Увійти"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Ще не маєте акаунту?{" "}
        <Link
          to="/register"
          className="font-semibold text-forest hover:underline"
        >
          Зареєструватися
        </Link>
      </p>
    </div>
  );
}
