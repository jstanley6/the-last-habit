import {emptyProgress,validateProgress} from './habitEngine.ts';
import type {Progress} from './habitEngine.ts';

export interface JournalAdapter {
  read(slot:0|1):Promise<string|null>;
  write(slot:0|1,data:string):Promise<void>;
}
export type Snapshot={state:Progress;recovered:boolean};
const MAX_RECORD_BYTES=2_000_000;

// Non-cryptographic integrity check to detect accidental corruption only.
function checksum(text:string) {
  let hash=2166136261;
  for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
}
export function encodeProgress(state:Progress):string {
  const payload=JSON.stringify(validateProgress(state));
  return JSON.stringify({payload,checksum:checksum(payload)});
}
export function decodeProgress(raw:string):Progress {
  if(typeof raw!=='string'||raw.length>MAX_RECORD_BYTES)throw new Error('Invalid progress record');
  const record=JSON.parse(raw);
  if(!record||typeof record.payload!=='string'||record.checksum!==checksum(record.payload))throw new Error('Progress integrity check failed');
  return validateProgress(JSON.parse(record.payload));
}

export async function readProgress(adapter:JournalAdapter):Promise<Snapshot> {
  const raw=await Promise.all([adapter.read(0),adapter.read(1)]);
  const valid:{slot:number;state:Progress}[]=[];
  let invalid=0;
  for(let slot=0;slot<2;slot++){
    const value=raw[slot];
    if(value===null)continue;
    try{const state=decodeProgress(value);
      if(state.revision%2!==slot)throw new Error('Progress slot mismatch');
      valid.push({slot,state});
    }catch{invalid++;}
  }
  if(!valid.length){
    if(invalid)throw new Error('Saved progress could not be recovered. Your files have not been overwritten.');
    return {state:emptyProgress(),recovered:false};
  }
  valid.sort((a,b)=>b.state.revision-a.state.revision);
  return {state:valid[0].state,recovered:invalid>0};
}

/** Caller serializes user edits; this also rejects stale sequential writes. */
export async function saveProgress(adapter:JournalAdapter,before:Progress,after:Progress):Promise<void> {
  before=validateProgress(before);after=validateProgress(after);
  const latest=await readProgress(adapter);
  if(encodeProgress(latest.state)!==encodeProgress(before))throw new Error('Progress changed. Reload before trying again.');
  if(encodeProgress(before)===encodeProgress(after))return;
  if(after.revision!==before.revision+1)throw new Error('Invalid progress transition');
  const slot=(after.revision%2) as 0|1;
  const encoded=encodeProgress(after);
  await adapter.write(slot,encoded);
  const verified=await adapter.read(slot);
  if(verified===null||encodeProgress(decodeProgress(verified))!==encoded)throw new Error('Save verification failed; reopen the app before making another change.');
}
