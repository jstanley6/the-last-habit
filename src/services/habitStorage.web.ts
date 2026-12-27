import type {JournalAdapter} from '../domain/progressJournal';
const name=(slot:0|1)=>'last-habit-progress-'+slot;
export const habitStorage:JournalAdapter={
  async read(slot){return window.localStorage.getItem(name(slot));},
  async write(slot,data){window.localStorage.setItem(name(slot),data);},
};
