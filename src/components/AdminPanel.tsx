"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Image as ImageIcon,
  UtensilsCrossed,
  Shield,
  Save,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  LogOut,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_SITE_IMAGES,
  MENU_CATEGORIES,
  type MenuCategory,
  type MenuItem,
  type SiteContentConfig,
  type SiteImagesConfig,
} from "@/data/menu";

type AdminTab = "images" | "menu" | "security";

const MAIN_IMAGE_FIELDS: {
  key: keyof SiteImagesConfig;
  label: string;
  hint: string;
}[] = [
  {
    key: "logoUrl",
    label: "Logotipo de Komo en Kasa",
    hint: "Se muestra en la barra superior, portada, pie de página y pestaña.",
  },
  {
    key: "heroUrl",
    label: "Imagen de Portada (Local / Terraza)",
    hint: "Fotografía principal de bienvenida en el encabezado.",
  },
  {
    key: "picaderaFeatureUrl",
    label: "Foto Destacada de Picadera Mixta",
    hint: "Imagen principal de la bandeja de picaderas en la sección oscura.",
  },
  {
    key: "coldCoffeePosterUrl",
    label: "Carta Visual de Bebidas de Café Frías",
    hint: "Afiche con las 10 bebidas de café frías.",
  },
  {
    key: "coldCoffeeItemUrl",
    label: "Foto para Pedidos Rápidos de Café Frío",
    hint: "Miniatura usada cuando un cliente agrega una de las 10 bebidas frías.",
  },
];

/** Compress an uploaded photo client-side into a JPEG data URL suitable for PostgreSQL JSONB. */
async function compressImageFile(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Formato de imagen inválido"));
    el.src = rawDataUrl;
  });

  const maxSide = 1100;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return rawDataUrl;
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export default function AdminPanel({
  initialDbConfigured,
  onLogout,
}: {
  initialDbConfigured: boolean;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState<AdminTab>("images");
  const [config, setConfig] = useState<SiteContentConfig>(DEFAULT_SITE_CONFIG);
  const [dbConfigured, setDbConfigured] = useState(initialDbConfigured);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/site-config", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        if (data.config) setConfig(data.config);
        setDbConfigured(Boolean(data.dbConfigured));
      } catch {}
      finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleMainImageUpload = async (
    key: keyof SiteImagesConfig,
    file: File | undefined
  ) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setConfig((prev) => ({
        ...prev,
        images: { ...prev.images, [key]: compressed },
      }));
      setStatusMsg({
        type: "ok",
        text: "Imagen cargada en vista previa. Pulsa 'Guardar Cambios' para publicarla.",
      });
    } catch {
      setStatusMsg({ type: "err", text: "No se pudo procesar la imagen seleccionada." });
    }
  };

  const handleItemImageUpload = async (id: string, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setConfig((prev) => ({
        ...prev,
        menuItems: prev.menuItems.map((item) =>
          item.id === id ? { ...item, image: compressed } : item
        ),
      }));
      setStatusMsg({
        type: "ok",
        text: "Foto del platillo actualizada. Pulsa 'Guardar Cambios' para publicarla.",
      });
    } catch {
      setStatusMsg({ type: "err", text: "No se pudo procesar la foto." });
    }
  };

  const updateMenuItem = (id: string, patch: Partial<MenuItem>) => {
    setConfig((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addNewDish = () => {
    const id = `plato-${Date.now()}`;
    const next: MenuItem = {
      id,
      name: "Nueva Picadera / Platillo",
      category: "picaderas",
      price: 350,
      portion: "Porción individual",
      badge: "Nuevo",
      description: "Describe los ingredientes y presentación.",
      image: "/images/picadera-mixta.jpg",
    };
    setConfig((prev) => ({
      ...prev,
      menuItems: [next, ...prev.menuItems],
    }));
    setTab("menu");
  };

  const deleteDish = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((item) => item.id !== id),
    }));
  };

  const saveAll = async () => {
    if (newPassword && newPassword !== confirmPassword) {
      setStatusMsg({ type: "err", text: "Las contraseñas nuevas no coinciden." });
      return;
    }
    if (newPassword && newPassword.trim().length < 4) {
      setStatusMsg({
        type: "err",
        text: "La contraseña nueva debe tener al menos 4 caracteres.",
      });
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          newPassword: newPassword.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Error guardando cambios" });
      } else {
        setNewPassword("");
        setConfirmPassword("");
        setStatusMsg({
          type: "ok",
          text: "Cambios guardados y publicados en vivo en la web.",
        });
      }
    } catch {
      setStatusMsg({ type: "err", text: "Error de conexión al guardar." });
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    onLogout();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF5EE] flex items-center justify-center text-[#2C1D16]">
        <p className="font-semibold animate-pulse">Cargando editor de Komo en Kasa...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5EE] text-[#2C1D16]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#2C1D16] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3 flex-wrap py-2">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.images.logoUrl}
              alt="Komo en Kasa"
              className="w-10 h-10 rounded-xl object-cover border border-[#E3A873]"
            />
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">
                Admin · Komo en Kasa
              </h1>
              <p className="text-xs text-[#DFCBB5]">
                Editor de imágenes y menú en vivo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-full transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Ver Web
            </Link>
            <button
              onClick={saveAll}
              disabled={saving}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold bg-[#B56542] hover:bg-[#9E5435] px-4 py-2 rounded-full transition-colors disabled:opacity-60 shadow-md"
            >
              <Save className="w-4 h-4" />
              {saving ? "Guardando..." : "Guardar Cambios"}
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5DFC7] hover:text-white px-2.5 py-2"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {!dbConfigured && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <div className="text-sm">
              <strong>Base de datos PostgreSQL pendiente:</strong> Para que los cambios de
              imágenes y menú se guarden permanentemente para todos los visitantes, conecta
              Neon PostgreSQL (<code>DATABASE_URL</code>) en Vercel Storage.
            </div>
          </div>
        )}

        {statusMsg && (
          <div
            className={`rounded-2xl p-4 flex items-center gap-3 text-sm font-semibold border ${
              statusMsg.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {statusMsg.type === "ok" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("images")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border transition-colors ${
              tab === "images"
                ? "bg-[#2C1D16] text-white border-[#2C1D16]"
                : "bg-white text-[#5B4336] border-[#DFCBB5]"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Imágenes Principales
          </button>
          <button
            onClick={() => setTab("menu")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border transition-colors ${
              tab === "menu"
                ? "bg-[#2C1D16] text-white border-[#2C1D16]"
                : "bg-white text-[#5B4336] border-[#DFCBB5]"
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            Menú y Fotos ({config.menuItems.length})
          </button>
          <button
            onClick={() => setTab("security")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border transition-colors ${
              tab === "security"
                ? "bg-[#2C1D16] text-white border-[#2C1D16]"
                : "bg-white text-[#5B4336] border-[#DFCBB5]"
            }`}
          >
            <Shield className="w-4 h-4" />
            Seguridad
          </button>
        </div>

        {/* Tab 1: Main Website Images */}
        {tab === "images" && (
          <div className="grid md:grid-cols-2 gap-6">
            {MAIN_IMAGE_FIELDS.map((field) => (
              <div
                key={field.key}
                className="bg-white rounded-3xl border border-[#E7D8C7] p-6 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="font-bold text-lg text-[#2C1D16]">{field.label}</h2>
                  <p className="text-xs text-[#6B5041] mt-0.5">{field.hint}</p>
                </div>

                <div className="relative h-56 rounded-2xl overflow-hidden bg-[#F3E9DC] border border-[#E7D8C7]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={config.images[field.key]}
                    alt={field.label}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 bg-[#B56542] hover:bg-[#9E5435] text-white text-xs font-bold px-4 py-2.5 rounded-full cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Subir foto nueva
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleMainImageUpload(field.key, e.target.files?.[0])
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        images: {
                          ...prev.images,
                          [field.key]: DEFAULT_SITE_IMAGES[field.key],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 border border-[#DFCBB5] text-[#5B4336] hover:bg-[#FAF5EE] text-xs font-semibold px-3.5 py-2.5 rounded-full"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar original
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C6E5D] mb-1">
                    O pegar enlace directo (URL)
                  </label>
                  <input
                    type="text"
                    value={config.images[field.key]}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        images: { ...prev.images, [field.key]: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DFCBB5] text-xs bg-[#FAF5EE] focus:outline-none focus:ring-2 focus:ring-[#B56542]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Menu Items & Dish Photos */}
        {tab === "menu" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-sm text-[#6B5041]">
                Cambia la foto, título, precio o descripción de cualquier picadera o
                bebida del menú.
              </p>
              <button
                type="button"
                onClick={addNewDish}
                className="inline-flex items-center gap-2 bg-[#486650] hover:bg-[#3A5341] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar Nuevo Platillo
              </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
              {config.menuItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-[#E7D8C7] p-5 shadow-xs space-y-4"
                >
                  <div className="flex gap-4 items-start">
                    <div className="w-28 h-28 rounded-2xl overflow-hidden bg-[#F3E9DC] border border-[#E7D8C7] shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 bg-[#B56542] hover:bg-[#9E5435] text-white text-xs font-bold px-3.5 py-2 rounded-full cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Cambiar foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleItemImageUpload(item.id, e.target.files?.[0])
                            }
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => deleteDish(item.id)}
                          className="p-2 text-[#8C6E5D] hover:text-red-600 rounded-full hover:bg-red-50"
                          title="Eliminar platillo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.image}
                        onChange={(e) => updateMenuItem(item.id, { image: e.target.value })}
                        placeholder="URL de la foto..."
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DFCBB5] text-xs bg-[#FAF5EE]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#8C6E5D] mb-1">
                        Nombre
                      </label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateMenuItem(item.id, { name: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#DFCBB5] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#8C6E5D] mb-1">
                        Categoría
                      </label>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          updateMenuItem(item.id, {
                            category: e.target.value as Exclude<MenuCategory, "all">,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#DFCBB5] text-sm bg-white"
                      >
                        {MENU_CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.emoji} {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#8C6E5D] mb-1">
                        Precio (RD$)
                      </label>
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) =>
                          updateMenuItem(item.id, { price: Number(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#DFCBB5] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#8C6E5D] mb-1">
                        Porción / Tamaño
                      </label>
                      <input
                        type="text"
                        value={item.portion}
                        onChange={(e) =>
                          updateMenuItem(item.id, { portion: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#DFCBB5] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#8C6E5D] mb-1">
                      Descripción
                    </label>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        updateMenuItem(item.id, { description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#DFCBB5] text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Security */}
        {tab === "security" && (
          <div className="max-w-lg bg-white rounded-3xl border border-[#E7D8C7] p-6 shadow-xs space-y-4">
            <h2 className="font-bold text-lg text-[#2C1D16]">
              Cambiar contraseña del panel
            </h2>
            <p className="text-xs text-[#6B5041]">
              Déjalo vacío si quieres mantener tu contraseña actual. Después de escribir la
              nueva contraseña, pulsa <strong>Guardar Cambios</strong> arriba.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#5B4336] mb-1">
                Nueva contraseña (mínimo 4 caracteres)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DFCBB5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5B4336] mb-1">
                Confirmar nueva contraseña
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DFCBB5] text-sm"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
