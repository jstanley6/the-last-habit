import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { palette } from '../components/refuge-ui';

export const unstable_settings = { anchor:'(tabs)' };
const theme = {...DarkTheme,colors:{...DarkTheme.colors,background:palette.background,card:palette.surface,text:palette.text,primary:palette.accent,border:palette.border}};
export default function RootLayout() {
  return <ThemeProvider value={theme}>
    <Stack><Stack.Screen name="(tabs)" options={{headerShown:false}}/><Stack.Screen name="modal" options={{presentation:'modal',title:'About'}}/></Stack>
    <StatusBar style="light"/>
  </ThemeProvider>;
}
