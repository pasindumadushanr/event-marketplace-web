// A static document deliberately outside the marketplace layout and analytics.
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
  <meta name="description" content="Terms of Service for Sri Lanka Calendar 2027 on Android — holidays, reminders, advertising and consumer rights in Sinhala and English.">
  <meta name="color-scheme" content="light">
  <title>Terms of Service | Sri Lanka Calendar 2027</title>
  <link rel="canonical" href="https://nakathata.lk/apps/sri-lanka-calendar-2027/terms-of-service">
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
    <p class="subtitle">සේවා කොන්දේසි · <span lang="en">Terms of Service</span></p>
    <nav aria-label="Languages"><a href="#si" lang="si">සිංහල</a><a href="#en" lang="en">English</a></nav>
    <p class="meta">බලපැවැත්වෙන දිනය / <span lang="en">Effective date:</span> <time datetime="2026-12-15">2026-12-15</time></p>
  </header>
  <article id="si" lang="si" aria-labelledby="heading-si">
    <h2 id="heading-si">සේවා කොන්දේසි</h2>
    <section>
      <h3>1. කොන්දේසි පිළිගැනීම</h3>
      <p>මෙම සේවා කොන්දේසි Sri Lanka Calendar 2027 ඇන්ඩ්‍රොයිඩ් යෙදුමට අදාළ වේ. “අප” යන්නෙන් අදහස් වන්නේ යෙදුම ස්වාධීනව සංවර්ධනය කළ පාර්ශ්වයයි. යෙදුම භාවිත කිරීමෙන් ඔබ මෙම කොන්දේසිවලට එකඟ වේ. ඔබ එකඟ නොවන්නේ නම් යෙදුම භාවිත නොකරන්න.</p>
    </section>
    <section>
      <h3>2. සේවා විස්තරය</h3>
      <p>Sri Lanka Calendar 2027 යනු වෙළෙඳ දැන්වීම් මගින් පවත්වාගෙන යන නොමිලේ භාවිත කළ හැකි දින දර්ශනයකි. ශ්‍රී ලංකාවේ රජයේ, බැංකු, වෙළෙඳ හා පෝය නිවාඩු දින සහ සාම්ප්‍රදායික දින දර්ශන තොරතුරු මෙහි දැක්වේ. ඔබට පෞද්ගලික සටහන් සුරැකීමට සහ මතක් කිරීම් සැකසීමට හැකිය. ලියාපදිංචි වීම හෝ ගිණුමකට පිවිසීම අවශ්‍ය නැත. <strong>මෙය ස්වාධීනව සංවර්ධනය කළ යෙදුමකි. එය ශ්‍රී ලංකා රජයට හෝ කිසිදු රාජ්‍ය ආයතනයකට අනුබද්ධ නොවන අතර ඒවායේ අනුමැතිය හෝ නිර්දේශය ලබා නැත.</strong></p>
    </section>
    <section>
      <h3>3. අවසර ලත් භාවිතය</h3>
      <p>නීත්‍යනුකූල පෞද්ගලික සැලසුම් සඳහා යෙදුම ස්ථාපනය කර භාවිත කිරීමට අපි ඔබට සීමිත, තනි අයිතියක් නොදෙන, වෙනත් අයකුට පැවරිය නොහැකි බලපත්‍රයක් ලබා දෙමු. යෙදුමේ ක්‍රියාකාරිත්වයට බාධා කිරීම, දැන්වීම් ක්‍රියාකාරකම් කෘත්‍රිමව වෙනස් කිරීම හෝ යෙදුම රජයේ නිල සේවාවක් ලෙස හඳුන්වා දීම නොකරන්න. නීතියෙන් ඉඩ දී ඇති විට හැර, අවසරයකින් තොරව යෙදුමේ පිටපත් විකිණීම හෝ නැවත බෙදාහැරීම තහනම් වේ.</p>
    </section>
    <section>
      <h3>4. නිවාඩු දින තොරතුරු සහ නිරවද්‍යතාව පිළිබඳ සීමාවන්</h3>
      <p>දිනයන් නිවැරදිව දැක්වීමට අප උත්සාහ කළත් දෝෂ තිබිය හැකි අතර පසුව සිදු කළ වෙනස්කම් ඇතුළත් නොවිය හැකිය. රජයේ නිවාඩු දිනයක සියලු බැංකු හෝ සේවා ස්ථාන වසා තබන බව එයින් අදහස් නොවේ. ගමන්, නිවාඩු, ගෙවීම් හෝ අවසන් දින සැලසුම් කිරීමට පෙර නවතම නිල ගැසට් පත්‍රය හෝ රජයේ නිවේදන පරීක්ෂා කර අදාළ බැංකුවෙන්, සේවායෝජකයාගෙන් හෝ ආයතනයෙන් විවෘත වේලාවන් තහවුරු කරගන්න.</p>
    </section>
    <section>
      <h3>5. සාම්ප්‍රදායික හා ජ්‍යෝතිෂ තොරතුරු පිළිබඳ සීමාවන්</h3>
      <p>සාම්ප්‍රදායික දිනයන් සහ රාහු කාලය ඇතුළු ජ්‍යෝතිෂ වේලාවන් සපයන්නේ සංස්කෘතික තොරතුරු ලෙස පමණි. යෙදුම රාහු කාලය ගණනය කිරීමට කොළඹ ස්ථාවර ස්ථානය ලෙස භාවිත කරයි. ස්ථානය, සම්ප්‍රදාය සහ ගණනය කිරීමේ ක්‍රමය අනුව ප්‍රතිඵල වෙනස් විය හැකිය. මේ තොරතුරු වෘත්තීය උපදෙස් හෝ කිසියම් ප්‍රතිඵලයක් පිළිබඳ සහතිකයක් නොවේ.</p>
    </section>
    <section>
      <h3>6. පෞද්ගලික සටහන්, මතක් කිරීම් සහ උපාංගයේ දත්ත ගබඩා කිරීම</h3>
      <p>ඔබේ සටහන් සහ මතක් කිරීම් ඔබේ උපාංගයේම සුරැකේ. අපි ඔබේ සටහන්වල පිටපතක් අපගේ සේවාදායකයක තබා නොගනිමු. යෙදුමේ දත්ත මකා දැමීමෙන්, යෙදුම ඉවත් කිරීමෙන් හෝ උපාංගය නැති වීමෙන් දත්ත අහිමි විය හැකිය. ඔබේ සැකසුම් අනුව ඇන්ඩ්‍රොයිඩ් පද්ධතිය දත්තවල උපස්ථ පිටපත් සෑදීමට හෝ ඒවා යළි පිහිටුවීමට ඉඩ ඇත. වැදගත් තොරතුරුවල වෙනම පිටපතක් තබාගන්න. දැනුම්දීම් සඳහා අවසර, බැටරි සැකසුම් සහ උපාංගයේ වේලාව වෙනස් කිරීම මතක් කිරීම් ලැබීමට බලපෑ හැකිය. ඉතා වැදගත් අවස්ථා සඳහා අමතර මතක් කිරීමක් වෙනත් ක්‍රමයකින් සකසාගන්න.</p>
    </section>
    <section>
      <h3>7. තෙවන පාර්ශ්ව දැන්වීම් (Google AdMob)</h3>
      <p>යෙදුම නොමිලේ ලබා දීමට Google AdMob දැන්වීම් උපකාරී වේ. දැන්වීම් පෙන්වීමට, ඒවායේ කාර්යසාධනය මැනීමට සහ වංචා වැළැක්වීමට Google සහ එහි හවුල්කරුවන් උපාංග හඳුනාගැනීමේ අංක, IP ලිපින, දැන්වීම් සමඟ ඔබ කරන අන්තර්ක්‍රියා සහ දෝෂ හඳුනාගැනීමේ දත්ත සැකසිය හැකිය. අදාළ විකල්පය තිබේ නම් සැකසුම්වල “Ad privacy choices” යටතේ ඔබේ කැමැත්ත වෙනස් කළ හැකිය. අපි දැන්වීම්වල සඳහන් භාණ්ඩ හෝ සේවා නිර්දේශ නොකරමු. දැන්වීම්කරුවන්ගේ වෙබ් අඩවි වෙත පිවිසෙන විට හෝ ඔවුන්ගේ සේවා භාවිත කරන විට ඔවුන්ගේ කොන්දේසි සහ රහස්‍යතා ප්‍රතිපත්ති අදාළ වේ.</p>
    </section>
    <section>
      <h3>8. බුද්ධිමය දේපළ අයිතිවාසිකම්</h3>
      <p>යෙදුමේ මුල් මෘදුකාංගය, නිර්මාණය සහ අන්තර්ගතය සංවර්ධකයාට හෝ අදාළ හිමිකම් දරන්නන්ට අයත් වේ. මෙම කොන්දේසි මගින් එම අයිතිය ඔබට පවරන්නේ හෝ ඔබේම සටහන් සම්බන්ධයෙන් ඔබට ඇති අයිතිවාසිකම් සීමා කරන්නේ නැත. පොදු නිවාඩු දිනයන් හෝ වෙනත් පොදු කරුණු සඳහා අපි හිමිකම් නොකියමු. තෙවන පාර්ශ්වවල නිර්මාණවලට අදාළ බලපත්‍ර කොන්දේසි බලපැවැත්වේ.</p>
    </section>
    <section>
      <h3>9. වගකීමේ සීමාවන් සහ පාරිභෝගික අයිතිවාසිකම්</h3>
      <p>අදාළ නීතියෙන් අවසර දෙන සීමාව තුළ, වැරදි දිනයන් මත කටයුතු කිරීම, මතක් කිරීම් නොලැබීම හෝ උපාංගයේ සටහන් අහිමි වීම ඇතුළුව යෙදුම භාවිතයෙන් ඇතිවන වක්‍ර හෝ පරිණාමී අලාභ සඳහා අපි වග නොකියමු. නීත්‍යනුකූලව බැහැර කිරීමට හෝ සීමා කිරීමට නොහැකි කිසිදු වගකීමක්, පාරිභෝගික අයිතියක්, වගකීම් සහතිකයක් හෝ නීතිමය පිළියමක් මෙම කොන්දේසි මගින් බැහැර හෝ සීමා නොකෙරේ.</p>
    </section>
    <section>
      <h3>10. කොන්දේසි වෙනස් කිරීම</h3>
      <p>යෙදුමේ හෝ අදාළ නීතියේ වෙනස්කම් අනුව අපි මෙම කොන්දේසි සංශෝධනය කළ හැකිය. සංශෝධිත කොන්දේසි නව බලපැවැත්වෙන දිනය සමඟ මෙම පිටුවේ පළ කරමු. නීතියෙන් අවශ්‍ය විට අමතර දැනුම්දීම් ලබා දීම හෝ ඔබේ කැමැත්ත ලබා ගැනීම සිදු කරමු. සංශෝධිත කොන්දේසිවලට ඔබ එකඟ නොවේ නම් ඒවා බලපැවැත්වීමට පෙර යෙදුම භාවිත කිරීම නවත්වන්න.</p>
    </section>
    <section class="contact">
      <h3>11. සම්බන්ධ විය හැකි ආකාරය</h3>
      <p>මෙම කොන්දේසි පිළිබඳ ප්‍රශ්න ඇසීමට හෝ දින දර්ශනයේ දෝෂයක් දැනුම් දීමට <a href="mailto:hello@nakathata.lk">hello@nakathata.lk</a> වෙත විද්‍යුත් තැපෑලක් එවන්න. දිනයක් නිවැරදි කිරීමට නම් අදාළ දිනය හා නිවාඩුව හෝ සිදුවීම සඳහන් කරන්න.</p>
    </section>
    <section>
      <h3>12. රහස්‍යතා ප්‍රතිපත්තිය</h3>
      <p>උපාංගයේ දත්ත ගබඩා කිරීම, දැනුම්දීම්, දැන්වීම් සහ ඔබේ රහස්‍යතා විකල්ප ගැන දැනගැනීමට <a href="https://nakathata.lk/apps/sri-lanka-calendar-2027/privacy-policy#si">Sri Lanka Calendar 2027 රහස්‍යතා ප්‍රතිපත්තිය</a> කියවන්න.</p>
    </section>
  </article>
  <article id="en" lang="en" aria-labelledby="heading-en">
    <h2 id="heading-en">Terms of Service</h2>
    <section>
      <h3>1. Acceptance of Terms</h3>
      <p>These Terms of Service apply to the Sri Lanka Calendar 2027 Android application (“the app”). “We” means the independent developer of the app. By using the app, you agree to these terms. If you do not agree, please do not use the app.</p>
    </section>
    <section>
      <h3>2. Description of Services</h3>
      <p>Sri Lanka Calendar 2027 is a free, ad-supported calendar. It lists Sri Lankan public, bank, mercantile and Poya holidays, provides traditional calendar information and lets you save personal notes and set reminders. No registration or login is required. <strong>The app is independently developed. It is not affiliated with or endorsed by the Government of Sri Lanka or any government agency.</strong></p>
    </section>
    <section>
      <h3>3. Permitted Use</h3>
      <p>We grant you a limited, non-exclusive, non-transferable licence to install and use the app for lawful personal planning. Do not interfere with the app’s operation, manipulate advertising activity or present the app as an official government service. You may not sell or redistribute copies of the app without permission, except where the law allows it.</p>
    </section>
    <section>
      <h3>4. Holiday Information and Accuracy Disclaimer</h3>
      <p>We aim to list dates accurately, but the calendar may contain errors or omit later changes. A public holiday does not necessarily mean that every bank or workplace will close. Before arranging travel, leave, payments or deadlines, check the latest official Gazette or government notices and confirm opening hours with the relevant bank, employer or institution.</p>
    </section>
    <section>
      <h3>5. Traditional and Astrological Information Disclaimer</h3>
      <p>Traditional dates and astrological times, including Rahu Kalaya, are provided for cultural reference. The app uses Colombo as a fixed reference for Rahu Kalaya. Other locations, traditions and calculation methods may give different results. These entries are not professional advice or a guarantee of any outcome.</p>
    </section>
    <section>
      <h3>6. User Notes, Reminders and Local Data Storage</h3>
      <p>Your notes and reminders are stored locally on your device. We do not keep a server copy of your notes. Clearing app data, uninstalling the app or losing your device may cause data loss. Android may back up or restore data depending on your settings. Keep a separate copy of important information. Notification permissions, battery settings and changes to your device clock can affect reminder delivery. Use a backup alert for critical events.</p>
    </section>
    <section>
      <h3>7. Third-Party Advertising (Google AdMob)</h3>
      <p>Google AdMob advertisements help keep the app free. Google and its partners may process device identifiers, IP addresses, ad interactions and diagnostic data to deliver and measure ads and prevent fraud. Where available, you can manage consent in Settings under “Ad privacy choices”. We do not endorse advertised products or services. Advertisers’ own terms and privacy policies apply when you visit their sites or use their services.</p>
    </section>
    <section>
      <h3>8. Intellectual Property Rights</h3>
      <p>The app’s original software, design and content belong to the developer or their respective rights holders. These terms do not transfer ownership to you or restrict your rights in your own notes. We do not claim ownership of public holiday dates or other public facts. Third-party materials remain subject to their applicable licences.</p>
    </section>
    <section>
      <h3>9. Limitation of Liability and Consumer Rights</h3>
      <p>To the extent permitted by applicable law, we are not liable for indirect or consequential losses arising from use of the app, including reliance on incorrect dates, missed reminders or loss of local notes. Nothing in these terms excludes or limits any liability, consumer right, warranty or remedy that cannot lawfully be excluded or limited.</p>
    </section>
    <section>
      <h3>10. Changes to These Terms</h3>
      <p>We may revise these terms to reflect changes to the app or applicable law. We will publish the revised terms on this page with a new effective date and provide any additional notice or obtain consent where required by law. If you disagree with the revised terms, stop using the app before they take effect.</p>
    </section>
    <section class="contact">
      <h3>11. Contact Information</h3>
      <p>For questions about these terms or to report a calendar error, email <a href="mailto:hello@nakathata.lk">hello@nakathata.lk</a>. For a date correction, please include the date and the relevant holiday or event.</p>
    </section>
    <section>
      <h3>12. Privacy Policy</h3>
      <p>Read the <a href="https://nakathata.lk/apps/sri-lanka-calendar-2027/privacy-policy#en">Sri Lanka Calendar 2027 Privacy Policy</a> for details about local storage, notifications, advertising and your privacy choices.</p>
    </section>
  </article>
  <footer lang="en"><p>Terms of Service for the Sri Lanka Calendar 2027 app.</p></footer>
</main>
</body>
</html>`;
