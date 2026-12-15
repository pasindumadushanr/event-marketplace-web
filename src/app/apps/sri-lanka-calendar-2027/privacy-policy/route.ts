// A static document deliberately outside the marketplace layout and analytics.
// Source: https://pasindumadushanr.github.io/sri-lanka-calendar-2027-privacy/
export const dynamic = "force-static";

export function GET() {
  return new Response(documentHtml, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src data:; base-uri 'none'; form-action 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const documentHtml = `<!doctype html>
<html lang="si">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Privacy policy for Sri Lanka Calendar 2027 — personal notes, reminders, advertising and contact information in Sinhala and English.">
  <meta name="color-scheme" content="light">
  <title>Privacy policy | Sri Lanka Calendar 2027</title>
  <link rel="canonical" href="https://nakathata.lk/apps/sri-lanka-calendar-2027/privacy-policy">
  <link rel="icon" href="data:,">
  <style>
    @font-face {
      font-family: CalendarSinhala;
      src: url("/apps/sri-lanka-calendar-2027/files/noto-sans-sinhala-sinhala-wght-normal.woff2") format("woff2");
      font-weight: 100 900;
      font-display: swap;
      unicode-range: U+0D80-0DFF,U+200C-200D;
    }
    * { box-sizing: border-box }
    html { scroll-padding-top: 1.5rem }
    body {
      margin: 0; background: white; color: #334355;
      font: 1.025rem/1.85 CalendarSinhala, "Nirmala UI", system-ui, sans-serif;
      overflow-wrap: anywhere;
    }
    main { width: min(46rem, 89%); margin: auto; padding: clamp(2rem,6vw,4.5rem) 0 2rem }
    h1,h2,h3,p { margin: 0 }
    h1,h2,h3 { color: #142e43; line-height: 1.55 }
    h1 { font-size: clamp(1.55rem,4vw,2.25rem); margin-top: .65rem }
    h2 { font-size: clamp(1.35rem,3vw,1.75rem) }
    h3 { font-size: 1.13rem; margin-bottom: .45rem }
    .eyebrow { display: flex; align-items: center; gap: .7rem; font-weight: 700; color: #006c67 }
    .eyebrow::before {
      content: "27"; font: bold 1rem/1.75 system-ui; text-align: center;
      width: 2rem; border: 2px solid; border-top-width: 7px; border-radius: 6px;
    }
    .subtitle { margin: .4rem 0 1.4rem; font-size: 1.08rem }
    a { color: #006761; text-underline-offset: .21em }
    a:focus-visible { outline: 3px solid #167770; outline-offset: 4px }
    nav { display: flex; gap: .6rem; flex-wrap: wrap }
    nav a {
      background: #eff9f7; border: 1px solid #b6dad5; padding: .5rem 1.25rem;
      border-radius: .6rem; font-weight: 600; text-decoration: none;
    }
    nav a:hover, main:has(#en:target) a[href="#en"], main:has(#si:target) a[href="#si"] {
      background: #006761; color: white;
    }
    .meta, footer { font-size: .9rem; color: #516479; margin-top: 1.3rem }
    article,footer { border-top: 1px solid #dce5ec; padding-top: 2rem; margin-top: 2rem }
    article h2 { border-left: 4px solid #00867f; padding-left: .85rem }
    section { margin-top: 1.65rem; break-inside: avoid }
    #si { line-height: 2 }
    .contact { padding: 1.4rem; margin-top: 2.5rem; border-radius: 1rem; background: #f1f8f7 }
    .contact h2 { font-size: 1.2rem; margin-bottom: .6rem }
    .contact p { margin-top: .5rem }
    footer p + p { margin-top: .5rem }
    @media print { nav { display:none } main { width:100% } }
  </style>
</head>
<body>
<main>
  <header>
    <p class="eyebrow">Sri Lanka Calendar 2027</p>
    <h1>2027 ශ්‍රී ලංකා දින දර්ශනය</h1>
    <p class="subtitle">රහස්‍යතා ප්‍රතිපත්තිය · Privacy policy</p>
    <nav aria-label="Policy languages"><a href="#si" lang="si">සිංහල</a><a href="#en" lang="en">English</a></nav>
    <p class="meta">යාවත්කාලීන කළ දිනය / Updated: <time datetime="2026-11-21">2026-11-21</time></p>
  </header>
  <article id="si" lang="si" aria-labelledby="heading-si">
  <h2 id="heading-si">රහස්‍යතා ප්‍රතිපත්තිය</h2>
  <section><h3>මෙම ප්‍රතිපත්තිය ගැන</h3><p>මෙම රහස්‍යතා ප්‍රතිපත්තිය “2027 ශ්‍රී ලංකා දින දර්ශනය” (Sri Lanka Calendar 2027) යෙදුමට අදාළ වේ. යෙදුම භාවිතයට ගිණුමක් අවශ්‍ය නොවේ. ප්‍රශ්න හෝ දත්ත පිළිබඳ ඉල්ලීම් hello@nakathata.lk වෙත යවන්න.</p></section>
<section><h3>දුරකථනයේ සුරැකෙන දත්ත</h3><p>මගේ දින සටහන්, තෝරාගත් දින, මතක් කිරීමේ වේලාවන්, භාෂාව සහ අංක ප්‍රමාණය ඔබේ උපාංගයේ සුරැකේ. මෙම සටහන් අපගේ සේවාදායකයකට හෝ දැන්වීම් ඉල්ලීම් සමඟ යවන්නේ නැත. යෙදුම GPS ස්ථානය, සම්බන්ධතා, කැමරාව හෝ මයික්‍රෆෝනය ඉල්ලන්නේ නැත. රාහු කාලය සඳහා කොළඹ ස්ථාවර ස්ථානයක් භාවිතා කරයි.</p></section>
<section><h3>මතක් කිරීම්</h3><p>ඔබ මතක් කිරීමක් හෝ පරීක්ෂණ දැනුම්දීමක් සක්‍රිය කරන විට දැනුම්දීම් අවසර ඉල්ලයි. මතක් කිරීම් දුරකථනයේ සැලසුම් කරයි; ඒ සඳහා දුරස්ථ පණිවිඩ සේවාවක් භාවිතා නොකරයි. ඔබේ දුරකථන සැකසුම් අනුව සටහන් අගුළු තිරයේ දිස්විය හැක. යෙදුමේ හෝ දුරකථනයේ සැකසුම් හරහා දැනුම්දීම් අක්‍රිය කළ හැක.</p></section>
<section><h3>දැන්වීම් සහ Google</h3><p>යෙදුම Google AdMob භාවිතා කරයි. පරීක්ෂණ අනුවාද නියැදි දැන්වීම් භාවිතා කරන අතර නිකුතු අනුවාදවල සැබෑ දැන්වීම් පෙන්විය හැක. දැන්වීම් සේවාව ක්‍රියාත්මක විට Google සහ එහි හවුල්කරුවන් IP ලිපිනයෙන් ආසන්න ස්ථානය, උපාංග හඳුනාගැනීම්, යෙදුම්/දැන්වීම් අන්තර්ක්‍රියා සහ දෝෂ හඳුනාගැනීමේ දත්ත සැකසිය හැක. ඒවා දැන්වීම් සැපයීමට, කාර්යසාධනය මැනීමට සහ වංචා වැළැක්වීමට භාවිතා වේ. දත්ත සැකසීම ඔබේ රටෙන් පිටතද සිදුවිය හැක. Google හි රඳවාගැනීමේ හා දත්ත හැසිරවීමේ ක්‍රම එහි රහස්‍යතා ප්‍රතිපත්තියේ සඳහන් වේ.</p></section>
<section><h3>ඔබේ දැන්වීම් තේරීම්</h3><p>අදාළ වන විට Google එකඟතා පණිවිඩයක් පෙන්වයි. රහස්‍යතා තේරීම් වෙනස් කිරීමට අවශ්‍ය වන විට සැකසුම් තුළ “දැන්වීම් රහස්‍යතා තේරීම්” විකල්පය දිස්වේ. Android සැකසුම් හරහා දැන්වීම් හැඳුනුම නැවත සැකසීමට හෝ මකා දැමීමටද හැක. එකඟතාව නොදීමෙන් සියලු දත්ත සැකසීම් අවසන් වන බව අදහස් නොවේ; පවතින තේරීම් අනුව සීමිත දැන්වීම් පෙන්විය හැක.</p></section>
<section><h3>දත්ත තබාගැනීම සහ ඉවත් කිරීම</h3><p>සටහන් ඔබ ඉවත් කරන තෙක් හෝ යෙදුමේ දේශීය දත්ත මකා දමන තෙක් උපාංගයේ පවතී. මගේ දින තුළ සටහන් වෙනස් කිරීමට හා ඉවත් කිරීමට හැක. දුරකථනයේ යෙදුම් සැකසුම් හරහා දේශීය දත්ත මකා දැමිය හැක. ඔබේ මෙහෙයුම් පද්ධතියේ උපස්ථ සැකසුම් අනුව දත්ත පිටපත් තබාගැනීමට හෝ නැවත ලබාදීමට හැක; ඒවා එම සැකසුම් හරහා කළමනාකරණය කරන්න. අප සතුව ඔබේ දේශීය සටහන්වල සේවාදායක පිටපතක් නොමැත.</p></section>
<section><h3>දත්ත ආරක්ෂාව</h3><p>දේශීය සටහන් සඳහා මෙහෙයුම් පද්ධතියේ යෙදුම් ගබඩාව භාවිතා කරයි. ඔබේ දුරකථනය සහ උපස්ථ වෙත ප්‍රවේශය පාලනය කරන්න. Google පවසන පරිදි එහි Mobile Ads සේවාව රැස්කරන දත්ත යැවීමේදී TLS මඟින් සංකේතනය කරයි. කිසිදු ගබඩා කිරීමේ හෝ දත්ත යැවීමේ ක්‍රමයක සම්පූර්ණ ආරක්ෂාව සහතික කළ නොහැක.</p></section>
<section><h3>අප හා සම්බන්ධ වීම සහ සබැඳි</h3><p>ඔබ අපට ඊමේල් කළහොත්, ඔබේ ඊමේල් ලිපිනය සහ පණිවිඩය පිළිතුරු දීමට භාවිතා කරයි. එම ලිපි හුවමාරුව පිළිබඳ ප්‍රවේශ හෝ මකාදැමීමේ ඉල්ලීම් hello@nakathata.lk වෙත යවන්න. ඔබ බාහිර මූලාශ්‍ර සබැඳියක් විවෘත කළ විට එම වෙබ් අඩවියේ ප්‍රතිපත්ති අදාළ වේ. යෙදුමේ දත්ත භාවිතය වෙනස් වුවහොත් මෙම ප්‍රතිපත්තිය සහ ඉහත යාවත්කාලීන දිනය වෙනස් කරනු ඇත.</p></section>
</article>
  <article id="en" lang="en" aria-labelledby="heading-en">
  <h2 id="heading-en">Privacy policy</h2>
  <section><h3>About this policy</h3><p>This privacy policy covers “2027 ශ්‍රී ලංකා දින දර්ශනය” (Sri Lanka Calendar 2027). You do not need an account to use the app. Contact hello@nakathata.lk with privacy questions or data requests.</p></section>
<section><h3>Information saved on your phone</h3><p>My Days notes, their dates and reminder times, language and date-size preferences are saved on your device. We do not upload these notes to a developer server or include them in ad requests. The app does not request GPS location, contacts, camera or microphone access. Rahu calculations use a fixed Colombo location.</p></section>
<section><h3>Reminders</h3><p>Notification permission is requested when you enable a reminder or test notification. Reminders are scheduled on your device without a remote messaging service. Note text may appear on your lock screen depending on your phone settings. You can disable reminders in the app or notifications in your phone settings.</p></section>
<section><h3>Advertising and Google</h3><p>The app uses Google AdMob. Test versions use sample ads; release versions may display live ads. When the advertising service operates, Google and its partners may process IP-derived approximate location, device identifiers, app/ad interactions and diagnostic data to deliver and measure ads and prevent fraud. Processing may occur outside your country. Google describes its retention and data handling in its privacy policy.</p></section>
<section><h3>Your advertising choices</h3><p>Google presents a consent message where applicable. When a privacy-options entry is required, “Ad privacy choices” appears in Settings. Android settings also let you reset or delete your advertising ID. Declining consent does not necessarily stop all processing; limited ads may be available depending on your choices.</p></section>
<section><h3>Retention and deletion</h3><p>Notes remain on your device until you delete them or clear the app’s local data. Edit or delete notes in My Days; clear local app data through your phone’s app settings. Your operating system may back up or restore app data depending on its settings; manage those copies through your device/backup provider. We do not hold a server copy of your local notes.</p></section>
<section><h3>Data security</h3><p>Local notes use the operating system’s app storage. Control access to your phone and backups. Google states that data collected by its Mobile Ads SDK is encrypted in transit using TLS. No storage or transmission method can guarantee complete security.</p></section>
<section><h3>Contact and external links</h3><p>If you email us, your email address and message are used to respond to your request. Send access or deletion requests about that correspondence to hello@nakathata.lk. External source websites apply their own policies when you open their links. We will update this policy and its date above when the app’s data practices change.</p></section>
</article>
  <aside lang="en" class="contact" aria-label="Contact and related policies">
    <h2><span lang="si">සම්බන්ධ වන්න</span> · Contact</h2>
    <p><a href="mailto:hello@nakathata.lk">hello@nakathata.lk</a></p>
    <p><a href="https://policies.google.com/privacy">Google Privacy Policy</a></p>
    <p><a href="https://policies.google.com/technologies/ads">How Google uses advertising data</a></p>
  </aside>
  <footer lang="en"><p>Privacy information for the Sri Lanka Calendar 2027 app.</p><p><a href="https://pasindumadushanr.github.io/sri-lanka-calendar-2027-privacy/">Original policy</a> · Hosting: GitHub Pages · <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a></p></footer>
</main>
</body>
</html>`;
