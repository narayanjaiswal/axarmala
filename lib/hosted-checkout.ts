type Selection = {country:string; productIds:string[]; source:'cart'|'product'};
const key = 'axarmala-pending-checkout';

export async function openCheckout(selection:Selection, resume=false) {
  const response = await fetch('/api/checkout', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(selection)
  });
  if (response.status === 401 && !resume) {
    sessionStorage.setItem(key, JSON.stringify({selection, expires:Date.now()+15*60*1000}));
    location.assign('/login?checkout=1');
    return;
  }
  const data = await response.json();
  if (!response.ok || !data.url) throw new Error(data.error || 'Checkout unavailable');
  location.assign(data.url);
}

export async function resumeCheckout() {
  if (new URLSearchParams(location.search).get('checkout') !== '1') return false;
  const raw = sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  if (!raw) return false;
  const pending = JSON.parse(raw);
  if (pending.expires <= Date.now()) return false;
  await openCheckout(pending.selection,true);
  return true;
}
