'use client';

export function PrintActivity() {
  return <button type="button" className="btn mt-5" onClick={()=>window.print()}>Print this activity</button>;
}
