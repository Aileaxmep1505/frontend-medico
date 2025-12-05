// app/login.tsx
import React, { useState, useContext } from 'react';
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
import { AuthContext } from '@/src/context/AuthContext';

const FONT_FAMILY = Platform.select({
  ios: 'System',
  android: 'sans-serif',
});

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Ingresa tu correo y tu contraseña.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password); // 👈 usa el contexto (guarda token + user)
      Alert.alert('Bienvenido', 'Inicio de sesión correcto.');
      router.replace('/'); // te manda a (tabs)/index
    } catch (error: any) {
      console.log(error?.response?.data || error?.message);
      Alert.alert(
        'Error',
        'Correo o contraseña incorrectos, o error en el servidor.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleRemember = () => setRemember((prev) => !prev);

  return (
    <LinearGradient
      colors={['#fde2ff', '#e0f2fe']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Iniciar sesión</Text>
            <Text style={styles.headerSubtitle}>
              Accede a tus consultas, resultados y seguimiento médico en línea.
            </Text>
          </View>

          <View style={styles.formCard}>
            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Correo electrónico</Text>
              <View style={styles.inputForm}>
                <Ionicons name="mail-outline" size={18} color="#9ca3af" />
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu correo"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={styles.inputForm}>
                <Ionicons name="lock-closed-outline" size={18} color="#9ca3af" />
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu contraseña"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>
            </View>

            {/* Remember + Forgot */}
            <View style={styles.rowBetween}>
              <TouchableOpacity
                style={styles.rowCenter}
                onPress={toggleRemember}
                activeOpacity={0.7}
              >
                <View style={[styles.radioOuter, remember && styles.radioOuterActive]}>
                  {remember && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.rememberText}>Recordar sesión</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  Alert.alert('Próximamente', 'Recuperar contraseña.')
                }
              >
                <Text style={styles.linkText}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>
            </View>

            {/* Botón principal */}
            <TouchableOpacity
              style={[styles.buttonPrimary, loading && { opacity: 0.85 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.buttonPrimaryText}>Iniciar sesión</Text>
              )}
            </TouchableOpacity>

            {/* Texto abajo */}
            <Text style={styles.helperText}>
              ¿Aún no tienes cuenta?{' '}
              <Text
                style={styles.linkText}
                onPress={() => router.replace('/register')}
              >
                Crear cuenta
              </Text>
            </Text>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>O continuar con</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Botones sociales */}
            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialButton}>
                <Ionicons name="logo-google" size={18} color="#111827" />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.socialButton}>
                <Ionicons name="logo-apple" size={18} color="#111827" />
                <Text style={styles.socialButtonText}>Apple</Text>
              </TouchableOpacity>
            </View>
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
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontFamily: FONT_FAMILY,
    color: '#151717',
    fontWeight: '600',
    fontSize: 13,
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  radioOuterActive: {
    borderColor: '#111827',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#111827',
  },
  rememberText: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: '#111827',
  },
  linkText: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: '#111827',
    fontWeight: '600',
  },
  buttonPrimary: {
    marginTop: 18,
    backgroundColor: '#151717',
    borderRadius: 999,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPrimaryText: {
    fontFamily: FONT_FAMILY,
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  helperText: {
    fontFamily: FONT_FAMILY,
    textAlign: 'center',
    color: '#111827',
    fontSize: 13,
    marginTop: 10,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    color: '#6b7280',
    marginHorizontal: 8,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  socialButton: {
    flex: 1,
    height: 50,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#ededef',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  socialButtonText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
});
