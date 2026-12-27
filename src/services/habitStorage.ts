import * as FileSystem from 'expo-file-system/legacy';
import type {JournalAdapter} from '../domain/progressJournal';

/** Two alternating local files; no network or cloud credentials. */
const name=(slot:0|1)=>{
  if(!FileSystem.documentDirectory)throw new Error('Local storage is unavailable');
  return FileSystem.documentDirectory+'last-habit-progress-'+slot+'.json';
};
export const habitStorage:JournalAdapter={
  async read(slot){const uri=name(slot);const info=await FileSystem.getInfoAsync(uri);return info.exists?FileSystem.readAsStringAsync(uri):null;},
  async write(slot,data){await FileSystem.writeAsStringAsync(name(slot),data);},
};
