type Selection = {country:string; productIds:string[]; source:'cart'|'product'};
const key = 'axarmala-pending-checkout';

export async function openCheckout(selection:Selection, resume=false, confirmedQuote?:string): Promise<void> {
  const response = await fetch('/api/checkout', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...selection, confirmedQuote})
  });
  if (response.status === 401 && !resume) {
    sessionStorage.setItem(key, JSON.stringify({selection, expires:Date.now()+15*60*1000}));
    location.assign('/login?checkout=1');
    return;
  }
  const data = await response.json();
  if (response.status === 409 && data.quoteKey) {
    if (!window.confirm(`Checkout pricing for ${data.market}\nTotal to pay: ${data.total}\n\nContinue to Stripe?`)) {
      throw new Error('Checkout cancelled. No payment was taken.');
    }
    return openCheckout(selection, resume, data.quoteKey);
  }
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
