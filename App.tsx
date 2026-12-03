import AppNavigator from './src/navigation/AppNavigator';
import { SavedPlacesProvider } from './src/context/SavedPlacesContext';

export default function App() {
  return (
    <SavedPlacesProvider>
      <AppNavigator />
    </SavedPlacesProvider>
  );
}
