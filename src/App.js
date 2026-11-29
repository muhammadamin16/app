import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, BackHandler, Linking, Pressable, StatusBar, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { siteOrigin, siteUrl } from './site';

const source = { uri: siteUrl };

function Storefront() {
  const webView = useRef(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack.current || !webView.current) return false;
      webView.current.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  function allowNavigation({ url }) {
    if (url === 'about:blank') return true;

    let destination;
    try {
      destination = new URL(url);
    } catch {
      return false;
    }
    if (destination.origin === siteOrigin) return true;
    if (['https:', 'tel:', 'mailto:', 'sms:', 'tg:', 'geo:'].includes(destination.protocol)) {
      Linking.openURL(url).catch(() => {});
    }
    return false;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      {failed ? (
        <View style={styles.message}>
          <Text style={styles.title}>Не удалось открыть BakeU</Text>
          <Text style={styles.body}>Проверьте подключение к интернету.</Text>
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => setFailed(false)}>
            <Text style={styles.buttonText}>Повторить</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          ref={webView}
          style={styles.webview}
          source={source}
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={allowNavigation}
          onOpenWindow={({ nativeEvent }) => {
            if (allowNavigation({ url: nativeEvent.targetUrl })) {
              webView.current?.injectJavaScript(
                'window.location.assign(' + JSON.stringify(nativeEvent.targetUrl) + '); true;'
              );
            }
          }}
          onNavigationStateChange={(state) => { canGoBack.current = state.canGoBack; }}
          onError={() => { canGoBack.current = false; setFailed(true); }}
          onHttpError={({ nativeEvent }) => {
            if (nativeEvent.url === siteUrl) {
              canGoBack.current = false;
              setFailed(true);
            }
          }}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}><ActivityIndicator color="#a44425" /></View>
          )}
          geolocationEnabled
          allowsInlineMediaPlayback
          textZoom={100}
          bounces={false}
          overScrollMode="never"
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Storefront /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f7f3ed' },
  webview: { flex: 1, backgroundColor: '#f7f3ed' },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f3ed' },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 22, fontWeight: '700', color: '#30221b', textAlign: 'center' },
  body: { color: '#705c51', textAlign: 'center' },
  button: { backgroundColor: '#a44425', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
