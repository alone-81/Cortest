
(function () {
  var PAPER = (document.body && document.body.getAttribute('data-paper')) || 'p1';
  var PAPER_NAME = ({ p1: '第 1—3 课', p2: '第 4—6 课' })[PAPER] || '';
  var SAVE_KEY = 'pyexam_save_' + PAPER;
  var RESULT_KEY = 'pyexam_' + PAPER;

  var items = Array.prototype.slice.call(document.querySelectorAll('li.q'));
  var resultBox = document.getElementById('result');
  var scoreNum = document.getElementById('scoreNum');
  var scoreDen = document.getElementById('scoreDen');
  var rgrade = document.getElementById('rgrade');
  var rdetail = document.getElementById('rdetail');
  var rlist = document.getElementById('rlist');
  var rnote = document.getElementById('rnote');
  var tbLeft = document.getElementById('tbLeft');
  var fName = document.getElementById('fName');
  var fClass = document.getElementById('fClass');
  var fNo = document.getElementById('fNo');

  var LABELS = { single: '单选题', judge: '判断题', blank: '填空题', read: '代码阅读题' };
  var KEYS = (window.__SEC && window.__SEC.exam && window.__SEC.exam[PAPER]) || {};

  /* ---------- 姓名预填：?u=学员名 ?c=班级 ?n=学号 ---------- */
  try {
    var qs = new URLSearchParams(location.search);
    if (qs.get('u') && fName && !fName.value) fName.value = qs.get('u');
    if (qs.get('c') && fClass && !fClass.value) fClass.value = qs.get('c');
    if (qs.get('n') && fNo && !fNo.value) fNo.value = qs.get('n');
  } catch (e) {}

  function norm(s) {
    s = s || '';
    s = s.replace(/[\uFF01-\uFF5E]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    });
    s = s.replace(/\s+/g, '');
    s = s.replace(/[，、；]/g, ',');
    s = s.replace(/[（）]/g, '()');
    s = s.replace(/[“”"'‘’]/g, '');
    return s.toLowerCase();
  }

  function answerOf(item) {
    var t = item.getAttribute('data-type');
    if (t === 'single' || t === 'judge') {
      var r = item.querySelector('input[type=radio]:checked');
      return r ? r.value : '';
    }
    var inp = item.querySelector('.blank, .ansline');
    return inp ? inp.value : '';
  }

  /* ---------- 草稿自动保存（断点续答） ---------- */
  function saveDraftNow() {
    var answers = {};
    items.forEach(function (item) {
      answers[item.getAttribute('data-q')] = answerOf(item);
    });
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        name: fName ? fName.value : '',
        klass: fClass ? fClass.value : '',
        no: fNo ? fNo.value : '',
        answers: answers,
        ts: Date.now()
      }));
    } catch (e) {}
  }

  var saveTimer = null;
  function saveDraft() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraftNow, 400);
  }

  function loadDraft() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    if (d) {
      if (fName && !fName.value && d.name) fName.value = d.name;
      if (fClass && !fClass.value && d.klass) fClass.value = d.klass;
      if (fNo && !fNo.value && d.no) fNo.value = d.no;
      if (d.answers) {
        items.forEach(function (item) {
          var v = d.answers[item.getAttribute('data-q')];
          if (v === undefined || v === '') return;
          var t = item.getAttribute('data-type');
          if (t === 'single' || t === 'judge') {
            var radios = item.querySelectorAll('input[type=radio]');
            for (var i = 0; i < radios.length; i++) {
              if (radios[i].value === v) { radios[i].checked = true; break; }
            }
          } else {
            var inp = item.querySelector('.blank, .ansline');
            if (inp) inp.value = v;
          }
        });
        tbLeft.innerHTML = '已恢复上次作答进度 · 继续作答吧';
      }
    }
    try {
      var r = JSON.parse(localStorage.getItem(RESULT_KEY) || 'null');
      if (r && r.submitted) {
        tbLeft.innerHTML = '本卷上次得分 <b>' + r.score + ' / ' + r.total + '</b>（' + r.grade + '）· 点「提交试卷」可重看解析';
      }
    } catch (e) {}
  }

  document.addEventListener('change', saveDraft);
  document.addEventListener('input', saveDraft);
  window.addEventListener('beforeunload', saveDraftNow);
  loadDraft();

  /* ---------- 交卷结果上报（主程序 / 服务器） ---------- */
  function reportResult(res) {
    try { localStorage.setItem(RESULT_KEY, JSON.stringify(res)); } catch (e) {}
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage({ type: 'pyexam-done', paper: PAPER, result: res }, '*');
      }
    } catch (e) {}
    try {
      fetch('api/exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(res)
      }).catch(function () {});
    } catch (e) {}
    saveDraftNow();
  }

  /* ---------- 提交批改 ---------- */
  document.getElementById('btnSubmit').addEventListener('click', function () {
    var stats = {};
    var gotTotal = 0;
    var autoFull = 0;
    var wrong = [];
    var empty = [];

    items.forEach(function (item) {
      var t = item.getAttribute('data-type');
      var sc = parseFloat(item.getAttribute('data-score')) || 0;
      var num = item.getAttribute('data-q');
      item.classList.remove('right', 'wrong');
      if (t === 'code') return;

      var flag = item.querySelector('.qflag');
      autoFull += sc;
      if (!stats[t]) stats[t] = { got: 0, all: 0, right: 0, count: 0 };
      stats[t].all += sc;
      stats[t].count += 1;

      var val = answerOf(item);
      var key = KEYS[num] || '';
      var keys = key.split('|');
      var isText = (t === 'blank' || t === 'read');
      var ok = false;

      if (val === '' || (isText && norm(val) === '')) {
        empty.push(num);
      } else {
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          if (isText ? norm(k) === norm(val) : k === val) { ok = true; break; }
        }
      }

      if (ok) {
        item.classList.add('right');
        stats[t].got += sc;
        stats[t].right += 1;
        gotTotal += sc;
        if (flag) flag.textContent = '✓ 答对';
      } else {
        item.classList.add('wrong');
        if (val !== '' && !(isText && norm(val) === '')) wrong.push(num);
        if (flag) flag.textContent = '✗';
      }
    });

    document.body.classList.add('submitted');

    var rate = autoFull ? gotTotal / autoFull : 0;
    var grade = rate >= 0.9 ? '优秀' : rate >= 0.8 ? '良好' : rate >= 0.6 ? '及格' : '待补强';
    scoreNum.textContent = Math.round(gotTotal * 100) / 100;
    scoreDen.textContent = '/ ' + autoFull;
    rgrade.textContent = grade + '　（客观题自动判分）';
    rdetail.textContent = '客观题满分 ' + autoFull + ' 分，全部由系统自动判分。编程大题请按老师 9 的通知，前往云编程教室完成。';

    var breakdown = [];
    ['single', 'judge', 'blank', 'read'].forEach(function (t) {
      if (stats[t]) {
        breakdown.push({
          label: LABELS[t],
          got: Math.round(stats[t].got * 100) / 100,
          all: stats[t].all,
          right: stats[t].right,
          count: stats[t].count
        });
      }
    });
    rlist.innerHTML = breakdown.map(function (b) {
      return '<li>' + b.label + ' <b>' + b.got + ' / ' + b.all + '</b>　（对 ' + b.right + ' / ' + b.count + ' 题）</li>';
    }).join('');

    var parts = [];
    if (wrong.length) parts.push('答错：第 ' + wrong.join('、') + ' 题');
    if (empty.length) parts.push('未作答：第 ' + empty.join('、') + ' 题');
    if (!parts.length) parts.push('客观题全部答对，很棒！');
    rnote.textContent = parts.join('　·　') + '　——　每题下方的解析已经展开，对照看看错在哪。';

    resultBox.classList.add('show');
    tbLeft.innerHTML = '已提交 · <b>解析已展开</b>；点「导出成绩单」保存成绩，然后去云编程教室做大题';
    scoreDen.scrollIntoView({ behavior: 'smooth', block: 'center' });

    reportResult({
      paper: PAPER,
      title: PAPER_NAME,
      name: (fName && fName.value.trim()) || '未填写',
      klass: (fClass && fClass.value.trim()) || '',
      no: (fNo && fNo.value.trim()) || '',
      score: Math.round(gotTotal * 100) / 100,
      total: autoFull,
      grade: grade,
      wrong: wrong,
      empty: empty,
      breakdown: breakdown,
      ts: Date.now(),
      submitted: true
    });
  });

  /* ---------- 重新作答 ---------- */
  document.getElementById('btnReset').addEventListener('click', function () {
    items.forEach(function (item) {
      item.classList.remove('right', 'wrong');
      var flag = item.querySelector('.qflag');
      if (flag) flag.textContent = '';
      Array.prototype.forEach.call(item.querySelectorAll('input[type=radio]'), function (r) {
        r.checked = false;
      });
      Array.prototype.forEach.call(item.querySelectorAll('.blank, .ansline, textarea'), function (el) {
        el.value = '';
      });
    });
    document.body.classList.remove('submitted');
    resultBox.classList.remove('show');
    tbLeft.innerHTML = '填完点右侧<b>提交试卷</b>，系统自动判分并展开解析';
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 打印 / 保存 PDF ---------- */
  document.getElementById('btnPrint').addEventListener('click', function () {
    window.print();
  });

  /* ---------- 导出成绩单（HTML 下载） ---------- */
  document.getElementById('btnExport').addEventListener('click', function () {
    var res = null;
    try { res = JSON.parse(localStorage.getItem(RESULT_KEY) || 'null'); } catch (e) {}
    if (!res || !res.submitted) {
      alert('请先点击「提交试卷」，再导出成绩单');
      return;
    }
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }
    var rows = (res.breakdown || []).map(function (b) {
      return '<tr><td>' + esc(b.label) + '</td><td>' + b.got + ' / ' + b.all + '</td><td>对 ' + b.right + ' / ' + b.count + ' 题</td></tr>';
    }).join('');
    var when = res.ts ? new Date(res.ts).toLocaleString('zh-CN') : '';
    var html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">' +
      '<title>Python 测试成绩单 · ' + esc(res.name) + '</title><style>' +
      'body{font-family:"Microsoft YaHei",sans-serif;background:#0c1512;color:#d7f5e4;padding:36px 16px;}' +
      '.card{max-width:620px;margin:0 auto;background:#12211b;border:1px solid #2c5a44;border-radius:16px;padding:28px 32px;}' +
      'h1{font-size:21px;margin:0 0 4px;color:#7dffc4;}' +
      '.sub{color:#8fb7a4;font-size:13px;margin-bottom:18px;}' +
      '.score{font-size:42px;font-weight:700;color:#7dffc4;}.score small{font-size:15px;color:#8fb7a4;font-weight:400;}' +
      '.grade{display:inline-block;margin-left:12px;padding:4px 14px;border:1px solid #2c5a44;border-radius:999px;color:#a9e8c7;font-size:13px;}' +
      'table{width:100%;border-collapse:collapse;margin:18px 0;font-size:14px;}' +
      'th,td{border-bottom:1px solid #23402f;padding:8px 6px;text-align:left;}' +
      'th{color:#8fb7a4;font-weight:600;}' +
      '.note{margin:10px 0;padding:10px 14px;background:#173026;border-radius:10px;font-size:13px;color:#bfe8d2;}' +
      '.foot{margin-top:18px;color:#6d9a83;font-size:12px;}' +
      '</style></head><body><div class="card">' +
      '<h1>Python 基础阶段测试 · 成绩单</h1>' +
      '<div class="sub">' + esc(res.title || '') + '　·　交卷时间 ' + esc(when) + '</div>' +
      '<div class="sub">学员：<b>' + esc(res.name) + '</b>' +
      (res.klass ? '　班级：' + esc(res.klass) : '') +
      (res.no ? '　学号：' + esc(res.no) : '') + '</div>' +
      '<div class="score">' + res.score + '<small> / ' + res.total + ' 分</small>' +
      '<span class="grade">' + esc(res.grade) + '</span></div>' +
      '<table><tr><th>题型</th><th>得分</th><th>正确率</th></tr>' + rows + '</table>' +
      (res.wrong && res.wrong.length ? '<div class="note">答错题目：第 ' + res.wrong.join('、') + ' 题 —— 对照试卷解析逐题巩固。</div>' : '') +
      (res.empty && res.empty.length ? '<div class="note">未作答：第 ' + res.empty.join('、') + ' 题。</div>' : '') +
      (res.wrong && res.wrong.length === 0 && (!res.empty || !res.empty.length) ? '<div class="note">客观题全部答对，非常棒！</div>' : '') +
      '<div class="note">编程大题请前往云编程教室完成，老师 9 会通知具体内容。</div>' +
      '<div class="foot">本成绩单由测试系统自动生成 · ' + esc(when) + '</div>' +
      '</div></body></html>';

    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Python成绩单_' + (res.name || '学员') + '_' + PAPER + '.html';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  });
})();


/* ====== 反爬轻量威慑（防君子不防小人） ====== */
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
