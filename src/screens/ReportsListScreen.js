import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getReports, clearReports } from '../services/storageService';

export default function ReportsListScreen() {
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargarDatos = async () => {
    setCargando(true);
    const datos = await getReports();
    setReportes(datos);
    setCargando(false);
  };

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [])
  );

  const handleLimpiarTodo = () => {
    Alert.alert(
      'Confirmación',
      '¿Estás seguro de eliminar todo el historial local?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await clearReports();
            cargarDatos();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {item.imagenUri && (
        <Image source={{ uri: item.imagenUri }} style={styles.cardImage} />
      )}
      <View style={styles.cardContent}>
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>{item.tipoResiduo}</Text>
        </View>
        <Text style={styles.cardTitle}>{item.titulo}</Text>
        <Text style={styles.cardDescription}>{item.descripcion}</Text>
        
        {item.ubicacion && (
          <Text style={styles.cardLocation}>
            📍 Lat: {item.ubicacion.latitude.toFixed(4)}, Lon: {item.ubicacion.longitude.toFixed(4)}
          </Text>
        )}
        <Text style={styles.cardDate}>
          📅 {new Date(item.createdAt).toLocaleString()}
        </Text>
      </View>
    </View>
  );

  if (cargando) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.centerText}>Cargando reportes locales...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {reportes.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No hay reportes registrados aún.</Text>
          <Text style={styles.subEmptyText}>Crea tu primer reporte en la pestaña Reportar.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={reportes}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
          />
          <TouchableOpacity style={styles.clearButton} onPress={handleLimpiarTodo}>
            <Text style={styles.clearButtonText}>🗑️ Vaciar Historial Local</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  centerText: {
    marginTop: 10,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#555',
  },
  subEmptyText: {
    fontSize: 14,
    color: '#888',
    marginTop: 6,
  },
  listContent: {
    padding: 16,
    paddingBottom: 70,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardImage: {
    width: '100%',
    height: 160,
  },
  cardContent: {
    padding: 14,
  },
  badgeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 6,
  },
  badgeText: {
    color: '#2E7D32',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  cardDescription: {
    fontSize: 13,
    color: '#555',
    marginVertical: 4,
  },
  cardLocation: {
    fontSize: 12,
    color: '#0288D1',
    fontWeight: '500',
    marginTop: 4,
  },
  cardDate: {
    fontSize: 11,
    color: '#999',
    marginTop: 6,
  },
  clearButton: {
    position: 'absolute',
    bottom: 15,
    left: 20,
    right: 20,
    backgroundColor: '#D32F2F',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});