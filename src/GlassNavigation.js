import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { ink } from './styles';

const pad = 6;
const clamp = (index, count) => Math.min(Math.max(0, index), count - 1);

export default function GlassNavigation({ tabs, active, uz, navigate, blurTarget }) {
  const [width, setWidth] = useState(0);
  const [preview, setPreview] = useState(null);
  const offset = useRef(new Animated.Value(0)).current;
  const stretch = useRef(new Animated.Value(1)).current;
  const start = useRef(0);
  const step = (width - pad * 2) / tabs.length;
  const activeIndex = tabs.findIndex(([id]) => id === active);
  const selected = preview ?? activeIndex;
  useEffect(() => {
    if (selected < 0 || step <= 0) return;
    Animated.spring(offset, { toValue: selected * step, useNativeDriver: true, stiffness: 235, damping: 25, mass: 0.8 }).start();
  }, [offset, selected, step]);

  const gestures = useMemo(() => {
    function resetStretch() {
      Animated.spring(stretch, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 8 }).start();
    }

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => step > 0 && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy),
      onPanResponderGrant: (event, { dx }) => {
        start.current = Math.floor((event.nativeEvent.locationX - pad - dx) / step);
        if (activeIndex >= 0) start.current = activeIndex;
        Animated.spring(stretch, { toValue: 1.12, useNativeDriver: true }).start();
      },
      onPanResponderMove: (_, { dx }) => setPreview(clamp(start.current + Math.round(dx / step), tabs.length)),
      onPanResponderRelease: (_, { dx }) => {
        const index = clamp(start.current + Math.round(dx / step), tabs.length);
        setPreview(null);
        resetStretch();
        navigate(tabs[index][0]);
      },
      onPanResponderTerminate: () => { setPreview(null); resetStretch(); },
    });
  }, [activeIndex, navigate, step, stretch, tabs]);

  return (
    <View pointerEvents="box-none" style={glass.shell}>
      <View style={glass.tray} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} {...gestures.panHandlers}>
        <View pointerEvents="none" style={glass.clip}>
          <BlurView blurTarget={blurTarget} blurMethod="dimezisBlurViewSdk31Plus" intensity={46} tint="light" style={StyleSheet.absoluteFillObject} />
          <LinearGradient colors={['#fffaf7dd', '#f8e3e6cb']} style={StyleSheet.absoluteFillObject} />
          <LinearGradient colors={['#ffffff', '#fffdf700']} style={glass.reflection} />
        </View>
        {step > 0 && (
          <Animated.View pointerEvents="none" style={[glass.indicator, { width: step - 2, opacity: selected < 0 ? 0 : 1, transform: [{ translateX: offset }, { scaleX: stretch }] }]}>
            <LinearGradient colors={['#fff7e1', '#ffc575df']} start={{ x: 0.25, y: 0 }} end={{ x: 0.82, y: 1 }} style={glass.lens}>
              <LinearGradient colors={['#ffffffec', '#ffffff00']} style={glass.highlight} />
            </LinearGradient>
          </Animated.View>
        )}
        {tabs.map(([id, ru, translation, Icon], index) => (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: active === id }} style={glass.tab} onPress={() => navigate(id)}>
            <Icon size={20} color={selected === index ? '#a66716' : ink} strokeWidth={1.8} />
            <Text numberOfLines={1} style={[glass.label, selected === index && glass.selected]}>{uz ? translation : ru}</Text>
          </Pressable>
        ))}
      </View>
      <View pointerEvents="none" style={glass.mascot}>
        <Image source={require('../assets/winter-bear.png')} resizeMode="contain" style={glass.art} />
      </View>
    </View>
  );
}

const glass = StyleSheet.create({
  shell: { position: 'absolute', left: '3%', right: '6.1%', bottom: 15 },
  tray: { position: 'relative', minHeight: 64, paddingHorizontal: pad, flexDirection: 'row', alignItems: 'center', borderRadius: 40, elevation: 6, shadowColor: '#694554', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 7 } },
  clip: { ...StyleSheet.absoluteFillObject, borderRadius: 40, overflow: 'hidden', borderWidth: 1, borderColor: '#fff' },
  reflection: { position: 'absolute', left: 12, right: 12, top: 0, height: 12, borderRadius: 20 },
  indicator: { position: 'absolute', top: 5, bottom: 5, left: pad + 1, borderRadius: 40, borderWidth: 1, borderColor: '#fff', overflow: 'hidden' },
  lens: { flex: 1 },
  highlight: { position: 'absolute', top: 3, left: '13%', right: '13%', height: '30%', borderRadius: 20 },
  tab: { flex: 1, minWidth: 0, height: 54, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { color: ink, fontSize: 9, fontWeight: '700', maxWidth: '100%' },
  selected: { color: '#8d501a', fontWeight: '800' },
  mascot: { position: 'absolute', right: -5, top: -48, width: 56, height: 66 },
  art: { width: '100%', height: '100%' },
});
