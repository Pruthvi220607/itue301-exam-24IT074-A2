import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function eagerDoctorPanelMeasurement() {
  return {
    name: 'eager-doctor-panel-measurement',
    enforce: 'pre',
    transform(code, id) {
      if (process.env.VITE_EAGER_DOCTOR_PANEL !== 'true' || !id.endsWith('/src/App.jsx')) return null;
      return code
        .replace(
          "import { lazy, Suspense } from 'react';",
          "import { Suspense } from 'react';\nimport EagerDoctorPanel from './pages/DoctorPanel';"
        )
        .replace(
          "const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));",
          'const DoctorPanel = EagerDoctorPanel;'
        );
    }
  };
}

export default defineConfig({
  plugins: [eagerDoctorPanelMeasurement(), react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom']
        }
      }
    }
  }
});
