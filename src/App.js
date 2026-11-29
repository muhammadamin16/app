import React, { useEffect, useRef, useState } from 'react';
import {
  BackHandler, Image, ImageBackground, Pressable, ScrollView, StatusBar,
  Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Heart, MapPin, Search,
  ShoppingBag, Sparkles, Store, UserRound,
} from 'lucide-react-native';
import { images, products } from './catalog';
import { categories, slides } from './content';
import { cartSummary, changeQuantity, filterProducts } from './shop.mjs';
import { styles, ink } from './styles';

const tabs = [
  ['home', 'Главная', 'Bosh sahifa', Store],
  ['catalog', 'Кондитер', 'Qandolatchi', ShoppingBag],
  ['assistant', 'Помощник', 'Yordamchi', Sparkles],
  ['map', 'Карта', 'Xarita', MapPin],
  ['profile', 'Профиль', 'Profil', UserRound],
];
const categoryCounts = Object.fromEntries(categories.map(([category]) => [
  category, filterProducts(products, category, '').length,
]));
const amount = (price, uz) => price.toLocaleString(uz ? 'uz-UZ' : 'ru-RU') + (uz ? ' so‘m' : ' сум');

function IconButton({ icon: Icon, label, onPress, count, active }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconButton}>
      <Icon size={19} color={ink} fill={active ? '#ca7245' : 'none'} />
      {!!count && <Text style={styles.badge}>{count}</Text>}
    </Pressable>
  );
}

function Carousel({ uz, onCategory }) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const scroll = useRef(null);

  function showSlide(next) {
    setIndex(next);
    scroll.current?.scrollTo({ x: width * next, animated: next !== 0 });
  }

  useEffect(() => {
    if (!width) return;
    const timer = setTimeout(() => {
      const next = (index + 1) % slides.length;
      scroll.current?.scrollTo({ x: width * next, animated: next !== 0 });
      setIndex(next);
    }, 5000);
    return () => clearTimeout(timer);
  }, [index, width]);

  return (
    <View style={styles.carousel} onLayout={({ nativeEvent }) => {
      const nextWidth = nativeEvent.layout.width;
      if (nextWidth !== width) {
        setWidth(nextWidth);
        setIndex(0);
        scroll.current?.scrollTo({ x: 0, animated: false });
      }
    }}>
      {width > 0 && (
        <ScrollView ref={scroll} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={({ nativeEvent }) => {
            setIndex(Math.max(0, Math.min(slides.length - 1, Math.round(nativeEvent.contentOffset.x / width))));
          }}>
          {slides.map((slide) => (
            <ImageBackground key={slide.category} source={slide.image} style={[styles.hero, { width }]}>
              <LinearGradient colors={['#23130ae0', '#23130a5c']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.heroOverlay}>
                <Text style={styles.heroTitle}>{slide.title[uz]}</Text>
                <Text style={styles.heroDescription}>{slide.description[uz]}</Text>
                <Pressable accessibilityRole="button" style={styles.heroAction} onPress={() => onCategory(slide.category)}>
                  <Text style={styles.heroActionText}>{slide.action[uz]}</Text>
                  <ArrowRight size={17} color="#fff" />
                </Pressable>
              </LinearGradient>
            </ImageBackground>
          ))}
        </ScrollView>
      )}
      <View style={styles.dots}>
        {slides.map((slide, i) => (
          <Pressable key={slide.category} accessibilityRole="button" accessibilityLabel={slide.title[uz]}
            accessibilityState={{ selected: i === index }} onPress={() => showSlide(i)} hitSlop={5}>
            <View style={[styles.dot, i === index && styles.activeDot]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function ProductCard({ product, saved, onFavorite, onOpen, onAdd, uz }) {
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" onPress={onOpen}>
        <Image source={images[product.image]} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.muted} numberOfLines={1}>{product.seller}</Text>
          <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
          <Text style={styles.price}>{amount(product.price, uz)}</Text>
        </View>
      </Pressable>
      <View style={styles.favoriteOverlay}>
        <IconButton icon={Heart} label={uz ? 'Sevimlilar' : 'Избранное'} onPress={onFavorite} active={saved} />
      </View>
      <Pressable accessibilityRole="button" onPress={onAdd} style={styles.pill}>
        <ShoppingBag size={15} color={ink} />
        <Text style={styles.label}>{uz ? 'Savatga' : 'В корзину'}</Text>
      </Pressable>
    </View>
  );
}

const storageKey = 'bakeu-native-v1';
const initialData = { cart: {}, favorites: [], language: 0 };

function Storefront() {
  const [screen, setScreen] = useState('home');
  const [detail, setDetail] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все');
  const [limit, setLimit] = useState(8);
  const [data, setData] = useState(initialData);
  const [loaded, setLoaded] = useState(false);
  const [catalogTop, setCatalogTop] = useState(0);
  const scroll = useRef(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then((value) => {
      if (!value || !active) return;
      const saved = JSON.parse(value);
      if (saved && typeof saved.cart === 'object' && saved.cart && Array.isArray(saved.favorites)) {
        setData({ ...saved, language: saved.language === 1 ? 1 : 0 });
      }
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch(() => {});
  }, [data, loaded]);

  function navigate(next) {
    setDetail(null);
    setScreen(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (detail) { setDetail(null); return true; }
      if (screen !== 'home') { navigate('home'); return true; }
      return false;
    });
    return () => back.remove();
  }, [detail, screen]);

  function selectCategory(next) {
    setCategory(next);
    setLimit(8);
  }

  function add(id, delta = 1) {
    if (loaded) setData((current) => ({ ...current, cart: changeQuantity(current.cart, id, delta) }));
  }

  function toggleFavorite(id) {
    if (!loaded) return;
    setData((current) => ({
      ...current,
      favorites: current.favorites.includes(id)
        ? current.favorites.filter((favorite) => favorite !== id)
        : [...current.favorites, id],
    }));
  }

  const uz = data.language;
  const summary = cartSummary(products, data.cart);
  const visible = screen === 'favorites'
    ? products.filter((product) => data.favorites.includes(product.id))
    : filterProducts(products, category, query);
  const shouldShowCatalog = !detail && ['home', 'catalog', 'favorites'].includes(screen);
  const placeholder = tabs.find(([id]) => id === screen);
  const cartLabel = uz ? 'Savat' : 'Корзина';
  const favoriteLabel = uz ? 'Sevimlilar' : 'Избранное';

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="BakeU" onPress={() => detail ? setDetail(null) : navigate('home')}>
            {detail ? <ArrowLeft size={24} color={ink} /> : <Image source={require('../assets/header-logo.png')} resizeMode="contain" style={styles.logo} />}
          </Pressable>
          <View style={styles.headerActions}>
            <View style={styles.language}>
              {['UZ', 'RU'].map((label, index) => {
                const value = 1 - index;
                return (
                  <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: uz === value }}
                    onPress={() => { if (loaded) setData((current) => ({ ...current, language: value })); }}
                    style={[styles.languageOption, uz === value && styles.selectedLanguage]}>
                    <Text style={styles.label}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <IconButton icon={Heart} label={favoriteLabel} count={data.favorites.length} onPress={() => navigate('favorites')} />
            <IconButton icon={ShoppingBag} label={cartLabel} count={summary.count} onPress={() => navigate('cart')} />
          </View>
        </View>
        <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {screen === 'home' && !detail && (
            <>
              <Carousel uz={uz} onCategory={(next) => {
                setQuery('');
                selectCategory(next);
                scroll.current?.scrollTo({ y: catalogTop, animated: true });
              }} />
              <Pressable accessibilityRole="button" style={styles.mapBanner} onPress={() => navigate('map')}>
                <View style={styles.mapIcon}><MapPin size={21} color="#a66741" /></View>
                <View style={styles.fill}>
                  <Text style={styles.name}>{uz ? 'Mazali taomlar sizga yaqin' : 'Вкусное ближе, чем кажется'}</Text>
                  <Text style={styles.muted}>{uz ? 'Xaritadan yaqin ustalarni toping' : 'Откройте карту и найдите мастеров рядом'}</Text>
                </View>
              </Pressable>
            </>
          )}
          {shouldShowCatalog && (
            <View style={screen === 'home' && styles.homeCatalog} onLayout={({ nativeEvent }) => setCatalogTop(nativeEvent.layout.y)}>
              <Text style={styles.heading}>{screen === 'home' ? (uz ? 'Top mahsulotlar' : 'Топ товары') : screen === 'favorites' ? favoriteLabel : (uz ? 'Katalog' : 'Каталог')}</Text>
              {screen === 'home' && (
                <Pressable accessibilityRole="button" style={[styles.pill, styles.allProducts]} onPress={() => navigate('catalog')}>
                  <Text style={styles.label}>{uz ? 'Barcha mahsulotlar' : 'Смотреть все товары'}</Text><ArrowUpRight color={ink} size={15} />
                </Pressable>
              )}
              {screen !== 'favorites' && (
                <>
                  <View style={styles.search}>
                    <Search size={19} color="#a18877" />
                    <TextInput style={styles.input} value={query} onChangeText={(value) => { setQuery(value); setLimit(8); }}
                      accessibilityLabel={uz ? 'Qidirish' : 'Поиск товаров'}
                      placeholder={uz ? 'Tort, pechenye, non…' : 'Торт, печенье, хлеб…'} placeholderTextColor="#806e65" />
                  </View>
                  <View style={styles.chips}>
                    {categories.map(([ru, translation, Icon]) => (
                      <Pressable key={ru} accessibilityRole="button" accessibilityState={{ selected: category === ru }}
                        style={[styles.pill, styles.chip, category === ru && styles.activeChip]} onPress={() => selectCategory(ru)}>
                        <Icon size={15} color={ink} /><Text style={styles.chipText}>{uz ? translation : ru}</Text>
                        <Text style={styles.count}>{categoryCounts[ru]}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <Text style={styles.results}>{uz ? 'Mahsulotlar' : 'Всего товаров'}: {visible.length}</Text>
                </>
              )}
              {!visible.length && <Text style={styles.muted}>{uz ? 'Mahsulot topilmadi' : 'Товары не найдены'}</Text>}
              <View style={styles.grid}>
                {visible.slice(0, screen === 'favorites' ? visible.length : limit).map((product) => (
                  <ProductCard key={product.id} product={product} saved={data.favorites.includes(product.id)}
                    onFavorite={() => toggleFavorite(product.id)} onOpen={() => {
                      setDetail(product);
                      scroll.current?.scrollTo({ y: 0, animated: false });
                    }} onAdd={() => add(product.id)} uz={uz} />
                ))}
              </View>
              {screen !== 'favorites' && visible.length > limit && (
                <Pressable accessibilityRole="button" style={[styles.pill, styles.more]} onPress={() => setLimit(limit + 8)}>
                  <Text style={styles.label}>{uz ? 'Yana mahsulotlar' : 'Больше товаров'}</Text>
                </Pressable>
              )}
            </View>
          )}
          {detail && (
            <View style={styles.detail}>
              <Image source={images[detail.image]} style={styles.detailImage} />
              <Text style={styles.muted}>{detail.seller}</Text>
              <Text style={styles.heading}>{detail.name}</Text>
              <Text style={styles.price}>{amount(detail.price, uz)}</Text>
              <Pressable accessibilityRole="button" style={styles.pill} onPress={() => add(detail.id)}>
                <ShoppingBag size={17} color={ink} /><Text style={styles.label}>{uz ? 'Savatga qo‘shish' : 'Добавить в корзину'}</Text>
              </Pressable>
            </View>
          )}
          {screen === 'cart' && !detail && (
            <View style={styles.detail}>
              <Text style={styles.heading}>{cartLabel}</Text>
              {!summary.count && <Text style={styles.muted}>{uz ? 'Savat bo‘sh' : 'Корзина пуста'}</Text>}
              {summary.lines.map((item) => (
                <View style={styles.cartRow} key={item.id}>
                  <Text style={[styles.name, styles.fill]}>{item.name}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={uz ? 'Kamaytirish' : 'Уменьшить'} onPress={() => add(item.id, -1)} style={styles.step}><Text>−</Text></Pressable>
                  <Text>{item.quantity}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={uz ? 'Ko‘paytirish' : 'Увеличить'} onPress={() => add(item.id)} style={styles.step}><Text>+</Text></Pressable>
                </View>
              ))}
              {!!summary.count && <Text style={styles.price}>{uz ? 'Jami' : 'Итого'}: {amount(summary.total, uz)}</Text>}
            </View>
          )}
          {!detail && placeholder && !shouldShowCatalog && (
            <View style={styles.detail}>
              <Text style={styles.heading}>{placeholder[uz + 1]}</Text>
              <Text style={styles.muted}>{uz ? 'Bu bo‘lim keyingi bosqichda ochiladi.' : 'Раздел появится на следующем этапе.'}</Text>
            </View>
          )}
        </ScrollView>
        <View style={styles.navigationShell} pointerEvents="box-none">
          <LinearGradient colors={['#fffaf8fa', '#f8e3e6']} style={styles.navigation}>
            {tabs.map(([id, ru, translation, Icon]) => (
              <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: screen === id && !detail }}
                style={[styles.tab, screen === id && !detail && styles.activeTab]} onPress={() => navigate(id)}>
                <Icon size={20} color={screen === id && !detail ? '#a66716' : ink} />
                <Text numberOfLines={1} style={styles.tabLabel}>{uz ? translation : ru}</Text>
              </Pressable>
            ))}
          </LinearGradient>
          <Image pointerEvents="none" source={require('../assets/winter-bear.png')} resizeMode="contain" style={styles.bear} />
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Storefront /></SafeAreaProvider>;
}
