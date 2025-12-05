// src/screens/history/HistoryShowScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import api from '@/src/api/client';
import AppHeader from '@/components/layout/AppHeader';
import AppFooter from '@/components/layout/AppFooter';

const FONT_FAMILY =
  '"Söhne", "Circular Std", "Poppins", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

type ClinicalHistory = {
  full_name?: string;
  age?: string;
  birth_date?: string;
  gender?: string;
  phone?: string;
  smoke?: string;
  alcohol?: string;
  physical_activity?: string;
  psychological_state?: string;
  current_medications?: string;
  comments?: string;
};

const HistoryShowScreen = () => {
  const router = useRouter();

  const [history, setHistory] = useState<ClinicalHistory | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const res = await api.get('/me/history');
      setHistory(res.data?.history ?? null);
    } catch (e: any) {
      console.log('Error cargando /me/history (show)', e?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const renderRow = (label: string, value?: string | null) => {
    if (!value) return null;
    return (
      <View style={styles.row}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      {/* HEADER GLOBAL */}
      <AppHeader
        title="Historia clínica"
        subtitle="Consulta y actualiza la información que compartiste con tus médicos."
        showBack
        onBackPress={() => router.back()}
      />

      <View style={styles.contentWrapper}>
        {loading ? (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Cargando historia clínica...</Text>
          </View>
        ) : !history ? (
          <View style={styles.emptyWrapper}>
            <Ionicons name="clipboard-outline" size={32} color="#9ca3af" />
            <Text style={styles.emptyTitle}>Sin historia registrada</Text>
            <Text style={styles.emptyText}>
              Aún no has completado tu historia clínica. Esto ayuda a que los
              médicos te atiendan mejor.
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/history')}
              activeOpacity={0.9}
            >
              <Text style={styles.primaryButtonText}>
                Completar historia clínica
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={{ paddingBottom: 40 }}
              showsVerticalScrollIndicator={false}
            >
              {/* RESUMEN PRINCIPAL */}
              <View style={styles.cardHighlight}>
                <View style={styles.avatarCircle}>
                  <Ionicons name="person-outline" size={24} color="#ec4899" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName}>
                    {history.full_name || 'Paciente'}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {history.age ? `${history.age} años` : 'Edad no especificada'}
                    {history.gender ? ` · ${history.gender}` : ''}
                  </Text>
                  {history.phone ? (
                    <Text style={styles.cardMetaSecondary}>
                      Teléfono: {history.phone}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* DATOS PERSONALES */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Datos personales</Text>
                <View style={styles.card}>
                  {renderRow('Nombre completo', history.full_name)}
                  {renderRow('Edad', history.age)}
                  {renderRow('Fecha de nacimiento', history.birth_date)}
                  {renderRow('Sexo', history.gender)}
                  {renderRow('Teléfono', history.phone)}
                </View>
            </View>

              {/* HÁBITOS Y ESTILO DE VIDA */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Hábitos y estilo de vida</Text>
                <View style={styles.card}>
                  {renderRow(
                    '¿Fuma?',
                    history.smoke === 'si'
                      ? 'Sí (revisar detalles en consulta)'
                      : history.smoke === 'no'
                      ? 'No'
                      : undefined
                  )}
                  {renderRow(
                    '¿Consume alcohol?',
                    history.alcohol === 'si'
                      ? 'Sí (revisar detalles en consulta)'
                      : history.alcohol === 'no'
                      ? 'No'
                      : undefined
                  )}
                  {renderRow('Actividad física', history.physical_activity)}
                  {renderRow(
                    'Estado psicológico',
                    history.psychological_state
                  )}
                </View>
              </View>

              {/* MEDICACIÓN ACTUAL */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Medicación actual</Text>
                <View style={styles.card}>
                  {renderRow(
                    'Medicamentos',
                    history.current_medications ||
                      'Sin información registrada.'
                  )}
                </View>
              </View>

              {/* COMENTARIOS */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Comentarios finales</Text>
                <View style={styles.card}>
                  {renderRow(
                    'Observaciones adicionales',
                    history.comments || 'Sin observaciones adicionales.'
                  )}
                </View>
              </View>

              {/* 🔹 BOTÓN JUSTO DESPUÉS DEL CONTENIDO, NO FLOTANDO */}
              <View style={styles.section}>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => router.push('/history')}
                  activeOpacity={0.9}
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color="#ec4899"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.secondaryButtonText}>
                    Editar información
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </>
        )}
      </View>

      <AppFooter
        onHomePress={() => router.push('/')}
        onMenuPress={() => router.push('/(tabs)')}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fdf2f8',
  },
  contentWrapper: {
    flex: 1,
    paddingBottom: 88, // espacio para el footer
  },
  loadingWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 13,
    color: '#6b7280',
    fontFamily: FONT_FAMILY,
  },
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    fontFamily: FONT_FAMILY,
  },
  emptyText: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    fontFamily: FONT_FAMILY,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  cardHighlight: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#fde7f4',
    borderWidth: 1,
    borderColor: 'rgba(236,72,153,0.2)',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#ffe4f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    fontFamily: FONT_FAMILY,
  },
  cardMeta: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
    fontFamily: FONT_FAMILY,
  },
  cardMetaSecondary: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
    fontFamily: FONT_FAMILY,
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
    fontFamily: FONT_FAMILY,
  },
  card: {
    borderRadius: 18,
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  row: {
    paddingVertical: 5,
  },
  rowLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    color: '#9ca3af',
    fontFamily: FONT_FAMILY,
  },
  rowValue: {
    fontSize: 13,
    color: '#111827',
    marginTop: 2,
    fontFamily: FONT_FAMILY,
  },
  primaryButton: {
    marginTop: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#ec4899',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: FONT_FAMILY,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fecdd3',
    marginTop: 12,
  },
  secondaryButtonText: {
    color: '#ec4899',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONT_FAMILY,
  },
});

export default HistoryShowScreen;
