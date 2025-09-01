import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

const KEY_CURRENT = 'auth:currentUser';
const profileKey = (u) => `profile:${u}`;
const pwdKey = (u) => `pwd:${u}`;
const historyKey = (u) => `history:${u}`;
const lastScoreKey = (u) => `lastScore:${u}`;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const u = await AsyncStorage.getItem(KEY_CURRENT);
        if (u) {
          const profRaw = await AsyncStorage.getItem(profileKey(u));
          const profile = profRaw ? JSON.parse(profRaw) : { username: u, avatarUri: '' };
          setUser(profile);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signUp = async (username, password) => {
    username = username.trim();
    if (!username || !password) throw new Error('Username and password required');
    const existing = await AsyncStorage.getItem(pwdKey(username));
    if (existing) throw new Error('User already exists');

    await AsyncStorage.setItem(pwdKey(username), password);
    await AsyncStorage.setItem(profileKey(username), JSON.stringify({ username, avatarUri: '' }));
    await AsyncStorage.setItem(KEY_CURRENT, username);
    setUser({ username, avatarUri: '' });
  };

const login = async (username, password) => {
  username = username.trim();

  const stored = await AsyncStorage.getItem(pwdKey(username));
  if (stored == null) {
    throw new Error('Account not found. Please sign up first.');
  }

  if (stored !== password) {
    throw new Error('Invalid credentials');
  }

  let profRaw = await AsyncStorage.getItem(profileKey(username));
  if (!profRaw) {
    await AsyncStorage.setItem(
      profileKey(username),
      JSON.stringify({ username, avatarUri: '' })
    );
    profRaw = await AsyncStorage.getItem(profileKey(username));
  }
  const profile = JSON.parse(profRaw);
  await AsyncStorage.setItem(KEY_CURRENT, username);
  setUser(profile);
};


  const logout = async () => {
    await AsyncStorage.removeItem(KEY_CURRENT);
    setUser(null);
  };

  const changePassword = async (username, oldPwd, newPwd) => {
    const key = pwdKey(username);
    const stored = await AsyncStorage.getItem(key);
    if (stored && stored !== oldPwd) throw new Error('Old password is incorrect');
    await AsyncStorage.setItem(key, newPwd);
  };

  const updateProfile = async ({ username: newUsername, avatarUri }) => {
    if (!user) return;
    const prevUsername = user.username;
    newUsername = (newUsername ?? prevUsername).trim();
    let next = { username: newUsername, avatarUri: avatarUri ?? user.avatarUri };

    // If username is changing, migrate per-user keys (history, lastScore, profile, pwd)
    if (newUsername !== prevUsername) {
      const [oldProfileRaw, oldPwd, oldHistoryRaw, oldLastRaw] = await Promise.all([
        AsyncStorage.getItem(profileKey(prevUsername)),
        AsyncStorage.getItem(pwdKey(prevUsername)),
        AsyncStorage.getItem(historyKey(prevUsername)),
        AsyncStorage.getItem(lastScoreKey(prevUsername)),
      ]);

      // write new keys first
      await Promise.all([
        AsyncStorage.setItem(profileKey(newUsername), JSON.stringify({ ...(oldProfileRaw ? JSON.parse(oldProfileRaw) : {}), username: newUsername, avatarUri: next.avatarUri })),
        oldPwd != null ? AsyncStorage.setItem(pwdKey(newUsername), oldPwd) : Promise.resolve(),
        oldHistoryRaw != null ? AsyncStorage.setItem(historyKey(newUsername), oldHistoryRaw) : Promise.resolve(),
        oldLastRaw != null ? AsyncStorage.setItem(lastScoreKey(newUsername), oldLastRaw) : Promise.resolve(),
      ]);

      // remove old keys (best-effort)
      await Promise.all([
        AsyncStorage.removeItem(profileKey(prevUsername)),
        AsyncStorage.removeItem(pwdKey(prevUsername)),
        AsyncStorage.removeItem(historyKey(prevUsername)),
        AsyncStorage.removeItem(lastScoreKey(prevUsername)),
      ]);

      await AsyncStorage.setItem(KEY_CURRENT, newUsername);
    } else {
      // just update current profile data
      const merged = { ...user, ...next };
      next = merged;
      await AsyncStorage.setItem(profileKey(prevUsername), JSON.stringify(merged));
    }

    setUser(next);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signUp, register: signUp, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
