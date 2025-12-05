// app/(tabs)/index.tsx
import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import api from '@/src/api/client';
import { AuthContext } from '@/src/context/AuthContext';
import BottomSheetMenu from '@/components/BottomSheetMenu';

type Post = {
  id: number;
  title: string;
  excerpt?: string;
  type: string;
};

const FONT_FAMILY =
  '"Söhne", "Circular Std", "Poppins", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);

  // 👇 nuevo: saber si el usuario YA tiene historia clínica guardada
  const [hasHistory, setHasHistory] = useState(false);
  const [checkingHistory, setCheckingHistory] = useState(false);

  const loadPosts = async () => {
    try {
      const res = await api.get('/posts');
      setPosts(res.data.data ?? []);
    } catch (error: any) {
      console.log('Error cargando posts', error?.message);
    } finally {
      setLoading(false);
    }
  };

  // carga noticias
  useEffect(() => {
    loadPosts();
  }, []);

  // cada vez que tengamos user, preguntamos si tiene historia clínica
  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) {
        setHasHistory(false);
        return;
      }
      try {
        setCheckingHistory(true);
        const res = await api.get('/me/history');
        const history = res.data?.history;
        setHasHistory(!!history);
      } catch (e: any) {
        console.log('Error cargando /me/history', e?.message);
      } finally {
        setCheckingHistory(false);
      }
    };

    fetchHistory();
  }, [user]);

  // 🔹 Navegación de historia:
  //    - si hay history en backend → /history-show
  //    - si no → /history (wizard de captura)
  const goToHistory = () => {
    if (!user) {
      // si no está logeado, mejor lo llevamos a login
      router.push('/login');
      return;
    }

    if (hasHistory) {
      router.push('/history-show');
    } else {
      router.push('/history');
    }
  };

  const renderPost = ({ item }: { item: Post }) => (
    <View style={styles.postCard}>
      <Text style={styles.postType}>{item.type}</Text>
      <Text style={styles.postTitle}>{item.title}</Text>
      {item.excerpt ? (
        <Text style={styles.postExcerpt}>{item.excerpt}</Text>
      ) : null}
    </View>
  );

  return (
    <View style={styles.root}>
      {/* HEADER HERO CLARO */}
      <LinearGradient
        colors={['#fde2ff', '#e0f2fe']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View style={styles.brandPill}>
            <Text style={styles.brandPillText}>MiDoctor Online</Text>
          </View>

          {user ? (
            <>
              <Text style={styles.heroTitle}>
                Hola, {user.name?.split(' ')[0] || 'paciente'}.
              </Text>
              <Text style={styles.heroSubtitle}>
                Da seguimiento a tus consultas, estudios y tratamientos desde un
                solo lugar.
              </Text>

              <View style={styles.quickChipsRow}>
                <TouchableOpacity
                  style={styles.quickChip}
                  onPress={goToHistory}
                  activeOpacity={0.9}
                >
                  <Ionicons
                    name="clipboard-outline"
                    size={14}
                    color="#ec4899"
                  />
                  <Text style={styles.quickChipText}>
                    {checkingHistory
                      ? 'Cargando historia...'
                      : 'Historia clínica'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.quickChip}
                  onPress={() => router.push('/patient/consultations')}
                  activeOpacity={0.9}
                >
                  <Ionicons
                    name="chatbubbles-outline"
                    size={14}
                    color="#ec4899"
                  />
                  <Text style={styles.quickChipText}>Mis consultas</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.heroTitle}>
                Salud en línea, sin complicaciones.
              </Text>
              <Text style={styles.heroSubtitle}>
                Consultas médicas y revisión de estudios con doctores
                certificados, desde tu celular.
              </Text>

              <View style={styles.ctaRow}>
                <Link href="/register" asChild>
                  <TouchableOpacity style={styles.ctaPrimary}>
                    <Text style={styles.ctaPrimaryText}>Crear cuenta</Text>
                  </TouchableOpacity>
                </Link>

                <Link href="/login" asChild>
                  <TouchableOpacity style={styles.ctaSecondary}>
                    <Text style={styles.ctaSecondaryText}>Iniciar sesión</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </>
          )}
        </View>
      </LinearGradient>

      {/* CONTENIDO PRINCIPAL CLARO */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 80 }}
      >
        <Text style={styles.sectionTitle}>Noticias y actualizaciones</Text>
        <Text style={styles.sectionSubtitle}>
          Campañas de salud, promociones y novedades del servicio.
        </Text>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 16 }} />
        ) : posts.length === 0 ? (
          <Text style={styles.emptyText}>
            Aún no hay publicaciones. Muy pronto verás noticias y promociones
            aquí.
          </Text>
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderPost}
            scrollEnabled={false}
          />
        )}
      </ScrollView>

      {/* FAB MENÚ PRINCIPAL */}
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.fab}
        onPress={() => setMenuVisible(true)}
      >
        <Ionicons name="menu-outline" size={22} color="#ffffff" />
      </TouchableOpacity>

      {/* BOTTOM SHEET MENU CON BENTO GRID */}
      <BottomSheetMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        title="MiDoctor Online"
        subtitle={
          user
            ? 'Accede rápido a tus funciones principales.'
            : 'Explora el servicio y crea tu cuenta cuando estés listo.'
        }
        options={[
          {
            icon: 'calendar-outline',
            label: 'Agendar consulta',
            description: 'Elige horario y especialidad disponible.',
            onPress: () => router.push('/patient/consultations'),
            size: 'large',
          },
          {
            icon: 'chatbubbles-outline',
            label: 'Mis consultas',
            description: 'Revisa el historial y notas médicas.',
            onPress: () => router.push('/patient/consultations'),
          },
          {
            icon: 'clipboard-outline',
            label: 'Historia clínica',
            description: 'Consulta o actualiza tus datos médicos.',
            onPress: goToHistory,
          },
          {
            icon: 'document-text-outline',
            label: 'Estudios y archivos',
            description: 'Adjunta resultados de laboratorio o imagen.',
            onPress: () => router.push('/patient/consultations'),
            size: 'small',
          },
          {
            icon: 'card-outline',
            label: 'Pagos y membresía',
            description: 'Revisa tu plan, cargos y membresías.',
            onPress: () => router.push('/'),
            size: 'medium',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f3f4f6', // todo claro
  },
  headerGradient: {
    paddingHorizontal: 18,
    paddingTop: 32,
    paddingBottom: 26,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  headerContent: {
    gap: 14,
  },
  brandPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  brandPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontFamily: FONT_FAMILY,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    fontFamily: FONT_FAMILY,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#4b5563',
    fontFamily: FONT_FAMILY,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  ctaPrimary: {
    flex: 1.2,
    backgroundColor: '#0f172a',
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: 'center',
  },
  ctaPrimaryText: {
    color: '#f9fafb',
    fontWeight: '700',
    fontSize: 14,
    fontFamily: FONT_FAMILY,
  },
  ctaSecondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#0f172a',
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  ctaSecondaryText: {
    color: '#0f172a',
    fontWeight: '600',
    fontSize: 13,
    fontFamily: FONT_FAMILY,
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(236,72,153,0.08)',
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0f172a',
    fontFamily: FONT_FAMILY,
  },
  scroll: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  sectionTitle: {
    marginTop: 18,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    fontFamily: FONT_FAMILY,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 10,
    marginTop: 2,
    fontFamily: FONT_FAMILY,
  },
  emptyText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 12,
    fontFamily: FONT_FAMILY,
  },
  postCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
  },
  postType: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4f46e5',
    marginBottom: 4,
    textTransform: 'capitalize',
    fontFamily: FONT_FAMILY,
  },
  postTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    fontFamily: FONT_FAMILY,
  },
  postExcerpt: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: FONT_FAMILY,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 26,
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: '#ec4899',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ec4899',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
