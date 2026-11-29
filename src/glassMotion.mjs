export function glassPosition(x, step, count) {
  const last = (count - 1) * step;
  const offset = Math.max(0, Math.min(x, last));
  const rubber = step * 0.2;
  const excess = x - offset;
  const over = Math.sign(excess) * rubber * (1 - Math.exp(-Math.abs(excess) / rubber));
  return {
    index: Math.round(offset / step),
    offset: offset + over * 0.42,
    scale: 1.12 + Math.min(0.25, Math.abs(over) / step + Math.abs(offset / step - Math.round(offset / step)) * 0.25),
  };
}
