import { Link } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { HABITS, UNITS_PER_HABIT } from '../../domain/habitEngine';
import { useHabitProgress } from '../../components/HabitProgressProvider';
import { Page, palette, ProgressBar, StorageStatus, styles } from '../../components/refuge-ui';

const hero = require('../../assets/images/refuge-hero.jpg');
export default function TodayScreen() {
  const { summary, checked, toggle, busy, day } = useHabitProgress();
  const date = new Date(day + 'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  return <Page>
    <View style={local.header}>
      <View style={{flex:1,gap:4}}>
        <Text style={local.brand}>THE LAST HABIT</Text>
        <Text style={styles.title}>One day at a time.</Text>
        <Text style={styles.muted}>{date}</Text>
      </View>
      <View style={local.supply}><Feather name="box" size={20} color={palette.accent}/><Text style={local.supplyText}>{summary?.supplies ?? '—'}</Text><Text style={local.small}>Supplies</Text></View>
    </View>
    <ImageBackground source={hero} style={local.hero} imageStyle={{borderRadius:20}} accessibilityIgnoresInvertColors>
      <View style={local.heroShade}>
        <Text style={local.eyebrow}>YOUR REFUGE</Text>
        <Text style={local.heroTitle}>{summary?.current.label ?? 'First Light'}</Text>
        <Text style={local.heroBody}>{summary?.current.description ?? 'A refuge worth rebuilding.'}</Text>
      </View>
    </ImageBackground>
    <StorageStatus/>
    <View style={styles.panel}>
      <View style={local.sectionHeader}><Text style={styles.heading}>Today’s check-ins</Text><Text style={local.amount}>{summary?.today ?? '—'} / {HABITS.length}</Text></View>
      <ProgressBar value={(summary?.today ?? 0)/HABITS.length} label="Today's check-ins"/>
      <Text style={styles.muted}>Every check-in earns {UNITS_PER_HABIT} fictional supplies. Undo a check-in by tapping it again.</Text>
      {HABITS.map(habit => {
        const complete = checked.includes(habit.id);
        return <Pressable key={habit.id} accessibilityRole="checkbox" accessibilityLabel={habit.label} accessibilityHint={complete?'Undo this check-in':'Mark this check-in complete'} accessibilityState={{checked:complete,disabled:busy||!summary}} aria-checked={complete} aria-disabled={busy||!summary} disabled={busy||!summary} onPress={() => void toggle(habit.id)} style={({pressed})=>[local.habit,complete&&local.completed,pressed&&{opacity:0.85}]}>
          <View style={local.icon}><Feather name={habit.icon} size={21} color={complete?palette.green:palette.accent}/></View>
          <View style={{flex:1,gap:3}}><Text style={local.habitTitle}>{habit.label}</Text><Text style={styles.muted}>{habit.description}</Text></View>
          <Feather name={complete?'check-circle':'circle'} size={25} color={complete?palette.green:palette.muted}/>
        </Pressable>;
      })}
    </View>
    {summary && <View style={styles.panel}>
      <Text style={styles.heading}>{summary.next ? 'Next: '+summary.next.label : 'Refuge complete'}</Text>
      <ProgressBar value={summary.fraction} label="Progress toward next refuge milestone"/>
      <Text style={styles.muted}>{summary.next ? `${summary.next.cost-summary.supplies} supplies to go` : 'All five refuge milestones reached. Keep checking in at your own pace.'}</Text>
    </View>}
    <View style={local.footer}><Feather name="shield" size={16} color={palette.muted}/><Text style={styles.muted}>Saved on this device. No missed-day penalties.</Text></View>
    <Link href="/modal" style={{color:palette.accent,paddingVertical:12,fontSize:14,fontWeight:'700'}}>About local storage</Link>
  </Page>;
}

const local=StyleSheet.create({
  header:{flexDirection:'row',alignItems:'center',gap:12},
  brand:{fontSize:12,letterSpacing:2,color:palette.accent,fontWeight:'800'},
  supply:{alignItems:'center',gap:1,backgroundColor:palette.surface,borderRadius:16,padding:12,borderColor:palette.border,borderWidth:1},
  supplyText:{color:palette.accent,fontSize:21,fontWeight:'800'},
  small:{color:palette.muted,fontSize:11},
  hero:{height:220,borderRadius:20,overflow:'hidden',justifyContent:'flex-end',backgroundColor:palette.raised},
  heroShade:{backgroundColor:'rgba(10,18,19,0.86)',padding:15,gap:4},
  eyebrow:{color:palette.accent,fontSize:11,fontWeight:'800',letterSpacing:1.6},
  heroTitle:{color:palette.text,fontSize:27,fontWeight:'800'},
  heroBody:{color:palette.text,fontSize:14,lineHeight:20},
  sectionHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},
  amount:{color:palette.accent,fontSize:16,fontWeight:'700'},
  habit:{minHeight:66,flexDirection:'row',alignItems:'center',gap:12,padding:12,borderRadius:13,borderWidth:1,borderColor:palette.border,backgroundColor:palette.raised},
  completed:{borderColor:palette.green,backgroundColor:'#203C34'},
  icon:{width:32,alignItems:'center'},
  habitTitle:{color:palette.text,fontSize:16,fontWeight:'700'},
  footer:{flexDirection:'row',gap:8,alignItems:'center',flexWrap:'wrap'},
});
