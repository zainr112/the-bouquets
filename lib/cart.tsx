"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { defaultFavourChoice, fitQty, isFavour, type FavourChoice } from "@/lib/format";

export type CartItem = { id: string; slug: string; name: string; price: number; image: string | null; type: string; qty: number; message?: string; options?: FavourChoice };

/** One line in the bag: the same favour in two colours is two lines. */
export const lineKey = (i: Pick<CartItem, "id" | "options">) =>
  i.options ? [i.id, i.options.event, i.options.design, i.options.colour, i.options.size, i.options.extra].join("|") : i.id;

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  setMessage: (id: string, message: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "tb_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((given: Omit<CartItem, "qty">, n = 1) => {
    // A favour added from a product card gets the choices its page opens on, and the minimum of 10.
    const item = isFavour(given) && !given.options ? { ...given, options: defaultFavourChoice(given.slug) } : given;
    const qty = fitQty(item, n);
    setItems((prev) => {
      const key = lineKey(item);
      const found = prev.find((i) => lineKey(i) === key);
      if (found) return prev.map((i) => (lineKey(i) === key ? { ...i, qty: fitQty(i, i.qty + qty), message: item.message || i.message } : i));
      return [...prev, { ...item, qty }];
    });
    setOpen(true);
  }, []);
  // id here is a line's lineKey, which is the product id for anything without choices.
  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) => (qty <= 0 ? prev.filter((i) => lineKey(i) !== id) : prev.map((i) => (lineKey(i) === id ? { ...i, qty: fitQty(i, qty) } : i))));
  }, []);
  const setMessage = useCallback((id: string, message: string) => {
    setItems((prev) => prev.map((i) => (lineKey(i) === id ? { ...i, message } : i)));
  }, []);
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => lineKey(i) !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items, open, setOpen, add, setQty, setMessage, remove, clear,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
    }),
    [items, open, add, setQty, setMessage, remove, clear]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
