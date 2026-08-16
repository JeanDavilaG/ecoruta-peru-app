import axios from 'axios';

// Coordenadas de Lima, Perú
const LIMA_LAT = -12.0464;
const LIMA_LON = -77.0428;

export const getLimaEnvironmentalData = async () => {
  try {
    const response = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${LIMA_LAT}&longitude=${LIMA_LON}&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m&timezone=America/Lima`
    );
    return response.data;
  } catch (error) {
    console.error('Error al consumir API REST de ambiente:', error);
    throw error;
  }
};