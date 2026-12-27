import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { MILESTONES, HABITS } from '../../domain/habitEngine';
import { useHabitProgress } from '../../components/HabitProgressProvider';
import { Page, palette, ProgressBar, StorageStatus, styles } from '../../components/refuge-ui';

export default function RefugeScreen() {
  const { summary } = useHabitProgress();
  return <Page>
    <View style={{gap:6}}>
      <Text style={styles.title}>Your refuge</Text>
      <Text style={styles.muted}>Small actions, lasting progress.</Text>
    </View>
    <StorageStatus/>
    {summary && <>
      <View style={local.stats}>
        {([{label:'Check-ins',value:summary.total},{label:'Active days',value:summary.activeDays},{label:'Supplies',value:summary.supplies}]).map(item=><View key={item.label} style={local.stat}><Text style={local.number}>{item.value}</Text><Text style={styles.muted}>{item.label}</Text></View>)}
      </View>
      <View style={styles.panel}>
        <Text style={styles.heading}>Last seven days</Text>
        <View style={local.week}>
          {summary.week.map(({date,count})=><View key={date} style={local.day} accessibilityLabel={`${date}: ${count} of ${HABITS.length} check-ins`}>
            <Text style={local.count}>{count}</Text>
            <View style={local.bar}><View style={{height:`${count/HABITS.length*100}%`,backgroundColor:palette.accent,borderRadius:5,width:'100%'}}/></View>
            <Text style={local.dayText}>{new Date(date+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})}</Text>
          </View>)}
        </View>
        <Text style={styles.muted}>Every day is a new chance; skipped days do not remove progress.</Text>
      </View>
      <View style={styles.panel}>
        <Text style={styles.heading}>Restoration milestones</Text>
        <ProgressBar value={summary.achieved/MILESTONES.length} label="Refuge milestones completed"/>
        {MILESTONES.map(m=>{
          const unlocked=summary.supplies>=m.cost;
          return <View key={m.id} style={local.milestone}>
            <View style={[local.marker,unlocked&&{borderColor:palette.green}]}><Feather name={m.icon} size={22} color={unlocked?palette.green:palette.muted}/></View>
            <View style={{flex:1,gap:4}}>
              <Text style={local.milestoneTitle}>{m.label}</Text>
              <Text style={styles.muted}>{m.description}</Text>
              <Text style={{color:unlocked?palette.green:palette.accent,fontSize:13,fontWeight:'700'}}>{unlocked?'Restored':`${m.cost} supplies required`}</Text>
            </View>
          </View>;
        })}
      </View>
    </>}
  </Page>;
}
const local=StyleSheet.create({
  stats:{flexDirection:'row',gap:8},
  stat:{flex:1,alignItems:'center',padding:10,borderRadius:13,borderWidth:1,borderColor:palette.border,backgroundColor:palette.surface,gap:5},
  number:{color:palette.accent,fontSize:24,fontWeight:'800'},
  week:{flexDirection:'row',justifyContent:'space-between',gap:4},
  day:{flex:1,gap:5,alignItems:'center'},
  bar:{height:94,width:'70%',borderRadius:5,backgroundColor:palette.raised,justifyContent:'flex-end',overflow:'hidden'},
  count:{color:palette.text,fontWeight:'700'},
  dayText:{color:palette.muted,fontSize:11},
  milestone:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomColor:palette.border,borderBottomWidth:1},
  marker:{height:46,width:46,borderRadius:14,borderWidth:1,borderColor:palette.border,backgroundColor:palette.raised,alignItems:'center',justifyContent:'center'},
  milestoneTitle:{fontSize:16,color:palette.text,fontWeight:'700'},
});
