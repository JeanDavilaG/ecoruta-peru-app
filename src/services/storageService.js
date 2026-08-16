import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@ecoruta_reportes';

export const saveReport = async (newReport) => {
  try {
    const existingData = await AsyncStorage.getItem(STORAGE_KEY);
    const reports = existingData ? JSON.parse(existingData) : [];
    
    // Agregamos el nuevo reporte con un ID único y fecha
    const updatedReports = [
      { id: Date.now().toString(), ...newReport, createdAt: new Date().toISOString() },
      ...reports,
    ];

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReports));
    return true;
  } catch (error) {
    console.error('Error al guardar en AsyncStorage:', error);
    return false;
  }
};

export const getReports = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al obtener reportes:', error);
    return [];
  }
};

export const clearReports = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error al limpiar reportes:', error);
    return false;
  }
};