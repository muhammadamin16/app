import React, { useState } from 'react';
import { Image, Pressable, View, StyleSheet } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { images } from './catalog';
import { ink } from './styles';

export default function Gallery({ product, onOpen, children, large }) {
  const [page, setPage] = useState(0);
  const photos = product.gallery;
  function move(delta) {
    setPage((current) => (current + delta + photos.length) % photos.length);
  }
  const image = <Image source={images[photos[page]]} resizeMode="contain" style={styles.image} accessibilityLabel={product.name} />;
  return (
    <View style={[styles.frame, large && styles.large]}>
      {onOpen ? <Pressable accessibilityRole="button" accessibilityLabel={product.name} onPress={onOpen} style={styles.fill}>{image}</Pressable> : image}
      {photos.length > 1 && (
        <>
          <Pressable accessibilityRole="button" accessibilityLabel="Предыдущее фото" style={[styles.control, styles.left]} onPress={() => move(-1)}><ChevronLeft size={18} color={ink} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Следующее фото" style={[styles.control, styles.right]} onPress={() => move(1)}><ChevronRight size={18} color={ink} /></Pressable>
          <View style={styles.dots} pointerEvents="none">{photos.map((photo, index) => <View key={photo} style={[styles.dot, index === page && styles.active]} />)}</View>
        </>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { aspectRatio: 1, backgroundColor: '#f1e8dc', position: 'relative', overflow: 'hidden' },
  large: { borderRadius: 20, aspectRatio: 1.15 },
  fill: { flex: 1 },
  image: { width: '100%', height: '100%' },
  control: { position: 'absolute', top: '43%', height: 34, width: 34, backgroundColor: '#fffaf5e8', borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  left: { left: 5 },
  right: { right: 5 },
  dots: { position: 'absolute', alignSelf: 'center', bottom: 7, flexDirection: 'row', gap: 4, backgroundColor: '#33221777', borderRadius: 10, padding: 5 },
  dot: { backgroundColor: '#ffffff80', width: 5, height: 5, borderRadius: 3 },
  active: { backgroundColor: '#fff' },
});
