// store.ts - Global shared state
// Create this file in your NestGrocery root folder (same level as supabase.js)

export const globalCart: any[] = [];
export const globalWishlist: any[] = [];
export const cartListeners: any[] = [];
export const wishlistListeners: any[] = [];

export function addToCart(product: any) {
  const existing = globalCart.find((p: any) => p.name === product.name);
  if (existing) {
    existing.qty += 1;
  } else {
    globalCart.push({ ...product, qty: 1 });
  }
  cartListeners.forEach((fn: any) => fn([...globalCart]));
}

export function updateQty(name: string, delta: number) {
  const item = globalCart.find((p: any) => p.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const idx = globalCart.indexOf(item);
    globalCart.splice(idx, 1);
  }
  cartListeners.forEach((fn: any) => fn([...globalCart]));
}

export function removeFromCart(name: string) {
  const idx = globalCart.findIndex((p: any) => p.name === name);
  if (idx > -1) globalCart.splice(idx, 1);
  cartListeners.forEach((fn: any) => fn([...globalCart]));
}

export function toggleWishlist(product: any) {
  const idx = globalWishlist.findIndex((p: any) => p.name === product.name);
  if (idx > -1) {
    globalWishlist.splice(idx, 1);
  } else {
    globalWishlist.push(product);
  }
  wishlistListeners.forEach((fn: any) => fn([...globalWishlist]));
}
