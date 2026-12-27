import { Feather } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabitProgress } from './HabitProgressProvider';

export const palette = { background:'#0E1819', surface:'#192728', raised:'#213333', border:'#354746', text:'#F1F2E8', muted:'#B7C8C2', accent:'#F2BE80', green:'#A4D5B6' };

export function Page({ children }: React.PropsWithChildren) {
  return <SafeAreaView edges={['top','left','right']} style={styles.safe}>
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>{children}</View>
    </ScrollView>
  </SafeAreaView>;
}

export function StorageStatus() {
  const { progress, busy, message, retry } = useHabitProgress();
  if (busy && !progress) return <View style={styles.notice}><ActivityIndicator color={palette.accent}/><Text style={styles.muted}>Loading your refuge…</Text></View>;
  if (!message && progress) return null;
  return <View style={styles.notice}>
    <Feather name="info" color={palette.accent} size={20}/>
    <View style={{flex:1,gap:8}}>
      <Text style={styles.muted} accessibilityLiveRegion="polite">{message ?? 'Progress unavailable.'}</Text>
      {!progress && <Pressable accessibilityRole="button" disabled={busy} onPress={() => void retry()} style={styles.retry}><Text style={{color:palette.accent,fontWeight:'700'}}>Retry loading</Text></Pressable>}
    </View>
  </View>;
}

export function ProgressBar({ value, label }: { value:number;label:string }) {
  const percent = Math.round(Math.max(0,Math.min(1,value))*100);
  return <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{min:0,max:100,now:percent}} style={styles.track}>
    <View style={[styles.fill,{width:`${percent}%`}]}/>
  </View>;
}

export const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:palette.background},
  container:{paddingHorizontal:20,paddingTop:14,paddingBottom:32,alignItems:'center'},
  content:{width:'100%',maxWidth:680,gap:20},
  title:{color:palette.text,fontSize:30,fontWeight:'800',letterSpacing:-0.7},
  heading:{color:palette.text,fontSize:21,fontWeight:'700'},
  muted:{color:palette.muted,fontSize:14,lineHeight:21},
  body:{color:palette.text,fontSize:16,lineHeight:23},
  panel:{backgroundColor:palette.surface,borderWidth:1,borderColor:palette.border,borderRadius:18,padding:16,gap:14},
  notice:{flexDirection:'row',alignItems:'center',gap:12,padding:14,backgroundColor:palette.raised,borderRadius:12},
  retry:{minHeight:44,justifyContent:'center',alignSelf:'flex-start'},
  track:{height:8,backgroundColor:palette.border,borderRadius:5,overflow:'hidden'},
  fill:{height:8,backgroundColor:palette.accent,borderRadius:5},
});
