const radians = (degrees) => degrees * Math.PI / 180;
export const center = [41.3128, 69.279];
export const tiles = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export function distanceKm(a, b) {
  const lat = radians(b.lat - a.lat);
  const lng = radians(b.lng - a.lng);
  const value = Math.sin(lat / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(lng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, value)));
}

export function mapResults(items, { query, position, near, radius, sort }) {
  const search = query.trim().toLocaleLowerCase();
  return items.filter((item) => [item.name, item.seller, item.categories].some((value) => value?.toLocaleLowerCase().includes(search)))
    .map((item) => ({ ...item, distance: position ? distanceKm(position, item) : null }))
    .filter((item) => !near || (item.distance !== null && item.distance <= radius))
    .sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'price') return a.price - b.price;
      return (a.distance ?? 0) - (b.distance ?? 0);
    });
}
