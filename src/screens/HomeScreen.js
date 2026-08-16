import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { getLimaEnvironmentalData } from '../services/weatherApi';
import { triggerLocalNotification } from '../services/notificationService';

export default function HomeScreen({ navigation }) {
  const [dataAmbiental, setDataAmbiental] = useState(null);
  const [cargandoApi, setCargandoApi] = useState(true);
  const [errorApi, setErrorApi] = useState(false);

  // Hook useEffect: Carga datos de la API REST al iniciar la app
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setCargandoApi(true);
      setErrorApi(false);
      const resultado = await getLimaEnvironmentalData();
      setDataAmbiental(resultado);
    } catch (err) {
      setErrorApi(true);
    } finally {
      setCargandoApi(false);
    }
  };

  const programarAvisoReciclaje = async () => {
    await triggerLocalNotification(
      '♻️ Recordatorio EcoRuta',
      '¡Atención! El camión recolector de reciclaje pasará por tu zona pronto.'
    );
    Alert.alert(
      'Notificación Programada',
      'Se ha emitido la alerta local en tu dispositivo.'
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.bannerTitle}>🌱 EcoRuta Perú</Text>
      <Text style={styles.bannerSubtitle}>
        Gestión participativa de residuos urbanos y monitoreo ambiental
      </Text>

      {/* Tarjeta de Consumo API REST */}
      <View style={styles.card}>
        <Text style={styles.cardHeader}>Condiciones Ambientales (Lima, Perú)</Text>
        <Text style={styles.sourceText}>Datos en tiempo real vía API REST</Text>

        {cargandoApi ? (
          <ActivityIndicator size="small" color="#2E7D32" style={{ marginVertical: 15 }} />
        ) : errorApi ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>No se pudo conectar con el servicio meteorológico.</Text>
            <TouchableOpacity onPress={fetchData} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.apiDataGrid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Temperatura</Text>
              <Text style={styles.gridValue}>
                {dataAmbiental?.current?.temperature_2m}°C
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Humedad</Text>
              <Text style={styles.gridValue}>
                {dataAmbiental?.current?.relative_humidity_2m}%
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Viento</Text>
              <Text style={styles.gridValue}>
                {dataAmbiental?.current?.wind_speed_10m} km/h
              </Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Presión</Text>
              <Text style={styles.gridValue}>
                {dataAmbiental?.current?.surface_pressure} hPa
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Tarjeta de Notificaciones Locales */}
      <View style={styles.card}>
        <Text style={styles.cardHeader}>🔔 Recordatorios Ambientales</Text>
        <Text style={styles.cardBody}>
          Programa una notificación local para recordar los horarios del recojo de reciclaje.
        </Text>
        <TouchableOpacity style={styles.notifButton} onPress={programarAvisoReciclaje}>
          <Text style={styles.notifButtonText}>Activar Alerta de Recojo</Text>
        </TouchableOpacity>
      </View>

      {/* Accesos directos */}
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => navigation.navigate('NuevoReporte')}
      >
        <Text style={styles.actionButtonText}>➕ Registrar Nuevo Punto / Incidente</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F5F7FA',
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1B5E20',
    textAlign: 'center',
    marginTop: 8,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  sourceText: {
    fontSize: 11,
    color: '#888',
    marginBottom: 12,
  },
  cardBody: {
    fontSize: 13,
    color: '#444',
    marginVertical: 8,
  },
  apiDataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  gridLabel: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600',
  },
  gridValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginTop: 4,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: '#D32F2F',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  notifButton: {
    backgroundColor: '#F57C00',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  notifButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  actionButton: {
    backgroundColor: '#2E7D32',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});