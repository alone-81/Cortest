#!/usr/bin/env node
/* COR3 敏感数据加解密工具
 * 用法：
 *   node tools/protect.js enc "明文"     → 输出加密 token
 *   node tools/protect.js dec "token"    → 输出明文
 *   node tools/protect.js build          → 读 tools/secrets-src.json 生成 secure.js
 * 算法：XOR（固定密钥）+ Base64。game.js / exam.js 内的 DEC() 使用同一密钥。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const KEY = 'COR3|2251|py-training';

function encBytes(buf) {
  let out = '';
  for (let i = 0; i < buf.length; i++) out += String.fromCharCode(buf[i] ^ KEY.charCodeAt(i % KEY.length));
  return Buffer.from(out, 'latin1').toString('base64');
}
function decBytes(b64) {
  const b = Buffer.from(b64, 'base64');
  const u = Buffer.alloc(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b[i] ^ KEY.charCodeAt(i % KEY.length);
  return u;
}
function enc(text) { return encBytes(Buffer.from(String(text), 'utf8')); }
function dec(token) { return decBytes(token).toString('utf8'); }

function build() {
  const srcPath = path.join(__dirname, 'secrets-src.json');
  const outPath = path.join(__dirname, '..', 'secure.js');
  const data = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
  const blob = enc(JSON.stringify(data));
  const js = `/* secure.js — 敏感数据加密包（由 tools/protect.js build 生成，勿手改）
 * 明文源：tools/secrets-src.json（不入 git）
 */
window.__SEC=(function(){
  function D(s){
    var k='COR3|2251|py-training';
    var b=atob(s),n=b.length,u=new Uint8Array(n);
    for(var i=0;i<n;i++)u[i]=b.charCodeAt(i)^k.charCodeAt(i%k.length);
    return new TextDecoder('utf-8').decode(u);
  }
  return JSON.parse(D('${blob}'));
})();
`;
  fs.writeFileSync(outPath, js, 'utf8');
  console.log('secure.js 已生成（', blob.length, '字符密文）');
}

const [, , cmd, arg] = process.argv;
if (require.main === module) {
  if (cmd === 'enc') console.log(enc(arg));
  else if (cmd === 'dec') console.log(dec(arg));
  else if (cmd === 'build') build();
  else console.log('用法: node tools/protect.js enc|dec <文本> | build');
}

module.exports = { enc, dec, KEY };
