// components/layout/AppHeader.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FONT_FAMILY =
  '"Söhne", "Circular Std", "Poppins", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

type Props = {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
};

const AppHeader: React.FC<Props> = ({
  title = 'MiDoctor Online',
  subtitle,
  showBack = false,
  onBackPress,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: insets.top || 8, // pegadito al notch pero sin dejar hueco gigante
        },
      ]}
    >
      <BlurView intensity={40} tint="light" style={styles.glass}>
        <View style={styles.row}>
          {showBack ? (
            <TouchableOpacity
              onPress={onBackPress}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.backButton}
              activeOpacity={0.9}
            >
              <Ionicons name="chevron-back" size={20} color="#0f172a" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}

          <View style={styles.textWrapper}>
            <Text style={styles.brand}>MiDoctor Online</Text>
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle ? (
              <Text numberOfLines={2} style={styles.subtitle}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          {/* espacio simétrico al botón de back */}
          <View style={{ width: 24 }} />
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: '#fdf2f8', // mismo fondo rosa suave
  },
  glass: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: Platform.OS === 'ios' ? 0.5 : 0,
    borderColor: 'rgba(148,163,184,0.25)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  backButton: {
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrapper: {
    flex: 1,
    paddingHorizontal: 6,
  },
  brand: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ec4899',
    marginBottom: 1,
    fontFamily: FONT_FAMILY,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    fontFamily: FONT_FAMILY,
  },
  subtitle: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
    lineHeight: 16,
    fontFamily: FONT_FAMILY,
  },
});

export default AppHeader;
