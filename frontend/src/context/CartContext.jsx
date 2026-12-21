import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('rk_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('rk_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, variant, quantity = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.variantId === variant.id);
      if (idx >= 0) {
        const next = [...prev];
        const newQty = Math.min(variant.availableQuantity, next[idx].quantity + quantity);
        next[idx] = { ...next[idx], quantity: newQty, maxAvailable: variant.availableQuantity };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          categorySlug: product.categorySlug,
          imageUrl: product.imageUrl,
          retailPrice: Number(variant.priceOverride ?? product.retailPrice),
          bulkPrice: Number(product.bulkPrice),
          moq: product.moq,
          variantId: variant.id,
          variantSku: variant.variantSku,
          size: variant.size,
          color: variant.color,
          maxAvailable: variant.availableQuantity,
          quantity: Math.min(variant.availableQuantity, quantity),
        },
      ];
    });
  };

  const updateQuantity = (variantId, quantity) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.variantId === variantId
            ? { ...i, quantity: Math.max(0, Math.min(i.maxAvailable, Number(quantity) || 0)) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (variantId) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const clearCart = () => setItems([]);

  // Compute live MOQ bulk tier pricing & Indian textile GST (5% <= ₹1000, 12% > ₹1000)
  const summary = useMemo(() => {
    const qtyByProduct = {};
    items.forEach((i) => {
      qtyByProduct[i.productId] = (qtyByProduct[i.productId] || 0) + i.quantity;
    });

    let subtotal = 0;
    let gst = 0;
    let totalUnits = 0;
    let bulkUnlocked = false;

    const pricedItems = items.map((i) => {
      const productQty = qtyByProduct[i.productId] || i.quantity;
      const isBulk = productQty >= i.moq;
      if (isBulk) bulkUnlocked = true;
      const unitPrice = isBulk ? i.bulkPrice : i.retailPrice;
      const lineTotal = unitPrice * i.quantity;
      const gstRate = unitPrice <= 1000 ? 0.05 : 0.12;
      const lineGst = lineTotal * gstRate;
      subtotal += lineTotal;
      gst += lineGst;
      totalUnits += i.quantity;
      return { ...i, isBulk, unitPrice, lineTotal, gstRate, lineGst, productQty };
    });

    return {
      pricedItems,
      totalUnits,
      subtotal,
      gst,
      total: subtotal + gst,
      bulkUnlocked,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{ items, summary, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
