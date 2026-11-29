import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Disc3 } from 'lucide-react-native';
import { ink } from './styles';

const track = require('../assets/leberch-christmas-440431.mp3');
const flakes = [
  [6, 12], [13, 17], [20, 10], [31, 16], [39, 12], [47, 18],
  [56, 10], [63, 15], [71, 12], [78, 18], [86, 11], [94, 15],
];

export function Snowfall() {
  const { height } = useWindowDimensions();
  const [reduced, setReduced] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduced(value); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { active = false; subscription.remove(); };
  }, []);
  useEffect(() => {
    if (reduced) return;
    const motion = Animated.loop(Animated.timing(progress, { toValue: 1, duration: 21000, useNativeDriver: true, isInteraction: false }));
    motion.start();
    return () => motion.stop();
  }, [progress, reduced]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject} accessible={false} accessibilityElementsHidden>
      {flakes.map(([left, size], index) => (
        <Animated.Text key={left} style={[effect.flake, {
          left: left + '%', fontSize: size, color: index % 3 ? '#92b7cc80' : '#b2bfc770',
          transform: [{ translateY: progress.interpolate({
            inputRange: [0, 1], outputRange: [-30, height + 35],
          }) }],
          top: (index * 17 % 100) * height / 100 - height * 0.48,
        }]}>❄</Animated.Text>
      ))}
    </View>
  );
}

export function Music({ uz }) {
  const player = useAudioPlayer(track);
  const status = useAudioPlayerStatus(player);
  useEffect(() => {
    player.loop = true;
    player.volume = 0.25;
  }, [player]);

  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: status.playing }}
      accessibilityLabel={status.playing ? (uz ? 'Musiqani o‘chirish' : 'Выключить музыку') : (uz ? 'Musiqani yoqish' : 'Включить музыку')}
      onPress={() => status.playing ? player.pause() : player.play()}
      style={[effect.music, status.playing && effect.playing]}>
      <Disc3 color={ink} size={27} />
    </Pressable>
  );
}

const effect = StyleSheet.create({
  flake: { position: 'absolute' },
  music: { position: 'absolute', bottom: 107, right: 19, width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 28, borderColor: '#fff', borderWidth: 2, backgroundColor: '#fffcf6ef', elevation: 3, shadowColor: '#432015', shadowOpacity: 0.13, shadowRadius: 11, shadowOffset: { width: 0, height: 4 } },
  playing: { backgroundColor: '#ffe6b5' },
});
