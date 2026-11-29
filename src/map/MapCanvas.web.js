import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { center, tiles } from './filters.mjs';

export default function MapCanvas({ items, focus, position, selected, onSelect, onPick, style }) {
  const element = useRef(null);
  const map = useRef(null);
  const markers = useRef(null);
  useEffect(() => {
    const instance = L.map(element.current).setView(center, 14);
    L.tileLayer(tiles, { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(instance);
    markers.current = L.layerGroup().addTo(instance);
    map.current = instance;
    const observer = new ResizeObserver(() => instance.invalidateSize());
    observer.observe(element.current);
    return () => { observer.disconnect(); instance.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    const instance = map.current;
    if (!instance || !onPick) return;
    const pick = ({ latlng }) => onPick({ lat: latlng.lat, lng: latlng.lng });
    instance.on('click', pick);
    return () => instance.off('click', pick);
  }, [onPick]);
  useEffect(() => {
    if (focus) map.current?.setView([focus.lat, focus.lng], Math.max(map.current.getZoom(), 15));
  }, [focus]);
  useEffect(() => {
    const layer = markers.current;
    if (!layer) return;
    layer.clearLayers();
    items.forEach((item) => {
      const marker = L.circleMarker([item.lat, item.lng], {
        radius: selected === item.id ? 12 : 8, color: '#fff', weight: 2,
        fillColor: selected === item.id ? '#8f4b21' : '#ed792d', fillOpacity: 1,
      });
      const label = document.createElement('span');
      label.textContent = item.name;
      marker.addTo(layer).bindTooltip(label).on('click', () => onSelect(item));
    });
    if (position) L.circleMarker([position.lat, position.lng], { radius: 8, color: '#fff', fillColor: '#296af4', fillOpacity: 1 }).addTo(layer);
  }, [items, onSelect, position, selected]);
  return <div ref={element} aria-label="OpenStreetMap" style={style} />;
}
