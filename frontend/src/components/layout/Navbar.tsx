import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookMarked,
  Library,
  Shield,
  User as UserIcon,
  LogOut,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMenu = () => setIsMobileMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/login");
  };

  const desktopNavClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-forest text-ivory"
        : "text-stone-600 hover:bg-sand/60 hover:text-ink"
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive ? "bg-forest text-ivory" : "text-stone-700 hover:bg-sand/60"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-sand bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          to="/books"
          onClick={closeMenu}
          className="group flex items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-ivory transition-transform group-hover:scale-105">
            <BookMarked className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-bold tracking-tight text-ink">
              BookSwap
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-stone-500 sm:block">
              Книжковий обмін
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/books" className={desktopNavClass}>
            <Library className="h-4 w-4" />
            <span>Каталог</span>
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/me/books" className={desktopNavClass}>
                <BookMarked className="h-4 w-4" />
                <span>Мої книги</span>
              </NavLink>

              <NavLink to="/profile" className={desktopNavClass}>
                <UserIcon className="h-4 w-4" />
                <span className="max-w-36 truncate">{user?.name}</span>
              </NavLink>

              {isAdmin && (
                <NavLink to="/admin" className={desktopNavClass}>
                  <Shield className="h-4 w-4" />
                  <span>Адмін</span>
                </NavLink>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sand px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                title="Вийти"
              >
                <LogOut className="h-4 w-4" />
                <span>Вийти</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-sand/60"
              >
                <LogIn className="h-4 w-4" />
                <span>Увійти</span>
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-ivory transition-colors hover:bg-terracotta-hover"
              >
                Приєднатися
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label={isMobileMenuOpen ? "Закрити меню" : "Відкрити меню"}
          aria-expanded={isMobileMenuOpen}
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-sand p-2 text-stone-700 transition-colors hover:bg-sand/50 md:hidden"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {isMobileMenuOpen && (
        <nav className="border-t border-sand bg-ivory px-4 py-3 md:hidden">
          <div className="space-y-1">
            <NavLink to="/books" onClick={closeMenu} className={mobileNavClass}>
              <Library className="h-4 w-4" />
              <span>Каталог</span>
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/me/books"
                  onClick={closeMenu}
                  className={mobileNavClass}
                >
                  <BookMarked className="h-4 w-4" />
                  <span>Мої книги</span>
                </NavLink>

                <NavLink
                  to="/profile"
                  onClick={closeMenu}
                  className={mobileNavClass}
                >
                  <UserIcon className="h-4 w-4" />
                  <span className="truncate">{user?.name}</span>
                </NavLink>

                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={closeMenu}
                    className={mobileNavClass}
                  >
                    <Shield className="h-4 w-4" />
                    <span>Адмін</span>
                  </NavLink>
                )}

                <div className="border-t border-sand pt-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Вийти</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2 border-t border-sand pt-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-sand py-2.5 text-sm font-medium text-stone-700"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Увійти</span>
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="flex w-full items-center justify-center rounded-full bg-terracotta py-2.5 text-sm font-semibold text-ivory"
                >
                  Приєднатися
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
