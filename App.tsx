import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { SavedPlacesProvider } from './src/context/SavedPlacesContext';

export default function App() {
  return (
    <AuthProvider>
      <SavedPlacesProvider>
        <AppNavigator />
      </SavedPlacesProvider>
    </AuthProvider>
  );
}
