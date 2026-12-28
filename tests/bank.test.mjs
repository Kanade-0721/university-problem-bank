import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import katex from 'katex';
import {courses} from '../scripts/courses.mjs';

const [dm, mechanics] = courses();
const find = id => dm.questions.find(q => q.id === id);
const required = ['选择题','判断题','填空题','计算题','证明题'];

test('课程和讲次完整，原题与新增题 ID 唯一', () => {
  assert.equal(mechanics.questions.length,111);
  assert.equal(dm.units.length,17);
  for (const c of [dm, mechanics]) {
    assert.equal(new Set(c.questions.map(q => q.id)).size,c.questions.length);
    for (const q of c.questions) assert.ok(c.units.some(u => u.id === q.unitId),q.id);
  }
  assert.equal(new Set(dm.questions.map(q => q.statementZh)).size,dm.questions.length);
  for (const u of dm.units) {
    assert.ok(existsSync('离散数学/'+u.pdf));
    const qs=dm.questions.filter(q => q.unitId === u.id);
    assert.ok(qs.length >= 8);
    for (const type of required) assert.ok(qs.some(q => q.type === type),u.id+type);
    for (const origin of ['习题改编','考点拓展']) assert.ok(qs.some(q => q.origin === origin),u.id+origin);
  }
});

test('题目、出处、选项、答案和所有行内公式有效', () => {
  for (const q of dm.questions) {
    for (const k of ['type','title','source','sourceUrl','university','statementZh','solution','difficulty']) assert.ok(q[k],q.id+k);
    assert.equal(new URL(q.sourceUrl).protocol,'https:');
    assert.ok(q.topics.length && Number.isInteger(q.page) && q.page > 0);
    if (['选择题','判断题'].includes(q.type)) {
      assert.equal(q.options.length,q.type === '选择题' ? 4 : 2);
      assert.equal(new Set(q.options).size,q.options.length);
      assert.ok(q.options[q.correct]);
      const answer = q.type === '选择题' ? 'ABCD'[q.correct] : q.options[q.correct];
      assert.ok(q.solution.startsWith(answer+'。'),q.id);
    }
    for (const line of [q.statementZh,q.solution,...(q.options||[])]) {
      const chunks = line.split('$');
      assert.equal(chunks.length%2,1,q.id);
      for (let i=1;i<chunks.length;i+=2) {
        assert.doesNotThrow(()=>katex.renderToString(chunks[i],{throwOnError:true, strict:'ignore'}),q.id);
      }
    }
  }
});

test('枚举核对受限计数、递推、状态机与真值表', () => {
  const ints=n=>Array.from({length:n},(_,i)=>i);
  const words=n=>ints(2**n).map(i=>i.toString(2).padStart(n,'0'));
  const separated=words(13).filter(s=>s.split('1').length===6 && !s.includes('11') && !(s.startsWith('1') && s.endsWith('1')));
  assert.ok(find('DM10-05').solution.includes('='+separated.length+'$'));
  let solutions=0;
  for(const a of ints(4)) for(const b of ints(7)) for(const c of ints(5)) if(a+2*b+3*c===12) solutions++;
  assert.ok(find('DM11-05').solution.includes('合计 '+solutions+' 种'));
  const tiles=n=> n<0 ? 0 : n===0 ? 1 : tiles(n-1)+tiles(n-3);
  assert.ok(find('DM11-08').solution.includes('='+tiles(9)+'$'));
  const counterexamples=words(3).filter(([p,q,r])=>p==='0' && (q==='1'||r==='1'));
  assert.ok(find('DM17-04').solution.includes(counterexamples.join('、')));
  const input='10101101';
  const output=ints(input.length).map(i=>Number(input.slice(0,i+1).endsWith('101'))).join('');
  assert.ok(find('DM21-04').solution.includes(output));
  const neg=((32-parseInt('10100',2))%32).toString(2).padStart(5,'0').split('').reverse().join('');
  assert.ok(find('DM21-08').solution.includes(neg));
});

test('单文件无外部脚本与样式，且内嵌数据与源码一致',()=>{
  const html=readFileSync('university_problem_bank.html','utf8');
  assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"/);
  assert.ok(html.includes('data:font/woff2;base64,'));
  const embedded=html.split('const DEFAULT_COURSES = ')[1].split(';</script>')[0];
  assert.deepEqual(JSON.parse(embedded),[dm,mechanics]);
});
