export type MenuCategory =
  | "all"
  | "picaderas"
  | "snacks"
  | "cafe-frio"
  | "cafe-caliente"
  | "barra";

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, "all">;
  price: number;
  portion: string;
  badge?: string;
  description: string;
  image: string;
}

export interface SiteImagesConfig {
  logoUrl: string;
  heroUrl: string;
  picaderaFeatureUrl: string;
  coldCoffeePosterUrl: string;
  coldCoffeeItemUrl: string;
}

export interface SiteContentConfig {
  images: SiteImagesConfig;
  menuItems: MenuItem[];
}

export const BUSINESS_INFO = {
  name: "Komo en Kasa",
  subtitle: "Coffee Shop · Café Bar & Snack",
  tagline:
    "Café bar y snack en un ambiente acogedor para toda la familia, con música y TV a su gusto para disfrutar como en casa.",
  address: "Calle Parada Vieja, Carretera Monte Adentro, Santiago de los Caballeros 51000",
  plusCode: "F943+4R Santiago de los Caballeros",
  phoneDisplay: "(809) 317-9070",
  whatsappNumber: "18093179070",
  mapsUrl:
    "https://www.google.com/maps/place/Komo+en+Kasa/@19.4552503,-70.6454523,17z/data=!4m6!3m5!1s0x8eb1c5541b4bd2d9:0xecb9f6a485d7ce78!8m2!3d19.4552503!4d-70.6454523!16s%2Fg%2F11zksh7rqq",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=19.4552503,-70.6454523&z=16&output=embed",
  hours: [
    { days: "Domingo a Jueves", time: "2:00 a. m. – 8:00 p. m." },
    { days: "Viernes", time: "2:00 a. m. – 8:00 p. m." },
    { days: "Sábado", time: "2:00 a. m. – 11:00 p. m." },
  ],
};

export const MENU_CATEGORIES: { id: MenuCategory; label: string; emoji: string }[] = [
  { id: "all", label: "Todo el Menú", emoji: "🍽️" },
  { id: "picaderas", label: "Picaderas", emoji: "🥟" },
  { id: "snacks", label: "Snacks & Burgers", emoji: "🍔" },
  { id: "cafe-frio", label: "Café Frío", emoji: "🧋" },
  { id: "cafe-caliente", label: "Café Caliente", emoji: "☕" },
  { id: "barra", label: "Barra & Refrescantes", emoji: "🍹" },
];

export const COLD_COFFEE_SPECIALTIES = [
  { num: 1, name: "Cold Brew", desc: "Suave, refrescante y con bajo nivel de acidez.", price: 210 },
  { num: 2, name: "Iced Latte", desc: "Leche fría con espresso recién colado y hielo.", price: 220 },
  { num: 3, name: "Frappé", desc: "Cremoso y espumoso, ideal para días calurosos.", price: 260 },
  { num: 4, name: "Affogato", desc: "Helado de vainilla bañado con espresso frío.", price: 275 },
  { num: 5, name: "Café Tonic", desc: "Mezcla cítrica y burbujeante de café y tónica.", price: 230 },
  { num: 6, name: "Cold Foam Coffee", desc: "Café frío cubierto con espuma cremosa.", price: 245 },
  { num: 7, name: "Nitro Coffee", desc: "Café frío infusionado con nitrógeno, suave y sedoso.", price: 250 },
  { num: 8, name: "Mocha Frío", desc: "Chocolate, leche fría y espresso sobre hielo.", price: 265 },
  { num: 9, name: "Caramel Iced Coffee", desc: "Café frío con caramelo y un toque dulce.", price: 265 },
  { num: 10, name: "Vietnamese Iced Coffee", desc: "Intenso café con leche condensada y hielo.", price: 255 },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "picadera-mixta-familiar",
    name: "Bandeja Picadera Mixta Komo en Kasa",
    category: "picaderas",
    price: 1250,
    portion: "Para 4–6 personas",
    badge: "Estrella de la casa",
    description:
      "Nuestra picadera insignia: empanaditas doradas, quipes crujientes, croquetas artesanales, wraps frescos de jamón y queso, y mini tartaletas saladas.",
    image: "/images/picadera-mixta.jpg",
  },
  {
    id: "empanaditas-artesanales",
    name: "Empanaditas Artesanales (6 uds)",
    category: "picaderas",
    price: 380,
    portion: "Orden de 6 unidades",
    badge: "Recién hechas",
    description:
      "Empanaditas crujientes servidas en tabla de madera, rellenas de pollo sazonado, res o queso fundido con salsa rosada y chimichurri de la casa.",
    image: "/images/menu/empanadas.jpg",
  },
  {
    id: "alitas-glaseadas",
    name: "Alitas BBQ o Buffalo Picantes (8 uds)",
    category: "picaderas",
    price: 490,
    portion: "8 piezas + aderezo",
    badge: "Favorito",
    description:
      "Alitas doradas al punto y bañadas en salsa BBQ ahumada o buffalo picante, acompañadas de aderezo ranch para compartir en familia.",
    image: "/images/menu/alitas.jpg",
  },
  {
    id: "papas-cargadas-yaroa",
    name: "Papas Cargadas / Estilo Yaroa",
    category: "picaderas",
    price: 420,
    portion: "Porción grande",
    badge: "Para compartir",
    description:
      "Papas fritas crujientes cubiertas con queso cheddar derretido, tocineta crocante, carne sazonada y el toque especial Komo en Kasa.",
    image: "/images/menu/papas-cargadas.jpg",
  },
  {
    id: "nachos-supremos",
    name: "Nachos Supremos de la Casa",
    category: "picaderas",
    price: 450,
    portion: "Porción para compartir",
    description:
      "Totopos dorados con queso fundido, carne sazonada, pico de gallo fresco, crema agria, guacamole y jalapeños.",
    image: "/images/menu/nachos.jpg",
  },
  {
    id: "komo-burger-clasica",
    name: "Komo Burger Clásica + Papas",
    category: "snacks",
    price: 460,
    portion: "Con papas fritas",
    badge: "Más pedido",
    description:
      "Hamburguesa artesanal con carne jugosa a la plancha, queso cheddar derretido, vegetales frescos, pan brioche suave y papas fritas crujientes.",
    image: "/images/menu/burger-papas.jpg",
  },
  {
    id: "club-sandwich-triple",
    name: "Club Sandwich Triple de la Casa",
    category: "snacks",
    price: 395,
    portion: "Con papas fritas",
    description:
      "Tres pisos de pan tostado con pechuga a la plancha, tocineta crocante, queso, tomate, lechuga y aderezo especial.",
    image: "/images/menu/club-sandwich.jpg",
  },
  {
    id: "iced-latte-cold-brew",
    name: "Iced Latte & Cold Brew Artesanal",
    category: "cafe-frio",
    price: 220,
    portion: "Vaso 16 oz",
    badge: "Refrescante",
    description:
      "Espresso dominicano recién extraído sobre hielo con leche cremosa o infusión lenta en frío. Pregunta por nuestras 10 versiones frías.",
    image: "/images/menu/frappe-cafe.jpg",
  },
  {
    id: "frappe-mocha-cookies",
    name: "Frappé Mocha & Cookies Cream",
    category: "cafe-frio",
    price: 265,
    portion: "Vaso 16 oz",
    badge: "Dulce favorito",
    description:
      "Bebida fría cremosa batida con café, chocolate o caramelo, coronada con crema batida, sirope y trozos de galleta.",
    image: "/images/menu/frappe-choco.jpg",
  },
  {
    id: "cappuccino-artesanal",
    name: "Cappuccino & Latte Caliente",
    category: "cafe-caliente",
    price: 175,
    portion: "Taza 12 oz",
    badge: "Café RD",
    description:
      "Café dominicano de tueste medio, espresso balanceado y leche vaporizada con espuma cremosa perfecta para la tarde.",
    image: "/images/menu/cappuccino.jpg",
  },
  {
    id: "mojito-clasico",
    name: "Mojito Clásico de Menta y Limón",
    category: "barra",
    price: 320,
    portion: "Con o sin alcohol",
    description:
      "Hojas de hierbabuena fresca machacadas con limón natural, azúcar morena y soda fría para disfrutar en la terraza.",
    image: "/images/menu/mojito-clasico.jpg",
  },
  {
    id: "mojito-chinola",
    name: "Mojito Tropical de Chinola",
    category: "barra",
    price: 350,
    portion: "Con o sin alcohol",
    badge: "Especial terraza",
    description:
      "Pulpa fresca de chinola con menta, toque cítrico y hielo frappe. Ideal para acompañar tus picaderas viendo un partido o película.",
    image: "/images/menu/mojito-chinola.jpg",
  },
];

export const DEFAULT_SITE_IMAGES: SiteImagesConfig = {
  logoUrl: "/images/logo.jpg",
  heroUrl: "/images/hero-local.jpg",
  picaderaFeatureUrl: "/images/picadera-mixta.jpg",
  coldCoffeePosterUrl: "/images/cafe-frio-menu.jpg",
  coldCoffeeItemUrl: "/images/menu/frappe-cafe.jpg",
};

export const DEFAULT_SITE_CONFIG: SiteContentConfig = {
  images: DEFAULT_SITE_IMAGES,
  menuItems: MENU_ITEMS,
};
