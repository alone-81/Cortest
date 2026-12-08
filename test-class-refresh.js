// 回归测试：老师1对话结束后，云编程教室必须刷新出题目
const fs=require('fs');
const js=fs.readFileSync(__dirname+'/secure.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8');

// ---- 最小 DOM 桩 ----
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
const els={};
function getEl(id){ if(!els[id])els[id]=mkEl(id); return els[id]; }
global.document={
  getElementById:getEl,
  querySelectorAll(){return [];},
  createElement(){return mkEl('tmp');},
  addEventListener(){}, removeEventListener(){}
};
// setTimeout 同步化（立即执行），避免等待
global.setTimeout=(fn)=>{ fn(); return 0; };
global.clearTimeout=()=>{};

// ---- 载入脚本 ----
new Function(js+'\n;Object.assign(globalThis,{S,doLogin,maybeStartDialogue,stepDialogue,startDialogue,openWin,runCode,tryAdd,teachers,teacher9,JUDGE,runPython});')();

// ---- 工具 ----
let pass=0, fail=0;
function ok(cond,name){ if(cond){pass++;console.log('  ✓ '+name);} else {fail++;console.log('  ✗ '+name);} }
function drain(){ let g=0; while(S.dlgQuiz && g++<100){ S.dlgQuiz=null; stepDialogue(); } }

console.log('== 1. 登录后进入 pre 阶段 ==');
getEl('loginName').value='测试员';
doLogin();
ok(S.phase==='pre','登录后 phase=pre');
ok(getEl('classWrap').innerHTML.includes('对话进行中'),'教室显示「对话进行中」锁定屏');

console.log('== 2. 与老师1课前对话（含互动问答）==');
S.active='老师1';
maybeStartDialogue();
const msgMid=(S.msgs['老师1']||[]).length;
maybeStartDialogue(); maybeStartDialogue();
ok((S.msgs['老师1']||[]).length===msgMid,'对话进行中重复点击联系人不重复触发');
drain();   // 答完全部互动题直到对话结束
ok(S.phase==='code','对话结束后 phase=code');
ok(getEl('classWrap').innerHTML.includes('task-card'),'教室已刷新出任务卡（不再停在锁定屏）');
ok(getEl('classWrap').innerHTML.includes('Hello, World!'),'任务卡包含第一题题目内容');
ok(!getEl('classWrap').innerHTML.includes('对话进行中'),'教室不再显示「对话进行中」');
ok(getEl('classWrap').innerHTML.includes('codeEdit'),'代码编辑器已出现');

console.log('== 3. 关窗再开窗的行为 ==');
const beforeHTML=getEl('classWrap').innerHTML;
openWin('winClass');
ok(getEl('classWrap').innerHTML===beforeHTML,'状态未变时开关窗口不重绘（保护已写代码）');
S.renderKey='stale';   // 模拟“窗口内容陈旧但状态已推进”的兜底场景
openWin('winClass');
ok(getEl('classWrap').innerHTML.includes('task-card'),'状态变化后开窗强制重绘出题目');

console.log('== 4. 第一题判题通过 → 第二题刷新 ==');
getEl('codeEdit').value=teachers[0].tasks[0].hint;
runCode();
ok(S.phase==='post','判题通过后 phase=post');
drain();   // 课后问答 + 下一题课前对话
ok(S.phase==='code'&&S.qi===1,'一题一循环后进入第 2 题');
ok(getEl('classWrap').innerHTML.includes('第二课'),'教室刷新出第二题');
ok(S.cards.length===1,'第 1 张知识卡片已发放');

console.log('== 5. 全量 32 题走通（宽松判定 + 剧情锁 + 解锁）==');
for(let ti=0;ti<8;ti++){
  for(let qi=0;qi<4;qi++){
    if(ti===0&&qi===0) continue;              // 第 1 题已做
    if(!(S.ti===ti&&S.qi===qi&&S.phase==='code')){ ok(false,`到达 第${ti+1}位/第${qi+1}题（实际 ti=${S.ti} qi=${S.qi} phase=${S.phase}）`); process.exit(1); }
    getEl('codeEdit').value=teachers[S.ti].tasks[S.qi].hint;
    runCode();
    drain();
    if(qi===3){
      if(ti<7){
        ok(S.phase==='unlock',`老师${ti+1} 四题完成后 phase=unlock`);
        ok(getEl('classWrap').innerHTML.includes('剧情待推进'),'教室显示剧情锁');
        const next=teachers[S.ti+1];
        getEl('addIdInput').value=next.iid;
        tryAdd();
        drain();
        ok(S.phase==='code',`IID 添加 ${next.name} 后进入新题目`);
        ok(getEl('classWrap').innerHTML.includes('task-card'),`教室刷新出${next.name}的题目`);
      }else{
        ok(S.phase==='done','老师8（最后一位）完成后 phase=done');
      }
    }
  }
}
ok(S.phase==='done','全部完成后 phase=done');
ok(getEl('classWrap').innerHTML.includes('学习完成'),'教室显示结业画面');
ok(S.cards.length===32,'32 张知识卡片全部发放');

console.log(`\n结果: ${pass} 通过, ${fail} 失败`);
process.exit(fail?1:0);
