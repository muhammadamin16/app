import { Cake, Cookie, Grid2X2, Leaf, Sandwich, Wheat } from 'lucide-react-native';

export const slides = [
  {
    title: ['Свежий хлеб каждый день', 'Har kuni yangi non'],
    description: ['Тепло домашней выпечки в каждом кусочке', 'Har bir bo‘lakda uy nonining harorati'],
    action: ['Смотреть хлеб', 'Nonlarni ko‘rish'],
    category: 'Хлеб',
    image: require('../assets/bread.webp'),
  },
  {
    title: ['Выпечка с любовью', 'Mehr bilan pishirilgan'],
    description: ['Круассаны, булочки и любимые угощения', 'Kruassanlar, bulochkalar va sevimli pishiriqlar'],
    action: ['Смотреть выпечку', 'Pishiriqlarni ko‘rish'],
    category: 'Все',
    image: require('../assets/bakery.webp'),
  },
  {
    title: ['Торты для особенных моментов', 'Maxsus lahzalar uchun tortlar'],
    description: ['Нежные десерты для самых тёплых встреч', 'Eng samimiy uchrashuvlar uchun nozik desertlar'],
    action: ['Смотреть торты', 'Tortlarni ko‘rish'],
    category: 'Торты',
    image: require('../assets/cakes.webp'),
  },
];

export const categories = [
  ['Все', 'Barchasi', Grid2X2],
  ['Торты', 'Tortlar', Cake],
  ['Салаты', 'Salatlar', Leaf],
  ['Печенье', 'Pechenye', Cookie],
  ['Хлеб', 'Non', Wheat],
  ['Самса', 'Somsa', Sandwich],
];
