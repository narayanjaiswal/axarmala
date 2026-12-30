// The caller supplies the escaped site origin, never an account activation URL.
export function emailHeader(site: string) {
  const assets = process.env.BRANCH === 'axarmala-store'
    ? 'https://axarmala-store--axarmala.netlify.app' : site;
  return `<tr><td align="center" bgcolor="#fff8eb" style="padding:22px 16px 18px;border-radius:22px 22px 0 0;border-bottom:4px solid #ffbf33">
    <a href="${site}/" style="text-decoration:none">
      <img src="${assets}/axarmala-email-2b618532.png" alt="Axarmala.com — Kids Learning Materials" width="320" style="display:block;margin:0 auto;width:100%;max-width:320px;height:auto;border:0">
    </a>
  </td></tr>`;
}
