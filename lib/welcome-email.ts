function escapeHtml(value: string) {
  return value.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

export function welcomeEmail(link: URL, year: number, worksheet=false) {
  const site = escapeHtml(link.origin);
  const activation = escapeHtml(link.href);
  const subject = worksheet ? 'Welcome to Axarmala! Your free worksheets are ready' : 'Welcome to Axarmala! Your books are ready';
  const intro = worksheet ? 'You’re signed in for free worksheets. Choose an activity and download it as a printable PDF or PNG image.' : 'Thanks for your purchase! We’ve created your Axarmala account. Set a password to open My downloads and print your books whenever you like.';
  const action = worksheet ? 'Explore free worksheets' : 'Set my password';
  const notice = worksheet ? 'You can use the same browser for 14 days or sign out on a worksheet page.' : 'This link works once and expires 7 days after purchase.';
  const safety = worksheet ? 'If you did not sign in, please contact care@axarmala.com.' : 'If you didn’t make this purchase, you can ignore this email.';
  const textContent = [subject, intro, action, link.href, notice, safety,
    'Need help? Reply to this email or contact care@axarmala.com.',
    'Axarmala · Little minds. Big discoveries.',link.origin,'© '+year+' Axarmala'].join('\\n\\n');
  const htmlContent = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#fff8eb">
<div style="display:none;max-height:0;overflow:hidden">${subject}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#fff8eb">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:560px;border-radius:22px;font-family:Arial,sans-serif;color:#172e5c">
<tr><td align="center" style="padding:26px 18px 20px">
<a href="${site}/"><img src="${site}/axarmala-email.png" alt="Axarmala.com" width="224" style="display:block;width:224px;max-width:100%;height:auto;border:0"></a>
</td></tr>
<tr><td align="center" style="padding:6px 24px 28px">
<h1 style="font-size:28px;line-height:34px;margin:0 0 14px;color:#102b66">${worksheet?'Welcome to Axarmala!':'Your books are ready!'}</h1>
<p style="font-size:16px;line-height:25px;margin:0 0 22px">${intro}</p>
<table role="presentation" cellspacing="0" cellpadding="0" align="center"><tr><td bgcolor="#ba420d" style="border-radius:28px;mso-padding-alt:15px 26px">
<a href="${activation}" style="display:inline-block;padding:15px 26px;font-size:17px;line-height:22px;font-weight:bold;color:#ffffff;text-decoration:none">${action}</a>
</td></tr></table>
<p style="font-size:14px;line-height:21px;color:#455775;margin:18px 0 0">${notice}</p>
</td></tr>
<tr><td align="center" bgcolor="#eaf7ff" style="padding:22px 18px;border-radius:0 0 22px 22px;font-size:14px;line-height:22px">
<strong>Need help?</strong> Reply to this email or write to<br>
<a href="mailto:care@axarmala.com" style="color:#114c88">care@axarmala.com</a>
<p style="margin:14px 0 4px"><a href="${site}/" style="color:#102b66;font-weight:bold">Axarmala</a> · Little minds. Big discoveries.</p>
<span style="font-size:12px;color:#435675">© ${year} Axarmala<br>${safety}</span>
</td></tr></table></td></tr></table>
</body></html>`;
  return {subject,htmlContent,textContent};
}
