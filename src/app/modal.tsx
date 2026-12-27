import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { Page, palette, styles } from '../components/refuge-ui';

export default function AboutScreen() {
  return <Page>
    <Text style={styles.title}>About your refuge</Text>
    <View style={styles.panel}>
      <Text style={styles.heading}>Your progress stays here</Text>
      <Text style={styles.body}>The app saves check-ins on this device without an account or paid subscription. There is no cloud sync. Clearing app data, browser storage, or uninstalling can remove your progress.</Text>
      <Text style={styles.body}>Supplies are fictional and have no cash value. No missed-day penalties apply. Undoing a check-in adjusts the supplies and milestones earned from it.</Text>
      <Text style={styles.muted}>The Last Habit is a personal organization tool, not medical advice.</Text>
    </View>
    <Link href="/" dismissTo style={{color:palette.accent,fontSize:16,paddingVertical:12,fontWeight:'700'}}>Back to Today</Link>
  </Page>;
}
