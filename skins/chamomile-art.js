// В WebKit вложенные <use> и фильтры работают внутри документа.
document.body.insertAdjacentHTML('beforeend', `
<svg aria-hidden="true" width="0" height="0" style="position:absolute" xmlns="http://www.w3.org/2000/svg">
<defs>
<symbol id="chamomile-i-chart" viewBox="0 0 24 24"><path d="M4 20V11M12 20V4M20 20v-6" stroke-width="3"/></symbol>
<symbol id="chamomile-i-menu" viewBox="0 0 24 24"><path d="M3 5.5h18M3 12h18M3 18.5h18"/></symbol>
<symbol id="chamomile-i-user" viewBox="0 0 24 24"><circle cx="12" cy="7.1" r="4.3"/><path d="M4 21c0-4.5 3.1-7 8-7s8 2.5 8 7"/></symbol>
<symbol id="chamomile-i-back" viewBox="0 0 24 24"><path d="m14.5 4-8 8 8 8"/></symbol>
<symbol id="chamomile-i-down" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></symbol>
<symbol id="chamomile-i-next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
<symbol id="chamomile-i-sleep" viewBox="0 0 32 32">
  <path fill="currentColor" fill-opacity=".08" d="M12.7 3.8C5.9 6 2.3 13.2 4.6 19.8a12.6 12.6 0 0 0 22.8 2.4c-5.1 1.3-10.3-.6-13.5-5.1-2.7-3.8-3.3-8.9-1.2-13.3Z"/>
  <path stroke-width="1.4" fill="currentColor" fill-opacity=".22" d="m24.7 3 .9 2.9 2.7.8-2.7.9-.9 2.9-.8-2.9-2.8-.9 2.8-.8Zm-5.5 8.1.5 1.8 1.9.6-1.9.5-.5 1.9-.6-1.9-1.8-.5 1.8-.6Z"/>
</symbol>
<symbol id="chamomile-i-feed" viewBox="0 0 32 32">
 <g transform="rotate(32 16 16)">
 <path fill="currentColor" fill-opacity=".08" d="M10.2 12.4c.1 1.9-1.2 2-1.2 4.7v8.3c0 2.5 1.3 3.6 3.6 3.6h6.8c2.3 0 3.6-1.1 3.6-3.6v-8.3c0-2.7-1.3-2.8-1.2-4.7Z"/>
 <rect x="8.5" y="8.8" width="15" height="3.8" rx="1.7"/>
 <path d="M10.8 8.6c0-2.9 3.2-2.4 3.2-4.1V3.4a2 2 0 1 1 4 0v1.1c0 1.7 3.2 1.2 3.2 4.1M9.3 16.8h4.1m-4.1 3.6h2.8M9.3 24h4.1"/>
 </g>
</symbol>
<symbol id="chamomile-i-walk" viewBox="0 0 32 32">
 <path fill="currentColor" fill-opacity=".14" d="M7.8 23.4C1.4 11.3 13.4 6.6 26.5 3.6 28.9 19.1 18 28.4 7.8 23.4Z"/>
 <path d="M4.9 28.4C8.2 19.3 15.7 15 22 9.9"/>
</symbol>
<symbol id="chamomile-i-food" viewBox="0 0 32 32">
 <path d="M3 15h26c-1 6.8-5.9 11.2-13 11.2S4 21.8 3 15Z" fill="currentColor" fill-opacity=".08"/>
 <path d="M11 26.2 10 28h12l-1-1.8m1.8-11.4 5-9.8a1.7 1.7 0 0 0-3-1.5L19 14.7M8.7 10.9c2.6-2.1-2.2-3.1.6-6m5.4 6c2.6-2.1-2.2-3.1.6-6"/>
</symbol>
<symbol id="chamomile-i-sun" viewBox="0 0 32 32"><path d="M3 22h26M7 26h18M9 22a7 7 0 1 1 14 0M16 5v4M5.2 9.4 8 12.2m18.8-2.8L24 12.2M2 16.6l3.4.8m24.6-.8-3.4.8"/></symbol>
<symbol id="chamomile-i-cloud" viewBox="0 0 32 32">
 <path d="M8.4 24a5.7 5.7 0 1 1 1-11.3 7.7 7.7 0 0 1 15.1 1.1 5.1 5.1 0 1 1-.9 10.2H8.4Z"/>
</symbol>
<symbol id="chamomile-i-bad" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11.2"/><path stroke-width="2.4" d="M10 11.5h.1m7.9 0h.1"/><path d="M9.7 19.2c2-3.3 6.6-3.3 8.6 0"/></symbol>
<symbol id="chamomile-i-ok" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11.2"/><path stroke-width="2.4" d="M10 11.5h.1m7.9 0h.1"/><path d="M10.3 17.8h7.4"/></symbol>
<symbol id="chamomile-i-good" viewBox="0 0 28 28"><circle fill="currentColor" fill-opacity=".06" cx="14" cy="14" r="11.2"/><path stroke-width="2.4" d="M10 11.5h.1m7.9 0h.1"/><path d="M9.7 16.5c2 3.7 6.6 3.7 8.6 0"/></symbol>
<symbol id="chamomile-i-note" viewBox="0 0 24 24"><path d="M11 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-5M8.4 15.8l.7-3.6 9.4-9.4a2.1 2.1 0 0 1 3 3L12 15.1Z"/></symbol>
<symbol id="chamomile-i-home" viewBox="0 0 24 24"><path fill="currentColor" fill-opacity=".22" d="m2.1 11.1 9-8a1.4 1.4 0 0 1 1.8 0l9 8H20v8.4a1.6 1.6 0 0 1-1.6 1.6H15v-7H9v7H5.6A1.6 1.6 0 0 1 4 19.5v-8.4Z"/></symbol>
<symbol id="chamomile-i-time" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4"/><path d="M12 6.7v5.6l3.6 2.2"/></symbol>
<symbol id="chamomile-i-history" viewBox="0 0 24 24"><path d="M3.2 9.6A9.2 9.2 0 1 1 4 16M2.8 4.7v5.2H8M12 7v5.3l3.7 2.2"/></symbol>
<symbol id="chamomile-i-settings" viewBox="0 0 24 24"><path d="m10 2-.6 2.4-2.1 1.2L5 4.9 3 8.4 4.7 10v3.7L3 15.5 5 19l2.3-.7 2.1 1.2.6 2.5h4l.6-2.5 2.1-1.2 2.3.7 2-3.5-1.7-1.8V10L21 8.4 19 4.9l-2.3.7-2.1-1.2L14 2Z"/><circle cx="12" cy="12" r="3.4"/></symbol>
<symbol id="chamomile-i-plus" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></symbol>
<symbol id="chamomile-i-close" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
<!-- У каждой веточки отдельные листья, свет и тень. -->
<linearGradient id="chamomile-sage" x1="0" x2="1" y1="0" y2=".65"><stop stop-color="#abc998"/><stop offset=".4" stop-color="#83af72"/><stop offset=".85" stop-color="#68955e"/><stop offset="1" stop-color="#60845a"/></linearGradient>
<linearGradient id="chamomile-vein" x1="0" x2="1" y1="1" y2=".7"><stop stop-color="#90ac73"/><stop offset=".56" stop-color="#598e50"/><stop offset="1" stop-color="#a8c497"/></linearGradient>
<linearGradient id="chamomile-stem" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#4e7f4e"/><stop offset="1" stop-color="#9abc83"/></linearGradient>
<filter id="chamomile-paper" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%">
 <feTurbulence type="fractalNoise" baseFrequency=".51" numOctaves="4" seed="21" result="noise"/>
 <feColorMatrix in="noise" type="saturate" values="0" result="gray"/>
 <feComposite in="gray" in2="SourceGraphic" operator="in" result="mask"/>
 <feComponentTransfer in="mask" result="grain"><feFuncA type="linear" slope=".075"/></feComponentTransfer>
 <feBlend in="SourceGraphic" in2="grain" mode="soft-light"/>
</filter>
<g id="chamomile-leaf">
 <path d="M0 0C-7-6-13-24-1-42 11-30 10-12 0 0Z" fill="url(#chamomile-sage)"/>
 <path d="M0 0Q-4-19-1-42C10-28 9-12 0 0" fill="url(#chamomile-vein)" opacity=".64"/>
 <path d="M0 1Q-3-16-1-41" stroke="#57844a" fill="none" opacity=".5" stroke-width=".75"/>
</g>
<g id="chamomile-twig">
 <path d="M11 111Q46 71 46 33M24 93 16 74M35 70l-5-14m9 4 10-4M29 86l13-6" stroke="url(#chamomile-stem)" stroke-width="1.65" stroke-linecap="round" fill="none"/>
 <use href="#chamomile-leaf" transform="translate(46 38) rotate(10) scale(.83 .85)"/>
 <use href="#chamomile-leaf" transform="translate(43 50) rotate(-36) scale(.75 .86)" opacity=".9"/>
 <use href="#chamomile-leaf" transform="translate(43 59) rotate(52) scale(.69 .9)" opacity=".93"/>
 <use href="#chamomile-leaf" transform="translate(35 69) rotate(-34) scale(.78 .85)" opacity=".81"/>
 <use href="#chamomile-leaf" transform="translate(34 78) rotate(61) scale(.84 1)" opacity=".86"/>
 <use href="#chamomile-leaf" transform="translate(23 92) rotate(-36) scale(.69 .81)" opacity=".93"/>
 <use href="#chamomile-leaf" transform="translate(26 88) rotate(73) scale(.65 .94)" opacity=".98"/>
</g>
<symbol id="chamomile-branch" viewBox="0 0 80 114"><use href="#chamomile-twig" filter="url(#chamomile-paper)"/></symbol>
<filter id="chamomile-b1" x="-80%" y="-200%" width="260%" height="500%"><feGaussianBlur stdDeviation="1.3"/></filter>
<filter id="chamomile-b2" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="3.3"/></filter>
<symbol id="chamomile-i-check" viewBox="0 0 24 24"><path d="m4 12.5 5.2 5.2L20 6.8"/></symbol>
<symbol id="chamomile-i-edit" viewBox="0 0 24 24"><path d="M3.5 20.5 5 15.3l12.1-12a2.55 2.55 0 0 1 3.6 3.6L8.6 19Z M15 5.6l3.5 3.5"/></symbol>
<linearGradient id="chamomile-glass" x1="0" x2="1" y1="0" y2="0">
 <stop stop-color="#adc6d7"/><stop offset=".05" stop-color="#d3e4ed"/><stop offset=".18" stop-color="#fff"/><stop offset=".45" stop-color="#f3f9fd"/><stop offset=".82" stop-color="#cfdfeb"/><stop offset=".95" stop-color="#b3c6d8"/><stop offset="1" stop-color="#dde6e9"/>
</linearGradient>
<linearGradient id="chamomile-milk" x1="0" x2="1" y1="0" y2=".08">
 <stop stop-color="#eddfc4"/><stop offset=".16" stop-color="#fffdf4"/><stop offset=".37" stop-color="#fff9e5"/><stop offset=".78" stop-color="#f7eacb"/><stop offset=".98" stop-color="#e4d6b7"/>
</linearGradient>
<linearGradient id="chamomile-collar">
 <stop stop-color="#7fa8c8"/><stop offset=".19" stop-color="#c6e3f4"/><stop offset=".39" stop-color="#aed5ee"/><stop offset=".77" stop-color="#8ebadf"/><stop offset=".96" stop-color="#739ec8"/><stop offset="1" stop-color="#9dc5e3"/>
</linearGradient>
<linearGradient id="chamomile-amber">
 <stop stop-color="#ebbd93"/><stop offset=".3" stop-color="#ffecd3"/><stop offset=".55" stop-color="#ffdbb3"/><stop offset=".92" stop-color="#e5b188"/><stop offset="1" stop-color="#feeddf"/>
</linearGradient>
<linearGradient id="chamomile-glaze" x1="0" x2="0" y1="0" y2="1">
 <stop stop-color="#fbfdfe" stop-opacity="0"/><stop offset=".78" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#9da5a7" stop-opacity=".3"/>
</linearGradient>
<pattern id="chamomile-ribs" width="2.75" height="10" patternUnits="userSpaceOnUse"><path d="M1 0v10" stroke="#528abb" opacity=".15" stroke-width=".8"/><path d="M2 0v10" stroke="#fff" opacity=".35" stroke-width=".85"/></pattern>
<path id="chamomile-jar" d="M53 39 Q43 46 44 56 L44 99 Q44 111 56 112 Q73 114 89 112 Q101 111 101 99 L101 56 Q102 46 92 39Z"/>
<radialGradient id="chamomile-petal" r=".7"><stop stop-color="white"/><stop offset=".85" stop-color="#fffef6"/><stop offset="1" stop-color="#e0dfc8"/></radialGradient>
<radialGradient id="chamomile-pollen" cx=".38" cy=".32" r=".75"><stop stop-color="#ffe6a4"/><stop offset=".65" stop-color="#ecb853"/><stop offset="1" stop-color="#c38b32"/></radialGradient>
<g id="chamomile-petals" fill="url(#chamomile-petal)" stroke="#e0dfcd" stroke-width=".32">
 <ellipse cy="-6.3" ry="6" rx="3"/><ellipse cy="6.3" ry="6" rx="3"/>
 <ellipse cx="-6.3" rx="6" ry="3"/><ellipse cx="6.3" rx="6" ry="3"/>
</g>
<g id="chamomile-daisy"><use href="#chamomile-petals"/><use href="#chamomile-petals" transform="rotate(45)"/><circle r="4.4" fill="url(#chamomile-pollen)"/></g>
<symbol id="chamomile-bottle" viewBox="0 0 180 124">
 <ellipse cx="88" cy="111" rx="70" ry="4" fill="#849a9d" opacity=".17" filter="url(#chamomile-b2)"/>
 <ellipse cx="79" cy="112" rx="39" ry="1.7" fill="#657f88" opacity=".26" filter="url(#chamomile-b1)"/>
 <g filter="url(#chamomile-paper)">
  <use href="#chamomile-twig" transform="translate(92 13) rotate(8 10 110) scale(.87 .83)" opacity=".94"/>
  <path d="M97 109Q120 101 133 80M104 105Q114 88 119 74" fill="none" stroke="#94b97e" stroke-width="1.35"/>
  <use href="#chamomile-leaf" transform="translate(116 99) rotate(68) scale(.47 .77)"/>
  <use href="#chamomile-daisy" transform="translate(135 84) rotate(12) scale(.94)"/>
  <use href="#chamomile-daisy" transform="translate(115 78) rotate(-12) scale(.78)"/>
  <g transform="rotate(-9 75 105)">
   <use href="#chamomile-jar" fill="url(#chamomile-glass)" stroke="#b7cdda" stroke-width=".8"/>
   <path d="M47 57Q73 60 98 65V99Q98 109 89 109Q72 111 55 109Q47 108 47 99Z" fill="url(#chamomile-milk)"/>
   <ellipse cx="72.5" cy="61" rx="25.6" ry="2.6" transform="rotate(9 72.5 61)" fill="#fffcee"/>
   <use href="#chamomile-jar" fill="url(#chamomile-glaze)"/>
   <path d="M59 44Q50 48 50 56V98Q50 104 54 105" stroke="white" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85" filter="url(#chamomile-b1)"/>
   <path d="M98 54v44" stroke="white" stroke-opacity=".52" stroke-width="1.3" stroke-linecap="round"/>
   <path d="M57 57h6m-6 7h3m-3 7h6m-6 7h3m-3 7h6m-6 7h3m-3 7h6" stroke="#709cc0" stroke-width="1.8" stroke-opacity=".9" stroke-linecap="round" fill="none"/>
   <path d="M80 90C77 87 69 82 69 76Q69 70 75 70Q78 70 80 73Q82 70 85 70Q91 70 91 76C91 82 83 87 80 90Z" fill="url(#chamomile-collar)"/>
   <path d="M55 29C55 20 66 25 66 13V10C66 1 79 1 79 10V13C79 25 90 20 90 29Z" stroke="#d8ac84" stroke-width=".7" fill="url(#chamomile-amber)"/>
   <path d="M70 8Q69 9 69 12" stroke="#fff" stroke-width="2.8" opacity=".8" stroke-linecap="round"/>
   <path d="M51 39Q73 42 95 39L96 45Q73 48 49 45Z" fill="#8baabe" opacity=".48" filter="url(#chamomile-b1)"/>
   <rect x="47" y="27" width="51" height="16" rx="5" fill="url(#chamomile-collar)" stroke="#90b7d6" stroke-width=".6"/>
   <rect x="48" y="30" width="49" height="9" rx="2" fill="url(#chamomile-ribs)"/>
   <path d="M51 28.7H94" stroke="#fff" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>
   <path d="M49 41Q72 43 96 41" stroke="#6b9cc6" stroke-width="1.5" opacity=".45" fill="none"/>
  </g>
  <g transform="translate(107 106)">
    <use href="#chamomile-leaf" transform="rotate(-51) scale(.4 .51)"/>
    <use href="#chamomile-leaf" transform="rotate(78) scale(.45 .65)"/>
    <use href="#chamomile-leaf" transform="rotate(45) scale(.33 .51)"/>
    <use href="#chamomile-daisy" transform="translate(-4 -3) rotate(-8) scale(.86)"/>
  </g>
 </g>
</symbol>
<linearGradient id="chamomile-bowl" x1=".05" x2="1" y1=".35" y2=".6">
 <stop stop-color="#f1be88"/><stop offset=".17" stop-color="#ffdebc"/><stop offset=".45" stop-color="#ffd0a2"/><stop offset=".85" stop-color="#e79b63"/><stop offset="1" stop-color="#d38651"/>
</linearGradient>
<linearGradient id="chamomile-wood" x1="0" x2=".88" y1=".8" y2=".3"><stop stop-color="#a16c43"/><stop offset=".5" stop-color="#deac76"/><stop offset="1" stop-color="#c18d59"/></linearGradient>
<radialGradient id="chamomile-berry" cx=".3" cy=".2" r=".85"><stop stop-color="#a3adc7"/><stop offset=".55" stop-color="#7583a9"/><stop offset="1" stop-color="#54567b"/></radialGradient>
<g id="chamomile-bilberry"><circle r="8.4" fill="url(#chamomile-berry)"/><path fill="#485172" d="m-4-5 2 1 2-2 .5 2 2 1-2 1-1 2-1-2-3-.5 2-1Z"/></g>
<symbol id="chamomile-porridge" viewBox="0 0 153 112">
 <ellipse cx="80" cy="100" rx="62" ry="3" fill="#9c825c" opacity=".29" filter="url(#chamomile-b2)"/>
 <g filter="url(#chamomile-paper)">
 <use href="#chamomile-twig" transform="translate(104 38) scale(.56 .51)"/>
 <ellipse cx="66" cy="55" rx="54" ry="12.5" fill="#ffe2c0"/>
 <ellipse cx="66" cy="55" rx="49.5" ry="9" fill="#bd8450"/>
 <path d="M77 60 110 10Q115 3 120 7T120 16L85 63Z" fill="url(#chamomile-wood)"/>
 <path d="M85 52 114 11" stroke="#f7c894" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
 <path d="M17 57C24 47 35 47 40 46Q50 39 62 42C76 36 84 51 97 48Q110 49 115 56L105 69 29 70Z" fill="url(#chamomile-milk)"/>
 <use href="#chamomile-bilberry" transform="translate(57 43) scale(.83)"/>
 <use href="#chamomile-bilberry" transform="translate(72 46) rotate(30) scale(.8)"/>
 <use href="#chamomile-bilberry" transform="translate(49 51) rotate(-8) scale(.76)"/>
 <path d="M42 95Q66 98 90 95L89 100Q66 103 43 100Z" fill="#db9160"/>
 <path d="M12 55C14 103 113 127 120 55Q67 74 12 55Z" fill="url(#chamomile-bowl)"/>
 <path d="M13 55Q68 74 119 55" fill="none" stroke="#ffe2bd" stroke-width="3" stroke-linecap="round"/>
 <path d="M23 66Q28 77 40 82" stroke="#fff" opacity=".42" fill="none" stroke-linecap="round" stroke-width="3.6" filter="url(#chamomile-b1)"/>
 <use href="#chamomile-leaf" transform="translate(116 96) rotate(23) scale(.44 .58)"/>
 <use href="#chamomile-leaf" transform="translate(116 96) rotate(65) scale(.51 .74)"/>
 <use href="#chamomile-bilberry" transform="translate(115 92) rotate(45) scale(1.1)"/>
 <use href="#chamomile-bilberry" transform="translate(100 96) rotate(-34) scale(.9)"/>
 </g>
</symbol>
<linearGradient id="chamomile-moon" x1=".2" x2=".9" y1="0" y2="1">
  <stop stop-color="#c4addd"/><stop offset=".38" stop-color="#ddcfeb"/><stop offset=".65" stop-color="#bcacd6"/><stop offset="1" stop-color="#9b8bbf"/>
</linearGradient>
<linearGradient id="chamomile-cloud" x1=".45" x2=".5" y1="0" y2="1"><stop stop-color="#fcfcff"/><stop offset=".36" stop-color="#f5f4fa"/><stop offset=".87" stop-color="#e9e8f1"/><stop offset="1" stop-color="#e1dfeb"/></linearGradient>
<path id="chamomile-star" d="M0-7Q1-1 6 0 1 1 0 7-1 1-6 0-1-1 0-7" fill="#d3ad65"/>
<symbol id="chamomile-dream" viewBox="0 0 180 124">
 <ellipse cx="94" cy="100" rx="69" ry="3.9" fill="#c2b8d7" opacity=".28" filter="url(#chamomile-b2)"/>
 <use href="#chamomile-twig" transform="translate(114 18) rotate(4 10 110) scale(.66 .72)" filter="url(#chamomile-paper)" opacity=".87"/>
 <use href="#chamomile-star" transform="translate(93 20) scale(.93)"/>
 <use href="#chamomile-star" transform="translate(109 39) scale(.62)"/>
 <use href="#chamomile-star" transform="translate(32 45) scale(.7)"/>
 <use href="#chamomile-star" transform="translate(116 13) scale(.32)"/>
 <circle cx="26" cy="64" r="1.7" fill="#bba4d5"/><circle cx="81" cy="35" r="2.2" fill="#e2cc98"/>
 <g filter="url(#chamomile-paper)">
  <path d="M68 11C60 33 78 53 104 46 98 72 71 78 54 64 35 48 43 18 68 11" fill="url(#chamomile-moon)"/>
  <path d="M65 15C46 26 47 52 64 65 44 58 41 28 65 15" fill="white" opacity=".28" filter="url(#chamomile-b1)"/>
  <path d="M20 92Q15 80 26 76C27 63 49 59 55 73Q69 72 68 89Z" fill="#ebe9f2"/>
  <path d="M21 95c-9-8 3-21 14-15 3-18 22-22 33-9 10-24 41-24 48-3 18-3 27 9 24 22 10 0 11 8 4 9-16 3-103 2-122-1Z" fill="url(#chamomile-cloud)" stroke="#e5e2ed" stroke-width=".65"/>
  <path d="M57 96C56 80 71 72 83 80c8-11 28-8 29 5 13-3 20 10 15 13Z" fill="url(#chamomile-cloud)" opacity=".81"/>
 </g>
</symbol>

<symbol id="chamomile-i-stool" viewBox="0 0 32 32">
 <path d="M4 7h24v8c0 7-4 12-12 12S4 22 4 15Z" fill="currentColor" fill-opacity=".08"/>
 <path d="M4 15c5 0 9 6 9 11m15-11c-5 0-9 6-9 11M4 11h6m12 0h6"/>
</symbol>
<symbol id="chamomile-i-reaction" viewBox="0 0 32 32">
 <path d="M18 3 6 18h9l-1 11 12-16h-9Z" fill="currentColor" fill-opacity=".11"/>
</symbol>
<symbol id="chamomile-i-meds" viewBox="0 0 32 32">
 <path d="M6 16 16 6a7 7 0 0 1 10 10L16 26A7 7 0 0 1 6 16Z" fill="currentColor" fill-opacity=".08"/>
 <path d="m11 11 10 10M18 9l1-1a4 4 0 0 1 5 0"/>
</symbol>
<symbol id="chamomile-i-symptom" viewBox="0 0 32 32">
 <path d="M4 16H2m3-4C5 4 12 3 16 9c6-8 15-3 12 6-2 5-8 10-12 13-3-2-6-5-8-8"/>
 <path d="M4 16h6l3-5 4 10 3-5h4"/>
</symbol>
</defs>
</svg>
`);
