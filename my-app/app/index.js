// app/index.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { API_BASE_URL, fetchWithTimeout } from '../config/api';

WebBrowser.maybeCompleteAuthSession();


export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // --- Google Auth ---
  const redirectUri = makeRedirectUri({ useProxy: true });

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId:
      '777488827877-8vu4h5l81ue9bko9sbmsdjk5pmmomnr4.apps.googleusercontent.com',
    androidClientId:
      '777488827877-qlnm4ueuoplnin5eebf5lkt3pai7cjme.apps.googleusercontent.com',
    webClientId:
      '777488827877-ghm6aisfsvrqdchrqh4fn7foge2bt43b.apps.googleusercontent.com',
    redirectUri,
    scopes: ['profile', 'email'],
  });

  // Check if user is already logged in
  useEffect(() => {
    checkExistingAuth();
  }, []);

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      fetchGoogleUser(authentication.accessToken);
    }
  }, [response]);

  const checkExistingAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userData = await AsyncStorage.getItem('userData');

      if (token && userData) {
        // User is already logged in, redirect to teacher dashboard
        router.replace('/teacher');
      }
    } catch (error) {
      console.error('Error checking auth:', error);
    }
  };

  const fetchGoogleUser = async (token) => {
    try {
      setLoading(true);
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      const userEmail = (data.email || '').toLowerCase();

      // ✅ Allow only @tce.edu for Google login
      if (!userEmail.endsWith('@tce.edu')) {
        Alert.alert(
          'Access Denied',
          'Only teachers with @tce.edu email IDs can use this portal.'
        );
        return;
      }

      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(data));

      // Teacher-only portal
      router.replace('/teacher');
    } catch (err) {
      console.error(err);
      Alert.alert('Google Sign-In Failed', 'Unable to fetch user info');
    } finally {
      setLoading(false);
    }
  };

  // --- Email/Password Login (Teacher-only) ---
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    // ✅ Only allow @tce.edu
    if (!normalizedEmail.includes('@') || !normalizedEmail.endsWith('@tce.edu')) {
      Alert.alert(
        'Access Denied',
        'Only teachers with @tce.edu email IDs are allowed to log in.'
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Valid faculty roles from the database
        const validRoles = ['Professor', 'Associate Professor', 'Assistant Professor', 'HOD', 'Admin'];

        // Check if user has a valid faculty role
        if (!data.user.role || !validRoles.includes(data.user.role)) {
          Alert.alert(
            'Access Denied',
            'This portal is restricted to TCE faculty members only.'
          );
          setLoading(false);
          return;
        }

        await AsyncStorage.setItem('userToken', data.token);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));

        Alert.alert('Success', `Welcome ${data.user.fullName}!`);
        router.replace('/teacher');
      } else {
        Alert.alert('Login Failed', data.error || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Network error:', error);
      Alert.alert(
        'Connection Error',
        'Cannot connect to server. Please ensure the backend is running'
      );
    } finally {
      setLoading(false);
    }
  };

  // --- GoogleSignInButton callback (if it returns a user object) ---
  const handleGoogleLoginSuccess = async (user) => {
    try {
      const email = (user.email || '').toLowerCase();

      if (!email.endsWith('@tce.edu')) {
        Alert.alert(
          'Access Denied',
          'Only teachers with @tce.edu email IDs can use this portal.'
        );
        return;
      }

      await AsyncStorage.setItem('userData', JSON.stringify(user));
      if (user.token) {
        await AsyncStorage.setItem('userToken', user.token);
      }

      Alert.alert('Success', `Welcome ${user.fullName || 'Teacher'}!`);
      router.replace('/teacher');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Image
          source={require('../assets/tce_logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>TCE Report-Logbook</Text>
        <Text style={styles.subtitle}>Login</Text>

        {/* Email Login */}
        <TextInput
          style={styles.input}
          placeholder="Email (e.g., name@tce.edu)"
          placeholderTextColor="#999"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!loading}
          onSubmitEditing={handleLogin}
        />
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        {/* OR Divider */}
        <Text style={{ marginVertical: 15, color: '#666' }}>OR</Text>

        {/* Google Sign-In Button (custom component) */}
        {/* Assumes GoogleSignInButton will call onLoginSuccess(user) */}
        <GoogleSignInButton onLoginSuccess={handleGoogleLoginSuccess} />

        <Text style={styles.note}>
          This portal is restricted to TCE staff. Use your official{' '}
          <Text style={{ fontWeight: '600' }}>@tce.edu</Text> email ID.
        </Text>

        {/* OPTIONAL: If you want to also directly use expo-auth-session button here:
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={() => promptAsync()}
          disabled={!request || loading}
        >
          <Text style={styles.buttonText}>Sign in with Google</Text>
        </TouchableOpacity>
        */}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  logo: { width: 100, height: 100, marginBottom: 20, borderRadius: 10 },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 5,
  },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30 },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  button: {
    width: '100%',
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: { backgroundColor: '#ccc' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  note: {
    marginTop: 20,
    color: '#666',
    textAlign: 'center',
    fontSize: 12,
  },
});
