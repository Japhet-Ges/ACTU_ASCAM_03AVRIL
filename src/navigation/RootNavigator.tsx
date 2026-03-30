import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen } from '../screens/LoginScreen';
import { OpenPlanScreen } from '../screens/OpenPlanScreen';
import { useAuthStore } from '../store/authStore';
import { usePlanStore } from '../store/planStore';
import { MainTabNavigator } from './MainTabNavigator';

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  OpenPlan: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const user = useAuthStore((s) => s.user);
  const fetchMyPlans = usePlanStore((s) => s.fetchMyPlans);

  useEffect(() => {
    if (user) {
      fetchMyPlans(user.id);
    }
  }, [user, fetchMyPlans]);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen name="OpenPlan" component={OpenPlanScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
