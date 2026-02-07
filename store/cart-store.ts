"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  nameEn: string;
  nameKa: string;
  image: string | null;
  unitPriceCents: number;
  basePriceCents: number;
  currency: string;
  stock: number;
  quantity: number;
};

type CartStore = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((cart) => cart.productId === item.productId);
          if (existing) {
            return {
              items: state.items.map((cart) =>
                cart.productId === item.productId
                  ? {
                      ...cart,
                      quantity: Math.min(cart.stock, cart.quantity + quantity),
                      unitPriceCents: item.unitPriceCents,
                      basePriceCents: item.basePriceCents,
                      stock: item.stock,
                    }
                  : cart,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...item,
                quantity: Math.min(item.stock, Math.max(1, quantity)),
              },
            ],
          };
        }),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.productId === productId
                ? { ...item, quantity: Math.min(item.stock, Math.max(0, quantity)) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "jewelry-cart",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
