"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Coffee,
  MapPin,
  Phone,
  Clock,
  Music,
  Tv,
  Users,
  UtensilsCrossed,
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  ExternalLink,
  MessageCircle,
  Menu as MenuIcon,
  Sparkles,
  ZoomIn,
} from "lucide-react";
import {
  BUSINESS_INFO,
  COLD_COFFEE_SPECIALTIES,
  DEFAULT_SITE_CONFIG,
  MENU_CATEGORIES,
  type MenuCategory,
  type SiteContentConfig,
} from "@/data/menu";

interface OrderLine {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

function formatRD(amount: number) {
  return `RD$ ${amount.toLocaleString("en-US")}`;
}

export default function KomoSite({
  initialConfig = DEFAULT_SITE_CONFIG,
}: {
  initialConfig?: SiteContentConfig;
}) {
  const { images, menuItems } = initialConfig;
  const [activeCat, setActiveCat] = useState<MenuCategory>("all");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<OrderLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [customerNote, setCustomerNote] = useState("");
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const catOk = activeCat === "all" || item.category === activeCat;
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [menuItems, activeCat, search]);

  const addItem = (id: string, name: string, price: number, image: string) => {
    setOrder((prev) => {
      const existing = prev.find((p) => p.id === id);
      if (existing) {
        return prev.map((p) => (p.id === id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { id, name, price, image, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setOrder((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0)
    );
  };

  const removeItem = (id: string) => {
    setOrder((prev) => prev.filter((p) => p.id !== id));
  };

  const totalQty = order.reduce((sum, i) => sum + i.qty, 0);
  const totalAmount = order.reduce((sum, i) => sum + i.price * i.qty, 0);

  const whatsappDirectUrl = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Hola Komo en Kasa! Me gustaría consultar disponibilidad de mesa / picaderas."
  )}`;

  const whatsappOrderUrl = useMemo(() => {
    if (order.length === 0) return whatsappDirectUrl;
    const lines = order
      .map((i) => `• ${i.qty}x ${i.name} (${formatRD(i.price * i.qty)})`)
      .join("\n");
    const msg = `Hola Komo en Kasa! Quiero hacer el siguiente pedido:\n\n${lines}\n\nTotal estimado: ${formatRD(totalAmount)}${
      customerNote.trim() ? `\nNota / Mesa / Dirección: ${customerNote.trim()}` : ""
    }`;
    return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }, [order, totalAmount, customerNote, whatsappDirectUrl]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5EE] text-[#2C1D16]">
      {/* Top Announcement Bar */}
      <div className="bg-[#2C1D16] text-[#F5E6D3] text-xs sm:text-sm py-2 px-4 text-center">
        <span className="inline-flex items-center gap-2 flex-wrap justify-center">
          <span>☕ Café Bar &amp; Snack Familiar</span>
          <span className="opacity-40">•</span>
          <span>🎵 Música y TV a tu gusto</span>
          <span className="opacity-40">•</span>
          <span>📍 Monte Adentro, Santiago · Tel. {BUSINESS_INFO.phoneDisplay}</span>
        </span>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF5EE]/95 backdrop-blur-md border-b border-[#E5D5C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href="#inicio" className="flex items-center gap-3 group">
            <img
              src={images.logoUrl}
              alt="Logo Komo en Kasa Coffee Shop"
              className="w-12 h-12 rounded-2xl object-cover border border-[#D8BFA6] shadow-sm group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="block font-display text-xl font-extrabold tracking-tight text-[#2C1D16]">
                Komo en Kasa
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#B56542]">
                Coffee Shop · Café Bar &amp; Snack
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[#5B4336]">
            <a href="#inicio" className="hover:text-[#B56542] transition-colors">
              Inicio
            </a>
            <a href="#ambiente" className="hover:text-[#B56542] transition-colors">
              Ambiente
            </a>
            <a href="#menu" className="hover:text-[#B56542] transition-colors">
              Menú &amp; Picaderas
            </a>
            <a href="#cafe-frio" className="hover:text-[#B56542] transition-colors">
              Café Frío
            </a>
            <a href="#ubicacion" className="hover:text-[#B56542] transition-colors">
              Ubicación &amp; Horario
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 bg-white hover:bg-[#F3E8DA] border border-[#DFCBB5] text-[#2C1D16] px-3.5 py-2.5 rounded-full text-sm font-semibold transition-colors shadow-xs"
              aria-label="Ver pedido"
            >
              <ShoppingBag className="w-4 h-4 text-[#B56542]" />
              <span className="hidden sm:inline">Tu Pedido</span>
              {totalQty > 0 && (
                <span className="bg-[#B56542] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {totalQty}
                </span>
              )}
            </button>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 bg-[#486650] hover:bg-[#3A5341] text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>

            <button
              onClick={() => setMobileMenu((v) => !v)}
              className="lg:hidden p-2.5 rounded-xl border border-[#DFCBB5] bg-white text-[#2C1D16]"
              aria-label="Menú"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="lg:hidden border-t border-[#E5D5C3] bg-[#FAF5EE] px-4 py-4 space-y-2">
            {[
              { href: "#inicio", label: "Inicio" },
              { href: "#ambiente", label: "Ambiente Familiar" },
              { href: "#menu", label: "Menú & Picaderas" },
              { href: "#cafe-frio", label: "Carta de Café Frío" },
              { href: "#ubicacion", label: "Ubicación & Horario" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenu(false)}
                className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#2C1D16] hover:bg-[#EFE3D4]"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="inicio"
          className="relative overflow-hidden bg-gradient-to-br from-[#2C1D16] via-[#3A261D] to-[#231610] text-white"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(181,101,66,0.28),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_80%,rgba(72,102,80,0.22),transparent_45%)]" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium text-[#F5DFC7] backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-[#D99B66]" />
                Santiago de los Caballeros · Café Bar &amp; Snack Familiar
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight">
                Disfruta el mejor café, picaderas y buen ambiente{" "}
                <span className="text-[#E3A873]">como en casa</span>
              </h1>

              <p className="text-base sm:text-lg text-[#EAD9C7] max-w-2xl leading-relaxed">
                {BUSINESS_INFO.tagline}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#menu"
                  className="inline-flex items-center gap-2 bg-[#B56542] hover:bg-[#9E5435] text-white px-7 py-3.5 rounded-full font-bold text-sm sm:text-base transition-all shadow-lg shadow-black/30"
                >
                  <UtensilsCrossed className="w-4 h-4" />
                  Ver Menú de Picaderas
                </a>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5C] text-white px-6 py-3.5 rounded-full font-bold text-sm sm:text-base transition-all shadow-lg shadow-black/25"
                >
                  <MessageCircle className="w-4 h-4" />
                  Pedir por WhatsApp
                </a>
                <a
                  href={BUSINESS_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white px-6 py-3.5 rounded-full font-semibold text-sm sm:text-base transition-all"
                >
                  <MapPin className="w-4 h-4 text-[#E3A873]" />
                  Cómo Llegar
                </a>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 max-w-xl">
                <div className="bg-white/8 border border-white/15 rounded-2xl p-3.5 backdrop-blur-sm">
                  <Music className="w-5 h-5 text-[#E3A873] mb-1.5" />
                  <div className="text-xs sm:text-sm font-bold">Música a tu gusto</div>
                  <div className="text-[11px] text-[#DEC9B3]">Ambiente agradable</div>
                </div>
                <div className="bg-white/8 border border-white/15 rounded-2xl p-3.5 backdrop-blur-sm">
                  <Tv className="w-5 h-5 text-[#E3A873] mb-1.5" />
                  <div className="text-xs sm:text-sm font-bold">TV en Vivo</div>
                  <div className="text-[11px] text-[#DEC9B3]">Deportes y entretenimiento</div>
                </div>
                <div className="bg-white/8 border border-white/15 rounded-2xl p-3.5 backdrop-blur-sm">
                  <Users className="w-5 h-5 text-[#E3A873] mb-1.5" />
                  <div className="text-xs sm:text-sm font-bold">100% Familiar</div>
                  <div className="text-[11px] text-[#DEC9B3]">Terraza de 2 niveles</div>
                </div>
              </div>
            </div>

            {/* Cover Photo + Logo */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border-4 border-white/15 shadow-2xl bg-[#1D120D]">
                <img
                  src={images.heroUrl}
                  alt="Portada de Komo en Kasa Coffee Shop con barra y terraza de dos niveles"
                  className="w-full h-[380px] sm:h-[450px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />

                <div className="absolute top-4 left-4 bg-[#FAF5EE]/95 text-[#2C1D16] rounded-2xl p-2 shadow-xl flex items-center gap-2.5 border border-[#DFCBB5]">
                  <img
                    src={images.logoUrl}
                    alt="Komo en Kasa Logo"
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div className="pr-2">
                    <div className="font-display font-bold text-sm leading-tight">
                      Komo en Kasa
                    </div>
                    <div className="text-[11px] font-semibold text-[#B56542]">
                      Coffee Shop · Bar &amp; Snack
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-4 left-4 right-4 bg-black/65 backdrop-blur-md border border-white/15 rounded-2xl p-4 text-white flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#E3A873]">
                      📍 Monte Adentro · Santiago
                    </div>
                    <div className="text-sm font-semibold">
                      Calle Parada Vieja · Terraza abierta
                    </div>
                  </div>
                  <span className="shrink-0 bg-[#486650] text-white text-xs font-bold px-3 py-1.5 rounded-full">
                    Abierto
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ambiente Section */}
        <section id="ambiente" className="py-16 bg-[#F3E9DC] border-y border-[#E5D5C3]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B56542]">
                Nuestra Esencia
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2C1D16] mt-2">
                Un espacio pensado para sentirte como en casa
              </h2>
              <p className="text-[#6B5041] mt-3">
                Combina el calor de un coffee shop familiar con la energía de un café bar y
                terraza al aire libre para compartir picaderas, risas y buenos momentos.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: Users,
                  title: "Ambiente Familiar",
                  desc: "Espacio acogedor en dos niveles con terraza y barra al aire libre para venir en familia o con amigos.",
                  accent: "bg-[#B56542]/12 text-[#B56542]",
                },
                {
                  icon: Music,
                  title: "Música a tu Gusto",
                  desc: "Selecciona tus canciones favoritas y disfruta de un ambiente relajado, alegre y cercano.",
                  accent: "bg-[#486650]/12 text-[#486650]",
                },
                {
                  icon: Tv,
                  title: "TV para Disfrutar",
                  desc: "Pantallas disponibles para ver tus deportes, series, videoclips o eventos favoritos.",
                  accent: "bg-[#D99B66]/20 text-[#965C26]",
                },
                {
                  icon: Coffee,
                  title: "Café, Picaderas y Barra",
                  desc: "Desde espresso y 10 bebidas de café frías hasta picaderas recién hechas, alitas y mojitos.",
                  accent: "bg-[#2C1D16]/10 text-[#2C1D16]",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="bg-white rounded-3xl p-6 border border-[#E7D8C7] shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${card.accent}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-lg text-[#2C1D16] mb-2">{card.title}</h3>
                    <p className="text-sm text-[#6B5041] leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Menú Café Bar & Snack con Imágenes Reales */}
        <section id="menu" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#B56542]">
                  Menú Café Bar &amp; Snack
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2C1D16] mt-2">
                  Picaderas, Snacks y Bebidas con Fotos Reales
                </h2>
                <p className="text-[#6B5041] mt-2 max-w-2xl">
                  Explora nuestro menú, toca cualquier foto para ampliarla o arma tu lista y
                  envía tu pedido directo por WhatsApp.
                </p>
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-[#8C6E5D] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar picadera, burger, café..."
                  className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#DFCBB5] text-sm focus:outline-none focus:ring-2 focus:ring-[#B56542]"
                />
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex gap-2.5 overflow-x-auto pb-3 mb-8">
              {MENU_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCat(cat.id)}
                  className={`whitespace-nowrap px-4 py-2.5 rounded-full text-sm font-semibold border transition-all ${
                    activeCat === cat.id
                      ? "bg-[#2C1D16] text-white border-[#2C1D16] shadow-sm"
                      : "bg-white text-[#5B4336] border-[#DFCBB5] hover:border-[#B56542]"
                  }`}
                >
                  <span className="mr-1.5">{cat.emoji}</span>
                  {cat.label}
                </button>
              ))}
            </div>

            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#E7D8C7] p-12 text-center">
                <p className="text-[#6B5041] font-medium">
                  No encontramos platillos con esa búsqueda. Prueba otra palabra o categoría.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => {
                  const inOrder = order.find((o) => o.id === item.id);
                  return (
                    <article
                      key={item.id}
                      className="bg-white rounded-3xl border border-[#E7D8C7] overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col group"
                    >
                      <div
                        className="relative h-56 overflow-hidden cursor-zoom-in bg-[#EFE3D4]"
                        onClick={() =>
                          setLightbox({ src: item.image, title: item.name })
                        }
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        {item.badge && (
                          <span className="absolute top-3 left-3 bg-[#2C1D16]/90 text-[#F5DFC7] text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm">
                            {item.badge}
                          </span>
                        )}
                        <span className="absolute bottom-3 right-3 bg-black/55 text-white text-xs px-2.5 py-1 rounded-full inline-flex items-center gap-1 opacity-90">
                          <ZoomIn className="w-3.5 h-3.5" /> Ampliar
                        </span>
                      </div>

                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className="font-bold text-lg text-[#2C1D16] leading-snug">
                            {item.name}
                          </h3>
                          <span className="shrink-0 font-extrabold text-base text-[#B56542]">
                            {formatRD(item.price)}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#486650] mb-2">
                          {item.portion}
                        </div>
                        <p className="text-sm text-[#6B5041] leading-relaxed mb-5 flex-1">
                          {item.description}
                        </p>

                        <div className="flex items-center gap-2 pt-3 border-t border-[#F2E7DA]">
                          <button
                            onClick={() =>
                              addItem(item.id, item.name, item.price, item.image)
                            }
                            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#B56542] hover:bg-[#9E5435] text-white font-semibold text-sm py-2.5 px-4 rounded-full transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            {inOrder
                              ? `En tu pedido (${inOrder.qty})`
                              : "Agregar al pedido"}
                          </button>
                          {inOrder && (
                            <button
                              onClick={() => setCartOpen(true)}
                              className="px-3.5 py-2.5 rounded-full border border-[#DFCBB5] text-xs font-bold text-[#2C1D16] hover:bg-[#FAF5EE]"
                            >
                              Ver
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Featured Visual Menu: Picadera Real + 10 Bebidas de Café Frías */}
        <section id="cafe-frio" className="py-16 bg-[#2C1D16] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              {/* Left: Real Picadera Highlight + Cold Coffee Poster */}
              <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-6">
                <div
                  className="bg-white/5 border border-white/15 rounded-3xl overflow-hidden cursor-zoom-in group"
                  onClick={() =>
                    setLightbox({
                      src: images.picaderaFeatureUrl,
                      title: "Bandeja Picadera Mixta Komo en Kasa",
                    })
                  }
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={images.picaderaFeatureUrl}
                      alt="Picadera mixta real de Komo en Kasa con empanaditas, quipes, croquetas y wraps"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-[#B56542] text-white text-xs font-bold px-3 py-1 rounded-full">
                      Picadera Real de la Casa
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl font-bold">
                      Bandeja Mixta para Compartir
                    </h3>
                    <p className="text-sm text-[#DFCBB5] mt-1">
                      Empanaditas, quipes, croquetas, wraps y mini tartaletas recién
                      preparadas para disfrutar en familia.
                    </p>
                  </div>
                </div>

                <div
                  className="bg-white rounded-3xl overflow-hidden cursor-zoom-in border border-white/20 shadow-xl"
                  onClick={() =>
                    setLightbox({
                      src: images.coldCoffeePosterUrl,
                      title: "Carta de Bebidas de Café Frías",
                    })
                  }
                >
                  <img
                    src={images.coldCoffeePosterUrl}
                    alt="Carta de 10 Bebidas de Café Frías de Komo en Kasa"
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>

              {/* Right: Interactive 10 Cold Coffee Specialties */}
              <div className="lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-widest text-[#E3A873]">
                  Especialidades del Coffee Bar
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                  Carta de Bebidas de Café Frías
                </h2>
                <p className="text-[#DFCBB5] mt-2 mb-8">
                  Preparamos tus bebidas frías favoritas al momento. Toca cualquiera para
                  agregarla a tu pedido de WhatsApp.
                </p>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  {COLD_COFFEE_SPECIALTIES.map((drink) => (
                    <div
                      key={drink.num}
                      className="bg-white/8 hover:bg-white/12 border border-white/12 rounded-2xl p-4 flex items-start justify-between gap-3 transition-colors"
                    >
                      <div className="flex gap-3">
                        <span className="w-7 h-7 shrink-0 rounded-full bg-[#B56542] text-white text-xs font-extrabold flex items-center justify-center">
                          {drink.num}
                        </span>
                        <div>
                          <div className="font-bold text-white text-sm sm:text-base">
                            {drink.name}
                          </div>
                          <p className="text-xs text-[#DFCBB5] mt-0.5 leading-relaxed">
                            {drink.desc}
                          </p>
                          <div className="text-xs font-bold text-[#E3A873] mt-1.5">
                            {formatRD(drink.price)}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          addItem(
                            `cold-${drink.num}`,
                            `Café Frío: ${drink.name}`,
                            drink.price,
                            images.coldCoffeeItemUrl
                          )
                        }
                        className="shrink-0 w-8 h-8 rounded-full bg-white/15 hover:bg-[#B56542] text-white flex items-center justify-center transition-colors"
                        title={`Agregar ${drink.name}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Location, Hours & Google Maps */}
        <section id="ubicacion" className="py-16 lg:py-20 bg-[#FAF5EE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-[#B56542]">
                Visítanos en Santiago
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2C1D16] mt-2">
                Ubicación, Horarios y Contacto
              </h2>
              <p className="text-[#6B5041] mt-2">
                Te esperamos en Monte Adentro para disfrutar de un café, picaderas y el
                mejor ambiente familiar.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E7D8C7] p-7 shadow-xs flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#B56542]/12 text-[#B56542] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#2C1D16]">Dirección</h3>
                      <p className="text-sm text-[#6B5041] mt-0.5">
                        {BUSINESS_INFO.address}
                      </p>
                      <p className="text-xs text-[#8C6E5D] mt-1">
                        Plus Code: {BUSINESS_INFO.plusCode}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#486650]/12 text-[#486650] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="w-full">
                      <h3 className="font-bold text-[#2C1D16]">Horario de Atención</h3>
                      <ul className="mt-1.5 space-y-1 text-sm text-[#6B5041]">
                        {BUSINESS_INFO.hours.map((h) => (
                          <li key={h.days} className="flex justify-between gap-4">
                            <span className="font-medium text-[#2C1D16]">{h.days}</span>
                            <span>{h.time}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#D99B66]/20 text-[#965C26] flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#2C1D16]">Teléfono y WhatsApp</h3>
                      <a
                        href={`tel:+${BUSINESS_INFO.whatsappNumber}`}
                        className="text-sm font-semibold text-[#B56542] hover:underline mt-0.5 inline-block"
                      >
                        {BUSINESS_INFO.phoneDisplay}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#F2E7DA]">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5C] text-white font-bold text-sm py-3 px-4 rounded-full transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Escribir por WhatsApp
                  </a>
                  <a
                    href={BUSINESS_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#2C1D16] hover:bg-[#412B21] text-white font-bold text-sm py-3 px-4 rounded-full transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Abrir Google Maps
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#E7D8C7] shadow-xs min-h-[360px] bg-[#EFE3D4]">
                <iframe
                  title="Ubicación de Komo en Kasa en Google Maps"
                  src={BUSINESS_INFO.mapsEmbedUrl}
                  className="w-full h-full min-h-[360px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#211510] text-[#D8C4B0] py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src={images.logoUrl}
                alt="Komo en Kasa"
                className="w-11 h-11 rounded-xl object-cover"
              />
              <div>
                <div className="font-display font-bold text-white text-lg">
                  Komo en Kasa
                </div>
                <div className="text-xs text-[#E3A873]">
                  Coffee Shop · Café Bar &amp; Snack
                </div>
              </div>
            </div>
            <p className="text-sm text-[#BBA490] leading-relaxed">
              {BUSINESS_INFO.tagline}
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3">Navegación</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#inicio" className="hover:text-white transition-colors">
                  Inicio
                </a>
              </li>
              <li>
                <a href="#menu" className="hover:text-white transition-colors">
                  Menú &amp; Picaderas
                </a>
              </li>
              <li>
                <a href="#cafe-frio" className="hover:text-white transition-colors">
                  Carta de Café Frío
                </a>
              </li>
              <li>
                <a href="#ubicacion" className="hover:text-white transition-colors">
                  Ubicación &amp; Horarios
                </a>
              </li>
              <li>
                <a
                  href="https://www.empresasgmg.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Grupo EmpresaGMG
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-white transition-colors text-[#E3A873]"
                >
                  ⚙️ Panel Admin (Editar Imágenes)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3">Contacto Directo</h4>
            <ul className="space-y-2 text-sm text-[#BBA490]">
              <li>📍 {BUSINESS_INFO.address}</li>
              <li>📞 {BUSINESS_INFO.phoneDisplay}</li>
              <li>🕒 Lun–Vie y Dom: 2:00 a.m. – 8:00 p.m.</li>
              <li>🕒 Sábados: 2:00 a.m. – 11:00 p.m.</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-white/10 text-center text-xs text-[#9C8572]">
          © {new Date().getFullYear()} Komo en Kasa Coffee Shop · Empresa asociada a{" "}
          <a
            href="https://www.empresasgmg.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#E3A873] hover:underline"
          >
            EmpresaGMG
          </a>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={whatsappDirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 bg-[#25D366] hover:bg-[#1EBE5C] text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-105"
        aria-label="WhatsApp Komo en Kasa"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* Order Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setCartOpen(false)}
          />
          <aside className="relative w-full max-w-md bg-[#FAF5EE] h-full shadow-2xl flex flex-col">
            <div className="p-5 bg-[#2C1D16] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E3A873]" />
                <h3 className="font-bold text-lg">Tu Pedido Komo en Kasa</h3>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {order.length === 0 ? (
                <div className="text-center py-14 text-[#6B5041]">
                  <UtensilsCrossed className="w-10 h-10 mx-auto mb-3 text-[#B56542]" />
                  <p className="font-semibold">Aún no has agregado picaderas ni bebidas.</p>
                  <p className="text-xs mt-1">
                    Elige del menú para enviar tu orden directo por WhatsApp.
                  </p>
                </div>
              ) : (
                order.map((line) => (
                  <div
                    key={line.id}
                    className="bg-white rounded-2xl p-3 border border-[#E7D8C7] flex items-center gap-3"
                  >
                    <img
                      src={line.image}
                      alt={line.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-[#2C1D16] truncate">
                        {line.name}
                      </div>
                      <div className="text-xs font-semibold text-[#B56542]">
                        {formatRD(line.price * line.qty)}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQty(line.id, -1)}
                          className="w-7 h-7 rounded-full border border-[#DFCBB5] flex items-center justify-center hover:bg-[#FAF5EE]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">
                          {line.qty}
                        </span>
                        <button
                          onClick={() => updateQty(line.id, 1)}
                          className="w-7 h-7 rounded-full border border-[#DFCBB5] flex items-center justify-center hover:bg-[#FAF5EE]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(line.id)}
                      className="p-2 text-[#8C6E5D] hover:text-red-600"
                      title="Quitar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {order.length > 0 && (
              <div className="p-5 bg-white border-t border-[#E7D8C7] space-y-3">
                <input
                  type="text"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Tu nombre, mesa o dirección de entrega (opcional)"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DFCBB5] text-sm focus:outline-none focus:ring-2 focus:ring-[#B56542]"
                />
                <div className="flex items-center justify-between text-base font-extrabold text-[#2C1D16]">
                  <span>Total estimado</span>
                  <span className="text-[#B56542]">{formatRD(totalAmount)}</span>
                </div>
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5C] text-white font-bold py-3.5 rounded-full transition-colors shadow-md"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar Pedido por WhatsApp
                </a>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.title}
            className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="text-white font-semibold mt-3 text-center">{lightbox.title}</p>
        </div>
      )}
    </div>
  );
}
