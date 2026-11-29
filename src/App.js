import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler, Image, Pressable, ScrollView, StatusBar,
  Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurTargetView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Heart, MapPin, Search,
  ShoppingBag, Sparkles, Store, UserRound,
} from 'lucide-react-native';
import { products, shops } from './catalog';
import Gallery from './Gallery';
import { Music, Snowfall } from './WinterEffects';
import GlassNavigation from './GlassNavigation';
import MapScreen from './map/MapScreen';
import { Action, Assistant, Checkout, Orders, Profile, Shops } from './LocalScreens';
import { CartScreen, Messages, SearchField, ShopScreen } from './ShoppingScreens';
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
  category, filterProducts(products.filter(({ id }) => id !== 'smit'), category, '').length,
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

  const photoWidth = Math.max(width, 1008);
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
            <View key={slide.category} style={[styles.hero, { width }]}>
              <Image source={slide.image} resizeMode="cover" style={[styles.heroPhoto, { width: photoWidth, left: (width - photoWidth) * 0.65 }]} />
              <LinearGradient colors={['#23130aed', '#23130a99', '#23130a66']} locations={[0, 0.7, 1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.heroOverlay}>
                <Text style={styles.heroTitle}>{slide.title[uz]}</Text>
                <Text style={styles.heroDescription}>{slide.description[uz]}</Text>
                <Pressable accessibilityRole="button" style={styles.heroAction} onPress={() => onCategory(slide.category)}>
                  <Text style={styles.heroActionText}>{slide.action[uz]}</Text>
                  <ArrowRight size={17} color="#fff" />
                </Pressable>
              </LinearGradient>
            </View>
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

function ProductCard({ product, saved, onFavorite, onOpen, onAdd, onRemove, quantity, uz }) {
  return (
    <View style={styles.card}>
      <Gallery product={product} onOpen={onOpen}>
        <View style={styles.favoriteOverlay}>
          <IconButton icon={Heart} label={uz ? 'Sevimlilarga' : 'В избранное'} onPress={onFavorite} active={saved} />
        </View>
      </Gallery>
      <View style={styles.productInfo}>
        <Text style={styles.muted} numberOfLines={1}>{product.seller} · {product.category}</Text>
        <Pressable accessibilityRole="button" onPress={onOpen}><Text style={styles.name} numberOfLines={2}>{product.name}</Text></Pressable>
        <Text style={styles.price}>{amount(product.price, uz)}</Text>
        {quantity > 0 ? (
          <View style={styles.quantity}>
            <Pressable accessibilityRole="button" accessibilityLabel="Уменьшить" onPress={onRemove} style={styles.step}><Text>−</Text></Pressable>
            <Text style={styles.label}>{quantity}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Увеличить" onPress={onAdd} style={styles.step}><Text>+</Text></Pressable>
          </View>
        ) : <Action title={uz ? 'Savatga' : 'В корзину'} onPress={onAdd} icon={ShoppingBag} />}
      </View>
    </View>
  );
}

const storageKey = 'bakeu-native-v1';
const initialData = { cart: {}, favorites: [], language: 0, orders: [], chat: [], position: null, messages: {}, following: [] };

function Storefront() {
  const [screen, setScreen] = useState('home');
  const [detail, setDetail] = useState(null);
  const [shop, setShop] = useState(null);
  const [order, setOrder] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [shopQuery, setShopQuery] = useState('');
  const [catalogMode, setCatalogMode] = useState('products');
  const blurTarget = useRef(null);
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
        setData({ ...initialData, ...saved, language: saved.language === 1 ? 1 : 0 });
      }
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch(() => {});
  }, [data, loaded]);

  const navigate = useCallback((next) => {
    setDetail(null);
    setShop(null);
    setOrder(null);
    setConversation(null);
    setScreen(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, []);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (detail) { setDetail(null); return true; }
      if (shop) { setShop(null); return true; }
      if (order) { setOrder(null); return true; }
      if (screen === 'messages' && conversation) { setConversation(null); return true; }
      if (screen === 'messages') { navigate('profile'); return true; }
      if (screen === 'checkout') { navigate('cart'); return true; }
      if (screen === 'orders') { navigate('profile'); return true; }
      if (screen !== 'home') { navigate('home'); return true; }
      return false;
    });
    return () => back.remove();
  }, [conversation, detail, navigate, order, screen, shop]);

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
  function savePosition(position) {
    setData((current) => ({ ...current, position }));
  }

  function openProduct(product) {
    setDetail(product);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function openShop(seller) {
    setDetail(null);
    setShop(seller);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function updateCart(transform) {
    setData((current) => ({ ...current, cart: transform(current.cart) }));
  }

  function openChat(seller) {
    navigate('messages');
    setConversation(seller);
  }

  function saveDraft(shopId, value) {
    const id = Date.now();
    setData((current) => ({
      ...current,
      messages: { ...current.messages, [shopId]: [...(current.messages[shopId] || []), { id, text: value }] },
    }));
  }

  function toggleFollow(id) {
    setData((current) => ({
      ...current,
      following: current.following.includes(id) ? current.following.filter((item) => item !== id) : [...current.following, id],
    }));
  }

  function submitOrder({ pickup }) {
    const id = Date.now();
    setData((current) => {
      const cart = cartSummary(products, current.cart);
      if (!cart.count) return current;
      const lines = cart.lines.map(({ id: productId, name, quantity }) => ({ id: productId, name, quantity }));
      return { ...current, cart: {}, orders: [{ id, pickup, total: cart.total, lines }, ...current.orders] };
    });
    navigate('orders');
  }

  function renderProduct(product) {
    return <ProductCard key={product.id} product={product} saved={data.favorites.includes(product.id)}
      onFavorite={() => toggleFavorite(product.id)} onOpen={() => openProduct(product)}
      onAdd={() => add(product.id)} onRemove={() => add(product.id, -1)}
      quantity={data.cart[product.id] || 0} uz={uz} />;
  }

  const visible = screen === 'favorites'
    ? products.filter((product) => data.favorites.includes(product.id))
    : filterProducts(products.filter(({ id }) => id !== 'smit'), category, query);
  const showShops = screen === 'catalog' && catalogMode === 'shops';
  const shopSearch = shopQuery.trim().toLocaleLowerCase();
  const shopResults = shopSearch
    ? shops.filter((item) => [item.name, item.description].some((field) => field?.toLocaleLowerCase().includes(shopSearch)) ||
      products.some((product) => product.shopId === item.id && product.name.toLocaleLowerCase().includes(shopSearch)))
    : shops;
  const shouldShowCatalog = !detail && !shop && !showShops && ['home', 'catalog', 'favorites'].includes(screen);
  const cartLabel = uz ? 'Savat' : 'Корзина';
  const favoriteLabel = uz ? 'Sevimlilar' : 'Избранное';

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="BakeU" onPress={() => detail ? setDetail(null) : shop ? setShop(null) : order ? setOrder(null) : navigate('home')}>
            {detail || shop || order ? <ArrowLeft size={24} color={ink} /> : <Image source={require('../assets/header-logo.png')} resizeMode="contain" style={styles.logo} />}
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
        <BlurTargetView ref={blurTarget} style={styles.fill}>
        <ScrollView ref={scroll} nestedScrollEnabled style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {screen === 'home' && !detail && !shop && (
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
          {screen === 'catalog' && !detail && !shop && (
            <View style={styles.catalogTabs}>
              <Action title={uz ? 'Mahsulotlar' : 'Товары'} onPress={() => setCatalogMode('products')} />
              <Action title={uz ? 'Sotuvchilar' : 'Продавцы'} onPress={() => setCatalogMode('shops')} />
            </View>
          )}
          {showShops && !detail && !shop && (
            <View style={styles.detail}>
              <Text style={styles.heading}>{uz ? 'Do‘konlar' : 'Магазины'}</Text>
              <SearchField label={uz ? 'Do‘kon qidirish' : 'Поиск магазина'} value={shopQuery} onChange={setShopQuery} />
              <Text style={styles.muted}>{shopResults.length} {uz ? 'ta do‘kon' : 'магазинов'}</Text>
              <Shops list={shopResults} uz={uz} openShop={openShop} hideTitle />
            </View>
          )}
          {shouldShowCatalog && (
            <View style={screen === 'home' && styles.homeCatalog} onLayout={({ nativeEvent }) => setCatalogTop(nativeEvent.layout.y)}>
              <Text style={styles.heading}>{screen === 'home' ? (uz ? 'Top mahsulotlar' : 'Топ товары') : screen === 'favorites' ? favoriteLabel : (uz ? 'Katalog' : 'Каталог')}</Text>
              {screen === 'home' && (
                <Pressable accessibilityRole="button" style={[styles.pill, styles.allProducts]} onPress={() => { setCatalogMode('products'); navigate('catalog'); }}>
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
                {visible.slice(0, screen === 'favorites' ? visible.length : limit).map(renderProduct)}
              </View>
              {screen !== 'favorites' && visible.length > limit && (
                <Pressable accessibilityRole="button" style={[styles.pill, styles.more]} onPress={() => setLimit(limit + 8)}>
                  <Text style={styles.label}>{uz ? 'Yana mahsulotlar' : 'Больше товаров'}</Text>
                </Pressable>
              )}
            </View>
          )}
          {screen === 'home' && !detail && !shop && (
            <View style={styles.homeBelow}>
              <Shops uz={uz} openShop={openShop} compact />
              <Action title={uz ? 'Barcha qandolatchilar' : 'Все продавцы'} onPress={() => { setCatalogMode('shops'); navigate('catalog'); }} />
              <Action title={uz ? 'BakeU yordamchisi' : 'Спросить помощника BakeU'} icon={Sparkles} onPress={() => navigate('assistant')} />
            </View>
          )}
          {shop && !detail && <ShopScreen key={shop.id} shop={shop} uz={uz} renderProduct={renderProduct}
            followed={data.following.includes(shop.id)} follow={toggleFollow} openChat={openChat} />}
          {detail && (
            <View style={styles.detail}>
              <Gallery key={detail.id} product={detail} large />
              <Action title={detail.seller} onPress={() => { const seller = shops.find(({ id }) => id === detail.shopId); if (seller) openShop(seller); }} />
              <Text style={styles.heading}>{detail.name}</Text>
              <Text style={styles.price}>{amount(detail.price, uz)}</Text>
              <Pressable accessibilityRole="button" style={styles.pill} onPress={() => add(detail.id)}>
                <ShoppingBag size={17} color={ink} /><Text style={styles.label}>{uz ? 'Savatga qo‘shish' : 'Добавить в корзину'}</Text>
              </Pressable>
            </View>
          )}
          {screen === 'cart' && !detail && !shop && <CartScreen uz={uz} summary={summary} add={add}
            clear={() => updateCart(() => ({}))} remove={(id) => updateCart((cart) => changeQuantity(cart, id, -cart[id]))}
            openProduct={openProduct} onCheckout={() => navigate('checkout')} onHome={() => navigate('home')} />}
          {screen === 'map' && !detail && !shop && <MapScreen uz={uz} position={data.position} savePosition={savePosition} openItem={(kind, item) => {
            if (kind === 'products') openProduct(products.find(({ id }) => id === item.id));
            else openShop(shops.find(({ id }) => id === item.id));
          }} />}
          {screen === 'assistant' && <Assistant uz={uz} history={data.chat}
            saveHistory={(item) => setData((current) => ({ ...current, chat: [...current.chat, item] }))}
            onMap={() => navigate('map')} onCatalog={(filter) => { setQuery(''); selectCategory(filter || 'Все'); setCatalogMode('products'); navigate('catalog'); }} />}
          {screen === 'profile' && <Profile uz={uz} orders={data.orders} openOrders={() => navigate('orders')} openFavorites={() => navigate('favorites')} openMessages={() => navigate('messages')} />}
          {screen === 'messages' && <Messages uz={uz} selected={conversation}
            onSelect={setConversation} messages={data.messages} saveDraft={saveDraft} />}
          {screen === 'checkout' && <Checkout uz={uz} count={summary.count} total={summary.total} submit={submitOrder} />}
          {screen === 'orders' && <Orders uz={uz} orders={data.orders} order={order} openOrder={setOrder} />}
        </ScrollView>
        <Snowfall />
        </BlurTargetView>
        <Music uz={uz} />
        <GlassNavigation tabs={tabs} active={shop ? 'catalog' : ['messages', 'orders'].includes(screen) ? 'profile' : screen} uz={uz} navigate={navigate} blurTarget={blurTarget} />
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Storefront /></SafeAreaProvider>;
}
