// 迷你解释器冒烟：4 道编程大题参考答案 + 新语法
const fs=require('fs');
const js=fs.readFileSync(__dirname+'/secure.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8');
function mkEl(id){const el={id,innerHTML:'',textContent:'',value:'',className:'',scrollTop:0,scrollHeight:0,_t:null,style:{},dataset:{},attrs:{},classList:{_s:new Set(),add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},removeEventListener(){},appendChild(){},focus(){},setAttribute(k,v){el.attrs[k]=v},getAttribute(k){return el.attrs[k]!==undefined?el.attrs[k]:null},querySelector(){return mkEl('q')},querySelectorAll(){return []},closest(){return null}};return el;}
const els={};function getEl(id){if(!els[id])els[id]=mkEl(id);return els[id];}
global.document={getElementById:getEl,querySelectorAll:()=>[],createElement:()=>mkEl('tmp'),addEventListener(){},removeEventListener(){}};
global.setTimeout=(fn)=>{fn();return 0};global.clearTimeout=()=>{};
const api=new Function(js+';return {runPython,normOut};')();
const {runPython,normOut}=api;
let pass=0,fail=0;
function t(name,code,expectOut,expectErr){
  const r=runPython(code);
  const okErr=expectErr? r.errors.length>0 : r.errors.length===0;
  let okOut=true;
  if(expectOut) okOut=expectOut.every(f=>normOut(r.output).includes(normOut(f)));
  if(okErr&&okOut){pass++;console.log('  PASS '+name);}
  else{fail++;console.log('  FAIL '+name);console.log('    errors:',r.errors);console.log('    output:',JSON.stringify(r.output));}
}

t('Q1 名片生成器',`import time
name = "小明"
age = 12
hobby = "打篮球"
print("正在生成名片...")
time.sleep(1)
print("姓名：", name)
print("年龄：", age)
print("爱好：", hobby)`,['姓名','小明','年龄','12','爱好','打篮球']);

t('Q2 提现模拟器',`import random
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
    print("抽了", count, "次，还差", round(100 - total, 2), "元")`,['次']);

t('Q3 抽卡统计器(choices)',`import random
random.seed(3)
pool = [
    {"name": "SSR", "weight": 1},
    {"name": "SR",  "weight": 9},
    {"name": "R",   "weight": 90}
]
names = []
weights = []
for card in pool:
    names.append(card["name"])
    weights.append(card["weight"])
count = {}
for i in range(10):
    result = random.choices(names, weights=weights, k=1)[0]
    count[result] = count.get(result, 0) + 1
print(count)`,['R']);

t('Q3b 抽卡(randint+索引增强赋值)',`import random
random.seed(5)
count = {"SSR": 0, "SR": 0, "R": 0}
for i in range(10):
    r = random.randint(1, 100)
    if r <= 1:
        name = "SSR"
    elif r <= 10:
        name = "SR"
    else:
        name = "R"
    count[name] += 1
print(count)`,['SSR','SR','R']);

t('Q4 人生模拟',`def change(player, key, delta):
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
print(judge(player))`,['健康','70','财富','110','人生赢家']);

t('break/continue',`for i in range(10):
    if i == 3:
        continue
    if i == 6:
        break
    print(i)`,['01245']);

t('while+break',`i = 0
while True:
    i += 1
    if i >= 5:
        break
print(i)`,['5']);

t('多行字典',`d = {
  "a": 1,
  "b": 2
}
print(d["a"] + d["b"])`,['3']);

t('死循环保护',`while True:
    pass`,null,true);

t('kwargs 位置混用',`def f(a, b=0):
    return a * 10 + b
print(f(3, b=4))
print(f(5))`,['34','50']);

console.log(`\n解释器冒烟: ${pass} 通过, ${fail} 失败`);
process.exit(fail?1:0);
