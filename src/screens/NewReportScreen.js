import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { saveReport } from '../services/storageService';

export default function NewReportScreen({ navigation }) {
  // Manejo de Estados (useState)
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipoResiduo, setTipoResiduo] = useState('Basura Acumulada');
  const [ubicacion, setUbicacion] = useState(null);
  const [imagen, setImagen] = useState(null);
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // 1. Obtención de GPS y Gestión de Permisos
  const obtenerUbicacionGPS = async () => {
    try {
      setCargandoUbicacion(true);
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permiso denegado',
          'Se requiere acceso a la ubicación para registrar las coordenadas del reporte.'
        );
        setCargandoUbicacion(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setUbicacion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      Alert.alert('GPS', 'Ubicación obtenida exitosamente.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener la ubicación actual.');
    } finally {
      setCargandoUbicacion(false);
    }
  };

  // 2. Captura con Cámara y Gestión de Permisos
  const tomarFoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Se requiere acceso a la cámara para tomar fotos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImagen(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir la cámara.');
    }
  };

  // 3. Selección desde Galería
  const seleccionarDeGaleria = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Se requiere acceso a la galería.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImagen(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir la galería.');
    }
  };

  // 4. Guardar Reporte en AsyncStorage
  const handleGuardar = async () => {
    if (!titulo.trim() || !descripcion.trim()) {
      Alert.alert('Campos requeridos', 'Por favor ingresa un título y una descripción.');
      return;
    }

    if (!ubicacion) {
      Alert.alert('Ubicación requerida', 'Debes capturar las coordenadas GPS del reporte.');
      return;
    }

    setGuardando(true);

    const reporte = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      tipoResiduo,
      ubicacion,
      imagenUri: imagen,
    };

    const exito = await saveReport(reporte);
    setGuardando(false);

    if (exito) {
      Alert.alert('Éxito', 'Reporte guardado correctamente de forma local.', [
        {
          text: 'OK',
          onPress: () => {
            // Limpiar formulario
            setTitulo('');
            setDescripcion('');
            setTipoResiduo('Basura Acumulada');
            setUbicacion(null);
            setImagen(null);
            // Navegar al historial
            navigation.navigate('MisReportes');
          },
        },
      ]);
    } else {
      Alert.alert('Error', 'Hubo un problema al guardar el reporte.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>Datos del Incidente</Text>

      <Text style={styles.label}>Título:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. Basura acumulada en parque"
        value={titulo}
        onChangeText={setTitulo}
      />

      <Text style={styles.label}>Tipo de Residuo:</Text>
      <View style={styles.tipoContainer}>
        {['Basura Acumulada', 'Punto de Reciclaje', 'Contenedor Lleno'].map((tipo) => (
          <TouchableOpacity
            key={tipo}
            style={[styles.tipoButton, tipoResiduo === tipo && styles.tipoButtonSelected]}
            onPress={() => setTipoResiduo(tipo)}
          >
            <Text
              style={[styles.tipoText, tipoResiduo === tipo && styles.tipoTextSelected]}
            >
              {tipo}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Descripción detallada:</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Describe el estado de la zona..."
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
        numberOfLines={3}
      />

      <Text style={styles.sectionTitle}>Evidencia y Ubicación</Text>

      {/* Botones de Hardware: Foto */}
      <View style={styles.row}>
        <TouchableOpacity style={styles.secondaryButton} onPress={tomarFoto}>
          <Text style={styles.secondaryButtonText}>📷 Tomar Foto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={seleccionarDeGaleria}>
          <Text style={styles.secondaryButtonText}>🖼️ Galería</Text>
        </TouchableOpacity>
      </View>

      {imagen && (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: imagen }} style={styles.previewImage} />
        </View>
      )}

      {/* Botón de Hardware: GPS */}
      <TouchableOpacity
        style={[styles.gpsButton, ubicacion && styles.gpsSuccessButton]}
        onPress={obtenerUbicacionGPS}
        disabled={cargandoUbicacion}
      >
        {cargandoUbicacion ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.gpsButtonText}>
            {ubicacion
              ? `📍 GPS: ${ubicacion.latitude.toFixed(4)}, ${ubicacion.longitude.toFixed(4)}`
              : '📍 Obtener Ubicación GPS Actual'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Botón Guardar */}
      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleGuardar}
        disabled={guardando}
      >
        {guardando ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitButtonText}>💾 Guardar Reporte Localmente</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F8F9FA',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginVertical: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  textArea: {
    height: 70,
    textAlignVertical: 'top',
  },
  tipoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 4,
  },
  tipoButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 16,
  },
  tipoButtonSelected: {
    backgroundColor: '#2E7D32',
  },
  tipoText: {
    fontSize: 12,
    color: '#333',
  },
  tipoTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 8,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#455A64',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
  },
  gpsButton: {
    backgroundColor: '#0288D1',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  gpsSuccessButton: {
    backgroundColor: '#388E3C',
  },
  gpsButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
  submitButton: {
    backgroundColor: '#2E7D32',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 30,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});