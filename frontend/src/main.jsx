import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/bricolage-grotesque';
import './styles.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { JourneyProvider } from './context/JourneyContext';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <JourneyProvider>
        <App />
      </JourneyProvider>
    </AuthProvider>
  </BrowserRouter>,
);
