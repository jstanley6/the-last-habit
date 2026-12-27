import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { HabitProgressProvider } from '../../components/HabitProgressProvider';
import { palette } from '../../components/refuge-ui';

export default function TabLayout() {
  return <HabitProgressProvider>
    <Tabs screenOptions={{ headerShown:false,tabBarActiveTintColor:palette.accent,tabBarInactiveTintColor:palette.muted,
      tabBarStyle:{backgroundColor:palette.surface,borderTopColor:palette.border,...Platform.select({web:{height:67,paddingTop:4,paddingBottom:9},default:{}})},
      tabBarLabelStyle:{fontSize:12,fontWeight:'700'},sceneStyle:{backgroundColor:palette.background} }}>
      <Tabs.Screen name="index" options={{title:'Today',tabBarIcon:({color,size})=><Feather name="calendar" color={color} size={size}/>}}/>
      <Tabs.Screen name="explore" options={{title:'Refuge',tabBarIcon:({color,size})=><Feather name="compass" color={color} size={size}/>}}/>
    </Tabs>
  </HabitProgressProvider>;
}
