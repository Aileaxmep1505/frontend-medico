// src/screens/NewConsultationScreen.js
import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import api from '../api/client';
import { AuthContext } from '../../App';

export default function NewConsultationScreen() {
  const { token } = useContext(AuthContext);
  const [type, setType] = useState('general'); // general | interpretation
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);

  const createConsultation = async () => {
    if (!symptoms || symptoms.length < 10) {
      Alert.alert('Error', 'Describe tus síntomas con al menos 10 caracteres.');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post(
        '/patient/consultations',
        {
          type,
          symptoms_description: symptoms,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Listo', 'Consulta creada. Falta pago / videollamada.', [
        { text: 'OK' },
      ]);
      setSymptoms('');
    } catch (error) {
      console.log(error.response?.data || error.message);
      Alert.alert('Error', 'No se pudo crear la consulta.');
    } finally {
      setLoading(false);
    }
  };

  const isSelected = (value) => (type === value ? styles.typeSelected : styles.typeOption);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nueva consulta</Text>

      <Text style={styles.label}>Tipo de consulta</Text>
      <View style={styles.typesRow}>
        <TouchableOpacity onPress={() => setType('general')} style={isSelected('general')}>
          <Text style={type === 'general' ? styles.typeTextSelected : styles.typeText}>
            Consulta general
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setType('interpretation')} style={isSelected('interpretation')}>
          <Text style={type === 'interpretation' ? styles.typeTextSelected : styles.typeText}>
            Interpretación de estudios
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Describe tus síntomas</Text>
      <TextInput
        style={styles.textarea}
        multiline
        numberOfLines={5}
        value={symptoms}
        onChangeText={setSymptoms}
        placeholder="Ej. Tengo dolor de cabeza desde hace dos días, fiebre ligera y mucho cansancio..."
      />

      {/* Aquí después agregamos UI para subir archivos (fotos, PDFs, videos) */}

      <TouchableOpacity style={styles.button} onPress={createConsultation} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Crear consulta</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9fafb' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  typesRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  typeOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  typeSelected: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#4f46e5',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#eef2ff',
  },
  typeText: { fontSize: 12, fontWeight: '600', color: '#4b5563' },
  typeTextSelected: { fontSize: 12, fontWeight: '700', color: '#4f46e5' },
  textarea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 10,
    minHeight: 120,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#4f46e5',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});
