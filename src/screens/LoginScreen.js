import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  const onLogin = async () => {
    try {
      setError('');
      await login(username.trim(), password);
    } catch (e) {
      setError(e.message || 'Login failed');
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/quizzical-nobg.png')} style={styles.logo} />
      <Text style={styles.title}>Login</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.inputField}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPwd}
        />
        <TouchableOpacity style={styles.iconWrapper} onPress={() => setShowPwd(!showPwd)}>
          <Ionicons name={showPwd ? 'eye-off' : 'eye'} size={22} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity
        style={[styles.button, { opacity: username ? 1 : 0.5 }]}
        disabled={!username}
        onPress={onLogin}
      >
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('SignUp')}>
        <Text style={styles.linkText}>No account? Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}

const BG = '#E39FF6';
const TEXT = '#111827';

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: BG },
  logo: { width: 300, height: 150, marginBottom: 70, marginTop: -150 },
  title: { fontSize: 32, fontWeight: '700', color: '#fff' , marginBottom: 10,},
  subtitle: { fontSize: 14, color: '#f3f4f6', marginTop: 4, marginBottom: 24 },
  input: { width: '100%', borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 12, backgroundColor: '#fff' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, backgroundColor: '#fff', marginBottom: 12, width: '100%' },
  inputField: { flex: 1, padding: 12 },
  iconWrapper: { paddingHorizontal: 8 },
  button: { backgroundColor: TEXT, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, width: '100%', alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  pwdRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  linkBtn: { marginTop: 12 },
  linkText: { color: '#fff', textDecorationLine: 'underline' },
  error: { color: '#b91c1c', marginBottom: 8 },
});