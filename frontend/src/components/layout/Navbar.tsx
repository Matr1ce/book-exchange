import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  Shield,
  Library,
} from "lucide-react";
import { getImageUrl } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-forest text-ivory"
        : "text-stone-700 hover:bg-paper hover:text-ink"
    }`;

  const avatarSrc = getImageUrl(user?.avatarUrl);

  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-ivory/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-ivory">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight">
            BookSwap
          </span>
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/books" className={navLinkClass}>
            Каталог
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/me/books" className={navLinkClass}>
                Мої книги
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Профіль
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Адмін-панель
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-sand bg-paper px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-forest"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="h-4 w-4 text-forest" />
                )}
                <span className="max-w-32 truncate">{user.name}</span>
              </Link>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Вийти</span>
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-paper hover:text-ink"
              >
                Увійти
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
              >
                Реєстрація
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Перемкнути меню"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-sand bg-paper p-2 text-stone-700 transition-colors hover:text-ink md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="space-y-3 border-t border-sand bg-ivory px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink
              to="/books"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Каталог книг
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink
                  to="/me/books"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-paper hover:text-ink"
                >
                  <Library className="h-4 w-4" />
                  <span>Мої книги</span>
                </NavLink>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-paper hover:text-ink"
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Профіль</span>
                </NavLink>
              </>
            )}

            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-paper hover:text-ink"
              >
                <Shield className="h-4 w-4" />
                <span>Адмін-панель</span>
              </NavLink>
            )}
          </div>

          <div className="border-t border-sand pt-3">
            {isAuthenticated && user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {user.email}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleLogout}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Вийти</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full border border-sand bg-paper py-2 text-center text-sm font-semibold text-stone-700"
                >
                  Увійти
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full bg-forest py-2 text-center text-sm font-semibold text-ivory"
                >
                  Реєстрація
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
