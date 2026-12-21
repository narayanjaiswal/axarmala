export const icons = {
  DoodleSprout: <>
    <path d="M18 14C9 15 5 10 5 4c8-1 13 3 13 10Z" fill="#83dd61"/>
    <path d="M18 14C18 6 23 2 32 3c0 7-5 12-14 11Z" fill="#24c9a0"/>
    <path d="M18 14V9" strokeWidth="2"/>
    <path d="M7 16Q7 13 10 13H26Q29 13 29 16V26L18 34 7 26Z" fill="#ffd34a"/>
    <path d="M7 26l5-2 6 2 6-2 5 2-11 8Z" fill="#ffebc7"/>
    <path d="M14 31h8l-4 3Z" fill="#19346b"/>
    <path d="M12 18v1m12-1v1m-8 1q2 3 4 0" strokeWidth="2"/>
  </>,
  Home: <><path fill="#ffbf39" d="M7 17h22v15H7z"/><path fill="#ff683a" d="M2 17 18 3l16 14-3 3L18 9 5 20z"/><path fill="#40c4e7" d="M14 32v-8a4 4 0 0 1 8 0v8z"/><circle cx="18" cy="16" r="2" fill="white"/></>,
  'Activity Books': <><path fill="#21b9df" d="M2 9q9-4 16 2 7-6 16-2v22q-8-3-16 1-8-4-16-1z"/><path fill="#fff9da" d="M5 5q7-2 13 3 6-5 13-3v21q-7-2-13 3-6-5-13-3z"/><path d="M18 8v21M9 13l5 1m-5 4 5 1m8-5 5-1m-5 6 5-1"/></>,
  'Bundled Books': <>{['#ff7399','#51d698','#ffbf39'].map((fill,i)=><g key={fill} transform={`translate(${i===1?2:5} ${5+i*9})`}><rect width="27" height="8" rx="3" fill={fill}/><path stroke="white" d="M6 4h17"/></g>)}<path fill="#935ae8" d="M14 5h6v26h-6z"/></>,
  'Free Worksheets': <><rect x="4" y="3" width="22" height="30" rx="4" fill="#fff"/><path stroke="#20b695" strokeWidth="3" d="m9 11 3 3 7-7"/><path d="M9 20h10M9 25h6"/><path fill="#ffbc21" d="m18 26 11-19 6 4-11 19-8 3z"/><path fill="#ff7195" d="m27 11 3-5 5 3-3 5z"/></>,
};
