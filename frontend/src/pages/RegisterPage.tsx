import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/Button";
import { InputField } from "../components/ui/FormField";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate("/books");
    } catch (err) {
      setError(getErrorMessage(err, "Не вдалося зареєструватися"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-sand bg-ivory p-8 shadow-xs">
      <div className="mb-6 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
          Приєднуйтесь до спільноти
        </span>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
          Створення акаунту
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          Зареєструйтесь, щоб додавати книги та обмінюватися з читачами.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <InputField
          label="Ім'я"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Олена Коваленко"
          required
        />

        <InputField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="olena@example.com"
          required
        />

        <InputField
          label="Пароль (мінімум 6 символів)"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          placeholder="••••••••"
          required
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Реєстрація..." : "Зареєструватися"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Уже маєте акаунт?{" "}
        <Link to="/login" className="font-semibold text-forest hover:underline">
          Увійти
        </Link>
      </p>
    </div>
  );
}
