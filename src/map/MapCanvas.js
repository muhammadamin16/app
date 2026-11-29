import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { center, tiles } from './filters.mjs';

const region = { latitude: center[0], longitude: center[1], latitudeDelta: 0.028, longitudeDelta: 0.028 };

export default function MapCanvas({ items, focus, position, selected, onSelect, onPick, style }) {
  const map = useRef(null);
  useEffect(() => {
    if (focus) map.current?.animateToRegion({ ...region, latitude: focus.lat, longitude: focus.lng, latitudeDelta: 0.012, longitudeDelta: 0.012 }, 350);
  }, [focus]);
  return (
    <MapView ref={map} style={style} initialRegion={region} mapType={Platform.OS === 'android' ? 'none' : 'standard'}
      onPress={({ nativeEvent }) => {
        if (nativeEvent.action === 'marker-press') return;
        onPick?.({ lat: nativeEvent.coordinate.latitude, lng: nativeEvent.coordinate.longitude });
      }}>
      <UrlTile urlTemplate={tiles} maximumZ={19} shouldReplaceMapContent />
      {items.map((item) => (
        <Marker key={item.id} coordinate={{ latitude: item.lat, longitude: item.lng }}
          title={item.name} pinColor={selected === item.id ? '#8f4b21' : '#ed792d'}
          onPress={() => onSelect(item)} />
      ))}
      {position && <Marker coordinate={{ latitude: position.lat, longitude: position.lng }} pinColor="#296af4" />}
    </MapView>
  );
}
