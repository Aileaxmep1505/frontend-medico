// components/ui/BottomSheetMenu.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Platform,
  PanResponder,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

const FONT_FAMILY =
  '"Söhne", "Circular Std", "Poppins", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

type MenuOption = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description?: string;
  onPress: () => void;
  image?: string;
};

type BottomSheetMenuProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  options: MenuOption[];
};

const BottomSheetMenu: React.FC<BottomSheetMenuProps> = ({
  visible,
  onClose,
  title = 'MiDoctor Online',
  subtitle = 'Accede rápido a tus funciones principales.',
  options,
}) => {
  const translateY = useRef(new Animated.Value(400)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 400,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, translateY]);

  const closeAnimated = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 400,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  // ⚠️ PanResponder SOLO en el handle superior
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gesture) => gesture.dy > 6, // solo si arrastra hacia abajo
      onPanResponderMove: (_evt, gesture) => {
        if (gesture.dy > 0) {
          translateY.setValue(gesture.dy);
        }
      },
      onPanResponderRelease: (_evt, gesture) => {
        if (gesture.dy > 80) {
          closeAnimated();
        } else {
          Animated.timing(translateY, {
            toValue: 0,
            duration: 160,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!visible) return null;

  const quickOptions = options.slice(0, 4);
  const gridOptions = options.slice(0, 5);

  const fallbackImages: string[] = [
    'https://images.pexels.com/photos/5938359/pexels-photo-5938359.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/5407210/pexels-photo-5407210.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/7659579/pexels-photo-7659579.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/7089391/pexels-photo-7089391.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3844581/pexels-photo-3844581.jpeg?auto=compress&cs=tinysrgb&w=800',
  ];

  const getOption = (index: number): MenuOption | null => {
    if (index >= gridOptions.length) return null;
    return gridOptions[index];
  };

  const getImageForIndex = (index: number, opt?: MenuOption | null) => {
    if (opt?.image) return opt.image;
    return fallbackImages[index] ?? fallbackImages[0];
  };

  return (
    <Modal visible={visible} animationType="none" transparent statusBarTranslucent>
      {/* Fondo borroso */}
      <TouchableWithoutFeedback onPress={closeAnimated}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
            },
          ]}
        >
          <BlurView tint="light" intensity={30} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </TouchableWithoutFeedback>

      {/* Bottom sheet */}
      <Animated.View
        style={[
          styles.sheetContainer,
          {
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Handle con panHandlers (solo aquí) */}
        <View style={styles.handleWrapper} {...panResponder.panHandlers}>
          <View style={styles.handle} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

        {/* Quick actions */}
        {quickOptions.length > 0 && (
          <View style={styles.carouselWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselContent}
            >
              {quickOptions.map((opt, index) => (
                <TouchableOpacity
                  key={`quick-${index}`}
                  activeOpacity={0.9}
                  style={styles.quickCardShadow}
                  onPress={() => {
                    opt.onPress();
                    closeAnimated();
                  }}
                >
                  <LinearGradient
                    colors={['#fef3ff', '#eff6ff']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.quickCard}
                  >
                    <View style={styles.quickIconWrapper}>
                      <Ionicons name={opt.icon} size={20} color="#0f172a" />
                    </View>
                    <Text style={styles.quickLabel}>{opt.label}</Text>
                    {opt.description ? (
                      <Text style={styles.quickDescription} numberOfLines={2}>
                        {opt.description}
                      </Text>
                    ) : null}
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Grid tipo bento */}
        <ScrollView
          style={styles.gridScroll}
          contentContainerStyle={styles.gridScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.gridTitle}>Funciones principales</Text>

          <View style={styles.bentoWrapper}>
            {/* Fila 1 */}
            <View style={styles.row}>
              {/* Alto izquierda */}
              {(() => {
                const opt0 = getOption(0);
                if (!opt0) return null;
                return (
                  <GridTile
                    key="tile-0"
                    option={opt0}
                    imageUri={getImageForIndex(0, opt0)}
                    style={styles.tileTall}
                    onPress={() => {
                      opt0.onPress();
                      closeAnimated();
                    }}
                  />
                );
              })()}

              <View style={styles.columnRight}>
                {/* Arriba derecha */}
                {(() => {
                  const opt1 = getOption(1);
                  if (!opt1) return null;
                  return (
                    <GridTile
                      key="tile-1"
                      option={opt1}
                      imageUri={getImageForIndex(1, opt1)}
                      style={styles.tileSmall}
                      onPress={() => {
                        opt1.onPress();
                        closeAnimated();
                      }}
                    />
                  );
                })()}
                {/* Abajo derecha */}
                {(() => {
                  const opt2 = getOption(2);
                  if (!opt2) return null;
                  return (
                    <GridTile
                      key="tile-2"
                      option={opt2}
                      imageUri={getImageForIndex(2, opt2)}
                      style={styles.tileSmall}
                      onPress={() => {
                        opt2.onPress();
                        closeAnimated();
                      }}
                    />
                  );
                })()}
              </View>
            </View>

            {/* Fila 2 */}
            <View style={styles.row}>
              {(() => {
                const opt3 = getOption(3);
                if (!opt3) return null;
                return (
                  <GridTile
                    key="tile-3"
                    option={opt3}
                    imageUri={getImageForIndex(3, opt3)}
                    style={styles.tileMedium}
                    onPress={() => {
                      opt3.onPress();
                      closeAnimated();
                    }}
                  />
                );
              })()}

              {(() => {
                const opt4 = getOption(4);
                if (!opt4) return null;
                return (
                  <GridTile
                    key="tile-4"
                    option={opt4}
                    imageUri={getImageForIndex(4, opt4)}
                    style={styles.tileMedium}
                    onPress={() => {
                      opt4.onPress();
                      closeAnimated();
                    }}
                  />
                );
              })()}
            </View>
          </View>
        </ScrollView>

        {/* Botón cerrar */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={closeAnimated}
          activeOpacity={0.9}
        >
          <Text style={styles.closeButtonText}>Cerrar</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

type GridTileProps = {
  option: MenuOption;
  imageUri: string;
  style?: any;
  onPress: () => void;
};

const GridTile: React.FC<GridTileProps> = ({ option, imageUri, style, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.tileShadow, style]}
      onPress={onPress}
    >
      <ImageBackground
        source={{ uri: imageUri }}
        style={styles.tileBg}
        imageStyle={styles.tileImage}
      >
        <LinearGradient
          colors={['rgba(15,23,42,0.35)', 'rgba(15,23,42,0.05)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.tileOverlay}
        />

        <Text style={styles.tileLabel}>{option.label}</Text>

        <View style={styles.tileBottom}>
          <View style={styles.tileIconCircle}>
            <Ionicons name={option.icon} size={18} color="#111827" />
          </View>
          {option.description ? (
            <Text style={styles.tileDescription} numberOfLines={2}>
              {option.description}
            </Text>
          ) : null}
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(148,163,184,0.35)',
  },
  sheetContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '85%',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 26 : 18,
    paddingHorizontal: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -6 },
    elevation: 10,
  },
  handleWrapper: {
    alignItems: 'center',
    marginBottom: 6,
  },
  handle: {
    width: 48,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
  },
  header: {
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    fontFamily: FONT_FAMILY,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
    fontFamily: FONT_FAMILY,
  },
  carouselWrapper: {
    marginTop: 8,
    marginBottom: 6,
  },
  carouselContent: {
    paddingRight: 8,
  },
  quickCardShadow: {
    marginRight: 10,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  quickCard: {
    width: 180,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.35)',
  },
  quickIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: '#e0f2fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    fontFamily: FONT_FAMILY,
  },
  quickDescription: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
    lineHeight: 16,
    fontFamily: FONT_FAMILY,
  },
  gridScroll: {
    flex: 1,
    marginTop: 4,
  },
  gridScrollContent: {
    paddingBottom: 8,
  },
  gridTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
    fontFamily: FONT_FAMILY,
  },
  bentoWrapper: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  columnRight: {
    flex: 1,
    gap: 10,
  },
  tileShadow: {
    flex: 1,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    overflow: 'hidden',
  },
  tileTall: {
    flex: 1.2,
    height: 230,
  },
  tileSmall: {
    height: 110,
  },
  tileMedium: {
    height: 160,
  },
  tileBg: {
    flex: 1,
  },
  tileImage: {
    borderRadius: 18,
  },
  tileOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
  },
  tileLabel: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    fontSize: 13,
    fontWeight: '600',
    color: '#f9fafb',
    textShadowColor: 'rgba(15,23,42,0.35)',
    textShadowRadius: 8,
    fontFamily: FONT_FAMILY,
  },
  tileBottom: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tileIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(254,226,226,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  tileDescription: {
    flex: 1,
    fontSize: 11,
    color: '#f9fafb',
    fontFamily: FONT_FAMILY,
    textShadowColor: 'rgba(15,23,42,0.45)',
    textShadowRadius: 10,
  },
  closeButton: {
    marginTop: 4,
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  closeButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4b5563',
    fontFamily: FONT_FAMILY,
  },
});

export default BottomSheetMenu;
