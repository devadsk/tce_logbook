import { registerRootComponent } from 'expo';

import App from './App';

import { makeRedirectUri } from 'expo-auth-session';
console.log("Redirect URI:", makeRedirectUri({ useProxy: true }));

registerRootComponent(App);
