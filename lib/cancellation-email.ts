import { emailHeader } from './email-header';

export function cancellationEmail(site: string) {
  const subject = 'Your Axarmala checkout was cancelled';
  const intro = 'This checkout ended before payment was completed. No payment was collected for this checkout.';
  const help = 'If you completed a separate purchase, your books are still available in your library.';
  const textContent = [subject, intro, help, 'Visit Axarmala: ' + site, 'Questions? care@axarmala.com'].join('\n\n');
  const htmlContent = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#fff8eb">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fff8eb">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:560px;border-radius:22px;font:16px/1.6 Arial,sans-serif;color:#172e5c">
${emailHeader(site)}
<tr><td align="center" style="padding:26px 24px 30px">
<h1 style="margin:0 0 14px;color:#102b66;font-size:28px">Checkout cancelled</h1>
<p>${intro}</p><p style="margin-bottom:24px">${help}</p>
<a href="${site}/" style="display:inline-block;background:#ba420d;color:white;padding:14px 26px;border-radius:28px;font-weight:bold;text-decoration:none">Visit Axarmala</a>
</td></tr>
<tr><td align="center" bgcolor="#eaf7ff" style="padding:22px 16px;font-size:14px;border-radius:0 0 22px 22px">
Questions? <a href="mailto:care@axarmala.com">care@axarmala.com</a><br>
<strong>Axarmala</strong> · Little minds. Big discoveries.
</td></tr></table></td></tr></table></body></html>`;
  return { subject, textContent, htmlContent };
}
