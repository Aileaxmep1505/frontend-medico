// src/screens/DashboardScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import api from '../api/client';
import { AuthContext } from '../../App';

export default function DashboardScreen() {
  const { token, logout } = useContext(AuthContext);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadConsultations = async () => {
    try {
      const response = await api.get('/patient/consultations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConsultations(response.data.data || []);
    } catch (error) {
      console.log('Error cargando consultas', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.type}>Tipo: {item.type}</Text>
      <Text style={styles.status}>Estado: {item.status}</Text>
      <Text style={styles.price}>${item.price}</Text>
      <Text style={styles.desc} numberOfLines={2}>
        {item.symptoms_description}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Mis consultas</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={consultations}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <Text style={{ color: '#6b7280', marginTop: 16 }}>
              Aún no tienes consultas.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9fafb' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  logout: { color: '#ef4444', fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  type: { fontSize: 13, fontWeight: '600' },
  status: { fontSize: 12, color: '#6b7280' },
  price: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  desc: { fontSize: 12, color: '#4b5563', marginTop: 4 },
});
