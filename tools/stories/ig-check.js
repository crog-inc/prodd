// IG_TOKEN でインスタにつながるかだけを確かめる（投稿はしない）
const token = process.env.IG_TOKEN;
if (!token) { console.log('IG_TOKEN がありません'); process.exit(1); }
(async () => {
  for (const host of ['graph.instagram.com', 'graph.facebook.com']) {
    const r = await fetch(`https://${host}/v21.0/me?fields=id,user_id,username,account_type`, { headers: { Authorization: `Bearer ${token}` } });
    const j = await r.json().catch(() => ({}));
    console.log(host, r.status, JSON.stringify(j.error ? { error: j.error.message, type: j.error.type, code: j.error.code } : j));
  }
  const r = await fetch(`https://graph.instagram.com/debug_token?input_token=${token}&access_token=${token}`);
  console.log('debug', r.status);
})();
