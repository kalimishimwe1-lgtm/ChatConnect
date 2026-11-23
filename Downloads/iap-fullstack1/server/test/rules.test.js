import test from 'node:test';
import assert from 'node:assert/strict';
import {owner,filterChanges,replaceByLearner,visibleTo,certMissing} from '../src/rules.js';
const png='data:image/png;base64,iVBORw0KGgo=';

test('owners of fields',()=>{
  assert.equal(owner('l_name'),'learner');assert.equal(owner('l_parenttel'),'learner');
  assert.equal(owner('q1'),'teacher');assert.equal(owner('m_theory'),'teacher');assert.equal(owner('v2_1'),'teacher');
  assert.equal(owner('a10c'),'company');assert.equal(owner('a10l'),'learner');assert.equal(owner('e0_1'),'company');assert.equal(owner('sig_learner_ok'),'company');
});
test('a learner cannot write marks, approvals or visit data',()=>{
  const o=filterChanges('learner',{l_name:'A',q0:'5',m_theory:'20',a10c:'1',sig_learner_ok:'1',e0_0:'5',v0_0:'5'},{});
  assert.deepEqual(o,{l_name:'A'});
});
test('a company cannot write learner or teacher fields',()=>{
  assert.deepEqual(filterChanges('company',{l_name:'X',q0:'5',e0_0:'4'},{}),{e0_0:'4'});
});
test('company can approve a day only when the learner signed it',()=>{
  assert.deepEqual(filterChanges('company',{a10c:'1'},{}),{a10c:''});
  assert.deepEqual(filterChanges('company',{a10c:'1'},{a10l:'1'}),{a10c:'1'});
});
test('un-signing a day removes the approval; a new signature needs new approval',()=>{
  assert.equal(filterChanges('learner',{a10l:''},{a10l:'1',a10c:'1'}).a10c,'');
  const o=filterChanges('learner',{sig_learner:png},{sig_learner:'data:image/png;base64,AAAA',sig_learner_ok:'1'});
  assert.equal(o.sig_learner_ok,'');
});
test('company cannot approve a signature that does not exist',()=>{
  assert.equal(filterChanges('company',{sig_learner_ok:'1'},{}).sig_learner_ok,'');
  assert.equal(filterChanges('company',{sig_learner_ok:'1'},{sig_learner:png}).sig_learner_ok,'1');
});
test('signature must be a small png data url',()=>{
  assert.deepEqual(filterChanges('learner',{sig_learner:'http://x/y.png'},{}),{});
  assert.deepEqual(filterChanges('learner',{sig_learner:'data:image/svg+xml;base64,AA'},{}),{});
  assert.deepEqual(filterChanges('learner',{sig_learner:'data:image/png;base64,'+'A'.repeat(90000)},{}),{});
  assert.equal(filterChanges('learner',{sig_learner:png},{}).sig_learner,png);
});
test('a teacher only writes teacher fields, incl. her own signature',()=>{
  assert.deepEqual(filterChanges('teacher',{q0:'3',m_theory:'15',sig_school:png,l_name:'x',e0_0:'5'},{}),{q0:'3',m_theory:'15',sig_school:png});
});
test('full replace by the learner keeps marks and approvals',()=>{
  const r=replaceByLearner({l_name:'Old',q0:'4',m_theory:'18',a10c:'1',e0_0:'5'},{});
  assert.deepEqual(r,{q0:'4',m_theory:'18',a10c:'1',e0_0:'5'});
});
test('visit and interview marks are hidden from learner and company, shown to teacher',()=>{
  const d={l_name:'A',q0:'4',m_theory:'18',v0_0:'5',v_obs:'x',f0n:'T',e0_0:'5',d_start:'2025-01-01'};
  assert.deepEqual(visibleTo('learner',d),{l_name:'A',e0_0:'5',d_start:'2025-01-01'});
  assert.deepEqual(visibleTo('company',d),{l_name:'A',e0_0:'5',d_start:'2025-01-01'});
  assert.deepEqual(visibleTo('teacher',d),d);
});
const ready={l_name:'A',p_name:'S',l_trade:'T',c_name:'C',d_start:'2025-01-01',d_end:'2025-02-01',sig_learner:png,sig_learner_ok:'1',
  a10s:'Present',a10l:'1',a10c:'1',e0_0:'5',e0_1:'5',q0:'4',q1:'4',q2:'4',q3:'4',m_theory:'15'};
test('certificate: ready when everything is done',()=>assert.deepEqual(certMissing(ready,'2025-03-01'),[]));
test('certificate: lists what is missing',()=>{
  const codes=d=>certMissing(d,'2025-03-01').map(x=>x.code);
  assert.deepEqual(codes({...ready,d_end:'2025-12-01'}),['not_finished']);
  assert.deepEqual(codes({...ready,sig_learner_ok:''}),['signature']);
  assert.deepEqual(codes({...ready,a10c:''}),['no_attendance','unapproved_days']);
  assert.deepEqual(codes({...ready,a10s:'Absent (justified)',a10c:''}),['no_attendance']);
  assert.deepEqual(codes({...ready,e0_0:'',e0_1:''}),['evaluation']);
  assert.deepEqual(codes({...ready,q3:''}),['interview']);
  assert.deepEqual(codes({...ready,m_theory:''}),['theory']);
  assert.deepEqual(codes({}),['profile','signature','no_attendance','evaluation','interview','theory']);
});
