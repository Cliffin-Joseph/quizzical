import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, updateProfile, changePassword, logout } = useAuth();

  // Keep a reference to the original username to detect renames later
  const originalUsernameRef = useRef(user?.username || '');

  const [username, setUsername] = useState(user?.username || '');
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [avatarUri, setAvatarUri] = useState(user?.avatarUri || '');
  const [saving, setSaving] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setAvatarUri(user.avatarUri || '');
      originalUsernameRef.current = user.username || '';
    } else {
      setUsername('');
      setAvatarUri('');
      originalUsernameRef.current = '';
    }
  }, [user]);

  // Ensure our app avatar folder exists
  const ensureAvatarDir = async () => {
    const dir = FileSystem.documentDirectory + 'avatars/';
    const info = await FileSystem.getInfoAsync(dir);
    if (!info.exists) await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    return dir;
  };

  // Copy picked image to a stable path and return that URI
  const copyToAppStorage = async (pickedUri, targetUsername) => {
    const dir = await ensureAvatarDir();
    const guessExt = pickedUri.split('?')[0].split('#')[0].split('.').pop();
    const ext = (guessExt && guessExt.length <= 5 ? guessExt : 'jpg').toLowerCase();
    const safeName = (targetUsername || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
    const dest = `${dir}${safeName}.${ext}`;
    // Copy (not move) from cache to app storage for reliability
    await FileSystem.copyAsync({ from: pickedUri, to: dest });
    return dest;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your photos to set a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], // new API style
      allowsEditing: true,
      quality: 0.8,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      try {
        const persisted = await copyToAppStorage(result.assets[0].uri, username || user?.username);
        setAvatarUri(persisted);
        // Save immediately so logout/restart doesn’t lose it
        await updateProfile({ username: (username || '').trim() || user?.username, avatarUri: persisted });
        Alert.alert('Saved', 'Profile photo updated');
      } catch (e) {
        console.warn(e);
        Alert.alert('Error', 'Could not save the selected image.');
      }
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const trimmed = username.trim();

      // If the username changed AND the avatar is inside our avatars folder,
      // rename the file so it follows the new username (optional nicety).
      if (
        trimmed &&
        trimmed !== originalUsernameRef.current &&
        avatarUri &&
        avatarUri.includes('/avatars/')
      ) {
        try {
          const newUri = await copyToAppStorage(avatarUri, trimmed);
          await FileSystem.deleteAsync(avatarUri, { idempotent: true }).catch(() => {});
          setAvatarUri(newUri);
        } catch (e) {
          // If rename fails, keep old file/URI; still proceed to save profile
          console.warn('Avatar rename failed:', e);
        }
      }

      await updateProfile({ username: trimmed, avatarUri });
      originalUsernameRef.current = trimmed; // keep in sync after successful save
      Alert.alert('Saved', 'Profile updated');
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (!username.trim()) return Alert.alert('Error', 'Set a username first');
    if (!newPwd) return Alert.alert('Error', 'Enter a new password');
    try {
      setSavingPwd(true);
      await changePassword(username.trim(), oldPwd, newPwd);
      setOldPwd('');
      setNewPwd('');
      Alert.alert('Saved', 'Password changed');
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to change password');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Center everything between header and tab bar */}
        <View style={styles.centerWrap}>
          {/* Avatar + Profile Card */}
          <View style={styles.card}>
            <View style={styles.avatarWrap}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Text style={{ color: '#6b7280' }}>No Photo</Text>
                </View>
              )}
              <TouchableOpacity style={styles.avatarBtn} onPress={pickImage}>
                <Text style={styles.avatarBtnText}>Change Photo</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Profile</Text>
            <TextInput
              style={styles.input}
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
            <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={saveProfile} disabled={saving}>
              <Text style={styles.btnPrimaryText}>{saving ? 'Saving…' : 'Save Profile'}</Text>
            </TouchableOpacity>
          </View>

          {/* Password Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Change Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Old password"
              secureTextEntry
              value={oldPwd}
              onChangeText={setOldPwd}
            />
            <TextInput
              style={styles.input}
              placeholder="New password"
              secureTextEntry
              value={newPwd}
              onChangeText={setNewPwd}
            />
            <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={savePassword} disabled={savingPwd}>
              <Text style={styles.btnOutlineText}>{savingPwd ? 'Updating…' : 'Update Password'}</Text>
            </TouchableOpacity>
          </View>

          {/* Danger */}
          <TouchableOpacity style={[styles.btn, styles.btnDanger, styles.fullWidth]} onPress={logout}>
            <Text style={styles.btnDangerText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const BG = '#E39FF6';
const TEXT = '#111827';
const MUTED = '#6b7280';
const BORDER = '#e5e7eb';

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: { flex: 1, backgroundColor: BG, padding: 20 },

  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    gap: 14,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
  },

  avatarWrap: { alignItems: 'center', marginBottom: 12 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: TEXT },
  avatarPlaceholder: {
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999,
    backgroundColor: TEXT,
  },
  avatarBtnText: { color: '#fff', fontWeight: '800' },

  sectionTitle: { fontWeight: '800', color: TEXT, marginBottom: 8 },

  input: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
  },

  btn: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 4,
  },
  fullWidth: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
  },
  btnPrimary: { backgroundColor: TEXT, borderColor: TEXT },
  btnPrimaryText: { color: '#fff', fontWeight: '800' },
  btnOutline: { backgroundColor: '#fff', borderColor: BORDER },
  btnOutlineText: { color: TEXT, fontWeight: '800' },
  btnDanger: { backgroundColor: '#dc2626', borderColor: '#dc2626' },
  btnDangerText: { color: '#fff', fontWeight: '800' },
});
