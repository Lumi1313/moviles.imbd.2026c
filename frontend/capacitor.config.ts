// frontend/capacitor.config.ts
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.movieexplorer',
  appName: 'MovieExplorer',
  webDir: 'www/browser',
  android: {
    allowMixedContent: true,
  },
  server: {
    cleartext: true,
    hostname: 'localhost',
  },
};

export default config;