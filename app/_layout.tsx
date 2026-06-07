import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { ThemeProvider, useTheme } from '../ThemeContext';

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  return <Text style={{ fontSize: 22, opacity: color === '#9b59b6' ? 1 : 0.45 }}>{emoji}</Text>;
}

function TabsLayout() {
  const { theme } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e8d5f5',
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          elevation: 12,
          shadowColor: '#9b59b6',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.12,
          shadowRadius: 10,
        },
        tabBarActiveTintColor: '#9b59b6',
        tabBarInactiveTintColor: '#c4b5fd',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index"        options={{ title: 'Home',     tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} /> }} />
      <Tabs.Screen name="cart"         options={{ title: 'Cart',     tabBarIcon: ({ color }) => <TabIcon emoji="🛒" color={color} /> }} />
      <Tabs.Screen name="orders"       options={{ title: 'Orders',   tabBarIcon: ({ color }) => <TabIcon emoji="📦" color={color} /> }} />
      <Tabs.Screen name="wishlist"     options={{ title: 'Wishlist', tabBarIcon: ({ color }) => <TabIcon emoji="❤️" color={color} /> }} />
      <Tabs.Screen name="profile"      options={{ title: 'Profile',  tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} /> }} />
      <Tabs.Screen name="login"         options={{ href: null }} />
      <Tabs.Screen name="signup"        options={{ href: null }} />
      <Tabs.Screen name="address"       options={{ href: null }} />
      <Tabs.Screen name="admin"         options={{ href: null }} />
      <Tabs.Screen name="coupons"       options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="editprofile"   options={{ href: null }} />
      <Tabs.Screen name="productdetail" options={{ href: null }} />
    </Tabs>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <TabsLayout />
    </ThemeProvider>
  );
}
