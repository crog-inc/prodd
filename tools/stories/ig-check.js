// IG_TOKEN でインスタにつながるかだけを確かめる（投稿はしない）
const token = process.env.IG_TOKEN;
const IG = '17841426635638426'; // crog.inc のインスタのID（公開されている番号）
const g = async (path) => {
  const r = await fetch(`https://graph.facebook.com/v21.0/${path}${path.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(token)}`);
  const j = await r.json().catch(() => ({}));
  return j.error ? { status: r.status, error: j.error.message, code: j.error.code } : j;
};
(async () => {
  console.log('me', JSON.stringify(await g('me?fields=id,name')));
  console.log('ig', JSON.stringify(await g(`${IG}?fields=id,username,name`)));
  console.log('limit', JSON.stringify(await g(`${IG}/content_publishing_limit?fields=config,quota_usage`)));
  const d = await g(`debug_token?input_token=${encodeURIComponent(token)}`);
  const x = d.data || d;
  console.log('debug', JSON.stringify({ type: x.type, app: x.application, expires_at: x.expires_at, data_access_expires_at: x.data_access_expires_at, scopes: x.scopes, error: x.error || d.error }));
})();
