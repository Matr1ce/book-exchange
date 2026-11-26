import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookMarked, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";
import { InputField } from "../components/ui/FormField";
import { Button } from "../components/ui/Button";

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/books";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      navigate(user.role === "admin" && from === "/books" ? "/admin" : from, {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, "Невірний email або пароль"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-3xl border border-sand bg-ivory p-8 shadow-[0_14px_34px_-18px_rgba(28,25,23,0.18)]">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-ivory">
            <BookMarked className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Вхід у BookSwap
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Поверніться на свою книжкову полицю
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />

          <InputField
            label="Пароль"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            <LogIn className="h-4 w-4" />
            <span>{isSubmitting ? "Вхід..." : "Увійти"}</span>
          </Button>
        </form>

        <div className="mt-6 rounded-2xl border border-sand bg-paper/80 p-4 text-xs text-stone-600">
          <p className="font-semibold uppercase tracking-wider text-forest">
            Демо-доступи
          </p>
          <p className="mt-1.5">
            <span className="font-medium text-ink">Admin:</span>{" "}
            admin@bookswap.com / admin123
          </p>
          <p className="mt-0.5">
            <span className="font-medium text-ink">User:</span>{" "}
            anna@bookswap.com / user123
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-stone-500">
          Ще немає акаунта?{" "}
          <Link
            to="/register"
            className="font-semibold text-terracotta hover:underline"
          >
            Зареєструватися
          </Link>
        </p>
      </div>
    </div>
  );
};
