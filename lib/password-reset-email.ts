import { emailHeader } from './email-header';

export function passwordResetEmail(link: URL) {
  const url = link.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const subject = 'Reset your Axarmala password';
  const intro = 'We received a request to reset the password for your Axarmala parent account.';
  const expiry = 'This link works once and expires in 30 minutes.';
  const safety = 'If you didn’t request this, you can ignore this email. Your password will stay the same.';
  const textContent = [
    subject, intro, 'Choose a new password using the private link below.', link.href,
    expiry, 'Keep this link private. Please don’t forward this email.', safety,
    'Need help? Email care@axarmala.com.'
  ].join('\n\n');

  const htmlContent = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${subject}</title></head>
<body style="margin:0;background:#f1f6fa">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">Your private reset link is valid for 30 minutes. If you didn’t request it, no action is needed.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f1f6fa">
<tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:560px;border-radius:22px;font-family:Arial,sans-serif;color:#193455">
${emailHeader(link.origin)}
<tr><td align="center" style="padding:28px 22px 22px">
  <h1 style="margin:0 0 12px;font-size:26px;line-height:32px">Reset your password</h1>
  <p style="margin:0 0 20px;font-size:16px;line-height:24px">${intro}</p>
  <table role="presentation" align="center" cellpadding="0" cellspacing="0"><tr>
    <td align="center" bgcolor="#086960" style="border-radius:28px;mso-padding-alt:15px 24px">
      <a href="${url}" style="display:block;padding:15px 24px;color:#ffffff;font:bold 17px/22px Arial,sans-serif;text-decoration:none">Choose a new password</a>
    </td>
  </tr></table>
  <p style="margin:16px 0 8px;font-size:15px;line-height:22px;color:#086960"><strong>${expiry}</strong></p>
  <p style="margin:0;font-size:14px;line-height:21px;color:#465971">If the button doesn’t work, copy <a href="${url}" style="color:#125d92">this reset link</a> and paste it into your browser.</p>
</td></tr>
<tr><td style="padding:0 22px 24px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td bgcolor="#fff8eb" style="padding:16px;border-radius:12px;font:15px/22px Arial,sans-serif;color:#193455">
      <strong>Keep this link private</strong><br>Please don’t forward this email. ${safety}
    </td>
  </tr></table>
</td></tr>
<tr><td align="center" bgcolor="#193455" style="padding:18px 14px;border-radius:0 0 22px 22px;color:white;font-size:14px;line-height:22px">
  Need help? <a href="mailto:care@axarmala.com" style="color:#ffdb80">care@axarmala.com</a><br>
  <span style="font-size:11px;letter-spacing:1px">LITTLE MINDS, BIG DISCOVERIES</span>
</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, textContent, htmlContent };
}
