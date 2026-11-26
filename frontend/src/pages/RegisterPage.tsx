import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookMarked, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";
import { InputField } from "../components/ui/FormField";
import { Button } from "../components/ui/Button";

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Пароль має містити щонайменше 6 символів.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Паролі не співпадають.");
      return;
    }

    setIsSubmitting(true);

    try {
      await register(name.trim(), email.trim(), password);
      navigate("/books", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Помилка під час реєстрації"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-3xl border border-sand bg-ivory p-8 shadow-[0_14px_34px_-18px_rgba(28,25,23,0.18)]">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta text-ivory">
            <BookMarked className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Приєднатися до BookSwap
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Створіть власну полицю та відкрийте нові видання
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Ім'я"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Іван Петренко"
          />

          <InputField
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />

          <InputField
            label="Пароль (мін. 6 символів)"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <InputField
            label="Повторіть пароль"
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            variant="accent"
            size="lg"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            <UserPlus className="h-4 w-4" />
            <span>{isSubmitting ? "Реєстрація..." : "Створити акаунт"}</span>
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">
          Вже маєте акаунт?{" "}
          <Link
            to="/login"
            className="font-semibold text-forest hover:underline"
          >
            Увійти
          </Link>
        </p>
      </div>
    </div>
  );
};
