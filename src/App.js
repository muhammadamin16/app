import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, BackHandler, FlatList, Image, ImageBackground, Platform,
  Linking, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { images, products } from './catalog';
import { cartSummary, changeQuantity, filterProducts } from './shop.mjs';

const website = 'https://bake-u-uz-self.vercel.app';
const storageKey = 'bakeu-demo-v1';
const categories = ['Все', ...new Set(products.map((product) => product.category))];
const price = (amount) => amount.toLocaleString('ru-RU') + ' сум';
const tabs = [['home', 'Главная'], ['catalog', 'Каталог'], ['cart', 'Корзина'], ['profile', 'Профиль']];

function Button({ label, onPress, secondary = false }) {
  return (
    <Pressable accessibilityRole="button" style={[styles.button, secondary && styles.secondary]} onPress={onPress}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

function ProductCard({ product, open, add }) {
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={product.name} onPress={open}>
        <Image source={images[product.image]} style={styles.cardImage} />
        <View style={styles.cardText}>
          <Text style={styles.muted} numberOfLines={1}>{product.seller}</Text>
          <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
          <Text style={styles.price}>{price(product.price)}</Text>
        </View>
      </Pressable>
      <Button label="В корзину" onPress={add} secondary />
    </View>
  );
}

function Website({ path }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const uri = website + path;
  if (Platform.OS === 'web' || failed) {
    return (
      <View style={styles.section}>
        <Text style={styles.heading}>{failed ? 'Сайт не загрузился' : 'Сайт BakeU'}</Text>
        {failed && <Button label="Повторить" onPress={() => { setFailed(false); setAttempt(attempt + 1); }} />}
        <Button label="Открыть в браузере" onPress={() => {
          Linking.openURL(uri).catch(() => Alert.alert('Не удалось открыть сайт', uri));
        }} secondary />
      </View>
    );
  }
  return (
    <WebView
      key={attempt}
      source={{ uri }}
      startInLoadingState
      renderLoading={() => <ActivityIndicator style={styles.loading} color="#a44425" />}
      onError={() => setFailed(true)}
      onHttpError={({ nativeEvent }) => { if (nativeEvent.url === uri) setFailed(true); }}
      style={styles.web}
    />
  );
}

function Storefront() {
  const [tab, setTab] = useState('home');
  const [selected, setSelected] = useState(null);
  const [path, setPath] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все');
  const [data, setData] = useState({ cart: {}, orders: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then((value) => {
      if (!value || !active) return;
      const saved = JSON.parse(value);
      if (saved?.cart && Array.isArray(saved.orders)) setData(saved);
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  useEffect(() => {
    if (Platform.OS !== 'android' || (!selected && path === null)) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setSelected(null);
      setPath(null);
      return true;
    });
    return () => subscription.remove();
  }, [selected, path]);

  const summary = cartSummary(products, data.cart);
  const visible = filterProducts(products, category, query);
  const changeTab = (next) => { setTab(next); setSelected(null); setPath(null); };
  const add = (id, amount) => setData((current) => ({ ...current, cart: changeQuantity(current.cart, id, amount) }));
  const submitDemo = () => {
    setData((current) => {
      const order = cartSummary(products, current.cart);
      if (!order.count) return current;
      const id = Date.now();
      return { cart: {}, orders: [{ id, ...order }, ...current.orders] };
    });
    changeTab('profile');
  };

  let screen;
  if (!ready) {
    screen = <ActivityIndicator style={styles.loading} color="#a44425" />;
  } else if (path !== null) {
    screen = <Website key={path} path={path} />;
  } else if (selected) {
    screen = (
      <ScrollView contentContainerStyle={styles.section}>
        <Image source={images[selected.image]} style={styles.detailImage} />
        <Text style={styles.muted}>{selected.seller} · {selected.category}</Text>
        <Text style={styles.heading}>{selected.name}</Text>
        <Text style={styles.price}>{price(selected.price)}</Text>
        <Button label="Добавить в корзину" onPress={() => add(selected.id, 1)} />
        <Button label={`Открыть корзину (${summary.count})`} onPress={() => changeTab('cart')} secondary />
      </ScrollView>
    );
  } else if (tab === 'cart') {
    screen = (
      <ScrollView contentContainerStyle={styles.section}>
        <Text style={styles.heading}>Корзина</Text>
        {summary.lines.length === 0 ? (
          <>
            <Text style={styles.muted}>В корзине пока ничего нет.</Text>
            <Button label="Перейти в каталог" onPress={() => changeTab('catalog')} />
          </>
        ) : (
          <>
            {summary.lines.map((item) => (
              <View key={item.id} style={styles.line}>
                <Image source={images[item.image]} style={styles.thumbnail} />
                <View style={styles.grow}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.muted}>{price(item.price * item.quantity)}</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`Уменьшить количество: ${item.name}`} onPress={() => add(item.id, -1)} style={styles.step}>
                  <Text style={styles.price}>−</Text>
                </Pressable>
                <Text>{item.quantity}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={`Увеличить количество: ${item.name}`} onPress={() => add(item.id, 1)} style={styles.step}>
                  <Text style={styles.price}>+</Text>
                </Pressable>
              </View>
            ))}
            <Text style={styles.heading}>Итого {price(summary.total)}</Text>
            <Text style={styles.muted}>Демо-корзина. Для покупки добавьте товары в корзину на сайте BakeU.</Text>
            <Button label="Сохранить демо-заказ" onPress={submitDemo} />
            <Button label="Открыть сайт BakeU" onPress={() => setPath('/')} secondary />
          </>
        )}
      </ScrollView>
    );
  } else if (tab === 'profile') {
    screen = (
      <ScrollView contentContainerStyle={styles.section}>
        <Text style={styles.heading}>Профиль</Text>
        <Button label="Войти на сайте BakeU" onPress={() => setPath('/#/login')} />
        <Text style={styles.name}>Демо-заказы на этом устройстве</Text>
        {data.orders.length === 0 && <Text style={styles.muted}>Заказов пока нет.</Text>}
        {data.orders.map((order) => (
          <View key={order.id} style={styles.line}>
            <View style={styles.grow}>
              <Text style={styles.name}>{new Date(order.id).toLocaleDateString('ru-RU')}</Text>
              <Text style={styles.muted}>{order.lines.map((line) => `${line.name} × ${line.quantity}`).join(', ')}</Text>
            </View>
            <Text style={styles.price}>{price(order.total)}</Text>
          </View>
        ))}
      </ScrollView>
    );
  } else {
    screen = (
      <FlatList
        key={tab}
        data={tab === 'home' ? visible.slice(0, 12) : visible}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.section}
        keyExtractor={(product) => product.id}
        ListHeaderComponent={
          <>
            {tab === 'home' && (
              <>
                <ImageBackground source={require('../assets/banner.webp')} style={styles.hero} imageStyle={styles.heroImage}>
                  <View style={styles.heroCaption}>
                    <Text style={styles.heroTitle}>Домашняя выпечка рядом</Text>
                    <Pressable accessibilityRole="button" onPress={() => changeTab('catalog')}>
                      <Text style={styles.heroLink}>Смотреть товары →</Text>
                    </Pressable>
                  </View>
                </ImageBackground>
                <Button label="Открыть карту на сайте" onPress={() => setPath('/#/map')} secondary />
              </>
            )}
            <Text style={styles.heading}>{tab === 'home' ? 'Топ товары' : 'Каталог'}</Text>
            <Text style={styles.muted}>Демо-каталог BakeU</Text>
            <TextInput
              style={styles.search}
              value={query}
              onChangeText={setQuery}
              accessibilityLabel="Поиск товаров"
              placeholder="Торт, печенье, хлеб…"
              placeholderTextColor="#79665c"
              returnKeyType="search"
            />
            <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {categories.map((value) => (
                <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: category === value }}
                  style={[styles.chip, category === value && styles.activeChip]} onPress={() => setCategory(value)}>
                  <Text style={category === value ? styles.buttonText : styles.secondaryText}>{value}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        }
        ListEmptyComponent={<Text style={styles.muted}>Товары не найдены.</Text>}
        renderItem={({ item }) => <ProductCard product={item} open={() => setSelected(item)} add={() => add(item.id, 1)} />}
        keyboardShouldPersistTaps="handled"
      />
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        {selected || path !== null ? (
          <Pressable accessibilityRole="button" onPress={() => { setSelected(null); setPath(null); }}>
            <Text style={styles.price}>‹ Назад</Text>
          </Pressable>
        ) : (
          <View style={styles.brand}>
            <Image source={require('../assets/logo.png')} style={styles.logo} />
            <Text style={styles.brandText}>BakeU</Text>
          </View>
        )}
        {path === null && <Pressable accessibilityRole="button" onPress={() => setPath('/')}><Text style={styles.price}>Сайт ↗</Text></Pressable>}
      </View>
      <View style={styles.grow}>{screen}</View>
      <View style={styles.navigation}>
        {tabs.map(([id, label]) => (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: tab === id && path === null }}
            onPress={() => changeTab(id)} style={styles.tab}>
            <Text style={[styles.muted, tab === id && path === null && styles.price]}>
              {label}{id === 'cart' && summary.count ? ` (${summary.count})` : ''}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Storefront /></SafeAreaProvider>;
}

const cream = '#fff8ed';
const dark = '#30221b';
const accent = '#a44425';
const border = '#eadbce';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: cream },
  header: { minHeight: 56, paddingHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderColor: border },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 36, height: 36, borderRadius: 10 },
  brandText: { fontSize: 24, fontWeight: '800', color: dark },
  grow: { flex: 1 },
  section: { padding: 16, gap: 12 },
  hero: { minHeight: 205, justifyContent: 'flex-end', marginBottom: 10 },
  heroImage: { borderRadius: 22 },
  heroCaption: { backgroundColor: '#30221bdd', borderBottomLeftRadius: 22, borderBottomRightRadius: 22, padding: 16, gap: 8 },
  heroTitle: { color: '#fff', fontWeight: '800', fontSize: 23 },
  heroLink: { color: '#ffe0b4', fontWeight: '700' },
  heading: { fontSize: 25, fontWeight: '800', color: dark, marginTop: 8 },
  muted: { color: '#705c51', fontSize: 13 },
  name: { color: dark, fontWeight: '700', fontSize: 15 },
  price: { color: accent, fontWeight: '800', fontSize: 15 },
  search: { padding: 13, marginVertical: 10, backgroundColor: '#fff', color: dark, borderRadius: 12, borderWidth: 1, borderColor: border },
  chips: { gap: 8, paddingBottom: 8 },
  chip: { paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', backgroundColor: '#f3e7d9', borderRadius: 20 },
  activeChip: { backgroundColor: accent },
  columns: { justifyContent: 'space-between', gap: 10 },
  card: { flexBasis: '48%', overflow: 'hidden', backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: border, padding: 8, gap: 8 },
  cardImage: { width: '100%', aspectRatio: 1.16, borderRadius: 10, backgroundColor: cream },
  cardText: { gap: 4, paddingTop: 8, minHeight: 90 },
  detailImage: { width: '100%', aspectRatio: 1.2, borderRadius: 20 },
  button: { backgroundColor: accent, minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, borderRadius: 12 },
  secondary: { backgroundColor: '#f3e7d9' },
  buttonText: { color: '#fff', fontWeight: '700', textAlign: 'center' },
  secondaryText: { color: '#813419', fontWeight: '700' },
  navigation: { flexDirection: 'row', borderTopWidth: 1, borderColor: border, backgroundColor: '#fff' },
  tab: { flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 56 },
  line: { gap: 8, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 8 },
  thumbnail: { width: 52, height: 52, borderRadius: 8 },
  step: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3e7d9', borderRadius: 12 },
  web: { flex: 1 },
  loading: { flex: 1 },
});
