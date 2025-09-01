import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CategorySelectScreen from '../screens/CategorySelectScreen';
import QuizScreen from '../screens/QuizScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import ResultScreen from '../screens/ResultScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const ResultsStack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: { backgroundColor: '#E39FF6', borderTopColor: 'transparent',},
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#F3E8FF',
        headerStyle: { backgroundColor: '#E39FF6' },
        detachInactiveScreens: true,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> }} 
      />
      <Tab.Screen name="Stats" component={ResultsStackNavigator} options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="podium" size={size} color={color} /> }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} /> }} />
    </Tab.Navigator>
  );
}

function ResultsStackNavigator() {
  return (
    <ResultsStack.Navigator initialRouteName="Analytics">
      <ResultsStack.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ headerShown: false }}
      />
      <ResultsStack.Screen
        name="History"
        component={HistoryScreen}
        options={{ headerShown: false, freezeOnBlur: true  }}
      />
    </ResultsStack.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <Stack.Navigator>
      {user ? ( 
        <>
          {/* Tabs: Home / Result History / Profile */}
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />

          {/* Flow screens outside tabs */}
          <Stack.Screen
            name="CategorySelect"
            component={CategorySelectScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Quiz" component={QuizScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Result" component={ResultScreen} options={{ headerShown: false }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SignUp" component={SignUpScreen} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
}
