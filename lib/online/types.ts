export type Choice = { id: string; name: string; price: number };
export type Product = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  available: boolean;
  stock?: number;
  image?: string;
  variants: Choice[];
  options: {
    id: string;
    name: string;
    required: boolean;
    multiple: boolean;
    /** Tope de opciones del grupo ("hasta 2 salsas"). Sin él, sin límite. */
    max?: number;
    choices: Choice[];
  }[];
};
/** Un día del horario: minutos en la hora del negocio. [to] < [from] cierra
 * al día siguiente; iguales, abierto todo el día. */
export type HoursDay = { open: false } | { open: true; from: number; to: number };
export type Catalog = {
  acceptsDelivery?: boolean;
  /**
   * La caja que publicó el menú regala, en un 2x1 o 3x2, las piezas más
   * baratas de todo el pedido. Sin esto (cajas anteriores a esa regla) se
   * regala la más barata de cada grupo. Ver [quoteCart].
   */
  promosFreeCheapest?: boolean;
  /**
   * La caja que publicó el menú suma en un pedido las promociones de
   * productos distintos; si dos incluyen el mismo producto, entra la que más
   * descuenta. Sin esto (cajas anteriores a esa regla) se aplica una sola, la
   * mejor. Ver [quoteCart].
   */
  promosStack?: boolean;
  /**
   * Cómo acepta que le paguen a domicilio. Sin esto el menú no pregunta nada
   * (como antes). La cuenta se enseña solo a quien elige transferencia.
   */
  payments?: {
    cash?: boolean;
    card?: boolean;
    transfer?: { bank: string; account: string; holder: string };
  };
  /** Lunes a domingo. Sin horario, siempre abierto (como antes). */
  hours?: HoursDay[];
  version: number;
  utcOffsetMinutes: number;
  name: string;
  phone: string;
  address: string;
  /** Logo del negocio (online-menu-photos), si la caja lo mandó. */
  logoImage?: string;
  categories: { id: string; name: string }[];
  products: Product[];
  promotions: {
    id: string;
    name: string;
    daysMask: number;
    buy: number;
    pay: number;
    productIds: string[];
    choiceIds: string[];
    fixedPriceCents?: number;
    requireEachProduct?: boolean;
    startsAtMinute?: number;
    endsAtMinute?: number;
  }[];
};
export type Menu = { catalog: Catalog; revision: string; updatedAt: string };
export type CartLine = {
  productId: string;
  variantId: string;
  choiceIds: string[];
  quantity: number;
  notes: string;
};
export type Checkout = {
  name: string;
  fulfillment: "pickup" | "delivery";
  address: string;
  /** WhatsApp del comprador; solo se pide a domicilio. */
  phone?: string;
  /** Cómo va a pagar; solo a domicilio y si el negocio lo pregunta. Vacío
   * mientras no elige. */
  payment?: Payment | "";
};
export type Payment = "cash" | "transfer" | "card";
