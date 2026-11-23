// Who may write which part of a learner's book, what each role may see, and when a certificate may be issued.
// Pure functions (no database). A copy of the key rules lives in client/src/rules.js. Keep the two in sync.
import {summarize} from './scoring.js';

const TEACHER_ONLY=/^(v\d+_\d+|vc\d+_\d+|v_obs|f[0-2][nfds]|q[0-3]|m_theory|d_start|d_end|cp[0-7]|ca[0-7]|sig_school)$/;
const COMPANY_ONLY=/^(e\d+_\d+|e_com|e_at|e_on|e_name|a[1-4][0-5]c|rs[1-4]|sig_company|sig_learner_ok|sig_learner_ok_by|sig_learner_ok_on)$/;
// school visit and interview marks: only the school supervisor (teacher) sees these
const TEACHER_PRIVATE=/^(v\d+_\d+|vc\d+_\d+|v_obs|f[0-2][nfds]|q[0-3]|m_theory)$/;
const SIGS=['sig_learner','sig_company','sig_school'];
const SIG_OK=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
export const MAX_SIG=80000;

export const owner=k=>TEACHER_ONLY.test(k)?'teacher':COMPANY_ONLY.test(k)?'company':'learner';
export const canWrite=(role,k)=>owner(k)===role;
export const isPrivate=k=>TEACHER_PRIVATE.test(k);

// Keeps only the fields this role may write. Returns the changes to save.
export function filterChanges(role,ch,current={}){
  const out={};
  for(const [k,v] of Object.entries(ch||{})){
    if(!canWrite(role,k))continue;
    if(SIGS.includes(k)){
      if(v!==''&&v!==null&&!(typeof v==='string'&&v.length<=MAX_SIG&&SIG_OK.test(v)))continue;
      out[k]=v||'';
    }else if(typeof v==='string'&&v.length>5000)continue;
    else out[k]=v;
  }
  const next={...current,...out};
  if(role==='learner'){
    // a new or removed signature has to be approved again by the company supervisor
    if('sig_learner' in out&&out.sig_learner!==current.sig_learner){out.sig_learner_ok='';out.sig_learner_ok_by='';out.sig_learner_ok_on=''}
    // un-signing a day removes the company's approval of that day
    for(let w=1;w<=4;w++)for(let i=0;i<6;i++)if(`a${w}${i}l` in out&&!out[`a${w}${i}l`])out[`a${w}${i}c`]='';
  }
  if(role==='company'){
    // the company can only approve what the learner has signed
    if(out.sig_learner_ok&&!next.sig_learner)out.sig_learner_ok='';
    for(let w=1;w<=4;w++)for(let i=0;i<6;i++){const c=`a${w}${i}c`;if(out[c]&&!next[`a${w}${i}l`])out[c]=''}
  }
  return out;
}
// Full replacement by the learner: keep what the teacher and company wrote, replace the learner's own part.
export function replaceByLearner(old,data){
  const keep={};
  for(const [k,v] of Object.entries(old||{}))if(!canWrite('learner',k))keep[k]=v;
  return {...keep,...filterChanges('learner',data,keep)};
}
export function visibleTo(role,d){
  if(role==='teacher'||role==='admin')return d||{};
  const out={};
  for(const [k,v] of Object.entries(d||{}))if(!isPrivate(k))out[k]=v;
  return out;
}

const filled=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
// Why a certificate cannot be issued yet. Empty list = ready.
export function certMissing(d={},today=new Date().toISOString().slice(0,10)){
  const m=[];
  for(const k of ['l_name','p_name','l_trade','c_name','d_start','d_end'])if(!filled(d[k])){m.push({code:'profile'});break}
  if(filled(d.d_end)&&String(d.d_end)>today)m.push({code:'not_finished',date:String(d.d_end)});
  if(!d.sig_learner||d.sig_learner_ok!=='1')m.push({code:'signature'});
  let approved=0,open=0;
  for(let w=1;w<=4;w++)for(let i=0;i<6;i++){
    const s=d[`a${w}${i}s`];if(!s)continue;
    const ok=!!d[`a${w}${i}c`];
    if(ok)approved++;else if(!String(s).startsWith('Absent'))open++;
  }
  if(!approved)m.push({code:'no_attendance'});
  if(open)m.push({code:'unapproved_days',n:open});
  if(!(summarize(d).evalScore>0))m.push({code:'evaluation'});
  if(![0,1,2,3].every(i=>!isNaN(parseFloat(d['q'+i]))))m.push({code:'interview'});
  if(isNaN(parseFloat(d.m_theory)))m.push({code:'theory'});
  return m;
}
