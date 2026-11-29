import React, { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { ArrowUpRight, MapPin, ShoppingBag, Sparkles } from 'lucide-react-native';
import { images, products, shops } from './catalog';
import { ink, styles } from './styles';

export function Action({ title, onPress, icon: Icon }) {
  return (
    <Pressable accessibilityRole="button" style={styles.pill} onPress={onPress}>
      {Icon && <Icon size={17} color={ink} />}
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

export function Shops({ list = shops, uz, openShop, compact, hideTitle }) {
  return (
    <View style={styles.detail}>
      {!hideTitle && <Text style={styles.heading}>{uz ? 'Qandolatchilar' : 'Знакомьтесь, кондитеры'}</Text>}
      <View style={styles.grid}>
        {list.slice(0, compact ? 4 : list.length).map((shop) => {
          const main = products.find((product) => product.shopId === shop.id);
          return (
            <Pressable accessibilityRole="button" key={shop.id} style={styles.card} onPress={() => openShop(shop)}>
              {main && <Image source={images[main.image]} resizeMode="contain" style={styles.productImage} />}
              <View style={styles.shopRow}>
                <Text style={[styles.initials, { backgroundColor: shop.color }]}>{shop.initials}</Text>
                <Text numberOfLines={2} style={[styles.label, styles.fill]}>{shop.name}</Text>
              </View>
              <Text style={styles.muted}>{shop.rating ? '★ ' + shop.rating : (uz ? 'Yangi do‘kon' : 'Новый магазин')}</Text>
              <View style={styles.pill}><Text style={styles.label}>{uz ? 'Do‘konni ochish' : 'Открыть магазин'}</Text><ArrowUpRight size={15} color={ink} /></View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Assistant({ uz, history, saveHistory, onMap, onCatalog }) {
  const [message, setMessage] = useState('');
  function ask(value) {
    const query = value.trim();
    if (!query) return;
    const text = query.toLocaleLowerCase();
    const allergen = /орех|аллерг|глютен|состав|yong|allerg|glyuten|tarkib/.test(text);
    const nearby = /рядом|близко|yaqin|hudud|карта|xarita/.test(text);
    const category = [
      [/торт|tort|праздник|bayram/, 'Торты'],
      [/самс|сомс|somsa|samsa/, 'Самса'],
      [/печень|pechen/, 'Печенье'],
      [/хлеб|\bnon\b/, 'Хлеб'],
    ].find(([pattern]) => pattern.test(text))?.[1];
    saveHistory({ query, allergen, nearby, category });
    setMessage('');
  }
  return (
    <View style={styles.detail}>
      <Text style={styles.heading}>{uz ? 'BakeU yordamchisi' : 'Помощник BakeU'}</Text>
      <Text style={styles.muted}>{uz ? 'Nima izlayotganingizni yozing' : 'Расскажите, чего хочется сегодня'}</Text>
      {!history.length && [
        ['Как выбрать торт на праздник?', 'Bayramga tort qanday tanlanadi?'],
        ['Где посмотреть самсу?', 'Somsani qayerdan topsam bo‘ladi?'],
        ['Есть ли торт без орехов?', 'Yong‘oqsiz tort bormi?'],
        ['Что вкусного рядом со мной?', 'Yaqinimda nima bor?'],
      ].map(([ru, translation]) => <Action key={ru} title={uz ? translation : ru} onPress={() => ask(uz ? translation : ru)} icon={Sparkles} />)}
      {history.map((item, index) => (
        <View key={index} style={styles.detail}>
          <Text style={styles.chatQuestion}>{item.query}</Text>
          <Text style={styles.chatAnswer}>{item.allergen
            ? (uz ? 'Allergiya bo‘lsa, mahsulot tarkibini sotuvchidan aniqlashtiring.' : 'При аллергии уточните у продавца состав и возможный контакт с аллергенами.')
            : item.nearby
              ? (uz ? 'Yaqin mahsulotlar va ustalarni BakeU xaritasidan topasiz.' : 'Откройте карту BakeU, чтобы посмотреть мастеров и товары в вашем районе.')
              : (uz ? 'BakeU katalogida mahsulotlar va narxlarni ko‘ring.' : 'Посмотрите варианты в каталоге BakeU. Цену и сроки лучше уточнить в карточке товара.')}</Text>
          {item.nearby ? <Action title={uz ? 'Xaritani ochish' : 'Открыть карту'} onPress={onMap} icon={MapPin} />
            : !item.allergen && <Action title={uz ? 'Katalogni ochish' : 'Открыть каталог'} onPress={() => onCatalog(item.category)} icon={ShoppingBag} />}
        </View>
      ))}
      <TextInput accessibilityLabel={uz ? 'Xabar' : 'Сообщение'} style={styles.field} placeholder={uz ? 'Nima izlayapsiz?' : 'Напишите, что ищете…'} value={message} onChangeText={setMessage} onSubmitEditing={() => ask(message)} />
      <Action title={uz ? 'Yuborish' : 'Отправить'} onPress={() => ask(message)} />
    </View>
  );
}

export function Checkout({ uz, count, total, submit }) {
  const [fields, setFields] = useState({ name: '', phone: '', address: '' });
  const [pickup, setPickup] = useState(false);
  const [error, setError] = useState(false);
  function confirm() {
    if (!count || !fields.name.trim() || !/^\+998\d{9}$/.test(fields.phone.replace(/[ ()-]/g, '')) || (!pickup && !fields.address.trim())) {
      setError(true);
      return;
    }
    submit({ pickup });
  }
  return (
    <View style={styles.detail}>
      <Text style={styles.heading}>{uz ? 'Rasmiylashtirish' : 'Оформление заказа'}</Text>
      <Text style={styles.muted}>{uz ? 'Sinov buyurtmasi. Sotuvchiga yuborilmaydi.' : 'Демо-заказ сохранится на устройстве. Продавец его не получит.'}</Text>
      <Action title={pickup ? (uz ? 'Olib ketish ✓' : 'Самовывоз ✓') : (uz ? 'Yetkazish ✓' : 'Доставка ✓')} onPress={() => setPickup(!pickup)} />
      {[['name', 'Имя', 'Ism'], ['phone', 'Телефон +998', 'Telefon +998'], ...(pickup ? [] : [['address', 'Адрес доставки', 'Yetkazish manzili']])].map(([key, ru, translation]) => (
        <TextInput key={key} style={styles.field} accessibilityLabel={uz ? translation : ru} placeholder={uz ? translation : ru}
          keyboardType={key === 'phone' ? 'phone-pad' : 'default'} value={fields[key]} onChangeText={(value) => setFields({ ...fields, [key]: value })} />
      ))}
      {error && <Text accessibilityRole="alert" style={styles.price}>{uz ? 'Ism, +998 raqami va manzilni tekshiring.' : 'Проверьте имя, телефон +998 и адрес доставки.'}</Text>}
      <Text style={styles.price}>{total.toLocaleString()} {uz ? 'so‘m' : 'сум'}</Text>
      <Action title={uz ? 'Sinov buyurtmasini saqlash' : 'Сохранить демо-заказ'} onPress={confirm} />
    </View>
  );
}

export function Profile({ uz, orders, openOrders, openFavorites, openMessages }) {
  const [register, setRegister] = useState(false);
  const [seller, setSeller] = useState(false);
  const [phone, setPhone] = useState('');
  const [notice, setNotice] = useState('');
  const t = (ru, translation) => uz ? translation : ru;

  function requestCode() {
    setNotice(phone.length === 9
      ? t('Вход через Telegram станет доступен после подключения сервера.', 'Telegram orqali kirish server ulanganda ishlaydi.')
      : t('Введите 9 цифр после +998.', '+998 dan keyin 9 ta raqam kiriting.'));
  }

  return (
    <View style={styles.detail}>
      <View style={styles.accountPanel}>
        <Image source={require('../assets/header-logo.png')} resizeMode="contain" style={styles.accountLogo} />
        <Text style={styles.heading}>{register ? t('Создать аккаунт', 'Akkaunt ochish') : t('С возвращением', 'Xush kelibsiz')}</Text>
        <Text style={styles.muted}>{t('Введите номер телефона для входа через Telegram.', 'Telegram orqali kirish uchun telefon raqamingizni yozing.')}</Text>
        {register && <>
          <View style={styles.catalogTabs}>
            <Action title={seller ? t('Покупатель', 'Xaridor') : t('Покупатель ✓', 'Xaridor ✓')} onPress={() => setSeller(false)} />
            <Action title={seller ? t('Продавец ✓', 'Sotuvchi ✓') : t('Продавец', 'Sotuvchi')} onPress={() => setSeller(true)} />
          </View>
          <TextInput key="name" style={styles.field} placeholder={t('Ваше имя', 'Ismingiz')} />
          {seller && <TextInput key="shop" style={styles.field} placeholder={t('Название магазина', 'Do‘kon nomi')} />}
        </>}
        <Text style={styles.label}>{t('Телефон', 'Telefon')}</Text>
        <View style={styles.phoneField}>
          <Text style={styles.label}>+998</Text>
          <TextInput accessibilityLabel={t('Телефон', 'Telefon')} style={styles.input}
            keyboardType="phone-pad" autoComplete="tel-national" value={phone} placeholder="90 123 45 67"
            onChangeText={(value) => { setPhone(value.replace(/[^0-9]/g, '').slice(0, 9)); setNotice(''); }} />
        </View>
        <Action title={t('Отправить код', 'Kodni yuborish')} icon={ArrowUpRight} onPress={requestCode} />
        {!!notice && <Text accessibilityRole="alert" style={styles.muted}>{notice}</Text>}
        <Action title={register ? t('Уже есть аккаунт? Войти', 'Akkauntingiz bormi? Kirish') : t('Зарегистрироваться', 'Ro‘yxatdan o‘tish')}
          onPress={() => { setRegister(!register); setNotice(''); }} />
      </View>
      <Action title={t('Сообщения', 'Xabarlar')} onPress={openMessages} />
      <Action title={t('Избранное', 'Sevimlilar')} onPress={openFavorites} />
      <Action title={(uz ? 'Buyurtmalar' : 'Мои заказы') + ' (' + orders.length + ')'} onPress={openOrders} />
    </View>
  );
}

export function Orders({ uz, orders, openOrder, order }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.heading}>{uz ? 'Mening buyurtmalarim' : 'Мои заказы'}</Text>
      {!orders.length && <Text style={styles.muted}>{uz ? 'Buyurtmalar yo‘q.' : 'Заказов пока нет.'}</Text>}
      {order ? (
        <View style={styles.detail}>
          <Text style={styles.name}>{uz ? 'Sinov buyurtmasi' : 'Демо-заказ'}</Text>
          {order.lines.map(({ id, name, quantity }) => <Text style={styles.muted} key={id}>{name} × {quantity}</Text>)}
          <Text style={styles.price}>{order.total.toLocaleString()} {uz ? 'so‘m' : 'сум'}</Text>
        </View>
      ) : orders.map((item) => (
        <Action key={item.id} title={new Date(item.id).toLocaleString() + ' · ' + item.total.toLocaleString()} onPress={() => openOrder(item)} />
      ))}
    </View>
  );
}
