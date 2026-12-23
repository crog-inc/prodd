// stories/ig/1.jpg（今週の問い）だけを、crog.inc のインスタのストーリーズに投稿する。
// 2.jpg はリンクスタンプ（prodd.jp）を付けて手で投稿するので、ここでは投稿しない。
// 1つの号につき1回だけ（stories/posted.json に投稿済みの号を記録する）。
// 使い方: IG_TOKEN=... GITHUB_SHA=... GITHUB_REPOSITORY=... node tools/stories/post.js
// リンクのスタンプは、インスタの仕組み上つけられない。
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const IG = '17841426635638426'; // crog.inc のインスタのID
const API = 'https://graph.facebook.com/v21.0';
const token = process.env.IG_TOKEN;
const sha = process.env.GITHUB_SHA;
const repo = process.env.GITHUB_REPOSITORY;
const d = JSON.parse(fs.readFileSync(path.join(root, 'news.json'), 'utf8'));
const postedPath = path.join(root, 'stories', 'posted.json');
const posted = fs.existsSync(postedPath) ? JSON.parse(fs.readFileSync(postedPath, 'utf8')) : {};

const call = async (p, params, method = 'GET') => {
  const q = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(`${API}/${p}${method === 'GET' ? '?' + q : ''}`, method === 'GET' ? {} : { method, body: q });
  const j = await r.json().catch(() => ({}));
  if (j.error) throw new Error(`${p}: ${j.error.message}`);
  return j;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!token || !sha || !repo) throw new Error('IG_TOKEN / GITHUB_SHA / GITHUB_REPOSITORY が足りません');
  if (posted.issue === d.issue) { console.log(`${d.issueLabel} は投稿済み。何もしない`); return; }
  const files = ['1.jpg'].filter(f => fs.existsSync(path.join(root, 'stories', 'ig', f)));
  if (!files.length) throw new Error('stories/ig に画像がありません');
  const ids = [];
  for (const f of files) {
    const url = `https://raw.githubusercontent.com/${repo}/${sha}/stories/ig/${f}`;
    const c = await call(`${IG}/media`, { image_url: url, media_type: 'STORIES' }, 'POST');
    for (let i = 0; i < 20; i++) { // 画像の準備ができるまで待つ
      const s = await call(c.id, { fields: 'status_code' });
      if (s.status_code === 'FINISHED') break;
      if (s.status_code === 'ERROR') throw new Error(`${f} の準備に失敗しました`);
      await sleep(3000);
    }
    const m = await call(`${IG}/media_publish`, { creation_id: c.id }, 'POST');
    ids.push(m.id);
    console.log('投稿しました', f, m.id);
    await sleep(2000);
  }
  fs.writeFileSync(postedPath, JSON.stringify({ issue: d.issue, issueLabel: d.issueLabel, at: new Date().toISOString(), media: ids }, null, 1) + '\n');
})().catch(e => { console.error('投稿に失敗:', e.message); process.exit(1); });
