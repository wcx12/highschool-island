const paths={
  external:'<path d="M13 4h7v7m0-7L10 14m8 0v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  export:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  hand:'<path d="M8 13 5 6.8a1.3 1.3 0 0 1 2.35-1.1l2.83 5.45-2-7.1a1.33 1.33 0 0 1 2.55-.8l2.28 7.3-.61-6.48a1.33 1.33 0 0 1 2.65-.3l.87 7.47.8-4.3a1.25 1.25 0 0 1 2.47.38l-.49 8.1c-.5 6.45-8.21 8.36-12.25 4.43l-4.07-4.68a1.45 1.45 0 0 1 1.93-2.1l3.16 2.5M20.75 2.4l1.38 2.39M1.9 4.2l.66-1.84"/>',
  gate:'<path d="M2 20V6q10 2.3 20 0v14h-3v-9q-7 1.2-14 0v9zM8 12v8m8-8v8M6 4q6 1 12 0M1 21h22"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  top:'<path d="M5 5h14M12 20V9m-5 5 5-5 5 5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  book:'<path d="M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15M6 8h2m-2 4h2m8-4h2m-2 4h2"/>',
  photos:'<rect x="6" y="4" width="16" height="15" rx="2"/><path d="m6 16 4-4 3 2 4-5 5 6M3 7 2 19q0 2 2 2l12 1"/><circle cx="10" cy="8" r="1"/>',
  camera:'<path d="M4 7h4l1-3h6l1 3h4q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  point:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  sunrise:'<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M4 7l3 3m13-3-3 3M1 13l2 .5m18 0 2-.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m10 8h-2M12 22v-2M2 12h2m13-5 2-2m0 14-2-2M5 19l2-2M5 5l2 2"/>',
  moon:'<path d="M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12Z"/><path d="M18 2v6m-3-3h6"/>',
  menu:'<path d="M4 7h16M4 12h10M4 17h16"/>',
  sound:'<path d="M4 9h4l5-5v16l-5-5H4ZM17 8q3 4 0 8m3-11q5 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
  route:'<path d="M3 11 21 3l-8 18-2-8Z"/>',
  walker:'<circle cx="13" cy="4" r="2"/><path d="m7 22 4-7 4 3 1 4m-5-7 2-7-4 2-3 4m7-6 3 4h3"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  leaf:'<path d="M5 18Q0 9 11 6l9-4q1 5-1 12-3 9-14 4Zm-2 4 12-11"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  stamp:'<path d="M5 18h14M4 21h16M7 15H4v-2q0-2 3-2h3L8 6a4 4 0 1 1 8 0l-2 5h3q3 0 3 2v2Z"/>',
  letter:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7M3 19l6-8m12 8-6-8"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.7"/>',
  basket:'<circle cx="12" cy="12" r="9.3"/><path d="M12 3v18M3 12h18M6 5q9 7 0 14M18 5q-9 7 0 14"/>',
  plane:'<path d="m2 10 20-7-6 18-6-7zM10 14 22 3M10 14l-1 5 4-3"/>',
  pencil:'<path d="m4 15 13-13 5 5L9 20l-7 2zM4 15l5 5M14 5l5 5m-7 11h10"/>',
  play:'<path d="m7 4 12 8-12 8z"/>',
  pause:'<path d="M8 5v14m8-14v14"/>'
}
export function icon(name,size=20){
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(paths[name]||paths.info)+'</svg>'
}
export function iconize(el=document){
  for(const n of el.querySelectorAll('[data-i]'))n.innerHTML=icon(n.dataset.i,n.dataset.size||20)
}
