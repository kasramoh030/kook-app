import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.kook.atelier',
  appName: 'کوک',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_kook',
      iconColor: '#E4475B'
    }
  },
  android: {
    backgroundColor: '#E4475B'
  }
};

export default config;
