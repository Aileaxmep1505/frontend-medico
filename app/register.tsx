// app/register.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '@/src/api/client';

const FONT_FAMILY = Platform.select({
  ios: 'System',
  android: 'sans-serif',
});

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Nombre completo, correo y contraseña son obligatorios.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== passwordConfirm) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        city,
        state,
      });
      const { user, token } = res.data;
      console.log('Registro OK', user, token);
      Alert.alert('Cuenta creada', 'Tu cuenta se ha creado correctamente.', [
        {
          text: 'Ir a iniciar sesión',
          onPress: () => router.replace('/login'),
        },
      ]);
    } catch (error: any) {
      console.log(error.response?.data || error.message);
      Alert.alert('Error', 'No se pudo crear la cuenta. Revisa tus datos o intenta más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#e0f2fe', '#fde2ff']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={{ flex: 1 }}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Crear cuenta</Text>
            <Text style={styles.headerSubtitle}>
              Regístrate para acceder a consultas médicas en línea, rápidas y accesibles.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Datos del paciente</Text>
            <Text style={styles.cardSubtitle}>
              Esta información ayuda a los médicos a conocerte mejor y ofrecerte una mejor atención.
            </Text>

            {/* Nombre completo */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Nombre completo</Text>
              <View style={styles.inputForm}>
                <Ionicons name="person-outline" size={18} color="#9ca3af" />
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu nombre completo"
                  placeholderTextColor="#9ca3af"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Correo electrónico</Text>
              <View style={styles.inputForm}>
                <Ionicons name="mail-outline" size={18} color="#9ca3af" />
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu correo"
                  placeholderTextColor="#9ca3af"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Contraseña */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={styles.inputForm}>
                <Ionicons name="lock-closed-outline" size={18} color="#9ca3af" />
                <TextInput
                  style={styles.input}
                  placeholder="Crea una contraseña"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>
            </View>

            {/* Confirmar contraseña */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <View style={styles.inputForm}>
                <Ionicons name="lock-closed-outline" size={18} color="#9ca3af" />
                <TextInput
                  style={styles.input}
                  placeholder="Repite tu contraseña"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  value={passwordConfirm}
                  onChangeText={setPasswordConfirm}
                />
              </View>
            </View>

            {/* Ciudad / Estado */}
            <View style={styles.row}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.label}>Ciudad</Text>
                <View style={styles.inputForm}>
                  <Ionicons name="location-outline" size={18} color="#9ca3af" />
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Toluca"
                    placeholderTextColor="#9ca3af"
                    value={city}
                    onChangeText={setCity}
                  />
                </View>
              </View>

              <View style={{ width: 10 }} />

              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.label}>Estado</Text>
                <View style={styles.inputForm}>
                  <Ionicons name="map-outline" size={18} color="#9ca3af" />
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Estado de México"
                    placeholderTextColor="#9ca3af"
                    value={state}
                    onChangeText={setState}
                  />
                </View>
              </View>
            </View>

            {/* Botón principal */}
            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.85 }]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#f9fafb" />
              ) : (
                <Text style={styles.buttonText}>Crear cuenta</Text>
              )}
            </TouchableOpacity>

            {/* Enlace a login */}
            <TouchableOpacity onPress={() => router.replace('/login')}>
              <Text style={styles.secondaryLink}>
                ¿Ya tienes cuenta? <Text style={styles.secondaryLinkBold}>Inicia sesión</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 48,
    paddingBottom: 24,
    justifyContent: 'flex-start',
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: '#4b5563',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  cardTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 16,
  },
  fieldGroup: {
    marginBottom: 8,
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 4,
  },
  inputForm: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ecedec',
    borderRadius: 10,
    height: 50,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 10,
    height: '100%',
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: '#111827',
  },
  row: {
    flexDirection: 'row',
    marginTop: 4,
  },
  button: {
    marginTop: 18,
    backgroundColor: '#151717',
    borderRadius: 999,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: FONT_FAMILY,
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 15,
  },
  secondaryLink: {
    marginTop: 12,
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: '#4b5563',
    textAlign: 'center',
  },
  secondaryLinkBold: {
    fontWeight: '700',
    color: '#111827',
  },
});
