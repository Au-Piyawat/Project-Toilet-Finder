import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';

// auth
import HomeScreen from '../screens/auth/HomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';

// admin
import FacultyListScreen from '../screens/admin/FacultyListScreen';
import AddFacultyScreen from '../screens/admin/AddFacultyScreen';
import BuildingListScreen from '../screens/admin/BuildingListScreen';
import AddBuildingScreen from '../screens/admin/AddBuildingScreen';
import ToiletFormScreen from '../screens/admin/ToiletFormScreen';
import AdminToiletDetailScreen from '../screens/admin/AdminToiletDetailScreen';
import DashboardScreen from '../screens/admin/DashboardScreen';
import ReportListScreen from '../screens/admin/ReportListScreen';

// user
import NearbyToiletsScreen from '../screens/user/NearbyToiletsScreen';
import UserToiletDetailScreen from '../screens/user/UserToiletDetailScreen';
import ReportProblemScreen from '../screens/user/ReportProblemScreen';
import NavigateMapScreen from '../screens/user/NavigateMapScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={ROUTES.HOME} screenOptions={{ headerShown: false }}>
        <Stack.Screen name={ROUTES.HOME} component={HomeScreen} />
        <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
        <Stack.Screen name={ROUTES.SIGN_UP} component={SignUpScreen} />

        <Stack.Screen name={ROUTES.FACULTY_LIST} component={FacultyListScreen} />
        <Stack.Screen name={ROUTES.ADD_FACULTY} component={AddFacultyScreen} />
        <Stack.Screen name={ROUTES.BUILDING_LIST} component={BuildingListScreen} />
        <Stack.Screen name={ROUTES.ADD_BUILDING} component={AddBuildingScreen} />
        <Stack.Screen name={ROUTES.TOILET_FORM} component={ToiletFormScreen} />
        <Stack.Screen name={ROUTES.ADMIN_TOILET_DETAIL} component={AdminToiletDetailScreen} />
        <Stack.Screen name={ROUTES.DASHBOARD} component={DashboardScreen} />
        <Stack.Screen name={ROUTES.REPORT_LIST} component={ReportListScreen} />

        <Stack.Screen name={ROUTES.NEARBY_TOILETS} component={NearbyToiletsScreen} />
        <Stack.Screen name={ROUTES.USER_TOILET_DETAIL} component={UserToiletDetailScreen} />
        <Stack.Screen name={ROUTES.REPORT_PROBLEM} component={ReportProblemScreen} />
        <Stack.Screen name={ROUTES.NAVIGATE_MAP} component={NavigateMapScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
