// 调试模式测试：隐藏入口序列 / 跳题 / 全解锁 / 完整性自检
const fs=require('fs');
const js=fs.readFileSync(__dirname+'/secure.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8');

const store={};
const fakeLS={getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
global.localStorage=fakeLS;

function mkEl(id){
  const el={
    id, innerHTML:'', textContent:'', value:'', className:'', scrollTop:0, scrollHeight:0, _t:null,
    style:{}, dataset:{}, attrs:{}, _l:{},
    classList:{ _s:new Set(),
      add(...c){c.forEach(x=>el.classList._s.add(x));},
      remove(...c){c.forEach(x=>el.classList._s.delete(x));},
      toggle(c){el.classList._s.has(c)?el.classList._s.delete(c):el.classList._s.add(c);},
      contains(c){return el.classList._s.has(c);} },
    addEventListener(ev,fn){(el._l[ev]=el._l[ev]||[]).push(fn);}, removeEventListener(){}, appendChild(){}, focus(){},
    setAttribute(k,v){el.attrs[k]=v;}, getAttribute(k){return el.attrs[k]!==undefined?el.attrs[k]:null;},
    querySelector(){return mkEl('q');}, querySelectorAll(){return [];},
    closest(){return null;}
  };
  return el;
}

function boot(){
  const els={};
  const docL={};
  function getEl(id){ if(!els[id])els[id]=mkEl(id); return els[id]; }
  global.document={
    getElementById:getEl, querySelectorAll(){return [];}, createElement(){return mkEl('tmp');},
    addEventListener(ev,fn){(docL[ev]=docL[ev]||[]).push(fn);}, removeEventListener(){}
  };
  global.setTimeout=(fn)=>{fn();return 0;};
  global.clearTimeout=()=>{};
  global.confirm=()=>true;
  const api=new Function(js+'\n;return {S,DBG,dbgPass,dbgUnlockAll,dbgPublishAll,dbgCheck,dbgGo,enterDebug,doLogin,saveNow,applySaved,teachers,JUDGE};')();
  return {api,els,getEl,docL};
}

let pass=0,fail=0;
function ok(cond,name){ if(cond){pass++;console.log('  ok '+name);} else {fail++;console.log('  FAIL '+name);} }

console.log('== 1. 隐藏点击序列 ==');
{
  const {api,docL}=boot();
  const click=v=>{
    const fakeTarget={closest:sel=>sel==='[data-dbg]'?{getAttribute:k=>k==='data-dbg'?v:null}:null};
    (docL.click||[]).forEach(fn=>fn({target:fakeTarget}));
  };
  ok(api.DBG.armed===false,'初始未激活');
  click('1'); click('2');
  ok(api.DBG.armed===false,'错误序列不激活');
  click('1'); click('1'); click('2'); click('3');
  ok(api.DBG.armed===true,'正确序列 1→1→2→3 激活');
  api.DBG.armed=false; api.DBG.hist='';
  click('9'); click('1'); click('2'); click('1'); click('1'); click('2'); click('3');
  ok(api.DBG.armed===true,'误点夹杂仍能激活（滚动窗口容错）');
}

console.log('== 2. 登录进入维护模式 ==');
{
  const {api,els,getEl,docL}=boot();
  const click=v=>{
    const fakeTarget={closest:sel=>sel==='[data-dbg]'?{getAttribute:k=>k==='data-dbg'?v:null}:null};
    (docL.click||[]).forEach(fn=>fn({target:fakeTarget}));
  };
  click('1'); click('1'); click('2'); click('3');
  getEl('loginName').value='管理员';
  api.doLogin();
  ok(api.S.debug===true,'登录后 S.debug=true');
  ok(!getEl('dbgDot').classList.contains('hidden'),'任务栏微标显示');
  ok((getEl('dbgDot')._l.click||[]).length===1,'微标已绑定点击打开控制台');
}

console.log('== 3. 通过当前题（越过题目）==');
{
  const {api,getEl}=boot();
  api.S.user='管理员'; api.S.ti=0; api.S.qi=0; api.S.phase='code';
  const cards0=api.S.cards.length;
  api.dbgPass();
  ok(api.S.qi===1&&api.S.phase==='code','通过第 1 题进入第 2 题');
  ok(api.S.cards.length===cards0+1,'知识卡片照常发放');
  api.dbgPass(); api.dbgPass(); api.dbgPass();
  ok(api.S.phase==='unlock','老师1 四题后进入 unlock');
  api.DBG.armed=true;
  api.S.ti=1; api.S.qi=0; api.S.phase='code';
  api.dbgPass();
  ok(api.S.qi===1,'跨老师跳题正常');
}

console.log('== 4. 全部解锁 / 发布试卷 ==');
{
  const {api}=boot();
  api.S.user='管理员';
  api.dbgUnlockAll();
  ok(api.S.contacts.length===9,'9 位联系人全部添加');
  ok(api.S.examPub.p1&&api.S.examPub.p2,'两卷已发布');
  ok(api.S.bigUnlocked.p1&&api.S.bigUnlocked.p2,'编程大题已解锁');
  ok(api.S.cards.length===32,'32 张知识卡片齐');
  api.dbgPublishAll();
  const msgs=api.S.msgs['老师9'].map(m=>m.text).join('|');
  ok(msgs.indexOf('去测试:p1')>=0&&msgs.indexOf('去测试:p2')>=0,'老师9 发布消息含去测试按钮');
}

console.log('== 5. 跳转 ==');
{
  const {api,getEl}=boot();
  api.S.user='管理员';
  getEl('dbgTi').value='4';
  getEl('dbgQi').value='2';
  api.dbgGo();
  ok(api.S.ti===4&&api.S.qi===2&&api.S.phase==='code','跳转到老师5 第3题');
}

console.log('== 6. 完整性自检 ==');
{
  const {api,getEl}=boot();
  api.S.user='管理员';
  api.dbgCheck();
  const out=getEl('dbgOut').textContent;
  ok(out.indexOf('0 异常')>=0,'自检 0 异常');
  ok(out.indexOf('[!!]')<0,'无失败项');
  ok(out.indexOf('答案键 26/26')>=0,'两卷答案键完整');
  ok(out.indexOf('判分规则')>=0,'编程大题判分规则在检');
}

console.log('== 7. 调试状态入档与恢复 ==');
{
  const {api}=boot();
  api.S.user='管理员'; api.S.debug=true; api.S.ti=2; api.S.qi=1; api.S.phase='code';
  api.saveNow();
  const saved=JSON.parse(store['pyquiz_save_管理员']);
  ok(saved.debug===true,'存档记录 debug 标记');
  const b=boot();
  b.api.applySaved(saved);
  ok(b.api.S.debug===true,'重新登录恢复 debug 模式');
  ok(b.api.S.ti===2&&b.api.S.qi===1,'进度位置一并恢复');
}

console.log('');
console.log('调试模式: '+pass+' 通过, '+fail+' 失败');
process.exit(fail?1:0);
