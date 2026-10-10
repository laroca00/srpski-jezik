import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent hem Expo Go'da hem native build'de doğru şekilde
// AppRegistry.registerComponent çağırır — index dosyasının tek işi bu olmalı.
registerRootComponent(App);
