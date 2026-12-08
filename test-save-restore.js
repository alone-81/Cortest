// 存档测试：会话1 学习并保存 → 会话2 同名登录恢复全部进度
const fs=require('fs');
const js=fs.readFileSync(__dirname+'/secure.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8');

// ---- 共享的假 localStorage ----
const store={};
const fakeLS={
  getItem:k=>(k in store?store[k]:null),
  setItem:(k,v)=>{store[k]=String(v);},
  removeItem:k=>{delete store[k];}
};
global.localStorage=fakeLS;

function mkEl(id){
  const el={
    id, innerHTML:'', textContent:'', value:'', className:'', scrollTop:0, scrollHeight:0, _t:null,
    style:{}, dataset:{}, attrs:{},
    classList:{ _s:new Set(),
      add(...c){c.forEach(x=>el.classList._s.add(x));},
      remove(...c){c.forEach(x=>el.classList._s.delete(x));},
      toggle(c){el.classList._s.has(c)?el.classList._s.delete(c):el.classList._s.add(c);},
      contains(c){return el.classList._s.has(c);} },
    addEventListener(){}, removeEventListener(){}, appendChild(){}, focus(){},
    setAttribute(k,v){el.attrs[k]=v;}, getAttribute(k){return el.attrs[k]!==undefined?el.attrs[k]:null;},
    querySelector(){return mkEl('q');}, querySelectorAll(){return [];},
    closest(){return null;}
  };
  return el;
}

function boot(){
  const els={};
  function getEl(id){ if(!els[id])els[id]=mkEl(id); return els[id]; }
  global.document={
    getElementById:getEl,
    querySelectorAll(){return [];},
    createElement(){return mkEl('tmp');},
    addEventListener(){}, removeEventListener(){}
  };
  global.setTimeout=(fn)=>{ fn(); return 0; };
  global.clearTimeout=()=>{};
  return new Function(js+'\n;return {S,doLogin,runCode,startDialogue,stepDialogue,maybeStartDialogue,onExamResult,saveNow,serializeS,teachers,runBig,renderClass};')();
}

let pass=0,fail=0;
function ok(cond,name){ if(cond){pass++;console.log('  ✓ '+name);} else {fail++;console.log('  ✗ '+name);} }
function drain(){ let g=0; while(S1.dlgQuiz && g++<100){ S1.dlgQuiz=null; S1api.stepDialogue(); } }

console.log('== 会话1：学习 2 题 + 交卷 + 大题，然后保存 ==');
const S1api=boot();
const S1=S1api.S;
const S1get=id=>global.document.getElementById(id);
S1get('loginName').value='小明';
S1api.doLogin();
S1.active='老师1';
S1api.maybeStartDialogue(); S1api.stepDialogue();
while(S1.dlgQuiz){ S1.dlgQuiz=null; S1api.stepDialogue(); }
ok(S1.phase==='code','会话1 进入做题阶段');
// 完成第 1 题
S1get('codeEdit').value=S1api.teachers[0].tasks[0].hint;
S1api.runCode();
while(S1.dlgQuiz){ S1.dlgQuiz=null; S1api.stepDialogue(); }
ok(S1.qi===1,'会话1 完成第 1 题');
// 完成第 2 题
S1get('codeEdit').value=S1api.teachers[0].tasks[1].hint;
S1api.runCode();
while(S1.dlgQuiz){ S1.dlgQuiz=null; S1api.stepDialogue(); }
ok(S1.qi===2,'会话1 完成第 2 题');
// 写一点编辑器草稿
S1.codeDraft['t0-2']='print("我写到一半的代码")';
// 交卷 + 大题
S1api.onExamResult('p1',{paper:'p1',title:'第 1—3 课测试卷',name:'小明',score:70,total:74,grade:'优秀',wrong:['3'],submitted:true});
S1.bigUnlocked.p1=true;S1.bigDone.big1=1;S1.cr+=30;
S1api.saveNow();
ok(!!store['pyquiz_save_小明'],'会话1 已写入 localStorage 存档');
const saved=JSON.parse(store['pyquiz_save_小明']);
ok(saved.ti===0&&saved.qi===2,'存档记录了题目位置');
ok(saved.examRes&&saved.examRes.p1&&saved.examRes.p1.score===70,'存档记录了试卷成绩');
ok(saved.bigDone&&saved.bigDone.big1===1,'存档记录了大题进度');
ok(saved.codeDraft&&saved.codeDraft['t0-2'].includes('写到一半'),'存档记录了编辑器草稿');
const savedCards=S1.cards.length;

console.log('== 会话2：同名登录，断点续学 ==');
const S2api=boot();
const S2=S2api.S;
const S2get=id=>global.document.getElementById(id);
S2get('loginName').value='小明';
S2api.doLogin();
ok(S2.phase==='code','恢复后 phase=code（不是从头 pre）');
ok(S2.ti===0&&S2.qi===2,'恢复后停在上次退出的题目位置');
ok(S2.cards.length===savedCards,'知识卡片数量恢复');
ok(S2.examRes.p1&&S2.examRes.p1.score===70,'试卷成绩恢复');
ok(S2.bigDone.big1===1,'大题进度恢复');
ok(S2.bigUnlocked.p1===true,'大题解锁状态恢复');
ok(S2.codeDraft['t0-2'].includes('写到一半'),'编辑器草稿恢复');
ok((S2.msgs['老师1']||[]).length>0,'聊天记录恢复');
ok(S2.cr===S1.cr,'积分恢复');

console.log('== 会话2 继续：从第 3 题接着做 ==');
S2get('codeEdit').value=S2api.teachers[0].tasks[2].hint;
S2api.runCode();
while(S2.dlgQuiz){ S2.dlgQuiz=null; S2api.stepDialogue(); }
ok(S2.qi===3,'断点续学：第 3 题顺利推进');

console.log('== 会话3：恢复后的恢复（幂等）==');
const S3api=boot();
const S3=S3api.S;
global.document.getElementById('loginName').value='小明';
S3api.doLogin();
ok(S3.qi===3,'再次登录仍停在最新位置');

console.log(`\n结果: ${pass} 通过, ${fail} 失败`);
process.exit(fail?1:0);
