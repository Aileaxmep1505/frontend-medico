// components/layout/AppFooter.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

const FONT_FAMILY =
  '"Söhne", "Circular Std", "Poppins", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

type Props = {
  onMenuPress?: () => void;
  onHomePress?: () => void;
};

const AppFooter: React.FC<Props> = ({ onMenuPress, onHomePress }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { paddingBottom: (insets.bottom || 8) + 2 },
      ]}
    >
      <BlurView
        intensity={45}
        tint="light"
        style={styles.blurContainer}
        pointerEvents="auto"
      >
        <View style={styles.row}>
          {/* Home */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onHomePress}
            activeOpacity={0.8}
          >
            <View style={styles.iconBubble}>
              <Ionicons name="home-outline" size={20} color="#0f172a" />
            </View>
            <Text style={styles.iconLabel}>Inicio</Text>
          </TouchableOpacity>

          {/* Marca central */}
          <View style={styles.brandCenter}>
            <Text style={styles.brandText}>MiDoctor Online</Text>
          </View>

          {/* Menú (BottomSheet) */}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onMenuPress}
            activeOpacity={0.8}
          >
            <View style={styles.iconBubble}>
              <Ionicons name="grid-outline" size={20} color="#0f172a" />
            </View>
            <Text style={styles.iconLabel}>Menú</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  blurContainer: {
    // pastilla flotante tipo iOS
    width: '92%',
    maxWidth: 520,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: Platform.OS === 'ios' ? 0.6 : 0.8,
    borderColor: 'rgba(148,163,184,0.35)',
    backgroundColor: 'rgba(255,255,255,0.88)',
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    justifyContent: 'space-between',
    minHeight: 52,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconBubble: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.04)', // círculo sutil bajo el icono
  },
  iconLabel: {
    marginTop: 2,
    fontSize: 10,
    color: '#4b5563',
    fontFamily: FONT_FAMILY,
  },
  brandCenter: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(236,72,153,0.06)',
  },
  brandText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
    fontFamily: FONT_FAMILY,
  },
});

export default AppFooter;
