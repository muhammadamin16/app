import React, { useState } from 'react';
import { Image, ImageBackground, Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, Check, MapPin, MessageCircle, Minus, Plus, Search, Share2, ShoppingBag, Star, Trash2 } from 'lucide-react-native';
import { images, products, shops } from './catalog';
import { Action } from './LocalScreens';
import { ink, styles } from './styles';

function Money({ value, uz }) {
  return <Text style={styles.price}>{value.toLocaleString(uz ? 'uz-UZ' : 'ru-RU')} {uz ? 'so‘m' : 'сум'}</Text>;
}

function IconAction({ label, icon: Icon, onPress }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={paper.icon}><Icon size={18} color={ink} /></Pressable>;
}

export function CartScreen({ uz, summary, add, clear, remove, openProduct, onCheckout, onHome }) {
  const t = (ru, translation) => uz ? translation : ru;
  return (
    <View style={styles.detail}>
      <View style={paper.headingRow}>
        <Text style={styles.heading}>{t('Корзина', 'Savat')}</Text>
        {!!summary.count && <Pressable accessibilityRole="button" onPress={clear}><Text style={styles.label}>{t('Очистить', 'Tozalash')}</Text></Pressable>}
      </View>
      {!summary.count ? (
        <View style={[paper.panel, paper.empty]}>
          <ShoppingBag size={31} color="#a87247" />
          <Text style={styles.name}>{t('В корзине пока пусто', 'Savat hozircha bo‘sh')}</Text>
          <Text style={styles.muted}>{t('Добавьте любимую выпечку из каталога.', 'Katalogdan sevimli pishiriqlaringizni qo‘shing.')}</Text>
          <Action title={t('Перейти к покупкам', 'Xaridga o‘tish')} onPress={onHome} />
        </View>
      ) : (
        <>
          {summary.lines.map((item) => (
            <View key={item.id} style={[paper.panel, paper.cartRow]}>
              <Pressable accessibilityRole="button" accessibilityLabel={item.name} onPress={() => openProduct(item)}>
                <Image source={images[item.image]} resizeMode="contain" style={paper.thumbnail} />
              </Pressable>
              <View style={styles.fill}>
                <Pressable accessibilityRole="button" onPress={() => openProduct(item)}><Text style={styles.name}>{item.name}</Text></Pressable>
                <Text style={styles.muted}>{item.price.toLocaleString()} {t('сум / шт.', 'so‘m / dona')}</Text>
                <View style={paper.actions}>
                  <IconAction icon={Minus} label={t('Уменьшить количество', 'Kamaytirish')} onPress={() => add(item.id, -1)} />
                  <Text style={styles.label}>{item.quantity}</Text>
                  <IconAction icon={Plus} label={t('Увеличить количество', 'Ko‘paytirish')} onPress={() => add(item.id)} />
                </View>
              </View>
              <View style={paper.end}>
                <Money value={item.price * item.quantity} uz={uz} />
                <IconAction icon={Trash2} label={t('Удалить', 'O‘chirish') + ' ' + item.name} onPress={() => remove(item.id)} />
              </View>
            </View>
          ))}
          <View style={paper.panel}>
            <Text style={styles.name}>{t('Ваш заказ', 'Buyurtmangiz')}</Text>
            <Text style={styles.muted}>{t('Товаров:', 'Mahsulotlar:')} {summary.count}</Text>
            <View style={paper.headingRow}><Text style={styles.name}>{t('Итого', 'Jami')}</Text><Money value={summary.total} uz={uz} /></View>
            <Action title={t('Перейти к оформлению', 'Rasmiylashtirishga o‘tish')} onPress={onCheckout} />
            <Action title={t('Продолжить покупки', 'Xaridni davom ettirish')} onPress={onHome} />
          </View>
        </>
      )}
    </View>
  );
}

export function ShopScreen({ shop, uz, renderProduct, openChat, followed, follow }) {
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');
  const [shareState, setShareState] = useState('');
  const t = (ru, translation) => uz ? translation : ru;
  const catalog = products.filter(({ shopId }) => shopId === shop.id);
  const visible = catalog.filter(({ name }) => name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));

  async function share() {
    const url = 'https://bakeu-website-production.up.railway.app/#/seller?shop=' + encodeURIComponent(shop.id);
    try {
      if (Platform.OS === 'web') {
        if (navigator.share) await navigator.share({ title: shop.name, url });
        else { await navigator.clipboard.writeText(url); setShareState(t('Ссылка скопирована', 'Havola nusxalandi')); }
      } else await Share.share({ message: shop.name + ' ' + url, url });
    } catch (error) {
      if (error?.name !== 'AbortError') setShareState(t('Не удалось поделиться ссылкой', 'Havolani ulashib bo‘lmadi'));
    }
  }

  return (
    <View style={styles.detail}>
      <View style={paper.hero}>
        <ImageBackground source={require('../assets/shop-cover.webp')} resizeMode="cover" style={paper.cover} />
        <View style={paper.shopBody}>
          <Text style={[paper.avatar, { backgroundColor: shop.color }]}>{shop.initials}</Text>
          <Text style={styles.heading}>{shop.name}</Text>
          <View style={paper.actions}>
            {!!shop.rating && <><Star size={16} color="#aa6724" fill="#aa6724" /><Text style={styles.label}>{shop.rating} ({shop.reviewsCount})</Text></>}
            {!!shop.hours && <Text style={styles.muted}>{shop.hours}</Text>}
          </View>
          <View style={paper.actions}><MapPin size={16} color={ink} /><Text style={styles.muted}>{shop.address}</Text></View>
          <View style={paper.actions}>
            <Action title={t('Написать в чат', 'Chatga yozish')} icon={MessageCircle} onPress={() => openChat(shop)} />
            <Action title={followed ? t('Вы подписаны', 'Obuna bo‘lgansiz') : t('Подписаться', 'Obuna bo‘lish')} icon={followed ? Check : undefined} onPress={() => follow(shop.id)} />
            <IconAction icon={Share2} label={t('Поделиться магазином', 'Do‘konni ulashish')} onPress={share} />
          </View>
          {!!shareState && <Text accessibilityRole="alert" style={styles.muted}>{shareState}</Text>}
        </View>
      </View>
      <View style={paper.actions}>
        {[[0, 'Товары', 'Mahsulotlar'], [1, 'О магазине', 'Do‘kon haqida'], [2, 'Отзывы', 'Sharhlar'], [3, 'Контакты', 'Aloqa']].map(([index, ru, translation]) => (
          <Pressable key={index} accessibilityRole="button" accessibilityState={{ selected: tab === index }}
            style={[styles.pill, tab === index && styles.activeChip]} onPress={() => setTab(index)}><Text style={styles.label}>{t(ru, translation)}</Text></Pressable>
        ))}
      </View>
      {tab === 0 && <View style={styles.detail}>
        <Text style={styles.name}>{t('Витрина магазина', 'Do‘kon vitrinası')}</Text>
        <SearchField value={query} onChange={setQuery} label={t('Поиск по товарам магазина', 'Do‘kon mahsulotlarini qidirish')} />
        <Text style={styles.muted}>{visible.length} {t('товаров', 'ta mahsulot')}</Text>
        <View style={styles.grid}>{visible.map(renderProduct)}</View>
      </View>}
      {tab === 1 && <View style={paper.panel}><Text style={styles.name}>{t('О магазине', 'Do‘kon haqida')}</Text><Text style={styles.muted}>{shop.about}</Text></View>}
      {tab === 2 && <View style={paper.panel}>
        <Text style={styles.name}>{t('Отзывы', 'Sharhlar')}</Text>
        {!shop.reviews?.length && <Text style={styles.muted}>{t('Отзывов пока нет', 'Hozircha sharh yo‘q')}</Text>}
        {shop.reviews?.map(({ id, author, rating, text }) => <View key={id} style={paper.review}>
          <Text style={styles.label}>{author} · ★ {rating}</Text><Text style={styles.muted}>{text}</Text>
        </View>)}
      </View>}
      {tab === 3 && <View style={paper.panel}>
        <Text style={styles.name}>{t('Контакты', 'Aloqa')}</Text>
        <Text style={styles.muted}>{shop.address}{shop.hours && '\n' + shop.hours}</Text>
        <Action title={t('Написать в чат', 'Chatga yozish')} icon={MessageCircle} onPress={() => openChat(shop)} />
      </View>}
    </View>
  );
}

export function SearchField({ value, label, onChange }) {
  return (
    <View style={paper.search}><Search size={18} color="#9c7c68" />
      <TextInput style={styles.input} accessibilityLabel={label} placeholder={label} placeholderTextColor="#806e65" value={value} onChangeText={onChange} />
    </View>
  );
}

export function Messages({ uz, selected, onSelect, messages, saveDraft }) {
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const t = (ru, translation) => uz ? translation : ru;
  const match = query.trim().toLocaleLowerCase();
  const available = shops.filter(({ name }) => name.toLocaleLowerCase().includes(match));
  const conversations = available.filter(({ id }) => messages[id]?.length);
  const newShops = available.filter(({ id }) => !messages[id]?.length);

  function sendDraft() {
    const value = message.trim();
    if (!value || !selected) return;
    saveDraft(selected.id, value);
    setMessage('');
  }

  function row(shop) {
    const last = messages[shop.id]?.at(-1);
    return (
      <Pressable accessibilityRole="button" key={shop.id} style={paper.dialog} onPress={() => { setMessage(''); onSelect(shop); }}>
        <Text style={[styles.initials, { backgroundColor: shop.color }]}>{shop.initials}</Text>
        <View style={styles.fill}><Text style={styles.name}>{shop.name}</Text><Text style={styles.muted} numberOfLines={1}>{last?.text || t('Открыть диалог', 'Suhbatni ochish')}</Text></View>
      </Pressable>
    );
  }

  return (
    <View style={styles.detail}>
      <Text style={styles.heading}>{t('Сообщения', 'Xabarlar')}</Text>
      {selected ? (
        <View style={paper.panel}>
          <View style={paper.headingRow}>
            <IconAction label={t('К списку чатов', 'Chatlar ro‘yxatiga')} icon={ArrowLeft} onPress={() => { setMessage(''); onSelect(null); }} />
            <Text style={[styles.name, styles.fill]}>{selected.name}</Text>
          </View>
          <Text style={styles.muted}>{t('Черновики сохранены на устройстве. Отправка продавцу будет доступна после подключения сервера.', 'Qoralamalar qurilmada saqlanadi. Sotuvchiga yuborish server ulanganda ishlaydi.')}</Text>
          {(messages[selected.id] || []).map(({ text, id }) => <Text key={id} style={styles.chatQuestion}>{text}</Text>)}
          <TextInput accessibilityLabel={t('Написать сообщение', 'Xabar yozish')} style={styles.field} value={message} onChangeText={setMessage} multiline
            placeholder={t('Написать сообщение…', 'Xabar yozish…')} placeholderTextColor="#806e65" />
          <Action title={t('Сохранить черновик', 'Qoralamani saqlash')} onPress={sendDraft} />
        </View>
      ) : (
        <View style={paper.panel}>
          <SearchField value={query} onChange={setQuery} label={t('Найти диалог…', 'Suhbatni topish…')} />
          {conversations.map(row)}
          <Text style={styles.name}>{t('Написать магазину', 'Do‘konga yozish')}</Text>
          {newShops.map(row)}
          {!available.length && <Text style={styles.muted}>{t('Ничего не найдено', 'Hech narsa topilmadi')}</Text>}
        </View>
      )}
    </View>
  );
}

const paper = StyleSheet.create({
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  panel: { padding: 14, borderRadius: 19, backgroundColor: '#fffaf4', borderWidth: 1, borderColor: '#fff', gap: 11 },
  empty: { alignItems: 'center', paddingVertical: 27 },
  cartRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, flexWrap: 'wrap' },
  thumbnail: { width: 60, height: 60, borderRadius: 12, backgroundColor: '#f1e8dc' },
  end: { alignItems: 'flex-end', gap: 6 },
  actions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  icon: { minWidth: 34, minHeight: 35, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5e8db', borderRadius: 11 },
  hero: { borderWidth: 1, borderColor: '#fff', borderRadius: 20, backgroundColor: '#fffaf4', overflow: 'hidden' },
  cover: { height: 155, width: '100%' },
  shopBody: { padding: 14, gap: 8 },
  avatar: { marginTop: -33, width: 49, borderWidth: 2, borderColor: '#fff', paddingVertical: 10, textAlign: 'center', borderRadius: 15, color: ink, fontWeight: '800' },
  review: { backgroundColor: '#f7eddf', padding: 11, borderRadius: 13, gap: 4 },
  search: { minHeight: 46, paddingHorizontal: 12, borderRadius: 14, backgroundColor: '#faf5ee', borderWidth: 1, borderColor: '#eaded0', alignItems: 'center', flexDirection: 'row', gap: 8 },
  dialog: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingHorizontal: 8, borderRadius: 11, backgroundColor: '#faf3eb' },
});
