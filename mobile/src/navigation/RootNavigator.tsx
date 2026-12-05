import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { type LinkingOptions, NavigationContainer, type NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';
import { HomeScreen } from '../screens/home/HomeScreen';
import {
  WfCookHubScreen, WfCookingScreen, WfDishDetailScreen, WfExploreScreen, WfExtensionsScreen, WfHomeScreen,
  WfMarketScreen, WfMealEditScreen, WfProfileScreen, WfTrayDetailScreen,
} from '../screens/wireframe/screens';
import { colors } from '../constants/theme';

export type TabParamList = {
  WfHome: undefined;
  Explore: undefined;
  Cook: undefined;
  Market: undefined;
  Profile: undefined;
};

/**
 * Mọi route phải khai báo trong RootStackParamList.
 * Nhờ vậy `navigation.navigate('...')` được kiểm tra type, gõ sai tên là lỗi compile.
 */
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Home: undefined;
  DishDetail: { id: string };
  TrayDetail: { id: string };
  Cooking: { dishIds: string[] };
  MealEdit: { meal: string };
  Extensions: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

type IconName = ComponentProps<typeof Ionicons>['name'];
// Tab đang chọn: icon đặc; tab khác: icon viền (một kiểu mỗi trạng thái).
const icon = (name: string) => ({ focused, color }: { focused: boolean; color: string }) => (
  <Ionicons name={(focused ? name : `${name}-outline`) as IconName} size={24} color={color} />
);

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        // (6) Tiện ích: nút góc trên phải, ngoài tab bar.
        headerRight: () => (
          <Pressable
            onPress={() => navigation.getParent()?.navigate('Extensions')}
            accessibilityRole="button"
            accessibilityLabel="Mở tiện ích"
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: 4 }}
          >
            <Ionicons name="apps-outline" size={24} color={colors.primary} />
          </Pressable>
        ),
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        tabBarActiveTintColor: colors.primary,
        sceneStyle: { backgroundColor: colors.background },
      })}
    >
      <Tab.Screen name="WfHome" component={WfHomeScreen} options={{ title: 'Trang chủ', tabBarIcon: icon('home') }} />
      <Tab.Screen name="Explore" component={WfExploreScreen} options={{ title: 'Khám phá', tabBarIcon: icon('compass') }} />
      <Tab.Screen name="Cook" component={WfCookHubScreen} options={{ title: 'Nấu ăn', tabBarIcon: icon('flame') }} />
      <Tab.Screen name="Market" component={WfMarketScreen} options={{ title: 'Đi chợ', tabBarIcon: icon('cart') }} />
      <Tab.Screen name="Profile" component={WfProfileScreen} options={{ title: 'Hồ sơ', tabBarIcon: icon('person') }} />
    </Tab.Navigator>
  );
}

// Deep link: mở thẳng từng màn qua URL (web/Expo), tiện chụp tài liệu và test.
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [],
  config: {
    screens: {
      Tabs: { screens: { WfHome: '', Explore: 'explore', Cook: 'cook', Market: 'market', Profile: 'profile' } },
      Home: 'server',
      DishDetail: 'dish/:id',
      TrayDetail: 'tray/:id',
      Cooking: { path: 'cooking/:dishIds', parse: { dishIds: (v: string) => v.split(',') }, stringify: { dishIds: (v: string[]) => v.join(',') } },
      MealEdit: 'meal/:meal',
      Extensions: 'tools',
    },
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName="Tabs"
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Kết nối server' }} />
        <Stack.Screen name="DishDetail" component={WfDishDetailScreen} options={{ title: 'Chi tiết món' }} />
        <Stack.Screen name="TrayDetail" component={WfTrayDetailScreen} options={{ title: 'Chi tiết mâm cơm' }} />
        <Stack.Screen name="Cooking" component={WfCookingScreen} options={{ title: 'Hướng dẫn nấu' }} />
        <Stack.Screen name="MealEdit" component={WfMealEditScreen} options={{ title: 'Tuỳ chỉnh bữa' }} />
        <Stack.Screen name="Extensions" component={WfExtensionsScreen} options={{ title: 'Tiện ích', presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
