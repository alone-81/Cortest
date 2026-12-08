/* ====== 安全层：敏感数据解密（与 tools/protect.js 同密钥） ====== */
function DEC(s){
  var k='COR3|2251|py-training';
  var b=atob(s),n=b.length,u=new Uint8Array(n);
  for(var i=0;i<n;i++)u[i]=b.charCodeAt(i)^k.charCodeAt(i%k.length);
  return new TextDecoder('utf-8').decode(u);
}
const SEC=(typeof window!=='undefined'&&window.__SEC)||(typeof globalThis!=='undefined'&&globalThis.__SEC)||{judge:{},big:{},exam:{}};

/* ===================== 基础工具 ===================== */
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function m(text){return {t:'m',text:text};}
function quiz(q,opts,a,ok,no){return {t:'q',q:q,opts:opts,a:(typeof a==='string'?+DEC(a):a),ok:ok,no:no};}

/* ===================== 背景剧情 ===================== */
const STORY=[
 {ch:'序章 · 入学',body:'2251 年。COR3 全球代码教育联盟的穹顶之下，一行行全息指令悬浮在训练大厅中。你，一名刚通过基础筛选的见习学员，胸前的编号还没有被点亮。\n\n「欢迎来到 Python 训练序列。」引导程序的声音没有感情，「九位导师在等你。他们不会直接告诉你答案——他们提问，你回答；他们布置任务，你写出真正能运行的代码。」\n\n「通过全部考核，你将获得 Python 基础认证。失败……没有失败选项，只有反复尝试。」',quote:'代码不是背出来的，是写出来的。'},
 {ch:'第一章 · 老师1 · 输出',body:'老师1 是训练序列的引路人，专攻 print——一切输出的起点。他常说：「程序的第一句话，是说给人听的。」\n\n在你之前，有学员把 print 理解成「打印纸」，也有人以为它能做计算。老师1 不会生气，他只会反问你一个问题，直到你自己想明白。',quote:'print 是程序开口说话的方式。'},
 {ch:'第二章 · 老师2 · 输入',body:'老师2 负责 input。他的教室里挂着一块古老的键盘，键帽已经被磨得发亮。\n\n「程序不能只顾自己说，」他说，「它得学会听。」他会让你先写一个提问，再把用户的回答接住——这是所有交互程序的第一步。',quote:'先学会听，再学会说。'},
 {ch:'第三章 · 老师3 · 判断',body:'老师3 的办公室里挂满了岔路图。if、else、elif——每一条分支都通向不同的结果。\n\n「世界不是直道，」她说，「条件判断，是程序学会选择的时刻。」她的题目不难，但她会盯着你的逻辑，问你「如果条件反过来呢？」',quote:'程序的智慧，始于一次判断。'},
 {ch:'第四章 · 老师4 · for 循环',body:'老师4 相信重复的力量。for 循环在他嘴里像节拍器：「一遍，两遍，三遍——直到集合走完。」\n\n他布置的任务总是从 range 开始，然后是列表，最后是累加。他说这是「把重复交给机器」。',quote:'让机器去做重复的事。'},
 {ch:'第五章 · 老师5 · while 循环',body:'老师5 与老师4 是老搭档，但他更在意「什么时候停」。while 循环的教室里有一个巨大的计时器。\n\n「不知道要重复几次的时候，用 while，」他说，「但你必须给它一个出口，否则程序会跑到世界尽头。」',quote:'循环要有出口，程序才有未来。'},
 {ch:'第六章 · 老师6 · 列表',body:'老师6 的训练场里摆着一排排储物格——那就是列表。往格子里放东西、按编号取东西、往末尾追加东西。\n\n「数据要有秩序，」她说，「列表是秩序的开始。」',quote:'把散落的数据，放进有序的格子。'},
 {ch:'第七章 · 老师7 · 字典',body:'老师7 的藏书室里每本书都有索引卡：书名 → 位置。这就是字典——用键找值。\n\n「列表靠位置，字典靠名字，」他推了推眼镜，「当你记不住第几格的时候，就给它贴个标签。」',quote:'用名字找东西，比用位置更聪明。'},
 {ch:'第八章 · 老师8 · 函数',body:'老师8 是序列中最安静的导师。他的桌上只有一张纸，写着 def。\n\n「把一段能用的代码，装进一个名字里，」他说，「这就是函数。写一次，用无数次。」他的考核是终章前的最后一步。',quote:'函数，是给代码起名字的艺术。'},
 {ch:'终章 · 认证',body:'当你写下最后一段代码，屏幕安静了两秒。\n\n然后，九位导师的标识在穹顶依次亮起。引导程序再次响起：「Python 基础认证——通过。」\n\n这不是结束。真正的项目、真正的系统、真正的挑战，都在训练序列之外等着你。但今天，你已经证明：你会写代码，而且写的代码能运行。',quote:'认证只是起点，代码之路才刚刚开始。'}
];

/* ===================== 知识笔记（8 张图文卡片）===================== */
const NOTES=[
 {id:'print',title:'print 输出',color:'#00ff9c',motto:'让程序开口说话',syntax:'print(内容)\nprint("a", "b")\nprint(f"{变量}")',points:['把括号里的内容显示到屏幕','可以输出文字、数字、变量','多个内容用逗号隔开','f-string：print(f"{name}")'],warn:'文字要用引号包起来，数字不用'},
 {id:'input',title:'input 输入',color:'#4dc9ff',motto:'让程序学会倾听',syntax:'name = input("提示语")\nage = int(input("年龄："))',points:['input() 返回的永远是文字','要当数字用，必须套 int()','提示语写在括号里','结果存进变量再使用'],warn:'input 得到的是字符串，不能直接做加法'},
 {id:'if',title:'if 判断',color:'#ffc14d',motto:'让程序学会选择',syntax:'if 条件:\n    ...\nelif 条件:\n    ...\nelse:\n    ...',points:['条件后面要写冒号 :','缩进的代码块属于这个分支','== 是比较，= 是赋值','elif 可以写多个'],warn:'别把 == 写成 =，也别忘了冒号'},
 {id:'for',title:'for 循环',color:'#ff8a5c',motto:'把重复交给机器',syntax:'for i in range(5):\n    print(i)\nfor x in 列表:\n    print(x)',points:['range(5) 生成 0 到 4','for 会自动取下一个值','用来遍历列表最方便','循环体要缩进'],warn:'range(1,6) 是 1 到 5，不包含 6'},
 {id:'while',title:'while 循环',color:'#c77dff',motto:'循环要有出口',syntax:'i = 0\nwhile i < 5:\n    print(i)\n    i += 1',points:['条件为真就一直循环','循环体内必须改变条件','忘了改条件就是死循环','适合「不知道几次」的场景'],warn:'循环体内别忘了让条件最终变假'},
 {id:'list',title:'列表 list',color:'#4dff88',motto:'数据的有序格子',syntax:'nums = [1, 2, 3]\nprint(nums[0])\nnums.append(4)',points:['用方括号 [] 创建','索引从 0 开始','append() 往末尾加','len(nums) 看长度'],warn:'索引从 0 开始，不是 1'},
 {id:'dict',title:'字典 dict',color:'#ffd166',motto:'用名字找东西',syntax:'d = {"名": "小明"}\nprint(d["名"])\nd["age"] = 12',points:['用花括号 {} 创建','键: 值 用冒号分隔','d["键"] 取值','直接赋值就是新增'],warn:'取不存在的键会报错，可用 d.get()'},
 {id:'func',title:'函数 def',color:'#80e0ff',motto:'给代码起个名字',syntax:'def greet(name):\n    print("你好", name)\n\ngreet("小明")',points:['def 定义，名字调用','参数写在括号里','return 把结果交回去','调用时才真正执行'],warn:'定义完要记得调用，否则不会运行'}
];

/* ===================== 八位老师 + 32 题 ===================== */
const teachers=[
{name:'老师1',role:'输出导员',subject:'print',number:'117',iid:DEC('dX1iAk0F'),
 intro:'我是老师1，负责 print。程序要做的第一件事，就是把结果显示出来给人看。',
 tasks:[
  {title:'第一课 · 让程序说话',desc:'用 print 输出一句话：Hello, World!',req:'屏幕出现 Hello, World!',
   steps:['用 print 把文字显示出来'],points:'print() 输出 / 字符串要用引号',hint:'print("Hello, World!")',starter:'# 用 print 输出 Hello, World!\n',
   pre:[m('我是你的第一位导师，老师1。我负责的模块是 print。'),
        m('print 是 Python 最基础的<b>输出</b>函数。它的作用只有一个：把括号里的内容显示到屏幕上。'),
        m('它可以输出文字、数字、变量，甚至一段计算的结果。程序的第一句话，就是用 print 说出来的。'),
        quiz('那么，print 的作用是什么？',['把内容显示到屏幕','从键盘读取内容','删除一个变量','让程序停止'],'cw==','完全正确！print 就是「显示出来」。','再想想——print 是「打印/显示」，不是读取哦。'),
        quiz('下面哪一行是正确的 print 用法？',['print Hello','print("Hello")','print Hello()','print["Hello"]'],'cg==','答对了！文字必须放在引号里，再整体放进括号。','注意：文字要加引号，而且要写在 print 的括号里面。'),
        m('很好，基础概念清楚了。<b>我已经为你准备好了相应的练习，请去云编程教室完成任务。</b>')],
   post:[m('漂亮！Hello, World! 是每个程序员的第一行输出，今天你写下了它。'),
         quiz('常见问题：print 里的文字忘了加引号会怎样？',['照样正常输出','会报错','输出 0','程序自动跳过'],'cg==','对，会报错。文字（字符串）必须用引号包起来。','记住：文字必须加引号，数字可以不加。'),
         quiz('print(1+2) 会输出什么？',['1+2','3','报错','12'],'cg==','正确！print 会先算出结果再输出，所以是 3。','print 会先计算括号里的表达式，1+2 得 3。')],
   card:{title:'print 输出',sub:'知识点卡片 // 第 1 课',syntax:'print("Hello, World!")\nprint(1 + 2)\nprint("结果:", 3)',points:['把括号里的内容显示到屏幕','文字要加引号，数字不用','可以先计算再输出','多个内容用逗号隔开'],warn:'文字不加引号会报错'}},
  {title:'第二课 · 输出数字与计算',desc:'用 print 输出计算结果：3 + 5 的值',req:'屏幕出现 8',
   steps:['直接 print(3+5) 或先算再输出'],points:'print 可以输出表达式结果',hint:'print(3 + 5)',starter:'# 输出 3 + 5 的结果\n',
   pre:[m('上一课你输出了文字。但 print 不只会「念字」，它还能先<b>算一算</b>再输出。'),
        m('print(3+5) 会先计算 3+5，再把结果 8 显示出来。表达式、变量、文字，都可以交给 print。'),
        quiz('print(10-4) 会输出什么？',['10-4','6','报错','104'],'cg==','没错，先算后输出，结果是 6。','print 会先计算表达式，10-4 得 6。'),
        m('就是这样。<b>去云编程教室，把 3 + 5 的结果显示出来吧。</b>')],
   post:[m('很好，现在你知道了：print 的括号里可以放表达式。'),
         quiz('常见问题：print("3+5") 会输出什么？',['8','3+5','报错','35'],'cg==','正确！加了引号就是文字，原样输出 3+5。','引号里的内容一律原样输出，不会计算。')],
   card:{title:'print 与计算',sub:'知识点卡片 // 第 2 课',syntax:'print(3 + 5)      # 输出 8\nprint("3+5")     # 输出 3+5\nprint("结果:", 3+5)',points:['表达式会先计算再输出','加引号 = 原样输出文字','不加引号 = 计算结果','文字和结果可以一起输出'],warn:'引号内的内容不会被计算'}},
  {title:'第三课 · 一句话里的变量',desc:'定义变量 name = "小明"，用 print 输出：你好，小明',req:'屏幕出现 你好，小明（或你好,小明）',
   steps:['定义变量 name','用 print 拼接或 f-string 输出'],points:'变量 / 字符串拼接 / f-string',hint:'name = "小明"\nprint("你好，" + name)\n# 或 print(f"你好，{name}")',starter:'# 先定义 name，再输出问候\n',
   pre:[m('现在让程序「记住」东西——这就是<b>变量</b>。'),
        m('name = "小明" 就是把文字存进 name。之后任何地方写 name，都等于写 "小明"。'),
        m('输出变量有两种常用方式：用 + 拼接，或者用 f-string：print(f"你好，{name}")。'),
        quiz('变量的作用是什么？',['让程序记住一个值','让程序变快','删除数据','画一条线'],'cw==','正确！变量就是给数据起个名字存起来。','变量是用来存储数据的「盒子」。'),
        quiz('哪种写法能把变量放进输出？',['print("你好，" + name)','print("你好，+name")','print(你好，name)','print {name}'],'cw==','答对了！+ 可以把文字和变量拼在一起。','可以用 + 拼接，或者 f-string 的 {name} 写法。'),
        m('很好。<b>去云编程教室，用变量输出一句问候吧。</b>')],
   post:[m('做得好！变量让程序有了「记忆」。'),
         quiz('常见问题：name = 小明 （不加引号）会怎样？',['正常','把文字存进去','会报错','存入数字'],'cQ==','对，文字必须加引号，否则 Python 会以为是变量名。','记住：赋值号右边的文字要加引号。')],
   card:{title:'变量与输出',sub:'知识点卡片 // 第 3 课',syntax:'name = "小明"\nprint("你好，" + name)\nprint(f"你好，{name}")',points:['变量用 = 赋值存储数据','文字赋值要加引号','+ 可以拼接文字和变量','f-string 用 {变量名} 嵌入'],warn:'赋值的文字不加引号会报错'}},
  {title:'第四课 · 综合：自我介绍',desc:'输出两行：第一行是你的名字，第二行是：我正在学习 Python',req:'输出两行内容，包含名字和「我正在学习 Python」',
   steps:['用两条 print 或一条多行输出','包含名字和学习宣言'],points:'多行输出 / 综合运用',hint:'name = "小明"\nprint("我叫", name)\nprint("我正在学习 Python")',starter:'# 输出你的自我介绍（两行）\n',
   pre:[m('最后一课，把前三课串起来：变量、文字、多行输出。'),
        m('程序可以连续说好几句话——写几条 print，就输出几行。'),
        quiz('想输出两行内容，应该？',['写两条 print','一条 print 里写两个字','不能实现','用两个变量'],'cw==','正确！一条 print 输出一行，写两条就是两行。','每条 print 输出一行新内容。'),
        m('<b>去云编程教室，写一个两行的自我介绍吧。</b>')],
   post:[m('非常好！你已经掌握了 print 的核心用法。'),
         quiz('常见问题：想在一行里输出多个内容，可以用？',['多个逗号分隔的内容','只能一个','用两个屏幕','做不到'],'cw==','对！print("a", "b") 可以一次输出多个内容。','逗号分隔的多个内容会输出在同一行。')],
   card:{title:'多行输出',sub:'知识点卡片 // 第 4 课',syntax:'print("第一行")\nprint("第二行")\nprint("a", "b")   # 同一行',points:['一条 print 输出一行','多条 print 输出多行','逗号可以同行输出多个内容','变量和文字可以混排'],warn:'别忘了每句话都是一条 print'}}
 ]},

{name:'老师2',role:'输入导员',subject:'input',number:'203',iid:DEC('dX1iAUwB'),
 intro:'我是老师2，负责 input。程序不能只顾自己说，还得学会听。',
 tasks:[
  {title:'第一课 · 让程序倾听',desc:'用 input 提示用户输入名字，并输出：你好，+ 名字',req:'出现输入提示，输出包含用户输入的名字',
   steps:['用 input() 读取名字存进变量','输出问候'],points:'input() 读取 / 字符串',hint:'name = input("请输入名字：")\nprint("你好，" + name)',starter:'# 读取名字并问好\n',
   pre:[m('我是老师2。print 让程序说话，<b>input</b> 让程序倾听。'),
        m('input("提示语") 会在屏幕显示提示，然后<b>等</b>用户敲一句话回来。敲的内容会存进变量。'),
        m('注意：input 拿到的永远是<b>文字</b>，哪怕用户输入的是 123。'),
        quiz('input() 的返回值是什么？',['数字','文字（字符串）','列表','没有返回值'],'cg==','正确！不管输入什么，input 返回的都是文字。','记住：input 永远返回字符串。'),
        quiz('这行代码 name = input("你是？") 的作用是？',['只显示提示','读取用户输入存到 name','报错','输出 name'],'cg==','答对了！显示提示、等待输入、存进变量，一步到位。','input 会提示并等待输入，结果存入变量。'),
        m('很好。<b>去云编程教室，写一个会问名字并打招呼的程序吧。</b>')],
   post:[m('你的程序已经会「对话」了！'),
         quiz('常见问题：input 里什么都不写会怎样？',['报错','光标等待输入，没有提示','程序崩溃','自动结束'],'cg==','对，input() 可以不写提示语，但写了更友好。','提示语是可选的，但建议写上。'),
         quiz('用户输入 123，input 拿到的是？',['数字 123','文字 "123"','列表','报错'],'cg==','正确！是文字 "123"，想当数字用要套 int()。','input 一律返回字符串。')],
   card:{title:'input 输入',sub:'知识点卡片 // 第 1 课',syntax:'name = input("请输入名字：")\nprint("你好，" + name)',points:['input() 等待用户输入','返回值永远是文字','提示语写在括号里','结果存进变量再用'],warn:'input 返回的是字符串，不是数字'}},
  {title:'第二课 · 数字输入',desc:'提示用户输入一个数字（比如年龄），输出：你今年 X 岁',req:'输出内容包含用户输入的数字',
   steps:['用 input 读取数字','输出这个值'],points:'input + 数字内容',hint:'age = input("请输入年龄：")\nprint("你今年", age, "岁")',starter:'# 读取年龄并输出\n',
   pre:[m('上一课输入的是名字（文字）。如果输入的是数字呢？'),
        m('input 拿到的还是文字。但直接输出它没问题——print("你今年", age, "岁") 就能把内容显示出来。'),
        quiz('想输出「你今年 12 岁」，哪种写法可行？',['print("你今年", age, "岁")','print(你今年 age 岁)','print {age}','print age'],'cw==','正确！逗号分隔可以把文字和变量排在一行。','用逗号把多个内容连起来输出。'),
        m('<b>去云编程教室，做一个简单的问答程序吧。</b>')],
   post:[m('不错！问一句、答一句，这就是交互。'),
         quiz('常见问题：想把输入的 123 当数字做加法，需要？',['直接相加','套 int() 转换','用 input2','不需要处理'],'cg==','对！int(input(...)) 才能把文字变成数字。','文字数字要做计算，必须 int() 转换。')],
   card:{title:'输入并输出',sub:'知识点卡片 // 第 2 课',syntax:'age = input("请输入年龄：")\nprint("你今年", age, "岁")',points:['input 读取后存变量','变量可以直接放进 print','逗号分隔多段内容','用户输入什么就输出什么'],warn:'想做计算必须 int(input())'}},
  {title:'第三课 · int() 转数字',desc:'输入一个数字，输出这个数字加 10 的结果（用 int 转换）',req:'输出结果 = 输入数字 + 10',
   steps:['input 读取','int() 转换','计算并输出'],points:'int() 类型转换',hint:'n = int(input("输入一个数："))\nprint(n + 10)',starter:'# 输入数字，输出它加 10\n',
   pre:[m('现在解决上一课留下的问题：怎么让文字变数字？'),
        m('用 <b>int()</b>：int("123") 变成数字 123。配合 input 就是 int(input(...))。'),
        quiz('int("8") + 2 等于？',['82','10','"82"','报错'],'cg==','正确！"8" 变成 8，再加 2 得 10。','int 把文字数字变成真数字，就能运算了。'),
        m('<b>去云编程教室，完成数字加 10 的任务吧。</b>')],
   post:[m('很好，类型转换是编程的基本功。'),
         quiz('常见问题：int("abc") 会怎样？',['返回 0','报错','返回 abc','忽略'],'cg==','对，不是数字的文字无法转换，会报错。','int() 只能转换数字形式的文字。')],
   card:{title:'int() 转换',sub:'知识点卡片 // 第 3 课',syntax:'n = int(input("输入一个数："))\nprint(n + 10)',points:['int() 把文字变数字','input 读的数字要先转换','转换后才能做加减乘除','非数字文字会转换失败'],warn:'int("abc") 会报错'}},
  {title:'第四课 · 综合：迷你问答机',desc:'问用户最喜欢的颜色，并输出：你最喜欢的颜色是 X',req:'输出包含用户输入的颜色',
   steps:['input 读取颜色','输出完整句子'],points:'input 综合运用',hint:'color = input("你最喜欢的颜色是：")\nprint("你最喜欢的颜色是", color)',starter:'# 做一个迷你问答机\n',
   pre:[m('最后一课：把输入输出组合成一个完整的问答小工具。'),
        quiz('一个好的提问提示语应该？',['清楚告诉用户输入什么','不写提示','只写一个字','越长越好'],'cw==','正确！提示语是程序和人沟通的桥梁。','提示语要简洁明了。'),
        m('<b>去云编程教室，做一个问答机吧。</b>')],
   post:[m('恭喜！你已经掌握了输入输出这对搭档。'),
         quiz('常见问题：input 的提示语忘记写括号会？',['正常','报错','自动补全','忽略'],'cg==','对，input 的提示语要写在括号里。','语法结构不能少：input("提示")。')],
   card:{title:'输入输出综合',sub:'知识点卡片 // 第 4 课',syntax:'color = input("你最喜欢的颜色是：")\nprint("你最喜欢的颜色是", color)',points:['提示语要清楚','input 存变量','print 组合成句子','问答 = 一次 input + 一次 print'],warn:'input 提示语要写在括号里'}}
 ]},

{name:'老师3',role:'判断导员',subject:'if',number:'309',iid:DEC('dX1iAEwL'),
 intro:'我是老师3，负责 if 条件判断。程序的智慧，始于一次选择。',
 tasks:[
  {title:'第一课 · 如果……就……',desc:'变量 score = 90，如果 score >= 60 就输出：及格',req:'score=90 时输出包含「及格」',
   steps:['定义 score','用 if 判断并输出'],points:'if 条件 / 缩进 / 冒号',hint:'score = 90\nif score >= 60:\n    print("及格")',starter:'# 判断是否及格\n',
   pre:[m('我是老师3。世界不是直道——程序要学会<b>选择</b>。'),
        m('if 的意思是「如果条件成立，就做下面的事」。注意两个细节：条件后面要写<b>冒号 :</b>，执行的内容要<b>缩进</b>。'),
        quiz('if 条件后面必须写什么？',['逗号','冒号 :','分号','什么也不用'],'cg==','正确！冒号是 if 的标配。','记住语法：if 条件: 然后换行缩进。'),
        quiz('if 下面的代码为什么要缩进？',['好看','表示这段代码属于 if','必须的装饰','不重要'],'cg==','答对了！缩进表示「这些行属于这个 if」。','缩进是 Python 语法的一部分。'),
        m('<b>去云编程教室，写你的第一个 if 吧。</b>')],
   post:[m('很好！程序已经开始「思考」了。'),
         quiz('常见问题：score = 60 和 score == 60 的区别？',['一样','= 是赋值，== 是比较','都是比较','都是赋值'],'cg==','对！= 是把值存进去，== 是问「是不是相等」。','条件判断里用 ==，赋值用 =。')],
   card:{title:'if 判断',sub:'知识点卡片 // 第 1 课',syntax:'score = 90\nif score >= 60:\n    print("及格")',points:['if 条件: 冒号别丢','缩进的行属于 if','>= 是大于等于','== 才是比较'],warn:'把 == 写成 = 会出逻辑错误'}},
  {title:'第二课 · 否则……',desc:'score = 50，如果 >= 60 输出「及格」，否则输出「不及格」',req:'score=50 时输出「不及格」',
   steps:['if / else 两个分支'],points:'if / else',hint:'score = 50\nif score >= 60:\n    print("及格")\nelse:\n    print("不及格")',starter:'# 两个分支的判断\n',
   pre:[m('if 管「成立」的情况，<b>else</b> 管「不成立」的情况。'),
        quiz('else 的意思是？',['额外','否则（条件不成立时）','结束','循环'],'cg==','正确！else 就是「否则」。','else 处理条件不成立的情况。'),
        m('<b>去云编程教室，写出完整的及格判断吧。</b>')],
   post:[m('完美，分支结构成型了。'),
         quiz('常见问题：else 后面需要写条件吗？',['需要','不需要','看情况','必须写 True'],'cg==','对！else 是「除了上面的情况」，不写条件。','else 后面直接冒号。')],
   card:{title:'if / else',sub:'知识点卡片 // 第 2 课',syntax:'if score >= 60:\n    print("及格")\nelse:\n    print("不及格")',points:['else 不需要条件','if 和 else 二选一执行','两个分支都要缩进','逻辑互斥更清晰'],warn:'else 后面不要写条件'}},
  {title:'第三课 · 多个分支',desc:'score = 85，>=90 输出「优秀」，>=60 输出「良好」，否则「不及格」',req:'score=85 时输出「良好」',
   steps:['if / elif / else'],points:'elif 多分支',hint:'score = 85\nif score >= 90:\n    print("优秀")\nelif score >= 60:\n    print("良好")\nelse:\n    print("不及格")',starter:'# 三分支判断\n',
   pre:[m('选择不止两种？用 <b>elif</b>（else if 的缩写）加分支。'),
        quiz('elif 的作用是？',['结束程序','再加一个条件分支','重复循环','定义函数'],'cg==','正确！elif 让你检查下一个条件。','elif 可以写很多个。'),
        m('<b>去云编程教室，写出三级评分吧。</b>')],
   post:[m('漂亮！多分支是实际项目里最常见的逻辑。'),
         quiz('常见问题：elif 和 else 的顺序能反吗？',['能','不能，条件检查有顺序','无所谓','必须都写'],'cg==','对，条件从上往下检查，顺序很重要。','把范围大的条件放下面更安全。')],
   card:{title:'if / elif / else',sub:'知识点卡片 // 第 3 课',syntax:'if score >= 90:\n    print("优秀")\nelif score >= 60:\n    print("良好")\nelse:\n    print("不及格")',points:['elif 添加更多条件','从上往下依次检查','else 兜底所有剩余情况','分支互斥更清晰'],warn:'条件顺序会影响结果'}},
  {title:'第四课 · 综合：及格报告',desc:'score = 72，输出：你的成绩是 72，然后输出「及格」或「不及格」',req:'输出包含 72 和「及格」',
   steps:['输出成绩','if 判断并输出结论'],points:'if 综合运用',hint:'score = 72\nprint("你的成绩是", score)\nif score >= 60:\n    print("及格")\nelse:\n    print("不及格")',starter:'# 成绩报告\n',
   pre:[m('最后一课：把输出和判断组合起来，写一个小报告程序。'),
        quiz('程序结构最好是？',['先输出事实，再给判断','只判断','只输出','随意'],'cw==','正确！先陈述，再结论，逻辑清楚。','好程序要有清晰的叙事顺序。'),
        m('<b>去云编程教室，完成成绩报告吧。</b>')],
   post:[m('优秀！判断模块你已经通关。'),
         quiz('常见问题：条件 60 <= score <= 100 这种写法？',['Python 支持','不支持','会报错','是错的'],'cw==','对！Python 支持这种链式比较，很优雅。','Python 允许 60 <= score <= 100。')],
   card:{title:'判断综合',sub:'知识点卡片 // 第 4 课',syntax:'score = 72\nprint("你的成绩是", score)\nif score >= 60:\n    print("及格")\nelse:\n    print("不及格")',points:['先输出再判断','if/else 完整分支','变量直接参与比较','输出结果要和分支对应'],warn:'比较用 ==，赋值用 ='}}
 ]},

{name:'老师4',role:'for 导员',subject:'for',number:'411',iid:DEC('dX1iB00D'),
 intro:'我是老师4，负责 for 循环。把重复交给机器，这是编程的本意。',
 tasks:[
  {title:'第一课 · 重复五次',desc:'用 for 和 range 输出 1 到 5（每行一个数）',req:'输出 1 2 3 4 5 各占一行',
   steps:['for i in range(1,6)','循环内 print(i)'],points:'for / range / 缩进',hint:'for i in range(1, 6):\n    print(i)',starter:'# 用 for 输出 1 到 5\n',
   pre:[m('我是老师4。手动写五条 print？太累了。用 <b>for 循环</b>，一行顶五行。'),
        m('for i in range(1, 6) 表示 i 依次取 1、2、3、4、5。注意：range(1,6) 不包含 6。'),
        quiz('range(1, 6) 生成哪些数字？',['1 到 6','1 到 5','0 到 5','6 个数'],'cg==','正确！range 的结束值不包含在内。','记住：range(start, end) 含头不含尾。'),
        m('<b>去云编程教室，让循环替你干活吧。</b>')],
   post:[m('感受循环的力量了吗？'),
         quiz('常见问题：循环体只有一行，可以不缩进吗？',['可以','不可以，必须缩进','看心情','加括号就行'],'cg==','对！循环体必须缩进，否则不属于循环。','缩进是 Python 的语法要求。')],
   card:{title:'for 与 range',sub:'知识点卡片 // 第 1 课',syntax:'for i in range(1, 6):\n    print(i)',points:['for 依次取值','range(1,6) 是 1~5','循环体必须缩进','i 会自动更新'],warn:'range 结束值不包含'}},
  {title:'第二课 · 遍历列表',desc:'列表 nums = [10, 20, 30]，用 for 输出每个数',req:'输出 10 20 30 各占一行',
   steps:['定义列表','for 遍历并输出'],points:'for 遍历列表',hint:'nums = [10, 20, 30]\nfor x in nums:\n    print(x)',starter:'# 遍历列表\n',
   pre:[m('for 不只能数数，还能<b>遍历列表</b>：把列表里的元素一个一个取出来。'),
        quiz('for x in nums 的意思是？',['取 nums 的每个元素给 x','复制列表','删除元素','排序'],'cw==','正确！x 依次等于每个元素。','遍历就是逐个访问。'),
        m('<b>去云编程教室，遍历列表吧。</b>')],
   post:[m('很好！遍历是处理数据的基本动作。'),
         quiz('常见问题：列表为空时 for 会？',['报错','一次也不执行','死循环','输出 None'],'cg==','对，空列表循环体一次也不执行。','空列表遍历是安全的。')],
   card:{title:'for 遍历列表',sub:'知识点卡片 // 第 2 课',syntax:'nums = [10, 20, 30]\nfor x in nums:\n    print(x)',points:['for 直接遍历列表','x 依次是每个元素','不需要索引','空列表不报错'],warn:'遍历时不要修改列表长度'}},
  {title:'第三课 · 循环累加',desc:'计算 1+2+3+4+5 的和并输出',req:'输出 15',
   steps:['准备累加变量','for 循环加总','输出结果'],points:'累加 / 循环变量',hint:'s = 0\nfor i in range(1, 6):\n    s = s + i\nprint(s)',starter:'# 计算 1 到 5 的和\n',
   pre:[m('循环最经典的应用：<b>累加</b>。准备一个变量存总和，循环里不断加上去。'),
        quiz('累加变量的初始值应该是？',['0','1','空','任意负数'],'cw==','正确！0 是加法的起点。','初始值为 0，循环里不断 +。'),
        m('<b>去云编程教室，算出 1+2+3+4+5 吧。</b>')],
   post:[m('漂亮！累加模式你在未来会写无数次。'),
         quiz('常见问题：s 的初始值忘了设置会？',['自动为 0','报错','随机','忽略'],'cg==','对，变量使用前必须先定义。','先定义 s = 0 再累加。')],
   card:{title:'循环累加',sub:'知识点卡片 // 第 3 课',syntax:'s = 0\nfor i in range(1, 6):\n    s = s + i\nprint(s)   # 15',points:['先初始化累加变量','循环内 s = s + i','最后输出总和','s 也可以写成 s += i'],warn:'累加变量必须先初始化'}},
  {title:'第四课 · 综合：输出所有偶数',desc:'输出 1 到 10 之间的所有偶数（2 4 6 8 10）',req:'输出 2 4 6 8 10',
   steps:['for 遍历 1~10','if 判断偶数','输出'],points:'for + if 综合',hint:'for i in range(1, 11):\n    if i % 2 == 0:\n        print(i)',starter:'# 输出 1~10 的偶数\n',
   pre:[m('最后一课：把 for 和 if 组合——遍历中筛选。'),
        quiz('判断偶数的条件是？',['i % 2 == 0','i / 2 == 0','i == 2','i * 2'],'cw==','正确！% 是取余数，偶数除以 2 余 0。','% 取余数是判断奇偶的常用技巧。'),
        m('<b>去云编程教室，筛选出偶数吧。</b>')],
   post:[m('恭喜通关 for 模块！for + if 是数据处理的黄金组合。'),
         quiz('常见问题：range(1, 11) 的最后一个数是？',['10','11','9','12'],'cw==','对，含头不含尾，11 不在范围内。','range(1,11) 是 1 到 10。')],
   card:{title:'for + if 筛选',sub:'知识点卡片 // 第 4 课',syntax:'for i in range(1, 11):\n    if i % 2 == 0:\n        print(i)',points:['循环内加 if 筛选','% 取余数','余数为 0 是偶数','range 含头不含尾'],warn:'range 的结束值不包含'}}
 ]},

{name:'老师5',role:'while 导员',subject:'while',number:'513',iid:DEC('dX1iBk0B'),
 intro:'我是老师5，负责 while 循环。不知道重复几次时用 while，但一定要给它出口。',
 tasks:[
  {title:'第一课 · 条件循环',desc:'用 while 输出 1 到 4（每行一个）',req:'输出 1 2 3 4 各占一行',
   steps:['i = 1','while i < 5: print(i); i += 1'],points:'while / 条件 / 更新',hint:'i = 1\nwhile i < 5:\n    print(i)\n    i += 1',starter:'# 用 while 输出 1 到 4\n',
   pre:[m('我是老师5。for 适合「知道次数」的重复，<b>while</b> 适合「不知道几次，看条件」。'),
        m('while 条件成立就一直循环。关键是：循环体内必须改变条件，否则永远出不来——这就是死循环。'),
        quiz('while 的循环条件在什么时候检查？',['每次循环开始前','只在第一次','循环结束后','随机'],'cw==','正确！每次循环前检查，不成立就退出。','while 每轮都会重新检查条件。'),
        m('<b>去云编程教室，写下你的第一个 while。</b>')],
   post:[m('很好！注意到了吗，i += 1 那一行是出口的关键。'),
         quiz('常见问题：循环里忘了 i += 1 会？',['多输出几次','死循环','报错','自动跳过'],'cg==','对！条件永远成立，程序停不下来。','循环体必须改变条件。')],
   card:{title:'while 循环',sub:'知识点卡片 // 第 1 课',syntax:'i = 1\nwhile i < 5:\n    print(i)\n    i += 1',points:['条件成立就继续循环','循环前检查条件','循环体要改变条件','i += 1 等价于 i = i + 1'],warn:'忘记更新变量 = 死循环'}},
  {title:'第二课 · 累加到 100',desc:'用 while 计算 1+2+...+100 并输出',req:'输出 5050',
   steps:['i=1, s=0','while 循环累加','输出 s'],points:'while 累加',hint:'i = 1\ns = 0\nwhile i <= 100:\n    s = s + i\n    i += 1\nprint(s)',starter:'# 计算 1 到 100 的和\n',
   pre:[m('while 的经典应用：累加。和 for 版本逻辑一样，只是自己控制计数。'),
        quiz('循环变量 i 从几开始？',['0','1','100','随意'],'cg==','正确！从 1 开始加到 100。','初始化要和题目范围匹配。'),
        m('<b>去云编程教室，算出 5050 吧。</b>')],
   post:[m('高斯的经典题目，你也用代码实现了！'),
         quiz('常见问题：while i <= 100 写成 i < 100 会？',['一样','少加 100','多加 100','报错'],'cg==','对，< 不含 100，结果会是 4950。','边界条件要小心 <= 和 <。')],
   card:{title:'while 累加',sub:'知识点卡片 // 第 2 课',syntax:'i = 1\ns = 0\nwhile i <= 100:\n    s = s + i\n    i += 1\nprint(s)   # 5050',points:['计数器 + 累加器配合','边界 <= 还是 < 要想清','每轮更新两个变量','最后输出结果'],warn:'边界差一点，结果差很多'}},
  {title:'第三课 · 倒计时',desc:'用 while 输出 5 4 3 2 1',req:'输出 5 4 3 2 1 各占一行',
   steps:['i=5','while i >= 1: print(i); i -= 1'],points:'递减循环',hint:'i = 5\nwhile i >= 1:\n    print(i)\n    i -= 1',starter:'# 倒计时 5 4 3 2 1\n',
   pre:[m('循环也可以<b>递减</b>：i -= 1 每次减一，条件是 i >= 1。'),
        quiz('递减循环的关键是？',['i -= 1','i += 1','不变','清零'],'cw==','正确！改变方向就换运算符。','减量更新用 -=。'),
        m('<b>去云编程教室，做个倒计时吧。</b>')],
   post:[m('好！方向变了，结构不变。'),
         quiz('常见问题：i = 5 而条件写 i > 1 会输出？',['5 4 3 2','5 4 3 2 1','4 3 2 1','报错'],'cw==','对，> 不含 1，所以少了 1。','边界要想清楚含不含端点。')],
   card:{title:'递减 while',sub:'知识点卡片 // 第 3 课',syntax:'i = 5\nwhile i >= 1:\n    print(i)\n    i -= 1',points:['递减用 i -= 1','条件方向要匹配','>= 1 包含 1','循环体必须更新'],warn:'条件方向和更新方向要一致'}},
  {title:'第四课 · 综合：猜数字提示',desc:'secret = 7，guess = 3，循环输出「再大一点」直到 guess >= secret，最后输出「猜中了」',req:'输出包含「再大一点」和「猜中了」',
   steps:['while guess < secret','循环内提示并 guess += 2（或改 guess）','结束后输出猜中'],points:'while 综合运用',hint:'secret = 7\nguess = 3\nwhile guess < secret:\n    print("再大一点")\n    guess = guess + 2\nprint("猜中了")',starter:'# 猜数字提示\n',
   pre:[m('最后一课：用 while 做一个「猜数字」的提示循环。'),
        quiz('循环应该在什么时候结束？',['guess 达到或超过 secret','永远不停','第一次就停','随机'],'cw==','正确！条件 guess < secret 不成立时退出。','循环条件就是「还没猜中」。'),
        m('<b>去云编程教室，写出猜数字的提示逻辑吧。</b>')],
   post:[m('太棒了！while 模块通关。这就是游戏循环的雏形。'),
         quiz('常见问题：guess 从 3 加 2 会变成？','3 5 7'.split('').length?['3 5 7','3 5 7 9','3 4 5 6 7','3 6 9']:['3 5 7','3 5 7 9','3 4 5 6 7','3 6 9'],'cw==','对！3 → 5 → 7，到了 7 就退出循环。','每次 +2，检查边界。')],
   card:{title:'while 综合',sub:'知识点卡片 // 第 4 课',syntax:'secret = 7\nguess = 3\nwhile guess < secret:\n    print("再大一点")\n    guess = guess + 2\nprint("猜中了")',points:['while 模拟「直到成功」','循环内推进状态','出口条件要明确','结束后继续后续逻辑'],warn:'循环内一定要有状态变化'}}
 ]},

{name:'老师6',role:'列表导员',subject:'列表',number:'617',iid:DEC('dX1iBU0F'),
 intro:'我是老师6，负责列表。数据要有秩序，列表是秩序的开始。',
 tasks:[
  {title:'第一课 · 创建列表',desc:'创建列表 fruits = ["苹果", "香蕉", "橘子"] 并输出整个列表',req:'输出包含 苹果 香蕉 橘子',
   steps:['用 [] 创建列表','print 输出'],points:'列表创建 / []',hint:'fruits = ["苹果", "香蕉", "橘子"]\nprint(fruits)',starter:'# 创建并输出列表\n',
   pre:[m('我是老师6。一个变量只能存一个值？不，<b>列表</b>可以存一串值。'),
        m('用方括号 [] 创建列表，元素用逗号隔开。列表是有<b>顺序</b>的，每个元素有自己的位置编号（索引）。'),
        quiz('列表用什么符号创建？',['()','[]','{}','<>'],'cg==','正确！圆括号是函数/元组，方括号是列表。','列表 = 方括号。'),
        m('<b>去云编程教室，创建你的第一个列表吧。</b>')],
   post:[m('很好！你已经拥有一个「数据仓库」了。'),
         quiz('常见问题：列表里的元素必须是同一类型吗？',['必须','不必，可以混合','只能文字','只能数字'],'cg==','对！Python 列表可以混合类型。','列表元素可以是任意类型。')],
   card:{title:'创建列表',sub:'知识点卡片 // 第 1 课',syntax:'fruits = ["苹果", "香蕉", "橘子"]\nprint(fruits)',points:['方括号 [] 创建','元素用逗号隔开','有顺序，从 0 编号','元素类型可以混合'],warn:'用 [] 不是 ()'}},
  {title:'第二课 · 按位置取值',desc:'用索引输出列表中的「香蕉」',req:'输出 香蕉',
   steps:['用 [1] 取第二个元素'],points:'索引 / 从 0 开始',hint:'fruits = ["苹果", "香蕉", "橘子"]\nprint(fruits[1])',starter:'# 取出香蕉\n',
   pre:[m('列表的每个位置有编号，叫<b>索引</b>。注意：第一个元素的索引是 0，不是 1。'),
        quiz('fruits[0] 是哪个元素？',['第一个','第二个','最后一个','报错'],'cw==','正确！索引 0 就是第一个。','索引从 0 开始。'),
        m('<b>去云编程教室，用索引取出「香蕉」吧。</b>')],
   post:[m('记住 0 这个起点，是新手最重要的一课。'),
         quiz('常见问题：fruits[3] 在三个元素的列表里会？',['返回第一个','报错 IndexError','返回空','返回最后一个'],'cg==','对，越界访问会报错。','索引不能超过长度-1。')],
   card:{title:'列表索引',sub:'知识点卡片 // 第 2 课',syntax:'fruits = ["苹果", "香蕉", "橘子"]\nprint(fruits[0])   # 苹果\nprint(fruits[1])   # 香蕉',points:['索引从 0 开始','fruits[0] 是第一个','越界会报错','最后一个索引是 len-1'],warn:'索引从 0 开始，不是 1'}},
  {title:'第三课 · 添加元素',desc:'创建 nums = [1, 2]，用 append 添加 3，输出列表',req:'输出 [1, 2, 3] 或 1 2 3',
   steps:['创建列表','append(3)','输出'],points:'append()',hint:'nums = [1, 2]\nnums.append(3)\nprint(nums)',starter:'# 添加元素\n',
   pre:[m('列表不是固定的——用 <b>append()</b> 往末尾追加新元素。'),
        quiz('append 的作用是？',['删除元素','在末尾添加','排序','清空'],'cg==','正确！append 就是「追加」。','append = 往末尾加一个。'),
        m('<b>去云编程教室，让列表长出新元素吧。</b>')],
   post:[m('好！列表现在可以动态增长了。'),
         quiz('常见问题：append(4, 5) 会？',['加 4 和 5','报错','只加 4','忽略'],'cg==','对，append 一次只能加一个元素。','append 只接受一个参数。')],
   card:{title:'append 添加',sub:'知识点卡片 // 第 3 课',syntax:'nums = [1, 2]\nnums.append(3)\nprint(nums)   # [1, 2, 3]',points:['append() 在末尾添加','一次只加一个','直接修改原列表','加完可以继续用'],warn:'append 一次只能加一个元素'}},
  {title:'第四课 · 综合：列表求和',desc:'nums = [1, 2, 3, 4]，用循环算出总和并输出',req:'输出 10',
   steps:['遍历列表累加','输出总和'],points:'列表 + for + 累加',hint:'nums = [1, 2, 3, 4]\ns = 0\nfor x in nums:\n    s = s + x\nprint(s)',starter:'# 列表求和\n',
   pre:[m('最后把列表和循环组合起来——这是数据处理的日常。'),
        quiz('遍历求和的思路是？',['把每个元素加进总和','把列表相乘','只取第一个','排序'],'cw==','正确！逐个累加。','累加器 + 遍历。'),
        m('<b>去云编程教室，算出总和吧。</b>')],
   post:[m('太棒了！列表模块通关。'),
         quiz('常见问题：s 初始值应该是？',['0','1','空列表','随意'],'cw==','对，0 是加法的起点。','累加从 0 开始。')],
   card:{title:'列表求和',sub:'知识点卡片 // 第 4 课',syntax:'nums = [1, 2, 3, 4]\ns = 0\nfor x in nums:\n    s = s + x\nprint(s)   # 10',points:['for 遍历列表','累加变量初始 0','逐个相加','最后输出总和'],warn:'累加前必须初始化'}}
 ]},

{name:'老师7',role:'字典导员',subject:'字典',number:'719',iid:DEC('dX1iBE0L'),
 intro:'我是老师7，负责字典。用名字找东西，比用位置更聪明。',
 tasks:[
  {title:'第一课 · 键与值',desc:'创建字典 d = {"name": "小明"} 并输出整个字典',req:'输出包含 name 和 小明',
   steps:['用 {} 创建字典','print 输出'],points:'字典 / 键值对',hint:'d = {"name": "小明"}\nprint(d)',starter:'# 创建字典\n',
   pre:[m('我是老师7。列表靠位置找东西，<b>字典</b>靠<b>名字（键）</b>找东西。'),
        m('字典里是一对一对的：键: 值。比如 "name" 是键，"小明" 是值。用花括号 {} 创建。'),
        quiz('字典用什么符号创建？',['[]','()','{}','<>'],'cQ==','正确！花括号是字典的标志。','字典 = 花括号。'),
        m('<b>去云编程教室，创建你的第一个字典吧。</b>')],
   post:[m('很好！键值对就是字典的灵魂。'),
         quiz('常见问题：字典里的键必须是？',['数字','文字等不可变类型','列表','任意'],'cg==','对！键不能是列表等可变类型。','键要唯一且不可变。')],
   card:{title:'创建字典',sub:'知识点卡片 // 第 1 课',syntax:'d = {"name": "小明"}\nprint(d)',points:['花括号 {} 创建','键: 值 用冒号','键值对用逗号隔开','键要唯一'],warn:'字典用 {}，列表用 []'}},
  {title:'第二课 · 用键取值',desc:'用 d["name"] 取出值并输出：小明',req:'输出 小明',
   steps:['创建字典','用键取值输出'],points:'d["键"] 取值',hint:'d = {"name": "小明"}\nprint(d["name"])',starter:'# 用键取值\n',
   pre:[m('存进去是为了取出来。用 d["键"] 取出对应的值。'),
        quiz('d["name"] 返回的是？',['键','值 小明','整个字典','报错'],'cg==','正确！给出键，拿到值。','键 → 值。'),
        m('<b>去云编程教室，取出值吧。</b>')],
   post:[m('好！查字典一样快。'),
         quiz('常见问题：取不存在的键会？',['返回空','报 KeyError','返回 None','忽略'],'cg==','对，会报错。安全做法是 d.get()。','不存在的键会 KeyError。')],
   card:{title:'字典取值',sub:'知识点卡片 // 第 2 课',syntax:'d = {"name": "小明"}\nprint(d["name"])   # 小明\nprint(d.get("age", "无"))',points:['d["键"] 取值','不存在会报错','d.get() 更安全','get 可给默认值'],warn:'取不存在的键会报错'}},
  {title:'第三课 · 新增键值',desc:'给字典添加 age = 12 并输出整个字典',req:'输出包含 age 和 12',
   steps:['创建字典','赋值新增键','输出'],points:'新增键值',hint:'d = {"name": "小明"}\nd["age"] = 12\nprint(d)',starter:'# 新增键值对\n',
   pre:[m('字典可以随时<b>新增</b>：给一个新键赋值，就自动加进去了。'),
        quiz('d["age"] = 12 的作用是？',['替换整个字典','新增或更新 age','删除 age','报错'],'cg==','正确！键不存在就新增，存在就更新。','赋值 = 新增或覆盖。'),
        m('<b>去云编程教室，给字典加上新信息吧。</b>')],
   post:[m('好！字典在你的手里开始「成长」了。'),
         quiz('常见问题：对已有键再次赋值会？',['报错','覆盖原值','忽略','加两个'],'cg==','对，同一个键只能有一个值。','重复赋值会覆盖。')],
   card:{title:'字典新增',sub:'知识点卡片 // 第 3 课',syntax:'d = {"name": "小明"}\nd["age"] = 12\nprint(d)',points:['d["新键"] = 值','不存在则新增','存在则覆盖','直接修改原字典'],warn:'同名键会覆盖旧值'}},
  {title:'第四课 · 综合：个人信息卡',desc:'创建包含 name 和 age 的字典，输出：我叫 X，今年 Y 岁',req:'输出包含名字和年龄的完整句子',
   steps:['创建字典','取值拼接输出'],points:'字典综合运用',hint:'d = {"name": "小明", "age": 12}\nprint("我叫", d["name"], "今年", d["age"], "岁")',starter:'# 个人信息卡\n',
   pre:[m('最后一课：用字典存一组信息，再拼成一句话输出。'),
        quiz('字典适合存什么？',['一组相关的信息','只能一个数','只能文字','只能列表'],'cw==','正确！名字、年龄、成绩……都放进去。','字典是结构化数据的起点。'),
        m('<b>去云编程教室，完成个人信息卡吧。</b>')],
   post:[m('恭喜！字典模块通关。你已经会用结构化数据了。'),
         quiz('常见问题：字典里的键顺序重要吗？',['重要','不重要，按键取值','必须排序','随机'],'cg==','对！字典靠键取值，不靠顺序。','字典是无序（按需）的键值集合。')],
   card:{title:'字典综合',sub:'知识点卡片 // 第 4 课',syntax:'d = {"name": "小明", "age": 12}\nprint("我叫", d["name"], "今年", d["age"], "岁")',points:['字典存一组信息','按键取值拼句子','键要有意义','可以随时新增字段'],warn:'别用列表索引的方式取字典'}}
 ]},

{name:'老师8',role:'函数导员',subject:'函数',number:'823',iid:DEC('dX1iC04B'),
 intro:'我是老师8，负责函数。把一段能用的代码装进一个名字里——写一次，用无数次。',
 tasks:[
  {title:'第一课 · 定义与调用',desc:'定义函数 greet() 输出：大家好，调用它',req:'输出 大家好',
   steps:['def greet():','函数内 print','调用 greet()'],points:'def / 调用',hint:'def greet():\n    print("大家好")\n\ngreet()',starter:'# 定义并调用函数\n',
   pre:[m('我是老师8。重复的代码不该复制粘贴——把它装进<b>函数</b>里。'),
        m('def 函数名(): 定义，函数名() 调用。定义只是「准备好」，调用才会真正执行。'),
        quiz('def 的作用是？',['定义函数','调用函数','删除函数','输出'],'cw==','正确！def 就是 define（定义）。','def 准备，调用执行。'),
        m('<b>去云编程教室，写下你的第一个函数吧。</b>')],
   post:[m('好！代码已经被装进名字里了。'),
         quiz('常见问题：定义了函数但不调用会？',['自动执行','什么都不发生','报错','执行两次'],'cg==','对，定义只是准备，必须调用。','调用 = 写函数名加括号。')],
   card:{title:'定义与调用',sub:'知识点卡片 // 第 1 课',syntax:'def greet():\n    print("大家好")\n\ngreet()   # 调用',points:['def 定义函数','缩进的是函数体','函数名() 是调用','不调用就不执行'],warn:'定义后要记得调用'}},
  {title:'第二课 · 带参数',desc:'定义 greet(name) 输出：你好，+ name，用「小明」调用',req:'输出 你好，小明',
   steps:['def 带参数','调用时传入'],points:'参数 / 传值',hint:'def greet(name):\n    print("你好，" + name)\n\ngreet("小明")',starter:'# 带参数的函数\n',
   pre:[m('函数可以接收<b>参数</b>——调用时把值传进去，函数里就能用。'),
        quiz('参数写在哪里？',['函数名后面的括号里','函数体里','调用时才定义','随意'],'cw==','正确！def greet(name) 的 name 就是参数。','参数是函数的输入。'),
        m('<b>去云编程教室，让函数接收名字吧。</b>')],
   post:[m('好！函数开始「个性化」了。'),
         quiz('常见问题：调用时忘了传参数会？',['用默认值','报错','自动跳过','返回 None'],'cg==','对，参数不匹配会 TypeError。','调用时参数个数要对。')],
   card:{title:'函数参数',sub:'知识点卡片 // 第 2 课',syntax:'def greet(name):\n    print("你好，" + name)\n\ngreet("小明")',points:['参数写在定义的括号里','调用时传入实际值','参数在函数内当变量用','可以传多个参数'],warn:'调用时参数个数要匹配'}},
  {title:'第三课 · 返回结果',desc:'定义 add(a, b) 返回 a+b，输出 add(3, 5) 的结果',req:'输出 8',
   steps:['def 带 return','调用并输出'],points:'return 返回值',hint:'def add(a, b):\n    return a + b\n\nprint(add(3, 5))',starter:'# 返回值\n',
   pre:[m('函数不只是「做动作」，还能<b>交回结果</b>——用 <b>return</b>。'),
        quiz('return 的作用是？',['结束程序','把结果返回给调用处','打印','循环'],'cg==','正确！return 把值交回去，可以再用。','return = 交回结果。'),
        m('<b>去云编程教室，让函数把结果带回来吧。</b>')],
   post:[m('很好！return 是函数和外界沟通的桥梁。'),
         quiz('常见问题：函数没有 return 会返回？',['0','None','报错','空字符串'],'cg==','对，Python 默认返回 None。','没有 return 就没有有用返回值。')],
   card:{title:'return 返回值',sub:'知识点卡片 // 第 3 课',syntax:'def add(a, b):\n    return a + b\n\nprint(add(3, 5))   # 8',points:['return 交回结果','返回值可以再使用','没有 return 返回 None','return 也会结束函数'],warn:'print 和 return 不是一回事'}},
  {title:'第四课 · 综合：奇偶判断函数',desc:'定义 is_even(n)：n 是偶数返回 True，否则 False。调用 is_even(4) 并输出',req:'输出 True',
   steps:['def 带 return 判断','调用输出'],points:'函数 + return + 判断',hint:'def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(4))',starter:'# 奇偶判断函数\n',
   pre:[m('最后一课：函数 + 判断 + 返回值，组合成一个真正的工具函数。'),
        quiz('n % 2 == 0 作为返回值是？',['返回 True/False','返回数字','返回文字','报错'],'cw==','正确！比较的结果就是布尔值。','条件本身就是 True/False。'),
        m('<b>去云编程教室，完成这个工具函数吧。</b>')],
   post:[m('恭喜！你已经走完全部八位导师的考核。'),
         quiz('常见问题：函数命名推荐用？',['动词或动词短语','单个字母','中文','随意'],'cw==','对！好的命名是 is_even、greet、add。','命名要见名知意。')],
   card:{title:'函数综合',sub:'知识点卡片 // 第 4 课',syntax:'def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(4))   # True',points:['函数封装逻辑','return 交回布尔值','调用看结果','命名要清楚'],warn:'return 的是比较结果，不是 print'}}
 ]}
];

/* ===================== 老师9 · 全场实力担当 ===================== */
const teacher9={
  name:'老师9',role:'全场实力担当',subject:'运行支援',number:'909',iid:DEC('dX1iCkwL'),
  intro:'我是老师9，全场实力担当。代码报错别怕，我在。我会陪你一点点分析，最多提示 8 次，第 9 次我会把示例代码给你——但希望你用不到第 9 次。'
};

/* ===================== 编程大题（测试卷提交后解锁） ===================== */
const EXAM_FILES={p1:'exam-p1.html',p2:'exam-p2.html'};
const EXAM_NAMES={p1:'第 1—3 课测试卷',p2:'第 4—6 课测试卷'};
const BIG_TASKS=[
 {id:'big1',pid:'p1',paperName:'第 1—3 课',title:'个人名片生成器',
  desc:'用变量保存你的姓名、年龄、爱好，然后输出三行自我介绍。要求：输出前先停顿 1 秒，模拟「正在生成名片」。',
  req:'至少 3 个变量（姓名/年龄/爱好）；<code>import time</code> 并调用 <code>time.sleep(1)</code>；用 <code>print()</code> 输出三行且内容用到变量。',
  steps:['定义 name、age、hobby 三个变量（姓名/爱好加引号，年龄写数字）','文件开头写 import time','输出前调用 time.sleep(1)，别放最后','用 print 输出三行自我介绍，每行引用变量'],
  starter:'# 个人名片生成器\n# 1. 定义姓名、年龄、爱好三个变量\n# 2. import time，输出前 time.sleep(1)\n# 3. 打印三行自我介绍，每行都用到变量\n\n',
  judge:SEC.big.big1},
 {id:'big2',pid:'p1',paperName:'第 1—3 课',title:'提现模拟器',
  desc:'模拟「拼夕夕提现」：目标 100 元，每次抽奖随机增加 0.1～10 元，累加到 ≥100 就停，并输出一共抽了多少次。最多抽 50 次，抽满也要停下来给提示。',
  req:'用 <code>import random</code> 生成随机金额；循环最多 50 次，累加金额并计数；达到目标用 <code>break</code> 结束；分「成功/未成功」输出不同提示。',
  steps:['import random，准备 total 和 count 两个变量','for 循环最多 50 次，每次 random.uniform(0.1, 10) 累加到 total','if total >= 100: break（判断够不够用 >=，别用 ==）','循环外分两种情况输出不同提示'],
  starter:'# 提现模拟器\n# 目标 100 元，每次随机 +0.1~10 元，最多抽 50 次\n# 累加到 >= 100 就 break，并输出抽了多少次\n\n',
  judge:SEC.big.big2},
 {id:'big3',pid:'p2',paperName:'第 4—6 课',title:'抽卡统计器',
  desc:'用列表套字典搭一个卡池：SSR 权重 1、SR 权重 9、R 权重 90。抽 10 次，每次按权重随机抽一张，用字典统计每种卡各抽到几次，最后打印统计结果。',
  req:'卡池用列表存字典（含 <code>name</code>/<code>weight</code>）；<code>import random</code> 按权重抽 10 次；用字典 <code>count</code> 统计（<code>count.get(name, 0) + 1</code>）；打印统计字典。',
  steps:['定义 pool 列表，每个元素是 {"name":..., "weight":...}','拆出 names 和 weights 两个列表，用 random.choices(names, weights=weights, k=1) 抽卡','循环 10 次，用 count[result] = count.get(result, 0) + 1 统计','打印 count'],
  starter:'# 抽卡统计器\n# 卡池：SSR 权重1 / SR 权重9 / R 权重90\n# 按权重抽 10 次，用字典统计每种卡次数，最后打印\n\n',
  judge:SEC.big.big3},
 {id:'big4',pid:'p2',paperName:'第 4—6 课',title:'人生模拟：多函数协作',
  desc:'写两个函数，再用主程序把它们串起来：change(player, key, delta) 把字典里 key 一项加上 delta 并返回新值；judge(player) 根据健康/财富返回结局。主程序定义 player，调用两个函数并打印结果。',
  req:'两个 <code>def</code> 函数；change 用 <code>player[key] = ...</code> 真改字典并 <code>return</code>；judge 用 if 判断并 <code>return</code> 三种结局（身体垮了/人生赢家/平平淡淡）；主程序调用 change（财富+60、健康−10）和 judge 并打印。',
  steps:['def change(player, key, delta)：player[key] = player.get(key, 0) + delta，return 新值','def judge(player)：健康<30 返回身体垮了；财富>=100 返回人生赢家；否则返回平平淡淡','定义 player = {"健康": 80, "财富": 50}','调用 change(player, "财富", 60)、change(player, "健康", -10)，打印 player 和 judge(player)'],
  starter:'# 人生模拟：多函数协作\n# 1. def change(player, key, delta) 改字典并返回新值\n# 2. def judge(player) 按健康/财富返回结局\n# 3. 主程序调用两个函数并打印结果\n\n',
  judge:SEC.big.big4}
];

/* ===================== 迷你 Python 解释器 ===================== */
function pyRepr(v){
  if(typeof v==='string')return v;
  if(Array.isArray(v))return '['+v.map(pyRepr).join(', ')+']';
  if(v&&typeof v==='object'){
    const ks=Object.keys(v);return '{'+ks.map(k=>pyRepr(k)+': '+pyRepr(v[k])).join(', ')+'}';
  }
  if(v===true)return 'True';if(v===false)return 'False';if(v===null||v===undefined)return 'None';
  return String(v);
}
function pyStr(v){
  if(typeof v==='string')return v;
  if(v===true)return 'True';if(v===false)return 'False';
  return pyRepr(v);
}
function fmtPrintArgs(args){return args.map(a=>pyStr(a)).join(' ');}

function evalExpr(src,env,ctx){
  src=src.trim();
  if(!src)throw new Error('表达式为空');
  return evalAtom(src,env,ctx);
}
function parseStringLiteral(src,env,ctx){
  let i=0,out='';
  while(i<src.length){
    const ch=src[i];
    if(ch==='"'||ch==="'"){
      const q=ch;i++;let buf='';
      while(i<src.length&&src[i]!==q){if(src[i]==='\\'){i++;buf+=src[i]||'';i++;}else{buf+=src[i];i++;}}
      if(i>=src.length)throw new Error('字符串引号未闭合');
      i++;out+=buf;
    }else if(src.startsWith('f"',i)||src.startsWith("f'",i)){
      const q=src[i+1];i+=2;let buf='';
      while(i<src.length&&src[i]!==q){
        if(src[i]==='\\'){i++;buf+=src[i]||'';i++;}
        else if(src[i]==='{'){
          if(src[i+1]==='{'){buf+='{';i+=2;continue;}
          let d=1,j=i+1,inner='';
          while(j<src.length&&d>0){
            if(src[j]==='{')d++;
            else if(src[j]==='}')d--;
            if(d>0)inner+=src[j];j++;
          }
          buf+=pyStr(evalExpr(inner,env,ctx));i=j;
        }else{buf+=src[i];i++;}
      }
      if(i>=src.length)throw new Error('f-string 引号未闭合');
      i++;out+=buf;
    }else if(/\s/.test(src[i])){i++;}
    else throw new Error('无法解析: '+src);
  }
  return out;
}
function matchBracket(s,start){
  let d=0;
  for(let i=start;i<s.length;i++){
    const c=s[i];
    if(c==='"'||c==="'"){const q=c;i++;while(i<s.length&&s[i]!==q){if(s[i]==='\\')i++;i++;}continue;}
    if(c==='[')d++;
    else if(c===']'){d--;if(d===0)return i;}
  }
  return -1;
}
function matchBrace(s,start){
  let d=0;
  for(let i=start;i<s.length;i++){
    const c=s[i];
    if(c==='"'||c==="'"){const q=c;i++;while(i<s.length&&s[i]!==q){if(s[i]==='\\')i++;i++;}continue;}
    if(c==='{')d++;
    else if(c==='}'){d--;if(d===0)return i;}
  }
  return -1;
}
function splitTopColon(s){
  let d=0,q=null;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(q){if(c===q)q=null;continue;}
    if(c==='"'||c==="'"){q=c;continue;}
    if('([{'.includes(c))d++;
    else if(')]}'.includes(c))d--;
    else if(c===':'&&d===0)return [s.slice(0,i),s.slice(i+1)];
  }
  return null;
}
function evalAtom(src,env,ctx){
  src=src.trim();
  if(!src)throw new Error('空表达式');
  if(src.startsWith('(')&&matchParen(src,0)===src.length-1){
    return evalExpr(src.slice(1,-1),env,ctx);
  }
  const bin=splitBinary(src);
  if(bin){
    const l=evalAtom(bin.l,env,ctx),r=evalAtom(bin.r,env,ctx);
    switch(bin.op){
      case '+':
        if(typeof l==='string'||typeof r==='string')return pyStr(l)+pyStr(r);
        if(Array.isArray(l)&&Array.isArray(r))return l.concat(r);
        return l+r;
      case '-':return l-r;
      case '*':
        if(typeof l==='string'&&typeof r==='number')return l.repeat(Math.max(0,r));
        if(typeof r==='string'&&typeof l==='number')return r.repeat(Math.max(0,l));
        return l*r;
      case '/':
        if(r===0)throw new Error('除数不能为 0');
        return l/r;
      case '//':
        if(r===0)throw new Error('除数不能为 0');
        return Math.floor(l/r);
      case '%':
        if(r===0)throw new Error('除数不能为 0');
        return ((l%r)+r)%r;
      case '==':return l===r;
      case '!=':return l!==r;
      case '>=':return l>=r;
      case '<=':return l<=r;
      case '>':return l>r;
      case '<':return l<r;
      case 'and':return truthy(l)?r:false;
      case 'or':return truthy(l)?l:r;
    }
  }
  if(src.startsWith('f"')||src.startsWith("f'")||src.startsWith('"')||src.startsWith("'")){
    return parseStringLiteral(src,env,ctx);
  }
  if(src.startsWith('[')&&matchBracket(src,0)===src.length-1){
    const inner=src.slice(1,-1).trim();
    if(!inner)return [];
    return splitArgs(inner).map(x=>evalExpr(x,env,ctx));
  }
  if(src.startsWith('{')&&matchBrace(src,0)===src.length-1){
    const inner=src.slice(1,-1).trim();
    const o={};
    if(!inner)return o;
    splitArgs(inner).forEach(pair=>{
      const k=splitTopColon(pair);
      if(!k)throw new Error('字典项格式错误: '+pair);
      o[pyStr(evalExpr(k[0],env,ctx))]=evalExpr(k[1],env,ctx);
    });
    return o;
  }
  if(src.startsWith('not '))return !truthy(evalAtom(src.slice(4),env,ctx));
  if(src.startsWith('-'))return -evalAtom(src.slice(1),env,ctx);
  if(src==='True')return true;
  if(src==='False')return false;
  if(src==='None')return null;
  if(/^-?\d+$/.test(src))return parseInt(src,10);
  if(/^-?\d*\.\d+$/.test(src))return parseFloat(src);
  return evalChain(src,env,ctx);
}
function truthy(v){if(v===false||v===null||v===undefined||v===0||v==='')return false;if(Array.isArray(v))return v.length>0;return true;}

function matchParen(s,start){
  let d=0;
  for(let i=start;i<s.length;i++){
    const c=s[i];
    if(c==='"'||c==="'"){
      const q=c;i++;
      while(i<s.length&&s[i]!==q){if(s[i]==='\\')i++;i++;}
      continue;
    }
    if(c==='(')d++;
    else if(c===')'){d--;if(d===0)return i;}
  }
  return -1;
}
function splitBinary(src){
  const ops=['==','!=','>=','<=','+','-','*','/','//','%','>','<','and','or'];
  let depth=0,minPrec=99,splitAt=-1,splitLen=0;
  for(let i=0;i<src.length;i++){
    const c=src[i];
    if(c==='"'||c==="'"){const q=c;i++;while(i<src.length&&src[i]!==q){if(src[i]==='\\')i++;i++;}continue;}
    if(c==='('||c==='['||c==='{')depth++;
    else if(c===')'||c===']'||c==='}')depth--;
    else if(depth===0){
      for(const op of ops){
        if(src.startsWith(op,i)){
          const beforeOK=i>0;
          const afterOK=src[i+op.length]!==undefined;
          if(op==='and'||op==='or'){
            const wBefore=i===0||/\s/.test(src[i-1]);
            const wAfter=src[i+op.length]===undefined||/\s/.test(src[i+op.length]);
            if(!(wBefore&&wAfter))continue;
          }
          if(!beforeOK||!afterOK)continue;
          const prec=({'or':1,'and':2,'==':3,'!=':3,'>=':4,'<=':4,'>':4,'<':4,'+':5,'-':5,'*':6,'/':6,'//':6,'%':6})[op];
          if(prec<=minPrec){minPrec=prec;splitAt=i;splitLen=op.length;}
          break;
        }
      }
    }
  }
  if(splitAt<0)return null;
  return {l:src.slice(0,splitAt),op:src.slice(splitAt,splitAt+splitLen),r:src.slice(splitAt+splitLen)};
}

function evalChain(src,env,ctx){
  // 取出基础标识符
  let i=0;
  let m=src.match(/^[A-Za-z_]\w*/);
  if(!m)throw new Error('无法解析: '+src);
  let val;
  const name=m[0];
  if(name==='len'&&src[3]==='('){
    const end=matchParen(src,3);
    const args=splitArgs(src.slice(4,end));
    const arr=evalExpr(args[0],env,ctx);
    if(typeof arr==='string')return arr.length;
    if(Array.isArray(arr))return arr.length;
    if(arr&&typeof arr==='object')return Object.keys(arr).length;
    throw new Error('len() 参数类型不支持');
  }
  if(name==='int'&&src[3]==='('){
    const end=matchParen(src,3);
    const v=evalExpr(src.slice(4,end),env,ctx);
    const n=parseInt(v,10);
    if(isNaN(n))throw new Error('int() 无法转换: '+pyStr(v));
    return n;
  }
  if(name==='str'&&src[3]==='('){
    const end=matchParen(src,3);
    return pyStr(evalExpr(src.slice(4,end),env,ctx));
  }
  if(name==='round'&&src[5]==='('){
    const end=matchParen(src,5);
    const args=splitArgs(src.slice(6,end)).map(a=>evalExpr(a,env,ctx));
    const digits=args.length>1?args[1]:0;
    const f=Math.pow(10,digits);
    return Math.round(args[0]*f)/f;
  }
  if(name==='range'&&src[5]==='('){
    const end=matchParen(src,5);
    const args=splitArgs(src.slice(6,end)).map(a=>evalExpr(a,env,ctx));
    let start=0,stop=0,step=1;
    if(args.length===1){stop=args[0];}
    else if(args.length===2){start=args[0];stop=args[1];}
    else if(args.length>=3){start=args[0];stop=args[1];step=args[2];}
    const out=[];
    if(step>0)for(let k=start;k<stop;k+=step)out.push(k);
    else if(step<0)for(let k=start;k>stop;k+=step)out.push(k);
    return out;
  }
  if(name==='input'){
    const end=matchParen(src,5);
    if(end>0){
      const args=splitArgs(src.slice(6,end));
      if(args.length&&args[0])ctx.output+=pyStr(evalExpr(args[0],env,ctx));
    }
    const vals=ctx.mock||[];
    const v=vals.length?vals.shift():'';
    return v;
  }
  if(name in ctx.funcs){
    const end=matchParen(src,name.length);
    const ka=evalCallArgs(src.slice(name.length+1,end),env,ctx);
    return callFunction(ctx.funcs[name],ka.args,ctx,ka.kwargs);
  }
  if(name in env)val=env[name];
  else if(name in ctx.funcs)val=ctx.funcs[name];
  else throw new Error('未定义的名称: '+name);
  i=name.length;
  while(i<src.length){
    if(src[i]==='.'){
      const mm=src.slice(i+1).match(/^(\w+)/);
      if(!mm)throw new Error('语法错误');
      const attr=mm[1];i+=1+attr.length;
      if(src[i]==='('){
        const end=matchParen(src,i);
        const ka=evalCallArgs(src.slice(i+1,end),env,ctx);
        val=callMethod(val,attr,ka.args,ka.kwargs);i=end+1;
      }else{
        val=(val&&typeof val==='object'&&attr in val)?val[attr]:null;
      }
    }else if(src[i]==='['){
      const end=matchBracket(src,i);
      const key=evalExpr(src.slice(i+1,end),env,ctx);
      if(typeof val==='string'||Array.isArray(val))val=val[key];
      else if(val&&typeof val==='object')val=key in val?val[key]:null;
      else throw new Error('无法索引的类型');
      i=end+1;
    }else if(src[i]==='('){
      const end=matchParen(src,i);
      const args=splitArgs(src.slice(i+1,end)).map(a=>evalExpr(a,env,ctx));
      if(typeof val==='function')val=val(...args);
      else throw new Error('对象不可调用');
      i=end+1;
    }else break;
  }
  return val;
}
function matchBracket(s,start){
  let d=0;
  for(let i=start;i<s.length;i++){
    const c=s[i];
    if(c==='"'||c==="'"){const q=c;i++;while(i<s.length&&s[i]!==q){if(s[i]==='\\')i++;i++;}continue;}
    if(c==='[')d++;
    else if(c===']'){d--;if(d===0)return i;}
  }
  return -1;
}
/* 随机数（可 seed 复现） */
let _randState=(Date.now()&0x7fffffff)||12345;
function _rnd(){_randState=(_randState*1103515245+12345)&0x7fffffff;return _randState/0x7fffffff;}
function callMethod(obj,name,args,kwargs){
  kwargs=kwargs||{};
  if(obj&&obj.__module==='random'){
    if(name==='seed'){_randState=((args[0]>>>0)||1);return null;}
    if(name==='random')return _rnd();
    if(name==='uniform')return args[0]+_rnd()*(args[1]-args[0]);
    if(name==='randint'){const lo=Math.ceil(args[0]),hi=Math.floor(args[1]);return lo+Math.floor(_rnd()*(hi-lo+1));}
    if(name==='choice'){const seq=args[0];if(!Array.isArray(seq)||!seq.length)throw new Error('choice() 需要非空序列');return seq[Math.floor(_rnd()*seq.length)];}
    if(name==='choices'){
      const seq=args[0];if(!Array.isArray(seq)||!seq.length)throw new Error('choices() 需要非空序列');
      const k=kwargs.k!==undefined?kwargs.k:1;
      const w=kwargs.weights;
      const total=Array.isArray(w)?w.reduce((a,b)=>a+b,0):0;
      const out=[];
      for(let n=0;n<k;n++){
        if(Array.isArray(w)&&total>0){
          let r=_rnd()*total,pick=seq[seq.length-1];
          for(let i=0;i<seq.length;i++){r-=w[i];if(r<=0){pick=seq[i];break;}}
          out.push(pick);
        }else out.push(seq[Math.floor(_rnd()*seq.length)]);
      }
      return out;
    }
    throw new Error('random 不支持的方法: '+name);
  }
  if(obj&&obj.__module==='time'){
    if(name==='sleep')return null;
    if(name==='time')return Math.round(Date.now()/100)/10;
    throw new Error('time 不支持的方法: '+name);
  }
  if(Array.isArray(obj)){
    if(name==='append'){obj.push(args[0]);return null;}
    if(name==='pop')return obj.length?obj.pop():null;
    if(name==='insert'){obj.splice(args[0],0,args[1]);return null;}
    if(name==='remove'){const k=obj.indexOf(args[0]);if(k>=0)obj.splice(k,1);return null;}
  }
  if(obj&&typeof obj==='object'&&!Array.isArray(obj)){
    if(name==='get'){return (args[0] in obj)?obj[args[0]]:(args.length>1?args[1]:null);}
    if(name==='keys')return Object.keys(obj);
    if(name==='values')return Object.values(obj);
  }
  if(typeof obj==='string'){
    if(name==='upper')return obj.toUpperCase();
    if(name==='lower')return obj.toLowerCase();
    if(name==='strip')return obj.trim();
  }
  throw new Error('不支持的方法: '+name);
}
function callFunction(fn,args,ctx,kwargs){
  kwargs=kwargs||{};
  const env={};
  fn.params.forEach((p,i)=>{
    if(i<args.length)env[p]=args[i];
    else if(kwargs[p]!==undefined)env[p]=kwargs[p];
    else if(fn.defaults&&fn.defaults[p]!==undefined)env[p]=fn.defaults[p];
    else env[p]=null;
  });
  const sub={output:'',errors:[],hasComment:false,env,code:ctx.code,funcs:ctx.funcs,mock:[],returnVal:undefined,hasReturn:false,brk:false,cont:false};
  execBlock(fn.body,0,env,sub);
  ctx.output+=sub.output;
  if(sub.errors.length)throw new Error(sub.errors[0]);
  return sub.returnVal;
}
function splitArgs(s){
  const out=[];let d=0,cur='',q=null;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(q){cur+=c;if(c===q)q=null;continue;}
    if(c==='"'||c==="'"){q=c;cur+=c;continue;}
    if(c==='('||c==='['||c==='{')d++;
    if(c===')'||c===']'||c==='}')d--;
    if(c===','&&d===0){out.push(cur.trim());cur='';continue;}
    cur+=c;
  }
  if(cur.trim())out.push(cur.trim());
  return out.filter(x=>x!=='');
}
function evalCallArgs(s,env,ctx){
  const args=[],kwargs={};
  splitArgs(s).forEach(p=>{
    const km=p.match(/^([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/);
    if(km)kwargs[km[1]]=evalExpr(km[2],env,ctx);
    else args.push(evalExpr(p,env,ctx));
  });
  return {args,kwargs};
}

function bracketDelta(s){
  let d=0,q=null;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(q){if(c==='\\'){i++;continue;}if(c===q)q=null;continue;}
    if(c==='"'||c==="'"){q=c;continue;}
    if(c==='#')break;
    if('([{'.includes(c))d++;
    else if(')]}'.includes(c))d--;
  }
  return d;
}
function joinContinuations(lines){
  // 把跨行的列表/字典字面量拼成一行，方便解析
  const out=[];
  for(let i=0;i<lines.length;i++){
    let cur=lines[i];
    while(bracketDelta(cur)>0&&i+1<lines.length){i++;cur+=' '+lines[i].trim();}
    out.push(cur);
  }
  return out;
}
function runPython(code,mockInput){
  const mock=(mockInput!==undefined)?(Array.isArray(mockInput)?mockInput.slice():[mockInput]):[];
  const env={},ctx={output:'',errors:[],hasComment:false,env,code,funcs:{},mock,returnVal:undefined,hasReturn:false,brk:false,cont:false};
  const lines=joinContinuations(code.replace(/\r\n?/g,'\n').split('\n'));
  try{
    execBlock(lines,0,env,ctx);
  }catch(e){
    if(ctx.errors.indexOf(e.message)<0)ctx.errors.push(e.message);
  }
  return {output:ctx.output.replace(/\n+$/,''),errors:ctx.errors,hasComment:ctx.hasComment,env:ctx.env,code:ctx.code};
}
function indentOf(s){const m=s.match(/^[ \t]*/);return m?m[0].length:0;}
function execBlock(lines,start,env,ctx){
  let idx=start;
  const base=lines[start]!==undefined?indentOf(lines[start]):0;
  while(idx<lines.length){
    let raw=lines[idx];
    if(!raw.trim()){idx++;continue;}
    const ind=indentOf(raw);
    if(ind<base)break;
    if(ind>base){idx++;continue;}
    const stmt=raw.trim();
    if(stmt.startsWith('#')){ctx.hasComment=true;idx++;continue;}
    if(stmt==='break'){ctx.brk=true;return;}
    if(stmt==='continue'){ctx.cont=true;return;}
    let m;
    if(m=stmt.match(/^import\s+(\w+)$/)){
      if(m[1]==='random'||m[1]==='time'||m[1]==='math')env[m[1]]={__module:m[1]};
      else throw new Error('暂不支持的模块: '+m[1]);
      idx++;continue;
    }
    if(m=stmt.match(/^def\s+(\w+)\s*\(([^)]*)\)\s*:\s*$/)){
      const body=[];let j=idx+1;
      while(j<lines.length){
        if(!lines[j].trim()){body.push(lines[j]);j++;continue;}
        if(indentOf(lines[j])<=ind)break;
        body.push(lines[j]);j++;
      }
      const params=[],defaults={};
      m[2].split(',').map(x=>x.trim()).filter(Boolean).forEach(p=>{
        const dm=p.match(/^(\w+)\s*=\s*(.+)$/);
        if(dm){params.push(dm[1]);defaults[dm[1]]=evalExpr(dm[2],env,ctx);}
        else params.push(p);
      });
      ctx.funcs[m[1]]={params,defaults,body};
      idx=j;continue;
    }
    if(m=stmt.match(/^if\s+(.+?)\s*:\s*(.*)$/)){
      const bodyEnd=findBlockEnd(lines,idx+1,ind);
      if(truthy(evalExpr(m[1],env,ctx))){
        execBlock(lines,idx+1,env,ctx);
      }else{
        let handled=false,k=bodyEnd;
        while(k<lines.length){
          const t=lines[k].trim();
          if(!t){k++;continue;}
          if(indentOf(lines[k])!==ind)break;
          const em=t.match(/^elif\s+(.+?)\s*:\s*$/);
          const els=t.match(/^else\s*:\s*$/);
          if(em){
            const eEnd=findBlockEnd(lines,k+1,ind);
            if(!handled&&truthy(evalExpr(em[1],env,ctx))){execBlock(lines,k+1,env,ctx);handled=true;}
            k=eEnd;
          }else if(els){
            const eEnd=findBlockEnd(lines,k+1,ind);
            if(!handled){execBlock(lines,k+1,env,ctx);handled=true;}
            k=eEnd;break;
          }else break;
        }
      }
      if(ctx.brk||ctx.cont||ctx.hasReturn)return;
      let k2=bodyEnd;
      while(k2<lines.length){
        const t=lines[k2].trim();
        if(!t){k2++;continue;}
        if(indentOf(lines[k2])!==ind)break;
        if(t.match(/^elif\s/)||t.match(/^else\s*:\s*$/))k2=findBlockEnd(lines,k2+1,ind);
        else break;
      }
      idx=k2;continue;
    }
    if(m=stmt.match(/^for\s+(\w+)\s+in\s+(.+?)\s*:\s*$/)){
      const bodyEnd=findBlockEnd(lines,idx+1,ind);
      const seq=evalExpr(m[2],env,ctx);
      if(!Array.isArray(seq))throw new Error('for 只能遍历序列');
      for(const v of seq){
        env[m[1]]=v;
        ctx.brk=false;ctx.cont=false;
        execBlock(lines,idx+1,env,ctx);
        if(ctx.brk){ctx.brk=false;break;}
        if(ctx.cont){ctx.cont=false;continue;}
        if(ctx.hasReturn)break;
      }
      idx=bodyEnd;continue;
    }
    if(m=stmt.match(/^while\s+(.+?)\s*:\s*$/)){
      const bodyEnd=findBlockEnd(lines,idx+1,ind);
      let guard=0;
      while(truthy(evalExpr(m[1],env,ctx))){
        ctx.brk=false;ctx.cont=false;
        execBlock(lines,idx+1,env,ctx);
        if(ctx.brk){ctx.brk=false;break;}
        if(ctx.cont){ctx.cont=false;}
        if(ctx.hasReturn)break;
        if(++guard>10000)throw new Error('循环次数过多，可能存在死循环');
      }
      idx=bodyEnd;continue;
    }
    if(m=stmt.match(/^return\s*(.*)$/)){
      ctx.returnVal=m[1]?evalExpr(m[1],env,ctx):null;
      ctx.hasReturn=true;return;
    }
    if(m=stmt.match(/^print\s*\((.*)\)\s*$/)){
      const inner=m[1];
      if(!inner.trim())ctx.output+='\n';
      else ctx.output+=fmtPrintArgs(splitArgs(inner).map(a=>evalExpr(a,env,ctx)))+'\n';
      idx++;continue;
    }
    // 索引增强赋值 a[k] += v
    if(m=stmt.match(/^([A-Za-z_]\w*)\s*(\[[^\]]+\])\s*(\+=|-=|\*=|\/=)\s*(.+)$/)){
      const container=evalChain(m[1],env,ctx);
      const key=evalExpr(m[2].slice(1,-1),env,ctx);
      const cur=container[key];
      const r=evalExpr(m[4],env,ctx);
      if(m[3]==='+='){
        if(typeof cur==='string'||typeof r==='string')container[key]=pyStr(cur)+pyStr(r);
        else if(Array.isArray(cur))container[key]=cur.concat(r);
        else container[key]=cur+r;
      }else if(m[3]==='-=')container[key]=cur-r;
      else if(m[3]==='*=')container[key]=cur*r;
      else{if(r===0)throw new Error('除数不能为 0');container[key]=cur/r;}
      idx++;continue;
    }
    // 索引赋值 a[i] = v
    if(m=stmt.match(/^([A-Za-z_]\w*)\s*(\[[^\]]+\])\s*=\s*(.+)$/)){
      const container=evalChain(m[1],env,ctx);
      const key=evalExpr(m[2].slice(1,-1),env,ctx);
      const val=evalExpr(m[3],env,ctx);
      if(Array.isArray(container)||typeof container==='string')container[key]=val;
      else if(container&&typeof container==='object')container[key]=val;
      else throw new Error('无法赋值的目标');
      idx++;continue;
    }
    // 增强赋值
    if(m=stmt.match(/^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+)$/)){
      const cur=evalExpr(m[1],env,ctx);
      const r=evalExpr(m[3],env,ctx);
      if(m[2]==='+='){
        if(typeof cur==='string'||typeof r==='string')env[m[1]]=pyStr(cur)+pyStr(r);
        else if(Array.isArray(cur))env[m[1]]=cur.concat(r);
        else env[m[1]]=cur+r;
      }else if(m[2]==='-=')env[m[1]]=cur-r;
      else if(m[2]==='*=')env[m[1]]=cur*r;
      else{if(r===0)throw new Error('除数不能为 0');env[m[1]]=cur/r;}
      idx++;continue;
    }
    // 普通赋值
    if(m=stmt.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/)){
      env[m[1]]=evalExpr(m[2],env,ctx);
      idx++;continue;
    }
    // 表达式语句（如函数调用）
    if(stmt.match(/^[A-Za-z_][\w\.]*\s*\(/)){
      evalExpr(stmt,env,ctx);
      idx++;continue;
    }
    throw new Error('无法识别的语句: '+stmt);
  }
}
function findBlockEnd(lines,start,parentInd){
  let j=start,started=false;
  while(j<lines.length){
    if(!lines[j].trim()){j++;continue;}
    const ind=indentOf(lines[j]);
    if(ind<=parentInd)break;
    started=true;j++;
  }
  return j;
}

/* ===================== 判定表（宽松：只看输出内容）===================== */
const JUDGE=SEC.judge;
function normOut(s){return String(s).replace(/\s+/g,'').replace(/[\[\]\{\}\(\),:'"]/g,'').replace(/，/g,'').toLowerCase();}

/* ===================== 全局状态 ===================== */
const S={
  user:'',cr:0,ti:0,qi:0,
  phase:'login',          // login|pre|code|post|unlock|done
  contacts:['老师1','老师9'],active:'老师1',
  msgs:{'老师1':[],'老师9':[]},
  dlgQueue:[],dlgFrom:'',dlgQuiz:null,preStarted:{},
  errCount:0,cards:[],
  added:new Set(['老师1']),
  examPub:{p1:false,p2:false},examRes:{p1:null,p2:null},examNotified:{p1:false,p2:false},
  bigUnlocked:{p1:false,p2:false},bigDone:{},bigCode:{},bigCur:null,classTab:'daily',
  codeDraft:{}
};

function $(id){return document.getElementById(id);}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),3800);}
function fmtMsg(text){
  return esc(text).replace(/&lt;b&gt;/g,'<b>').replace(/&lt;\/b&gt;/g,'<\/b>')
    .replace(/&lt;br\s*\/?&gt;/g,'<br>').replace(/&lt;code&gt;/g,'<code style="color:var(--amber)">').replace(/&lt;\/code&gt;/g,'<\/code>')
    .replace(/\[去测试:(p[12])\]/g,'<button class="exam-go" data-exam="$1">▶ 去测试</button>')
    .replace(/\[去大题\]/g,'<button class="exam-go" data-exam="big">▶ 去云编程教室做大题</button>');
}
function stateKey(){return S.phase+'|'+S.ti+'|'+S.qi+'|'+S.classTab+'|'+Object.keys(S.bigDone).sort().join(',');}
function addMsg(who,text){
  if(!S.msgs[who])S.msgs[who]=[];
  S.msgs[who].push({who,text});
}

/* ===================== 窗口管理 ===================== */
function openWin(id){
  const w=$(id);if(!w)return;
  if(id==='winClass'){
    // 打开教室时若状态已变化（如对话刚结束布置了新题），强制重绘，避免停留在旧画面
    if(S.renderKey!==stateKey())renderClass();
    $('icClass').classList.remove('alert');
  }
  if(id==='winContact')$('icContact').classList.remove('alert');
  if(id==='winExam'){renderExam();$('icExam').classList.remove('alert');}
  w.classList.remove('hidden');bringFront(w);
}
function bringFront(w){
  let z=100;document.querySelectorAll('.win').forEach(x=>{const v=parseInt(x.style.zIndex||100);if(v>=z)z=v+1;});
  w.style.zIndex=z;
}
document.querySelectorAll('.win').forEach(w=>{
  const head=w.querySelector('.win-head');
  head.addEventListener('mousedown',e=>{
    if(e.target.classList.contains('win-x'))return;
    bringFront(w);
    const r=w.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=r.left,oy=r.top;
    function mv(ev){w.style.left=(ox+ev.clientX-sx)+'px';w.style.top=(oy+ev.clientY-sy)+'px';}
    function up(){document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);}
    document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);
  });
  w.querySelector('.win-x').addEventListener('click',()=>w.classList.add('hidden'));
});
document.querySelectorAll('[data-win]').forEach(el=>{
  el.addEventListener('click',()=>{
    const id=el.getAttribute('data-win');
    const w=$(id);
    if(w.classList.contains('hidden'))openWin(id);else bringFront(w);
  });
});

/* ===================== 登录 ===================== */
$('loginBtn').addEventListener('click',doLogin);
$('loginName').addEventListener('keydown',e=>{if(e.key==='Enter')doLogin();});
/* 重置进度：清空本地/服务器存档，从零开始 */
function resetProgress(){
  if(typeof confirm==='function'&&!confirm('确定要清空全部学习进度，从零开始重新学习吗？此操作不可恢复。'))return;
  try{
    const kill=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(k&&(k.indexOf('pyquiz_save_')===0||k.indexOf('pyexam_')===0))kill.push(k);
    }
    kill.forEach(k=>localStorage.removeItem(k));
  }catch(e){}
  try{
    if(typeof fetch!=='undefined'&&S.user){
      fetch('api/progress',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name:S.user,state:null})}).catch(()=>{});
    }
  }catch(e){}
  location.reload();
}
(function(){const b1=$('resetAll'),b2=$('resetTop');if(b1)b1.addEventListener('click',resetProgress);if(b2)b2.addEventListener('click',resetProgress);})();
function doLogin(){
  let v=$('loginName')?String($('loginName').value||'').trim():'';
  if(!v)v='见习学员';                                   // 免代号：直接进入，默认身份
  if(DBG.armed&&v==='见习学员')v='管理员';               // 维护序列激活时用管理员身份
  if($('loginName'))$('loginName').value=v;
  S.user=v;S.phase='pre';
  $('login').classList.add('off');
  $('desktop').classList.add('on');
  addMsg('老师1',teachers[0].intro);
  addMsg('SYSTEM','点击左侧「老师1」开始第一课。老师9「全场实力担当」已在线，代码报错时他会支援你。');
  $('icContact').classList.add('alert');
  openWin('winContact');openWin('winStory');
  // 序列激活后立即进入维护模式并打开控制台（不等异步恢复，保证点击序列必有响应）
  if(DBG.armed){
    enterDebug();
    if(DBG.fresh){
      DBG.fresh=false;
      openWin('winDebug');
      toast('⚠ 维护模式已激活 // 控制台已打开');
    }else{
      toast('维护模式 // Ctrl+Shift+D 可打开控制台');
    }
  }else{
    toast('欢迎，'+v+'！请打开「联系人」点击老师1 开始学习');
  }
  // 恢复上次学习进度（服务器优先，localStorage 兜底），随后统一重绘
  restoreState(v,(found)=>{
    if(found)toast('已恢复上次学习进度 // 从上次退出的地方继续');
    if(DBG.armed||S.debug)enterDebug();
    syncExam();maybePublishExam();
    refreshHUD();renderContacts();renderChat();renderClass();renderStory();renderNotes();renderCards();renderExam();
    scheduleSave();
  });
}

/* ===================== HUD ===================== */
function refreshHUD(){
  $('hudUser').textContent='学员='+S.user;
  $('hudCr').textContent='CR '+S.cr;
  const done=S.ti*4+S.qi;
  $('hudProg').textContent='进度 '+Math.min(done,32)+'/32';
  const phaseName={pre:'对话学习',code:'编程练习',post:'课后问答',unlock:'待解锁联系人',done:'已结业'};
  $('hudStage').textContent='阶段 '+(phaseName[S.phase]||S.phase);
}

/* ===================== 联系人 / 聊天 ===================== */
function renderContacts(){
  const list=$('contactList');
  list.innerHTML=S.contacts.map(c=>{
    const t=findTeacher(c);
    const unread=(c!==S.active)&&S.msgs[c]&&S.msgs[c].some(m=>m.who===c||m.who==='SYSTEM');
    return `<div class="c-item${c===S.active?' active':''}${unread?' unread':''}" data-c="${c}">
      ${unread?'<span class="dot"></span>':''}
      <div class="cn">${esc(c)}</div>
      <div class="cd">${t?esc(t.subject):'支援'}</div></div>`;
  }).join('');
  list.querySelectorAll('.c-item').forEach(el=>{
    el.addEventListener('click',()=>{S.active=el.getAttribute('data-c');maybeStartDialogue();renderContacts();renderChat();});
  });
}
function findTeacher(name){
  if(name==='老师9')return teacher9;
  return teachers.find(t=>t.name===name);
}
function renderChat(){
  const head=$('chatHead');
  head.textContent=S.active?('与 '+S.active+' 的对话'):'选择一个联系人开始对话';
  const box=$('chatBody');
  const msgs=S.msgs[S.active]||[];
  box.innerHTML=msgs.map(m=>{
    if(m.who==='SYSTEM')return `<div class="msg sys">${fmtMsg(m.text)}</div>`;
    return `<div class="msg"><div class="who">${esc(m.who)}</div>${fmtMsg(m.text)}</div>`;
  }).join('');
  if(S.dlgQuiz&&S.dlgFrom===S.active){
    const q=S.dlgQuiz;
    box.innerHTML+=`<div class="msg" id="quizBox"><div class="who">${esc(S.dlgFrom)} // 互动问答</div>
      ${fmtMsg(q.q)}
      <div class="quiz-opts">${q.opts.map((o,i)=>`<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <div id="quizFb"></div></div>`;
  }
  box.scrollTop=box.scrollHeight;
}
$('chatBody').addEventListener('click',e=>{
  const eg=e.target.closest('.exam-go');
  if(eg){
    const k=eg.getAttribute('data-exam');
    if(k==='big'){S.classTab='big';openWin('winClass');renderClass();}
    else openExam(k);
    return;
  }
  const btn=e.target.closest('.quiz-opt');
  if(!btn||!S.dlgQuiz)return;
  const i=parseInt(btn.getAttribute('data-i'),10);
  const q=S.dlgQuiz;
  const fb=$('quizFb');
  if(i===q.a){
    btn.classList.add('picked-ok');
    $('quizBox').querySelectorAll('.quiz-opt').forEach(b=>b.classList.add('disabled'));
    if(fb)fb.innerHTML='<div class="feedback-ok">✓ '+fmtMsg(q.ok)+'</div>';
    setTimeout(()=>{S.dlgQuiz=null;renderChat();stepDialogue();},700);
  }else{
    btn.classList.add('picked-bad','disabled');
    if(fb)fb.innerHTML='<div class="feedback-bad">✗ '+fmtMsg(q.no||'再想想。')+'</div>';
  }
});

/* ===================== 对话引擎 ===================== */
function maybeStartDialogue(){
  const tn=teachers[S.ti];
  const key=S.ti+'-'+S.qi;
  if(S.phase==='pre'&&S.active===tn.name&&!S.preStarted[key]){
    S.preStarted[key]=1;
    startDialogue(tn.name,tn.tasks[S.qi].pre);
  }
}
function startDialogue(from,items){
  S.dlgFrom=from;
  // 无论从哪个入口发起的对话，都标记该题课前对话已开始，避免点击联系人时重复触发
  S.preStarted[S.ti+'-'+S.qi]=1;
  S.dlgQueue=items.slice();
  stepDialogue();
}
function stepDialogue(){
  while(S.dlgQueue.length){
    const it=S.dlgQueue.shift();
    if(it.t==='m'){addMsg(S.dlgFrom,it.text);}
    else if(it.t==='q'){S.dlgQuiz=it;renderChat();renderContacts();return;}
  }
  S.dlgQuiz=null;
  renderChat();renderContacts();
  onDialogueEnd();
}
function onDialogueEnd(){
  const tn=teachers[S.ti];
  if(S.phase==='pre'){
    S.phase='code';S.errCount=0;
    addMsg(S.dlgFrom,'练习已发布，请打开「云编程教室」完成任务。做完点【运行判题】。');
    toast('练习已发布 // 请打开「云编程教室」');
    $('icClass').classList.add('alert');
  }else if(S.phase==='post'){
    // 发送知识卡片
    const t=tn.tasks[S.qi];
    if(t.card){
      S.cards.push(Object.assign({},t.card,{idx:S.cards.length}));
      toast('知识卡片已送达桌面 // '+t.card.title);
      addMsg('SYSTEM','【知识卡片】'+t.card.title+' 已发送到桌面右侧卡片架，点击可查看。');
    }
    S.qi++;
    if(S.qi<tn.tasks.length){
      S.phase='pre';
      addMsg(tn.name,'下一题来了，我们继续。');
      startDialogue(tn.name,tn.tasks[S.qi].pre);
    }else{
      const next=teachers[S.ti+1];
      if(next){
        S.phase='unlock';
        addMsg(tn.name,'太棒了，'+tn.subject+' 的任务全部完成！\n\n下一位老师是 '+next.name+'，'+next.role+'，专攻 '+next.subject+'。他的编号是 '+next.number+'。请在下方数据库输入编号查询他的档案，再用 6 位数字 IID 添加他。');
        addMsg('SYSTEM','【剧情待推进】云编程教室已锁定新内容，请先解锁下一位联系人。');
        toast(tn.name+' 任务完成 // 数据库查询编号 '+next.number);
      }else{
        S.phase='done';
        addMsg('SYSTEM','八位老师的全部 32 道题已完成！Python 基础认证通过。');
        addMsg('老师8','恭喜结业。带着你的知识卡片，去写真正的代码吧。');
        toast('全部完成 // Python 基础认证通过');
      }
      renderStory();
    }
  }
  maybePublishExam();
  scheduleSave();
  refreshHUD();renderChat();renderClass();renderCards();renderExam();
}
function currentTask(){return teachers[S.ti].tasks[S.qi];}

/* ===================== 云编程教室 ===================== */
function renderClass(){
  const wrap=$('classWrap');
  S.renderKey=stateKey();   // 记录本次渲染对应的状态，供 openWin 判断是否需要重绘
  const bigAny=S.bigUnlocked.p1||S.bigUnlocked.p2;
  let body='';
  if(bigAny&&S.classTab==='big'){
    body=bigTasksHTML();
  }else if(S.phase==='done'){
    body=`<div class="lock-screen">
      <div class="lk-glyph">◆</div>
      <div class="lk-t">学习完成</div>
      <div class="lk-d">八位老师、32 道题全部通过。<br>积分：${S.cr} · 知识卡片：${S.cards.length} 张</div></div>`;
  }else if(S.phase==='unlock'){
    const next=teachers[S.ti+1];
    body=`<div class="lock-screen">
      <div class="lk-glyph">⛌</div>
      <div class="lk-t">剧情待推进，请联系相应联系人</div>
      <div class="lk-d">当前导师的题目已全部完成。<br>请打开「联系人」→ 数据库查询编号 <b>${next?next.number:'—'}</b> → 用 6 位数字 IID 添加新老师。<br>解锁后此处将显示新的练习。</div></div>`;
  }else if(S.phase==='pre'||S.phase==='post'){
    body=`<div class="lock-screen">
      <div class="lk-glyph">✎</div>
      <div class="lk-t">对话进行中</div>
      <div class="lk-d">老师正在与你交流，请到「联系人」窗口完成讲解与问答。<br>对话结束后练习会自动发布到这里。</div></div>`;
  }else{
  // phase === 'code'
  const tn=teachers[S.ti],t=currentTask();
  body=`<div class="task-card">
      <div class="task-tag">${tn.name} // ${tn.subject} // 第 ${S.qi+1} 题 / 共 ${tn.tasks.length} 题</div>
      <div class="task-title">${t.title}</div>
      <div class="task-desc">${t.desc}</div>
      <div class="task-steps"><b>实现步骤</b><br>${t.steps.map(x=>esc(x)).join('<br>')}</div>
      <div class="task-meta"><b>题目要求：</b>${t.req}</div>
    </div>
    <div class="editor-wrap">
      <div class="ed-head"><span>CODE EDITOR</span><span id="edStatus">${tn.name} · 第 ${S.qi+1}/${tn.tasks.length} 题</span></div>
      <textarea id="codeEdit" spellcheck="false">${esc(draftOf('t'+S.ti+'-'+S.qi,t.starter||''))}</textarea>
    </div>
    <div class="ed-foot">
      <button class="btn" id="runBtn">[ 运行判题 ]</button>
      <button class="btn amber" id="resetBtn">[ 重置代码 ]</button>
      <span class="run-status" id="runStatus">代码报错？老师9 会来支援你（第 9 次报错才会给示例）</span>
    </div>
    <div id="runOut">尚未运行。</div>`;
  }
  const tabs=bigAny?`<div class="tab-bar">
      <button class="tab-btn${S.classTab==='daily'?' on':''}" data-tab="daily">日常练习</button>
      <button class="tab-btn${S.classTab==='big'?' on':''}" data-tab="big">编程大题${Object.keys(S.bigDone).length?'（'+Object.keys(S.bigDone).length+' 已完成）':''}</button>
    </div>`:'';
  wrap.innerHTML=tabs+body;
  wrap.querySelectorAll('.tab-btn').forEach(b=>{
    b.addEventListener('click',()=>{S.classTab=b.getAttribute('data-tab');renderClass();});
  });
  if(bigAny&&S.classTab==='big'){
    wrap.querySelectorAll('.big-item').forEach(el=>{
      el.addEventListener('click',()=>{S.bigCur=el.getAttribute('data-big');renderClass();});
    });
    const be=$('bigEdit');
    if(be)be.addEventListener('input',()=>{const t=curBig();if(t){S.bigCode[t.id]=be.value;scheduleSave();}});
    const br=$('bigRun');if(br)br.addEventListener('click',runBig);
    const bb=$('bigReset');if(bb)bb.addEventListener('click',()=>{const t=curBig();if(t){S.bigCode[t.id]=t.starter;renderClass();}});
  }else if(S.phase==='code'&&$('runBtn')){
    $('runBtn').addEventListener('click',runCode);
    const ce=$('codeEdit');
    if(ce)ce.addEventListener('input',()=>setDraft('t'+S.ti+'-'+S.qi,ce.value));
    $('resetBtn').addEventListener('click',()=>{
      $('codeEdit').value=currentTask().starter||'';
      setDraft('t'+S.ti+'-'+S.qi,currentTask().starter||'');
      $('runOut').textContent='代码已重置。';$('runOut').className='';$('runStatus').className='run-status';
      $('runStatus').textContent='代码报错？老师9 会来支援你（第 9 次报错才会给示例）';
    });
  }
}
function runCode(){
  const code=$('codeEdit').value;
  const jg=JUDGE[S.ti][S.qi];
  const res=runPython(code,jg.mock?jg.mock.slice():undefined);
  const outEl=$('runOut'),stEl=$('runStatus');
  if(res.errors.length){
    S.errCount++;
    outEl.className='err';
    outEl.textContent='运行错误：'+res.errors[0];
    stEl.className='run-status err';
    stEl.textContent='第 '+S.errCount+' 次报错 // 老师9 已发送提示';
    teacher9Help(res.errors[0]);
    scheduleSave();
    return;
  }
  const norm=normOut(res.output);
  const missing=(jg.out||[]).filter(f=>norm.indexOf(normOut(f))<0);
  if(missing.length){
    outEl.className='err';
    outEl.textContent='程序运行成功，但输出还不对。\n当前输出：'+(res.output||'(空)')+'\n还缺少的内容：'+missing.join('、');
    stEl.className='run-status err';
    stEl.textContent='输出内容与题目要求不符，请检查题目要求';
    // 输出不对不算运行错误，不触发老师9
    return;
  }
  outEl.className='ok';
  outEl.textContent='判题通过！\n程序输出：'+res.output;
  stEl.className='run-status ok';
  stEl.textContent='通过 // 正在进入老师点评…';
  S.cr+=20;
  scheduleSave();
  setTimeout(()=>{
    S.phase='post';
    addMsg(teachers[S.ti].name,'我看到你的运行结果了，做得不错！');
    startDialogue(teachers[S.ti].name,currentTask().post);
    renderClass();refreshHUD();
  },500);
}
function teacher9Help(err){
  const t=currentTask();
  const n=S.errCount;
  let msg='';
  if(n<=2){
    msg='别急，报错是程序员的日常。'+(n===1?'我看了下，错误是：「'+err+'」。':'错误还是：「'+err+'」。')+'\n\n先做这几步：\n1. 看看引号、括号是不是都成对\n2. 关键字（print / if / for …）有没有拼错\n3. 冒号、缩进有没有问题\n\n你可以的，改完再运行一次。';
  }else if(n<=4){
    msg='我们来一起分析这道题。你的目标是：'+t.req+'\n\n实现思路：\n'+t.steps.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n对照你的代码，看哪一步还没做到？（第 '+n+' 次提示）';
  }else if(n<=6){
    msg='再深入一点。本题用到的知识点是：<b>'+t.points+'</b>。\n\n注意：'+t.steps[0]+'\n\n常见坑：变量有没有先定义？字符串有没有加引号？循环体有没有缩进？（第 '+n+' 次提示）';
  }else if(n<=8){
    msg='别放弃，就差一点了。给你最关键的提示：\n<code>'+esc(t.steps.join('；'))+'</code>\n\n再运行一次试试，我相信你。（第 '+n+' 次提示，第 9 次我会给示例代码）';
  }else{
    msg='好，这是本题的示例代码，你对照改一改，重点搞懂每一行：\n\n<code>'+esc(t.hint)+'</code>\n\n改完记得重新运行。下次遇到报错，还是先自己分析哦。';
    S.errCount=0;
  }
  addMsg('老师9',msg);
  if(S.active!=='老师9'){
    toast('老师9 发来支援消息 // 点联系人查看');
  }
  S.active='老师9';
  renderContacts();renderChat();
  openWin('winContact');
}

/* ===================== 测试卷 / 编程大题 ===================== */
function bigList(){return BIG_TASKS.filter(t=>S.bigUnlocked[t.pid]);}
function curBig(){
  const l=bigList();if(!l.length)return null;
  return l.find(x=>x.id===S.bigCur)||l[0];
}
function bigTasksHTML(){
  const list=bigList();
  if(!list.length){
    return `<div class="lock-screen"><div class="lk-glyph">⌛</div>
      <div class="lk-t">编程大题未解锁</div>
      <div class="lk-d">先完成并提交测试卷，老师9 会通知你来这里完成编程大题。</div></div>`;
  }
  const t=curBig();
  return `<div class="big-list">`+list.map(x=>
    `<div class="big-item${x.id===t.id?' on':''}${S.bigDone[x.id]?' done':''}" data-big="${x.id}">${S.bigDone[x.id]?'✓ ':''}${esc(x.title)}</div>`
  ).join('')+`</div>
  <div class="task-card">
    <div class="task-tag">${esc(t.paperName)} // 编程大题 // ${S.bigDone[t.id]?'已完成 ✓':'进行中'}</div>
    <div class="task-title">${esc(t.title)}</div>
    <div class="task-desc">${t.desc}</div>
    <div class="task-steps"><b>实现步骤</b><br>${t.steps.map(x=>esc(x)).join('<br>')}</div>
    <div class="task-meta"><b>题目要求：</b>${t.req}</div>
  </div>
  <div class="editor-wrap">
    <div class="ed-head"><span>CODE EDITOR</span><span>${esc(t.title)}</span></div>
    <textarea id="bigEdit" spellcheck="false">${esc(S.bigCode[t.id]!==undefined?S.bigCode[t.id]:t.starter)}</textarea>
  </div>
  <div class="ed-foot">
    <button class="btn" id="bigRun">[ 运行判题 ]</button>
    <button class="btn amber" id="bigReset">[ 重置代码 ]</button>
    <span class="run-status" id="bigStatus">${S.bigDone[t.id]?'本题已通过 ✓':'写完代码点【运行判题】。代码报错也可以找老师9 分析。'}</span>
  </div>
  <div id="bigOut">${S.bigDone[t.id]?'已通过。可以继续完善，或切换左侧其他大题。':'尚未运行。'}</div>`;
}
function runBig(){
  const t=curBig();if(!t)return;
  const code=$('bigEdit').value;
  S.bigCode[t.id]=code;
  const res=runPython(code);
  const outEl=$('bigOut'),stEl=$('bigStatus');
  if(res.errors.length){
    outEl.className='err';
    outEl.textContent='运行错误：'+res.errors[0];
    stEl.className='run-status err';
    stEl.textContent='改完再运行一次。实在卡住就联系老师9。';
    return;
  }
  const norm=normOut(res.output);
  const missing=(t.judge.out||[]).filter(f=>norm.indexOf(normOut(f))<0);
  const anyMissing=!!t.judge.anyOut&&!t.judge.anyOut.some(f=>norm.indexOf(normOut(f))>=0);
  const codeMissing=(t.judge.code||[]).filter(re=>!(new RegExp(re)).test(code));
  if(missing.length||anyMissing||codeMissing.length){
    outEl.className='err';
    outEl.textContent='程序运行成功，但还没完全达标。\n当前输出：'+(res.output||'(空)')+
      (missing.length?'\n输出还缺少：'+missing.join('、'):'')+
      (anyMissing?'\n输出里至少要出现：'+t.judge.anyOut.join(' / '):'')+
      (codeMissing.length?'\n代码检查：'+t.judge.codeTip:'');
    stEl.className='run-status err';
    stEl.textContent='对照题目要求再改改';
    return;
  }
  outEl.className='ok';
  outEl.textContent='判题通过！\n程序输出：'+res.output;
  stEl.className='run-status ok';
  stEl.textContent='通过 // 老师9 已确认';
  const first=!S.bigDone[t.id];
  S.bigDone[t.id]=1;
  if(first)S.cr+=30;
  const rest=bigList().filter(x=>!S.bigDone[x.id]).length;
  addMsg('老师9','编程大题《'+t.title+'》通过，做得漂亮！'+(rest?'继续加油，还有 '+rest+' 道大题等你。':'本卷的编程大题全部完成，这一阶段你已经出师了！'));
  toast('老师9：《'+t.title+'》判题通过');
  renderClass();refreshHUD();renderExam();
  scheduleSave();
}

function examSig(r){return r?[r.name,r.score,r.total,(r.wrong||[]).join(',')].join('|'):'';}
function onExamResult(pid,r){
  if(!pid||!r||!r.submitted)return;
  const prev=S.examRes[pid];
  if(prev&&examSig(prev)===examSig(r))return;
  S.examRes[pid]=r;
  if(!S.examNotified[pid]){
    S.examNotified[pid]=true;
    S.bigUnlocked[pid]=true;
    const wrongTxt=(r.wrong&&r.wrong.length)?('错题：第 '+r.wrong.join('、')+' 题，可以打开试卷对照解析。'):('客观题全部答对，太强了！');
    addMsg('老师9','收到你的《'+(r.title||EXAM_NAMES[pid])+'》答卷！\n\n成绩：<b>'+r.score+' / '+r.total+'</b>（'+(r.grade||'')+'）\n'+wrongTxt+'\n\n接下来去「云编程教室」完成本卷的 <b>2 道编程大题</b>，写完点【运行判题】。\n\n[去大题]');
    toast('老师9：答卷已收到 // 编程大题已解锁');
    S.classTab='big';
    $('icClass').classList.add('alert');
  }
  renderExam();renderClass();renderChat();renderContacts();
  scheduleSave();
}
function syncExam(){
  if(typeof localStorage!=='undefined'){
    ['p1','p2'].forEach(pid=>{
      let r=null;
      try{r=JSON.parse(localStorage.getItem('pyexam_'+pid)||'null');}catch(e){return;}
      if(r&&r.submitted)onExamResult(pid,r);
    });
  }
  // 服务器端成绩（跨设备/跨浏览器；无服务器时静默跳过）
  if(serverAvailable()&&S.user){
    fetch('api/exam?u='+encodeURIComponent(S.user))
      .then(r=>{
        if(!r.ok){serverFail();return null;}
        return r.json();
      })
      .then(j=>{
        if(!j||!j.exams)return;
        ['p1','p2'].forEach(pid=>{
          const r=j.exams[pid];
          if(r&&r.submitted)onExamResult(pid,r);
        });
      })
      .catch(serverFail);
  }
}
function maybePublishExam(){
  const prog=S.ti*4+Math.min(S.qi,4);
  [['p1',12],['p2',24]].forEach(pair=>{
    const pid=pair[0],need=pair[1];
    if(prog>=need&&!S.examPub[pid]){
      S.examPub[pid]=true;
      addMsg('老师9','《'+EXAM_NAMES[pid]+'》发布！\n\n你已经学完了这份试卷需要的知识点，现在正式出卷。全部是客观题，系统自动批改，满分 74 分。\n\n点下方按钮开始答题，做完记得点「提交试卷」。交卷后我会通知你下一步。\n\n[去测试:'+pid+']');
      toast('老师9 发布了《'+EXAM_NAMES[pid]+'》');
      $('icExam').classList.add('alert');
      scheduleSave();
    }
  });
}
function openExam(pid){
  const file=EXAM_FILES[pid];if(!file)return;
  syncExam();
  try{
    window.open(file+'?u='+encodeURIComponent(S.user||'同学'),'_blank');
  }catch(e){}
  openWin('winExam');
}
function renderExam(){
  const wrap=$('examBody');if(!wrap)return;
  syncExam();
  const card=(pid,cover)=>{
    const pub=S.examPub[pid],res=S.examRes[pid];
    let status;
    if(res){
      status=`<div class="exam-badge ok">已提交</div>
        <div class="exam-score">成绩 <b>${esc(String(res.score))}</b> / ${esc(String(res.total))}${res.grade?' · '+esc(res.grade):''}</div>
        <div class="exam-sub">${(res.wrong&&res.wrong.length)?'错题：第 '+res.wrong.join('、')+' 题':'客观题全部答对'}</div>`;
    }else if(pub){
      status=`<div class="exam-badge">可作答</div>
        <div class="exam-sub">26 道客观题 · 满分 74 分 · 系统自动批改 · 支持导出成绩单</div>`;
    }else{
      status=`<div class="exam-badge dim">未解锁</div>
        <div class="exam-sub">学完相关知识点后，由老师9 在联系人里发布</div>`;
    }
    return `<div class="task-card exam-card">
      <div class="task-tag">${esc(cover)}</div>
      <div class="task-title">${esc(EXAM_NAMES[pid])}</div>
      ${status}
      <div class="exam-acts">
        ${pub?`<button class="btn sm exam-open" data-pid="${pid}">[ 去测试 ]</button>`:''}
        ${res?`<button class="btn sm amber exam-open" data-pid="${pid}">[ 打开试卷看解析 ]</button>`:''}
      </div>
    </div>`;
  };
  const bigRows=BIG_TASKS.filter(t=>S.bigUnlocked[t.pid]).map(t=>`
    <div class="task-card big-row${S.bigDone[t.id]?' done':''}">
      <div class="task-tag">${esc(t.paperName)} 大题 // ${S.bigDone[t.id]?'已完成 ✓':'待完成'}</div>
      <div class="task-title">${esc(t.title)}</div>
    </div>`).join('');
  wrap.innerHTML=`<div class="task-desc" style="margin-bottom:12px">测试卷在<b>试卷页面内</b>作答、自动批改、导出成绩单。提交后回到「云编程教室」完成编程大题。</div>
    ${card('p1','测试卷 // 第 1—3 课')}
    ${card('p2','测试卷 // 第 4—6 课')}
    ${bigRows?`<div class="exam-sec">编程大题 // 在云编程教室完成</div>${bigRows}
      <div class="exam-acts"><button class="btn sm" id="examGoBig">[ 打开云编程教室 ]</button></div>`:''}`;
  wrap.querySelectorAll('.exam-open').forEach(b=>{
    b.addEventListener('click',()=>openExam(b.getAttribute('data-pid')));
  });
  const gb=$('examGoBig');
  if(gb)gb.addEventListener('click',()=>{S.classTab='big';openWin('winClass');renderClass();});
}

/* ===================== 学习存档（服务器 + localStorage 双通道） ===================== */
const SAVE_PREFIX='pyquiz_save_';
let _saveTimer=null,_dirty=false,_serverOff=false;   // _serverOff: 探测到无服务器（如 GitHub Pages）后静默走本地
function serverAvailable(){return !_serverOff&&typeof window!=='undefined'&&typeof fetch!=='undefined';}
function serverFail(){_serverOff=true;}
function serializeS(){
  return {
    user:S.user,cr:S.cr,ti:S.ti,qi:S.qi,phase:S.phase,
    contacts:S.contacts.slice(),active:S.active,
    msgs:S.msgs,
    dlgQueue:S.dlgQueue,dlgFrom:S.dlgFrom,dlgQuiz:S.dlgQuiz,preStarted:S.preStarted,
    errCount:S.errCount,cards:S.cards,
    added:[...(S.added||[])],
    examPub:S.examPub,examRes:S.examRes,examNotified:S.examNotified,
    bigUnlocked:S.bigUnlocked,bigDone:S.bigDone,bigCode:S.bigCode,bigCur:S.bigCur,classTab:S.classTab,
    codeDraft:S.codeDraft,debug:!!S.debug
  };
}
function applySaved(d){
  if(!d||typeof d!=='object')return;
  ['cr','ti','qi','errCount'].forEach(k=>{if(typeof d[k]==='number')S[k]=d[k];});
  if(d.phase&&d.phase!=='login')S.phase=d.phase;
  if(Array.isArray(d.contacts)&&d.contacts.length)S.contacts=d.contacts;
  if(d.active)S.active=d.active;
  if(d.msgs&&typeof d.msgs==='object')S.msgs=d.msgs;
  if(Array.isArray(d.dlgQueue))S.dlgQueue=d.dlgQueue;
  if(typeof d.dlgFrom==='string')S.dlgFrom=d.dlgFrom;
  if(d.dlgQuiz&&typeof d.dlgQuiz==='object')S.dlgQuiz=d.dlgQuiz;
  if(d.preStarted&&typeof d.preStarted==='object')S.preStarted=d.preStarted;
  if(Array.isArray(d.cards))S.cards=d.cards;
  if(Array.isArray(d.added))S.added=new Set(d.added);
  ['examPub','examRes','examNotified','bigUnlocked','bigDone','bigCode','codeDraft'].forEach(k=>{
    if(d[k]&&typeof d[k]==='object')S[k]=d[k];
  });
  if(typeof d.bigCur==='string')S.bigCur=d.bigCur;
  if(d.classTab)S.classTab=d.classTab;
  if(d.debug)S.debug=true;
}
function scheduleSave(){
  _dirty=true;
  if(_saveTimer)return;
  _saveTimer=setTimeout(()=>{_saveTimer=null;saveNow();},1200);
}
function saveNow(){
  _dirty=false;
  const name=S.user;if(!name)return;
  const data=serializeS();
  try{ if(typeof localStorage!=='undefined')localStorage.setItem(SAVE_PREFIX+name,JSON.stringify(data)); }catch(e){}
  if(serverAvailable()){
    try{
      fetch('api/progress',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name:name,state:data})})
        .then(r=>{if(!r.ok)serverFail();})
        .catch(serverFail);
    }catch(e){serverFail();}
  }
}
function restoreState(name,done){
  const finish=(found)=>{
    postRestore();
    if(done)done(found);
  };
  const applyLocal=()=>{
    let d=null;
    try{ if(typeof localStorage!=='undefined')d=JSON.parse(localStorage.getItem(SAVE_PREFIX+name)||'null'); }catch(e){}
    if(d){applySaved(d);finish(true);}else finish(false);
  };
  if(serverAvailable()){
    fetch('api/progress?u='+encodeURIComponent(name))
      .then(r=>{
        if(!r.ok){serverFail();applyLocal();return null;}
        return r.json();
      })
      .then(j=>{
        if(j===null)return;
        if(j&&j.found&&j.state){applySaved(j.state);finish(true);}
        else applyLocal();
      })
      .catch(()=>{serverFail();applyLocal();});
  }else applyLocal();
}
function postRestore(){
  // 已交卷但还没通知过的，补发老师9 通知并解锁编程大题
  ['p1','p2'].forEach(pid=>{
    const r=S.examRes&&S.examRes[pid];
    if(r&&r.submitted&&!(S.examNotified&&S.examNotified[pid])){
      S.examRes[pid]=null;
      onExamResult(pid,r);
    }
  });
}
function draftOf(key,starter){return (S.codeDraft&&S.codeDraft[key]!==undefined)?S.codeDraft[key]:starter;}
function setDraft(key,val){if(!S.codeDraft)S.codeDraft={};S.codeDraft[key]=val;scheduleSave();}

/* ===================== 数据库 / 添加好友 ===================== */
function queryDB(){
  const v=$('dbInput').value.trim();
  if(!v)return;
  const next=teachers[S.ti+1];
  if(S.phase==='unlock'&&next&&v===next.number){
    showModal(next.name,next.role,next.number,next.iid,'已检索到档案。IID 为 <b>'+next.iid+'</b>（6 位数字）。点击联系人列表上方的 <b>＋</b>，输入该 IID 添加他。');
    addMsg('SYSTEM','数据库命中：编号 '+v+' → '+next.name+'（'+next.role+'），IID：'+next.iid);
  }else if(v==='909'){
    showModal(teacher9.name,teacher9.role,teacher9.number,teacher9.iid,teacher9.intro);
    addMsg('SYSTEM','数据库命中：老师9「全场实力担当」。他已在你的联系人里。');
  }else{
    addMsg('SYSTEM','数据库查询「'+v+'」：未找到匹配档案。');
  }
  renderChat();
}
$('dbBtn').addEventListener('click',queryDB);
$('dbInput').addEventListener('keydown',e=>{if(e.key==='Enter')queryDB();});

$('addBtn').addEventListener('click',()=>{
  $('addBox').classList.toggle('hidden');
  $('addIdInput').value='';$('addIdInput').focus();
});
$('addCancel').addEventListener('click',()=>$('addBox').classList.add('hidden'));
$('addOk').addEventListener('click',tryAdd);
$('addIdInput').addEventListener('keydown',e=>{if(e.key==='Enter')tryAdd();});
function tryAdd(){
  const v=$('addIdInput').value.trim();
  if(!/^\d{6}$/.test(v)){
    toast('IID 必须是 6 位数字');
    return;
  }
  const next=teachers[S.ti+1];
  if(S.phase==='unlock'&&next&&v===next.iid){
    S.contacts.push(next.name);
    S.msgs[next.name]=S.msgs[next.name]||[];
    S.added.add(next.name);
    S.active=next.name;S.ti++;S.qi=0;S.phase='pre';S.errCount=0;
    addMsg('SYSTEM','联系人添加成功：'+next.name+'（'+next.role+'）。');
    $('addBox').classList.add('hidden');
    toast(next.name+' 已添加 // 开始新课程');
    renderContacts();
    startDialogue(next.name,[m(next.intro)].concat(next.tasks[0].pre));
    renderClass();refreshHUD();
    scheduleSave();
  }else{
    toast('IID 不正确或当前无法添加');
  }
}

/* ===================== 弹窗 / 知识卡片 ===================== */
function showModal(name,role,number,iid,desc){
  $('modalBox').innerHTML=`
    <div class="m-tag">CORIE DATABASE // 导师档案</div>
    <div class="m-name">${esc(name)}</div>
    <div class="m-role">${esc(role)}</div>
    <div class="m-grid">
      <div class="m-cell"><span>编号</span>${esc(number)}</div>
      <div class="m-cell"><span>IID（6 位数字）</span>${esc(iid)}</div>
    </div>
    <div class="m-desc">${fmtMsg(desc)}</div>
    <div class="m-actions"><button class="btn sm" id="modalOk">[ 关闭 ]</button></div>`;
  $('modalMask').classList.remove('hidden');
  $('modalOk').addEventListener('click',()=>$('modalMask').classList.add('hidden'));
}
function showCardModal(card){
  $('modalBox').innerHTML=`
    <div class="card-view">
      <div class="cv-tag">${esc(card.sub||'知识卡片')}</div>
      <div class="cv-title">${esc(card.title)}</div>
      <div class="cv-sub">KNOWLEDGE CARD // 供复习与做题参考</div>
      <div class="cv-sec"><h4>语法 / 写法</h4><div class="cv-code">${esc(card.syntax)}</div></div>
      <div class="cv-sec"><h4>要点</h4><p>${card.points.map(p=>'· '+esc(p)).join('<br>')}</p></div>
      <div class="cv-warn">⚠ ${esc(card.warn)}</div>
      <div class="m-actions" style="margin-top:16px"><button class="btn sm" id="modalOk">[ 收起 ]</button></div>
    </div>`;
  $('modalMask').classList.remove('hidden');
  $('modalOk').addEventListener('click',()=>$('modalMask').classList.add('hidden'));
}
$('modalMask').addEventListener('click',e=>{if(e.target===$('modalMask'))$('modalMask').classList.add('hidden');});

function renderCards(){
  const list=$('cardShelfList');
  if(!S.cards.length){
    list.innerHTML='<div class="shelf-empty">完成题目后，导师会把<br>知识卡片送到这里。</div>';
    return;
  }
  list.innerHTML=S.cards.map((c,i)=>`<div class="desk-card${i===S.cards.length-1?' new':''}" data-i="${i}">
    <div class="dc-t">${esc(c.title)}</div>
    <div class="dc-s">${esc(c.sub||'')}</div></div>`).join('');
  list.querySelectorAll('.desk-card').forEach(el=>{
    el.addEventListener('click',()=>showCardModal(S.cards[parseInt(el.getAttribute('data-i'),10)]));
  });
}

/* ===================== 剧情档案 ===================== */
function renderStory(){
  const body=$('storyBody');
  const unlocked=S.ti+(S.phase==='done'?1:0);
  body.innerHTML=STORY.map((s,i)=>{
    const open=i<=unlocked;
    return `<div class="task-card" style="margin-bottom:10px;${open?'':'opacity:.4'}">
      <div class="task-tag">${open?'':'🔒 '}${esc(s.ch)}</div>
      <div class="task-desc">${open?fmtMsg(s.body):'完成前面的考核后解锁。'}</div>
      ${open?'<div class="task-meta" style="margin-top:8px">「'+esc(s.quote)+'」</div>':''}
    </div>`;
  }).join('');
}

/* ===================== 知识笔记 ===================== */
function renderNotes(){
  $('notesBody').innerHTML=`<div class="task-desc" style="margin-bottom:12px">八张知识小抄随课程开放，做题时可对照参考。</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">`+
  NOTES.map(n=>`<div class="task-card note-card" data-id="${n.id}" style="cursor:pointer;border-top:3px solid ${n.color}">
    <div class="task-title" style="color:${n.color}">${esc(n.title)}</div>
    <div class="task-desc" style="font-size:11px">「${esc(n.motto)}」</div>
  </div>`).join('')+`</div>`;
  $('notesBody').querySelectorAll('.note-card').forEach(el=>{
    el.addEventListener('click',()=>{
      const n=NOTES.find(x=>x.id===el.getAttribute('data-id'));
      showCardModal({title:n.title,sub:'知识笔记 // '+n.motto,syntax:n.syntax,points:n.points,warn:n.warn});
    });
  });
}

/* ===================== 终端 ===================== */
const term=$('termOut');
function tprint(t,cls){const d=document.createElement('div');if(cls)d.className=cls;d.textContent=t;term.appendChild(d);term.scrollTop=term.scrollHeight;}
tprint('COR3 终端已就绪。输入 help 查看命令。','ok');
$('termIn').addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const raw=$('termIn').value.trim();$('termIn').value='';
  if(!raw)return;
  tprint('> '+raw);
  const c=raw.toLowerCase();
  if(c==='help'){
    tprint('  help     帮助');tprint('  status   查看进度');
    tprint('  hint     当前题目步骤提示');tprint('  know     当前题目知识点');
    tprint('  teachers 老师列表');tprint('  class    打开云编程教室');
    tprint('  contact  打开联系人');tprint('  clear    清屏');
  }else if(c==='status'){
    tprint('学员='+S.user+'  老师='+Math.min(S.ti+1,8)+'/8  题目='+(S.ti*4+S.qi)+'/32  积分='+S.cr+'  阶段='+S.phase);
  }else if(c==='hint'){
    if(S.phase!=='code')tprint('当前没有可进行的编程任务。','warn');
    else tprint('实现步骤：\n'+currentTask().steps.map(s=>'  '+s).join('\n'),'warn');
  }else if(c==='know'){
    if(S.phase!=='code')tprint('当前没有进行中的题目。','warn');
    else tprint('知识点：'+currentTask().points+'\n要求：'+currentTask().req,'warn');
  }else if(c==='teachers'){
    teachers.forEach((t,i)=>tprint('  老师'+(i+1)+'  '+t.subject+'  编号'+t.number+'  IID '+t.iid));
    tprint('  老师9   运行支援  编号909  IID 620909');
  }else if(c==='class'){openWin('winClass');}
  else if(c==='contact'){openWin('winContact');}
  else if(c==='clear'){term.innerHTML='';}
  else tprint('未知命令：'+raw+'（输入 help）','err');
});

/* ===================== 试卷结果监听（跨窗口同步） ===================== */
if(typeof window!=='undefined'){
  window.addEventListener('message',e=>{
    const d=e&&e.data;
    if(d&&d.type==='pyexam-done'&&d.result)onExamResult(d.paper,d.result);
  });
  window.addEventListener('storage',e=>{
    if(e.key&&e.key.indexOf('pyexam_')===0)syncExam();
  });
  window.addEventListener('focus',()=>syncExam());
  window.addEventListener('beforeunload',()=>{ if(_dirty)saveNow(); });
  setInterval(()=>syncExam(),5000);
  setInterval(()=>{ if(_dirty)saveNow(); },30000);
}

renderContacts();renderChat();renderClass();renderStory();renderNotes();renderCards();renderExam();

/* ===================== 反爬轻量威慑（防君子不防小人） ===================== */
(function(){
  document.addEventListener('contextmenu',function(e){
    var t=e.target;
    if(t&&t.closest&&t.closest('input,textarea'))return;
    e.preventDefault();
  });
  document.addEventListener('keydown',function(e){
    var k=e.key||'';
    if(k==='F12'||(e.ctrlKey&&e.shiftKey&&'IiJjCcUu'.indexOf(k)>=0)||(e.ctrlKey&&'sSuU'.indexOf(k)>=0)){
      e.preventDefault();
    }
  });
  try{console.log('%c⚠ COR3 保护内容 · 仅供学习使用，请勿爬取或传播','color:#c0392b;font-size:13px;font-weight:bold');}catch(e){}
})();

/* ===================== 管理员维护模式（隐藏入口） ===================== */
/* 序列：COR3×2 → 协议行×1 → 底部小字×1（滚动窗口识别，误点自动容错） */
const DBG={armed:false,seq:'1123',hist:'',fresh:false};
function dbgTap(el){
  if(!el||!el.classList)return;
  try{
    el.classList.remove('dbg-tap');
    void el.offsetWidth;
    el.classList.add('dbg-tap');
    setTimeout(function(){el.classList.remove('dbg-tap');},220);
  }catch(e){}
}
document.addEventListener('click',function(e){
  const t=e.target&&e.target.closest?e.target.closest('[data-dbg]'):null;
  if(!t)return;
  dbgTap(t);   // 每次点击都有极隐蔽的 CRT 闪烁反馈，避免“点了没反应”
  DBG.hist=(DBG.hist+(t.getAttribute('data-dbg')||'')).slice(-DBG.seq.length);
  if(DBG.hist===DBG.seq){
    DBG.hist='';
    DBG.armed=true;DBG.fresh=true;
    const card=t.closest?t.closest('.login-card'):null;
    if(card&&card.classList){card.classList.add('dbg-armed');setTimeout(function(){card.classList.remove('dbg-armed');},650);}
  }
},true);
function dbgLog(s){
  const el=$('dbgOut');
  if(el)el.textContent=s+'\n'+el.textContent;
}
function dbgRender(){refreshHUD();renderChat();renderClass();renderCards();renderExam();renderContacts();scheduleSave();}
function enterDebug(){
  const first=!S.debug;
  S.debug=true;
  const d=$('dbgDot');if(d)d.classList.remove('hidden');
  if(first)dbgLog('维护模式已激活 // Ctrl+Shift+D 可再次打开控制台');
}
function dbgPass(){
  const tn=teachers[S.ti];
  if(!tn){dbgLog('当前不在学习流程中');return;}
  if(S.phase==='pre'||S.phase==='post')S.phase='code';
  if(S.phase!=='code'){dbgLog('当前阶段 '+S.phase+'，没有进行中的题目');return;}
  const t=tn.tasks[S.qi];
  if(t&&t.card&&!S.cards.some(c=>c.title===t.card.title)){
    S.cards.push(Object.assign({},t.card,{idx:S.cards.length}));
  }
  const doneLabel=tn.name+' 第 '+(S.qi+1)+' 题';
  S.qi++;
  if(S.qi<tn.tasks.length){
    S.phase='code';S.preStarted[S.ti+'-'+S.qi]=1;
  }else if(teachers[S.ti+1]){
    S.phase='unlock';
  }else{
    S.phase='done';
  }
  dbgLog('已通过 '+doneLabel+' → 现在 phase='+S.phase);
  dbgRender();
}
function dbgUnlockAll(){
  teachers.forEach(t=>{
    if(S.contacts.indexOf(t.name)<0)S.contacts.push(t.name);
    S.added.add(t.name);
  });
  S.examPub.p1=true;S.examPub.p2=true;
  S.bigUnlocked.p1=true;S.bigUnlocked.p2=true;
  for(let i=0;i<teachers.length;i++)for(let q=0;q<teachers[i].tasks.length;q++){
    S.preStarted[i+'-'+q]=1;
    const t=teachers[i].tasks[q];
    if(t.card&&!S.cards.some(c=>c.title===t.card.title))S.cards.push(Object.assign({},t.card,{idx:S.cards.length}));
  }
  if(S.phase==='unlock')S.phase='code';
  dbgLog('已全部解锁：联系人 8 位 · 试卷 2 卷 · 编程大题 · 32 张卡片');
  dbgRender();
}
function dbgPublishAll(){
  ['p1','p2'].forEach(pid=>{
    S.examPub[pid]=true;
    addMsg('老师9','《'+EXAM_NAMES[pid]+'》发布！\n\n全部是客观题，系统自动批改，满分 74 分。\n\n[去测试:'+pid+']');
  });
  dbgLog('两份试卷均已发布（含去测试入口）');
  dbgRender();
}
function dbgCheck(){
  const lines=[];let ok=0,fail=0;
  const chk=(cond,label)=>{cond?ok++:fail++;lines.push((cond?'[OK] ':'[!!] ')+label);};
  teachers.forEach((tn,ti)=>{
    chk(/^\d{6}$/.test(tn.iid),tn.name+' IID 正常');
    tn.tasks.forEach((t,qi)=>{
      chk(!!(t.title&&t.desc&&t.starter&&t.card),tn.name+' 第'+(qi+1)+'题 题干/卡片');
      const j=JUDGE[ti]&&JUDGE[ti][qi];
      chk(!!(j&&(j.out&&j.out.length||j.mock&&j.mock.length)),tn.name+' 第'+(qi+1)+'题 判分表');
      chk((t.pre||[]).some(x=>x.t==='q')&&(t.post||[]).some(x=>x.t==='q'),tn.name+' 第'+(qi+1)+'题 互动问答');
    });
  });
  BIG_TASKS.forEach(t=>{
    const j=SEC.big[t.id];
    chk(!!(j&&(j.out||j.anyOut)&&j.code),t.title+' 判分规则');
  });
  [['p1',26],['p2',26]].forEach(pair=>{
    const keys=(SEC.exam&&SEC.exam[pair[0]])||{};
    chk(Object.keys(keys).length===pair[1],EXAM_NAMES[pair[0]]+' 答案键 '+Object.keys(keys).length+'/'+pair[1]);
  });
  chk((typeof STORY!=='undefined'&&STORY.length>=10),'剧情档案 '+((typeof STORY!=='undefined'&&STORY.length)||0)+' 章');
  chk((typeof NOTES!=='undefined'&&NOTES.length===8),'知识笔记 '+((typeof NOTES!=='undefined'&&NOTES.length)||0)+' 张');
  chk(BIG_TASKS.length===4,'编程大题 4 道');
  dbgLog('完整性自检：'+ok+' 通过 / '+fail+' 异常\n'+lines.join('\n'));
}
function dbgWipe(){
  if(typeof confirm==='function'&&!confirm('确定清空当前学员「'+S.user+'」的全部存档？此操作不可恢复。'))return;
  try{
    const kill=[];
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(k&&(k.indexOf('pyquiz_save_')===0||k.indexOf('pyexam_')===0))kill.push(k);
    }
    kill.forEach(k=>localStorage.removeItem(k));
  }catch(e){}
  location.reload();
}
function dbgGo(){
  const ti=parseInt(($('dbgTi')||{}).value||'0',10);
  const qi=parseInt(($('dbgQi')||{}).value||'0',10);
  S.ti=Math.max(0,Math.min(teachers.length-1,ti));
  S.qi=Math.max(0,Math.min(teachers[S.ti].tasks.length-1,qi));
  S.phase='code';
  S.preStarted[S.ti+'-'+S.qi]=1;
  for(let i=0;i<S.ti;i++)if(S.contacts.indexOf(teachers[i].name)<0){S.contacts.push(teachers[i].name);S.added.add(teachers[i].name);}
  dbgLog('已跳转：'+teachers[S.ti].name+' 第 '+(S.qi+1)+' 题');
  dbgRender();
}
(function(){
  const bind=(id,fn)=>{const el=$(id);if(el)el.addEventListener('click',fn);};
  bind('dbgPass',dbgPass);bind('dbgUnlock',dbgUnlockAll);bind('dbgExamAll',dbgPublishAll);
  bind('dbgCheck',dbgCheck);bind('dbgWipe',dbgWipe);bind('dbgGo',dbgGo);
  const dot=$('dbgDot');if(dot)dot.addEventListener('click',()=>openWin('winDebug'));
  document.addEventListener('keydown',e=>{
    if(S.debug&&e.ctrlKey&&e.shiftKey&&(e.key==='D'||e.key==='d')){e.preventDefault();openWin('winDebug');}
  });
})();
