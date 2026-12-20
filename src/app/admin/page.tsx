"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminPanel from "@/components/AdminPanel";

export default function AdminPage() {
  const [auth, setAuth] = useState<boolean | null>(null);
  const [dbConfigured, setDbConfigured] = useState<boolean>(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        setAuth(Boolean(data.authenticated));
        setDbConfigured(Boolean(data.dbConfigured));
      } catch {
        if (active) setAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Contraseña incorrecta");
      } else {
        setAuth(true);
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setSubmitting(false);
    }
  };

  if (auth === null) {
    return (
      <div className="min-h-screen bg-[#2C1D16] flex items-center justify-center text-[#F5DFC7]">
        <div className="text-center space-y-2">
          <div className="text-3xl animate-pulse">☕</div>
          <p className="font-semibold">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  if (!auth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2C1D16] via-[#3A261D] to-[#1D120D] flex items-center justify-center p-4">
        <div className="bg-[#FAF5EE] rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-[#DFCBB5]">
          <div className="bg-[#2C1D16] p-8 text-center text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.jpg"
              alt="Komo en Kasa"
              className="w-20 h-20 rounded-2xl object-cover mx-auto mb-3 border-2 border-[#E3A873]"
            />
            <h1 className="font-display text-2xl font-bold">Panel Komo en Kasa</h1>
            <p className="text-xs text-[#DFCBB5] mt-1">
              Acceso para editar imágenes y menú de la web
            </p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#2C1D16] mb-1.5">
                Contraseña de administrador
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoFocus
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#DFCBB5] focus:outline-none focus:ring-2 focus:ring-[#B56542]"
              />
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-2.5">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#B56542] hover:bg-[#9E5435] text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-60"
            >
              {submitting ? "Verificando..." : "Entrar al Panel"}
            </button>
            <p className="text-xs text-[#8C6E5D] text-center">
              Contraseña inicial: <code className="bg-[#EFE3D4] px-1.5 py-0.5 rounded">admin123</code> · Cámbiala en Seguridad
            </p>
            <Link
              href="/"
              className="block text-center text-sm font-semibold text-[#B56542] hover:underline"
            >
              ← Volver a Komo en Kasa
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <AdminPanel
      initialDbConfigured={dbConfigured}
      onLogout={() => setAuth(false)}
    />
  );
}
