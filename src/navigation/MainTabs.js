



// import React, { useState } from 'react';
// import { Text, View } from 'react-native';
// import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
// import { useAuth } from '../context/AuthContext';
// import DashboardScreen from '../screens/DashboardScreen';
// import TransactionsScreen from '../screens/TransactionsScreen';
// import BudgetsScreen from '../screens/BudgetsScreen';
// import ReportsScreen from '../screens/ReportsScreen';
// import ProfileScreen from '../screens/ProfileScreen';

// // Top-tabs navigator rendered at the BOTTOM: tap a tab OR swipe left/right to change screen
// const Tab = createMaterialTopTabNavigator();

// const icons = {
//   Home: 'view-dashboard',
//   Transactions: 'swap-vertical',
//   Budgets: 'target',
//   Reports: 'chart-bar',
//   Profile: 'account',
// };

// const titles = {
//   Home: 'Dashboard',
//   Transactions: 'Transactions',
//   Budgets: 'Budgets',
//   Reports: 'Reports',
//   Profile: 'Profile',
// };

// const screens = [
//   { name: 'Home', component: DashboardScreen },
//   { name: 'Transactions', component: TransactionsScreen },
//   { name: 'Budgets', component: BudgetsScreen },
//   { name: 'Reports', component: ReportsScreen },
//   { name: 'Profile', component: ProfileScreen },
// ];

// export default function MainTabs() {
//   const { colors } = useAuth();
//   const insets = useSafeAreaInsets();
//   const [active, setActive] = useState('Home');

//   return (
//     <View style={{ flex: 1, backgroundColor: colors.bg }}>
//       {/* Header (top-tabs has no built-in header, so we draw it ourselves) */}
//       <View
//         style={{
//           paddingTop: insets.top,
//           height: insets.top + 56,
//           justifyContent: 'center',
//           paddingHorizontal: 16,
//           backgroundColor: colors.bg,
//         }}
//       >
//         <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700' }}>{titles[active]}</Text>
//       </View>

//       <Tab.Navigator
//         initialRouteName="Home"
//         tabBarPosition="bottom"
//         // update the header title whenever a tab becomes active (tap OR swipe)
//         screenListeners={({ route }) => ({
//           focus: () => setActive(route.name),
//         })}
//         screenOptions={{
//           swipeEnabled: true, // <-- swipe left / right to switch tabs
//           lazy: true,
//           lazyPreloadDistance: 0,
//           sceneStyle: { backgroundColor: colors.bg },
//           tabBarShowIcon: true,
//           tabBarShowLabel: true,
//           tabBarActiveTintColor: colors.primaryLight || colors.primary,
//           tabBarInactiveTintColor: colors.dim,
//           tabBarPressColor: 'transparent',
//           tabBarStyle: {
//             backgroundColor: colors.card,
//             borderTopWidth: 1,
//             borderTopColor: colors.border,
//             paddingBottom: insets.bottom,
//             elevation: 0,
//             shadowOpacity: 0,
//           },
//           tabBarItemStyle: { paddingHorizontal: 0, paddingVertical: 6 },
//           tabBarLabelStyle: { fontSize: 11, fontWeight: '600', textTransform: 'none', margin: 0, marginTop: 2 },
//           // thin indicator line on the top edge of the active tab
//           tabBarIndicatorStyle: {
//             top: 0,
//             bottom: undefined,
//             height: 3,
//             borderRadius: 2,
//             backgroundColor: colors.primaryLight || colors.primary,
//           },
//         }}
//       >
//         {screens.map(({ name, component }) => (
//           <Tab.Screen
//             key={name}
//             name={name}
//             component={component}
//             options={{
//               title: titles[name],
//               tabBarIcon: ({ color }) => <Icon name={icons[name]} size={22} color={color} />,
//             }}
//           />
//         ))}
//       </Tab.Navigator>
//     </View>
//   );
// }

import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import DashboardScreen from '../screens/DashboardScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import BudgetsScreen from '../screens/BudgetsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { useEffect } from 'react'; // ager React import er sathe jog korte paren
import { useData } from '../context/DataContext';
import { runRecurring } from '../screens/RecurringScreen';

// Top-tabs navigator rendered at the BOTTOM: tap a tab OR swipe left/right to change screen
const Tab = createMaterialTopTabNavigator();

const icons = {
  Home: 'view-dashboard',
  Transactions: 'swap-vertical',
  Budgets: 'target',
  Reports: 'chart-bar',
  Profile: 'account',
};

const titles = {
  Home: 'Dashboard',
  Transactions: 'Transactions',
  Budgets: 'Budgets',
  Reports: 'Reports',
  Profile: 'Profile',
};

const screens = [
  { name: 'Home', component: DashboardScreen },
  { name: 'Transactions', component: TransactionsScreen },
  { name: 'Budgets', component: BudgetsScreen },
  { name: 'Reports', component: ReportsScreen },
  { name: 'Profile', component: ProfileScreen },
];

export default function MainTabs() {
  const { colors } = useAuth();
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState('Home');
  const navRef = useRef(null);

  const handleBack = () => {
    const nav = navRef.current;
    if (!nav) return;
    if (nav.canGoBack()) nav.goBack();
    else nav.navigate('Home');
  };


const { addTransaction } = useData();
useEffect(() => {
  runRecurring(addTransaction);
}, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header (top-tabs has no built-in header, so we draw it ourselves) */}
      <View
        style={{
          paddingTop: insets.top,
          height: insets.top + 56,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          backgroundColor: colors.bg,
        }}
      >
        {active !== 'Home' && (
          <Pressable
            onPress={handleBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => ({ marginRight: 12, opacity: pressed ? 0.5 : 1 })}
          >
            <Icon name="arrow-left" size={24} color={colors.text} />
          </Pressable>
        )}
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '700' }}>{titles[active]}</Text>
      </View>

      <Tab.Navigator
        initialRouteName="Home"
        backBehavior="history" // back returns to the previously visited tab
        tabBarPosition="bottom"
        // update the header title whenever a tab becomes active (tap OR swipe)
        screenListeners={({ route, navigation }) => ({
          focus: () => {
            navRef.current = navigation;
            setActive(route.name);
          },
        })}
        screenOptions={{
          swipeEnabled: true, // <-- swipe left / right to switch tabs
          lazy: true,
          lazyPreloadDistance: 0,
          sceneStyle: { backgroundColor: colors.bg },
          tabBarShowIcon: true,
          tabBarShowLabel: true,
          tabBarActiveTintColor: colors.primaryLight || colors.primary,
          tabBarInactiveTintColor: colors.dim,
          tabBarPressColor: 'transparent',
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarItemStyle: { paddingHorizontal: 0, paddingVertical: 6 },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', textTransform: 'none', margin: 0, marginTop: 2 },
          // thin indicator line on the top edge of the active tab
          tabBarIndicatorStyle: {
            top: 0,
            bottom: undefined,
            height: 3,
            borderRadius: 2,
            backgroundColor: colors.primaryLight || colors.primary,
          },
        }}
      >
        {screens.map(({ name, component }) => (
          <Tab.Screen
            key={name}
            name={name}
            component={component}
            options={{
              title: titles[name],
              tabBarIcon: ({ color }) => <Icon name={icons[name]} size={22} color={color} />,
            }}
          />
        ))}
      </Tab.Navigator>
    </View>
  );
}