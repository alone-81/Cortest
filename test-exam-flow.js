// 集成测试：测试卷发布 → 交卷回传 → 编程大题解锁与判分
const fs=require('fs');
const js=fs.readFileSync(__dirname+'/secure.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8');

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
global.setTimeout=(fn)=>{ fn(); return 0; };
global.clearTimeout=()=>{};

new Function(js+'\n;Object.assign(globalThis,{S,doLogin,runCode,tryAdd,startDialogue,stepDialogue,maybeStartDialogue,onExamResult,renderExam,renderClass,runBig,teachers,teacher9,BIG_TASKS,openWin});')();

let pass=0,fail=0;
function ok(cond,name){ if(cond){pass++;console.log('  ✓ '+name);} else {fail++;console.log('  ✗ '+name);} }
function drain(){ let g=0; while(S.dlgQuiz && g++<100){ S.dlgQuiz=null; stepDialogue(); } }
function finishQuestion(){ getEl('codeEdit').value=teachers[S.ti].tasks[S.qi].hint; runCode(); drain(); }
function addNextTeacher(){ const next=teachers[S.ti+1]; getEl('addIdInput').value=next.iid; tryAdd(); drain(); }
function finishTeacher(){ for(let q=0;q<4;q++) finishQuestion(); }

console.log('== 1. 学完老师1-3 → 老师9 发布第 1—3 课测试卷 ==');
getEl('loginName').value='小明';
doLogin();
ok(S.examPub.p1===false&&S.examPub.p2===false,'登录时两卷都未发布');
S.active='老师1'; maybeStartDialogue(); drain();
for(let ti=0;ti<3;ti++){
  if(ti>0) addNextTeacher();
  finishTeacher();
}
ok(S.examPub.p1===true,'老师3 完成后 p1 已发布');
ok(S.examPub.p2===false,'老师3 完成后 p2 尚未发布');
const t9msg=(S.msgs['老师9']||[]).map(m=>m.text).join('\n');
ok(t9msg.includes('[去测试:p1]'),'老师9 消息带 [去测试:p1] 按钮标记');
ok(t9msg.includes('第 1—3 课测试卷'),'发布消息点名了试卷');

console.log('== 2. 测试中心状态：p1 可作答 / p2 未解锁 ==');
renderExam();
const exHTML=getEl('examBody').innerHTML;
ok(exHTML.includes('可作答'),'p1 显示可作答');
ok(exHTML.includes('未解锁'),'p2 显示未解锁');
ok(exHTML.includes('去测试'),'有去测试按钮');

console.log('== 3. 试卷提交回传 → 解锁编程大题 ==');
onExamResult('p1',{paper:'p1',title:'第 1—3 课测试卷',name:'小明',score:66,total:74,grade:'优秀',wrong:['5','9'],empty:[],submitted:true});
ok(S.examRes.p1&&S.examRes.p1.score===66,'成绩已记录');
ok(S.bigUnlocked.p1===true,'p1 编程大题已解锁');
ok(S.bigUnlocked.p2===false,'p2 大题仍未解锁');
ok(S.classTab==='big','教室自动切到编程大题页');
const t9b=(S.msgs['老师9']||[]).map(m=>m.text).join('\n');
ok(t9b.includes('66 / 74'),'老师9 回报了成绩');
ok(t9b.includes('[去大题]'),'老师9 消息带 [去大题] 按钮标记');
ok(t9b.includes('第 5、9 题'),'点名了错题');
// 重复回传不应重复通知
const msgCount=(S.msgs['老师9']||[]).length;
onExamResult('p1',{paper:'p1',name:'小明',score:66,total:74,grade:'优秀',wrong:['5','9'],submitted:true});
ok((S.msgs['老师9']||[]).length===msgCount,'重复回传不重复通知');

console.log('== 4. 云编程教室：大题列表与判分 ==');
S.classTab='big'; renderClass();
const bigHTML=getEl('classWrap').innerHTML;
ok(bigHTML.includes('个人名片生成器')&&bigHTML.includes('提现模拟器'),'大题页列出 p1 两道大题');
ok(bigHTML.includes('bigEdit'),'大题代码编辑器已出现');

// 名片生成器：参考答案 → 通过
getEl('bigEdit').value=`import time
name = "小明"
age = 12
hobby = "打篮球"
print("正在生成名片...")
time.sleep(1)
print("姓名：", name)
print("年龄：", age)
print("爱好：", hobby)`;
runBig();
ok(S.bigDone.big1===1,'名片生成器判题通过');
const crAfter1=S.cr;

// 提现模拟器：缺 import random → 拒绝
getEl('bigCur')/*noop*/;
S.bigCur='big2'; renderClass();
getEl('bigEdit').value=`total = 0
count = 0
for i in range(50):
    total += 3
    count += 1
    if total >= 100:
        break
print("一共抽了", count, "次")`;
runBig();
ok(!S.bigDone.big2,'缺 import random / break 被拒绝');

// 提现模拟器：参考答案 → 通过
getEl('bigEdit').value=`import random
random.seed(7)
total = 0
count = 0
for i in range(50):
    total += random.uniform(0.1, 10)
    count += 1
    if total >= 100:
        break
if total >= 100:
    print("恭喜提现成功！一共抽了", count, "次")
else:
    print("抽了", count, "次，还差", round(100 - total, 2), "元")`;
runBig();
ok(S.bigDone.big2===1,'提现模拟器判题通过');
ok(S.cr>crAfter1,'通过后积分增加');

console.log('== 5. 学完老师4-6 → 发布 p2 → 交卷解锁大题 3/4 ==');
addNextTeacher();            // 老师4
finishTeacher();
addNextTeacher();            // 老师5
finishTeacher();
addNextTeacher();            // 老师6
finishTeacher();
ok(S.examPub.p2===true,'老师6 完成后 p2 已发布');
onExamResult('p2',{paper:'p2',title:'第 4—6 课测试卷',name:'小明',score:60,total:74,grade:'良好',wrong:['3'],empty:[],submitted:true});
ok(S.bigUnlocked.p2===true,'p2 编程大题已解锁');
renderClass();
const big2HTML=getEl('classWrap').innerHTML;
ok(big2HTML.includes('抽卡统计器')&&big2HTML.includes('人生模拟'),'大题页列出 p2 两道大题');

// 人生模拟：参考答案 → 通过
S.bigCur='big4'; renderClass();
getEl('bigEdit').value=`def change(player, key, delta):
    player[key] = player.get(key, 0) + delta
    return player[key]
def judge(player):
    if player["健康"] < 30:
        return "身体垮了"
    if player["财富"] >= 100:
        return "人生赢家"
    return "平平淡淡"
player = {"健康": 80, "财富": 50}
change(player, "财富", 60)
change(player, "健康", -10)
print(player)
print(judge(player))`;
runBig();
ok(S.bigDone.big4===1,'人生模拟判题通过');

console.log('== 6. 测试中心显示两卷成绩 ==');
renderExam();
const ex2=getEl('examBody').innerHTML;
ok(ex2.includes('已提交'),'两卷都显示已提交');
ok(ex2.includes('66')&&ex2.includes('74'),'显示 p1 成绩');
ok(ex2.includes('打开试卷看解析'),'提供回看解析按钮');
ok(ex2.includes('编程大题'),'显示大题进度区');

console.log(`\n结果: ${pass} 通过, ${fail} 失败`);
process.exit(fail?1:0);
