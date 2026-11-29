import React, { useMemo, useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Location from 'expo-location';
import { LocateFixed, MapPin, RefreshCw, Search, X } from 'lucide-react-native';
import { images } from '../catalog';
import { ink, styles } from '../styles';
import MapCanvas from './MapCanvas';
import { mapProducts, mapSellers } from './data';
import { mapResults } from './filters.mjs';

function Chip({ children, onPress, active }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(active) }} style={[styles.pill, active && styles.activeChip]} onPress={onPress}>{children}</Pressable>;
}

export default function MapScreen({ uz, position, savePosition, openItem }) {
  const [kind, setKind] = useState('products');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('distance');
  const [near, setNear] = useState(false);
  const [radius, setRadius] = useState(5);
  const [selectedId, setSelectedId] = useState(null);
  const [focus, setFocus] = useState(null);
  const [picking, setPicking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const words = (ru, translation) => uz ? translation : ru;
  const items = useMemo(() => mapResults(kind === 'products' ? mapProducts : mapSellers, { query, position, near, radius, sort }), [kind, query, position, near, radius, sort]);
  const selected = items.find(({ id }) => id === selectedId);

  function select(item) {
    setSelectedId(item.id);
    setFocus(item);
  }

  function pick(point) {
    savePosition(point);
    setFocus(point);
    setPicking(false);
    setError(false);
  }

  async function locate(enableNear = false) {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      let coords;
      if (Platform.OS === 'web') {
        ({ coords } = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })));
      } else {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!permission.granted) throw Error('Location permission denied');
        ({ coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      }
      pick({ lat: coords.latitude, lng: coords.longitude });
      if (enableNear) setNear(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function changeKind(value) {
    setKind(value);
    setQuery('');
    setSelectedId(null);
    setSort('distance');
  }

  function reset() {
    setQuery('');
    setSort('distance');
    setNear(false);
    setRadius(5);
    setSelectedId(null);
    setFocus(null);
    setPicking(false);
    setError(false);
  }

  function directions(item) {
    const origin = position ? '&origin=' + position.lat + ',' + position.lng : '';
    Linking.openURL('https://www.google.com/maps/dir/?api=1&destination=' + item.lat + ',' + item.lng + origin).catch(() => setError(true));
  }

  return (
    <View style={local.content}>
      <View style={local.frame}>
        <MapCanvas style={local.map} items={items} selected={selectedId} focus={focus} position={position} onSelect={select} onPick={picking ? pick : null} />
        {Platform.OS !== 'web' && <Text style={local.attribution} onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}>© OpenStreetMap contributors</Text>}
      </View>
      <Text style={styles.heading}>{words('Карта', 'Xarita')}</Text>
      <View style={local.row}>
        <View style={[styles.search, styles.fill, local.search]}>
          <Search size={18} color={ink} />
          <TextInput value={query} onChangeText={setQuery} style={styles.input} accessibilityLabel={words('Искать в этой области', 'Bu hududda qidirish')}
            placeholder={words('Искать в этой области', 'Bu hududda qidirish')} placeholderTextColor="#806e65" />
          {!!query && <Pressable accessibilityRole="button" accessibilityLabel={words('Очистить', 'Tozalash')} onPress={() => setQuery('')}><X size={18} color={ink} /></Pressable>}
        </View>
        <Chip onPress={reset}><RefreshCw size={17} color={ink} /><Text style={styles.label}>{words('Сбросить', 'Tozalash')}</Text></Chip>
      </View>
      <View style={local.row}>
        <Chip active={kind === 'products'} onPress={() => changeKind('products')}><Text style={styles.label}>{words('Товары', 'Mahsulotlar')}</Text></Chip>
        <Chip active={kind === 'sellers'} onPress={() => changeKind('sellers')}><Text style={styles.label}>{words('Кондитеры', 'Qandolatchilar')}</Text></Chip>
      </View>
      <View style={local.row}>
        <Chip onPress={() => locate()}><LocateFixed size={17} color={ink} /><Text style={styles.label}>{loading ? words('Определяем…', 'Aniqlanmoqda…') : words('Моё местоположение', 'Joylashuvim')}</Text></Chip>
        <Chip active={picking} onPress={() => setPicking(!picking)}><MapPin size={17} color={ink} /><Text style={styles.label}>{words('Указать на карте', 'Xaritada belgilash')}</Text></Chip>
      </View>
      {picking && <Text style={styles.muted}>{words('Нажмите на нужную точку карты.', 'Xaritada kerakli joyni bosing.')}</Text>}
      {error && <Text accessibilityRole="alert" style={styles.muted}>{words('Не удалось открыть местоположение. Укажите его на карте.', 'Joylashuv aniqlanmadi. Xaritada belgilang.')}</Text>}
      <View style={local.row}>
        <Chip active={near} onPress={() => position ? setNear(!near) : locate(true)}><Text style={styles.label}>{words('Рядом со мной', 'Yaqinimda')}</Text></Chip>
        {position && [1, 2, 5, 10].map((value) => <Chip key={value} active={near && radius === value} onPress={() => { setNear(true); setRadius(value); }}><Text style={styles.label}>{value} {uz ? 'km' : 'км'}</Text></Chip>)}
      </View>
      <View style={local.row}>
        {[['distance', 'Рядом', 'Yaqin'], ['rating', 'Рейтинг', 'Reyting'], ...(kind === 'products' ? [['price', 'Цена', 'Narx']] : [])].map(([key, ru, translation]) => (
          <Chip key={key} active={sort === key} onPress={() => setSort(key)}><Text style={styles.label}>{words(ru, translation)}</Text></Chip>
        ))}
      </View>
      {selected && (
        <View style={local.details}>
          <Text style={styles.name}>{selected.name}</Text>
          <Text style={styles.muted}>{selected.seller || selected.categories} · ★ {selected.rating}</Text>
          <View style={local.row}>
            <Chip onPress={() => openItem(kind, selected)}><Text style={styles.label}>{words('Подробнее', 'Batafsil')}</Text></Chip>
            <Chip onPress={() => directions(selected)}><Text style={styles.label}>{words('Маршрут', 'Yo‘nalish')}</Text></Chip>
          </View>
        </View>
      )}
      <Text style={styles.muted}>{words('Найдено', 'Topildi')}: {items.length}</Text>
      {items.map((item) => (
        <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.name} onPress={() => select(item)}
          style={[styles.cartRow, selectedId === item.id && styles.activeChip]}>
          <Image source={images[item.image]} style={local.thumb} />
          <View style={styles.fill}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.muted}>{item.price ? item.price.toLocaleString() + (uz ? ' so‘m' : ' сум') : item.categories}{item.distance !== null ? ' · ' + item.distance.toFixed(1) + (uz ? ' km' : ' км') : ''}</Text>
          </View>
          <Text style={styles.label}>★ {item.rating}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const local = StyleSheet.create({
  content: { gap: 11 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  search: { marginTop: 0, marginBottom: 0, borderWidth: 1 },
  frame: { borderRadius: 18, overflow: 'hidden', borderColor: '#ecdfd1', borderWidth: 1, backgroundColor: '#ece8dc' },
  map: { height: 340, width: '100%' },
  attribution: { position: 'absolute', bottom: 0, right: 0, fontSize: 10, backgroundColor: '#ffffffe0', color: '#483728' },
  details: { borderRadius: 17, backgroundColor: '#fff9ef', padding: 12, gap: 8 },
  thumb: { width: 52, height: 52, borderRadius: 10 },
});
