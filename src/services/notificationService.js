import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

// Configuración del comportamiento en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const requestNotificationPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2E7D32',
      });
    }

    return finalStatus === 'granted';
  } catch (error) {
    console.warn('Error al verificar permisos de notificación:', error);
    return false;
  }
};

export const triggerLocalNotification = async (titulo, mensaje) => {
  try {
    const hasPermission = await requestNotificationPermissions();

    if (!hasPermission) {
      Alert.alert(
        'Permiso Requerido',
        'Por favor habilita los permisos de notificaciones para recibir alertas.'
      );
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: titulo || 'EcoRuta Perú Alerta',
        body: mensaje || '¡Recuerda sacar tu reciclaje hoy!',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
      },
    });
  } catch (error) {
    console.warn('Error al disparar notificación local:', error);
  }
};