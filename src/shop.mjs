export function changeQuantity(cart, id, delta) {
  const next = { ...cart };
  const quantity = Math.min(99, (next[id] || 0) + delta);
  if (quantity > 0) next[id] = quantity;
  else delete next[id];
  return next;
}

export function filterProducts(products, category, query) {
  const search = query.trim().toLocaleLowerCase();
  return products.filter((product) =>
    (category === 'Все' || product.category === category) &&
    [product.name, product.seller].some((value) => value.toLocaleLowerCase().includes(search))
  );
}

export function cartSummary(products, cart) {
  const lines = products.filter(({ id }) => cart[id] > 0)
    .map((product) => ({ ...product, quantity: cart[product.id] }));
  return {
    lines,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    total: lines.reduce((total, line) => total + line.quantity * line.price, 0),
  };
}
