import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { ink } from './styles';
import { glassPosition } from './glassMotion.mjs';

const pad = 6;
const spring = { useNativeDriver: true, stiffness: 205, damping: 20, mass: 0.85 };

export default function GlassNavigation({ tabs, active, uz, navigate, blurTarget }) {
  const [width, setWidth] = useState(0);
  const [preview, setPreview] = useState(null);
  const offset = useRef(new Animated.Value(0)).current;
  const stretch = useRef(new Animated.Value(1)).current;
  const tray = useRef(null);
  const left = useRef(0);
  const gestureBase = useRef(0);
  const dragging = useRef(false);
  const scaleY = useRef(new Animated.Value(1)).current;
  const step = (width - pad * 2) / tabs.length;
  const activeIndex = tabs.findIndex(([id]) => id === active);
  const selected = preview ?? activeIndex;
  useEffect(() => {
    if (dragging.current || selected < 0 || step <= 0) return;
    Animated.spring(offset, { ...spring, toValue: selected * step }).start();
  }, [offset, selected, step]);

  function measure() {
    tray.current?.measureInWindow((x) => { left.current = x; });
  }

  const gestures = useMemo(() => {
    function move(dx) {
      const position = glassPosition(gestureBase.current + dx, step, tabs.length);
      offset.setValue(position.offset);
      stretch.setValue(position.scale);
      setPreview(position.index);
      return position.index;
    }

    function finish(index) {
      dragging.current = false;
      setPreview(null);
      Animated.parallel([
        Animated.spring(offset, { ...spring, toValue: Math.max(0, index) * step }),
        Animated.spring(stretch, { ...spring, toValue: 1 }),
        Animated.spring(scaleY, { ...spring, toValue: 1 }),
      ]).start();
    }

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => step > 0 && Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy),
      onPanResponderGrant: (_, gesture) => {
        dragging.current = true;
        gestureBase.current = gesture.x0 - left.current - pad - step / 2;
        offset.stopAnimation();
        Animated.spring(scaleY, { ...spring, toValue: 0.91 }).start();
        move(gesture.dx);
      },
      onPanResponderMove: (_, { dx }) => move(dx),
      onPanResponderRelease: (_, { dx, dy }) => {
        if (Math.abs(dy) > 60) { finish(activeIndex); return; }
        const { index } = glassPosition(gestureBase.current + dx, step, tabs.length);
        finish(index);
        navigate(tabs[index][0]);
      },
      onPanResponderTerminate: () => finish(activeIndex),
    });
  }, [activeIndex, navigate, offset, scaleY, step, stretch, tabs]);

  function tap(id) {
    Animated.sequence([
      Animated.spring(stretch, { ...spring, toValue: 1.15 }),
      Animated.spring(stretch, { ...spring, toValue: 1 }),
    ]).start();
    navigate(id);
  }

  return (
    <View pointerEvents="box-none" style={glass.shell}>
      <View ref={tray} style={glass.tray} onTouchStart={measure} onLayout={({ nativeEvent }) => { setWidth(nativeEvent.layout.width); measure(); }} {...gestures.panHandlers}>
        <View pointerEvents="none" style={glass.clip}>
          <BlurView blurTarget={blurTarget} blurMethod="dimezisBlurViewSdk31Plus" intensity={46} tint="light" style={StyleSheet.absoluteFillObject} />
          <LinearGradient colors={['#fffaf7bb', '#f8e3e6b8']} style={StyleSheet.absoluteFillObject} />
          <LinearGradient colors={['#ffffff', '#fffdf700']} style={glass.reflection} />
        </View>
        {step > 0 && (
          <Animated.View pointerEvents="none" style={[glass.indicator, { width: step - 2, opacity: selected < 0 ? 0 : 1, transform: [{ translateX: offset }, { scaleX: stretch }, { scaleY }] }]}>
            <LinearGradient colors={['#fff7e1', '#ffc575df']} start={{ x: 0.25, y: 0 }} end={{ x: 0.82, y: 1 }} style={glass.lens}>
              <LinearGradient colors={['#ffffffec', '#ffffff00']} style={glass.highlight} />
            </LinearGradient>
          </Animated.View>
        )}
        {tabs.map(([id, ru, translation, Icon], index) => (
          <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: active === id }} style={glass.tab} onPress={() => tap(id)}>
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
  shell: { position: 'absolute', left: '3%', right: '6.1%', bottom: 5 },
  tray: { position: 'relative', minHeight: 64, touchAction: 'none', paddingHorizontal: pad, flexDirection: 'row', alignItems: 'center', borderRadius: 40, elevation: 6, shadowColor: '#694554', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 7 } },
  clip: { ...StyleSheet.absoluteFillObject, borderRadius: 40, overflow: 'hidden', borderWidth: 1, borderColor: '#fff' },
  reflection: { position: 'absolute', left: 12, right: 12, top: 0, height: 12, borderRadius: 20 },
  indicator: { position: 'absolute', top: 5, bottom: 5, left: pad + 1, borderRadius: 40, borderWidth: 1, borderColor: '#fff', overflow: 'hidden' },
  lens: { flex: 1 },
  highlight: { position: 'absolute', top: 3, left: '13%', right: '13%', height: '30%', borderRadius: 20 },
  tab: { flex: 1, minWidth: 0, height: 54, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { color: ink, fontSize: 9, fontWeight: '700', maxWidth: '100%' },
  selected: { color: '#8d501a', fontWeight: '800' },
  mascot: { position: 'absolute', right: -7, top: -54, width: 64, height: 78, justifyContent: 'flex-end' },
  art: { width: 64, height: 59 },
});
