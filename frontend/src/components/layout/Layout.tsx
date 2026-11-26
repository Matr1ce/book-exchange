import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export const Layout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-sand bg-ivory py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-stone-500 sm:flex-row sm:px-6">
          <span className="font-serif text-sm font-semibold text-forest">
            BookSwap
          </span>
          <span>
            © {new Date().getFullYear()} Книжкова спільнота обміну виданнями
          </span>
        </div>
      </footer>
    </div>
  );
};
