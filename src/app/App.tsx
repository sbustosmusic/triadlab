import { Navigate, Route, Routes } from 'react-router-dom';
import { ConfigurationPage } from '../features/configuration/ConfigurationPage';
import { RecognitionPage } from '../features/recognition/RecognitionPage';
import { ConstructionPage } from '../features/construction/ConstructionPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ConfigurationPage />} />
      <Route path="/reconocimiento" element={<RecognitionPage />} />
      <Route path="/construccion" element={<ConstructionPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
