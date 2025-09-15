/**
 * Cloudflare Worker - MTProto Proxy List
 * نسخه نهایی با لوگوی ساده و زیبا، UI پایدار، پالت‌های رنگی سفارشی و تم خودکار.
 *
 * این کد از کش هوشمند مبتنی بر ETag و KV استفاده می‌کند.
 */

// --- کدهای کمکی و ثابت‌ها ---
const persianCountryNames = { 'DE': 'آلمان', 'US': 'ایالات متحده', 'FR': 'فرانسه', 'NL': 'هلند', 'GB': 'بریتانیا', 'RU': 'روسیه', 'CA': 'کانادا', 'SG': 'سنگاپور', 'FI': 'فنلاند', 'SE': 'سوئد', 'PL': 'لهستان', 'IN': 'هند', 'JP': 'ژاپن', 'IE': 'ایرلند', 'IT': 'ایتالیا', 'ES': 'اسپانیا', 'CH': 'سوئیس', 'AU': 'استرالیا', 'HK': 'هنگ کنگ', 'TR': 'ترکیه', 'UA': 'اوکراین', 'CZ': 'جمهوری چک', 'RO': 'رومانی', 'MD': 'مولداوی', 'LU': 'لوکزامبورگ', 'AF': 'افغانستان', 'AL': 'آلبانی', 'DZ': 'الجزایر', 'AD': 'آندورا', 'AO': 'آنگولا', 'AG': 'آنتیگوا و باربودا', 'AR': 'آرانتین', 'AM': 'ارمنستان', 'AW': 'آروبا', 'AT': 'اتریش', 'AZ': 'آذربایجان', 'BS': 'باهاما', 'BH': 'بحرین', 'BD': 'بنگلادش', 'BB': 'باربادوس', 'BY': 'بلاروس', 'BE': 'بلژیک', 'BZ': 'بلیز', 'BJ': 'بنین', 'BM': 'برمودا', 'BT': 'بوتان', 'BO': 'بولیوی', 'BA': 'بوسنی و هرزگوین', 'BW': 'بوتسوانا', 'BR': 'برزیل', 'BG': 'بلغارستان', 'BF': 'بورکینافاسو', 'BI': 'بوروندی', 'KH': 'کامبوج', 'CM': 'کامرون', 'CV': 'کیپ ورد', 'CF': 'جمهوری آفریقای مرکزی', 'TD': 'چاد', 'CL': 'شیلی', 'CN': 'چین', 'CO': 'کلمبیا', 'KM': 'کومور', 'CG': 'کنگو', 'CR': 'کاستاریکا', 'HR': 'کرواسی', 'CU': 'کوبا', 'CY': 'قبرس', 'DK': 'دانمارک', 'DJ': 'جیبوتی', 'DM': 'دومینیکا', 'DO': 'جمهوری دومینیکن', 'EC': 'اکوادور', 'EG': 'مصر', 'SV': 'السالور', 'GQ': 'گینه استوایی', 'ER': 'اریتره', 'EE': 'استونی', 'ET': 'اتیوپی', 'FJ': 'فیجی', 'GA': 'گابن', 'GM': 'گامبیا', 'GE': 'گرجستان', 'GH': 'غنا', 'GR': 'یونان', 'GD': 'گرنادا', 'GT': 'گواتمالا', 'GN': 'گینه', 'GW': 'گینه بیسائو', 'GY': 'گویان', 'HT': 'هائیتی', 'HN': 'هندوراس', 'HU': 'مجارستان', 'IS': 'ایسلند', 'ID': 'اندونزی', 'IR': 'ایران', 'IQ': 'عراق', 'JM': 'جامائیکا', 'JO': 'اردن', 'KZ': 'قزاقستان', 'KE': 'کنیا', 'KI': 'کیریباتی', 'KW': 'کویت', 'KG': 'قرقیزستان', 'LA': 'لائوس', 'LV': 'لتونی', 'LB': 'لبنان', 'LS': 'لسوتو', 'LR': 'لیبریا', 'LY': 'لیبی', 'LI': 'لیختن‌اشتاین', 'LT': 'لیتوانی', 'MG': 'ماداگاسکار', 'MW': 'مالاوی', 'MY': 'مالزی', 'MV': 'مالدیو', 'ML': 'مالی', 'MT': 'مالت', 'MH': 'جزایر مارشال', 'MR': 'موریتانی', 'MU': 'موریس', 'MX': 'مکزیک', 'FM': 'میکرونزی', 'MC': 'موناکو', 'MN': 'مغولستان', 'ME': 'مونته‌نگرو', 'MA': 'مراکش', 'MZ': 'موزامビック', 'MM': 'میانمار', 'NA': 'نامیبیا', 'NR': 'نائورو', 'NP': 'نپال', 'NI': 'نیکاراگوئه', 'NE': 'نیجر', 'NG': 'نیجریه', 'MK': 'مقدونیه شمالی', 'NO': 'نروژ', 'OM': 'عمان', 'PK': 'پاکستان', 'PW': 'پالائو', 'PA': 'پاناما', 'PG': 'پاپوآ گینه نو', 'PY': 'پاراگوئه', 'PE': 'پرو', 'PH': 'فیلیپین', 'PT': 'پرتغال', 'QA': 'قطر', 'KR': 'کره جنوبی', 'RS': 'صربستان', 'SC': 'سیشل', 'SL': 'سیرالئون', 'SK': 'اسلواکی', 'SI': 'اسلوونی', 'SB': 'جزایر سلیمان', 'SO': 'سومالی', 'ZA': 'آفریقای جنوبی', 'LK': 'سریلانکا', 'SD': 'سودان', 'SR': 'سورینام', 'SZ': 'اسواتینی', 'SY': 'سوریه', 'TW': 'تایوان', 'TJ': 'تاجیکستان', 'TZ': 'تانزانیا', 'TH': 'تایلند', 'TL': 'تیمور شرقی', 'TG': 'توگو', 'TO': 'تونگا', 'TT': 'ترینیداد و توباگو', 'TN': 'تونس', 'TM': 'ترکمنستان', 'TV': 'تووالو', 'UG': 'اوگاندا', 'AE': 'امارات متحده عربی', 'UY': 'اروگوئه', 'UZ': 'ازبکستان', 'VU': 'وانواتو', 'VE': 'ونزوئلا', 'VN': 'ویتنام', 'YE': 'یمن', 'ZM': 'زامبیا', 'ZW': 'زیمبابوه' };

function getFlagImageHtml(countryCode) {
    if (!countryCode) return '<span class="flag-icon">🌍</span>';
    const code = countryCode.toLowerCase();
    return `<img src="https://flagcdn.com/w20/${code}.png" srcset="https://flagcdn.com/w40/${code}.png 2x" width="20" height="15" alt="${countryCode}" class="flag-icon" loading="lazy">`;
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function generateHtml(allProxies, lastUpdateTime, env) {
    const proxyCountsByCountry = allProxies.reduce((acc, proxy) => {
        if (proxy.country) { acc[proxy.country] = (acc[proxy.country] || 0) + 1; }
        return acc;
    }, {});

    const tehranTime = new Date(lastUpdateTime).toLocaleString('fa-IR-u-nu-latn', {
        timeZone: 'Asia/Tehran', hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
    }).replace('،', '');

    const telegramChannelLink = env.TELEGRAM_CHANNEL_LINK || "#";
    
    const fullHtml = `
      <!DOCTYPE html>
      <html lang="fa" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>DadeHub Proxies</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link rel="preconnect" href="https://flagcdn.com">
        <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet">
        <style>
          :root {
            --tg-bg: #010507; --tg-bg-secondary: #1a1a1a; --tg-primary: #D48709;
            --tg-primary-hover: #E8A80A; --tg-secondary: #AF6301; --tg-text: #ffffff;
            --tg-text-secondary: #a3b3c2; --tg-divider: #333333; --tg-green: #4caf50;
            --tg-link: #3b82f6; --tg-shadow: rgba(0,0,0,0.2);
            --radius: 1rem;
          }
          body.light-theme {
            --tg-bg: #F9FAFB; --tg-bg-secondary: #FFFFFF; --tg-primary: #F97316;
            --tg-primary-hover: #EA580C; --tg-secondary: #4D4D4D; --tg-text: #111827;
            --tg-text-secondary: #6B7280; --tg-divider: #E5E7EB; --tg-link: #2563EB;
            --tg-shadow: rgba(0,0,0,0.05);
          }
          * { box-sizing: border-box; }
          body { 
              font-family: 'Vazirmatn', sans-serif; margin: 0; padding: 1rem; 
              color: var(--tg-text); background-color: var(--tg-bg); transition: background-color 0.3s;
          }
          #app { max-width: 600px; margin: auto; }
          .main-title { 
              text-align:center; font-size: 2.8rem; font-weight: 800; 
              margin: 1.5rem auto 0.5rem;
              color: var(--tg-link);
          }
          .subtitle { text-align: center; margin: 0 auto 2rem; font-size: 1rem; color: var(--tg-text-secondary); }
          .header { display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem; }
          .telegram-link { 
            padding: 0.7rem 1.2rem; cursor:pointer; display:flex; align-items:center; gap:.5rem; text-decoration:none; 
            background-color: var(--tg-bg-secondary); border: 1px solid var(--tg-divider);
            color: var(--tg-link); font-weight: 600; transition: all .2s;
            border-radius: var(--radius); box-shadow: 0 4px 12px var(--tg-shadow);
          }
          #theme-toggle { background: none; border: none; cursor: pointer; color: var(--tg-text-secondary); padding: 0.5rem; }
          .card-ui { 
            background-color: var(--tg-bg-secondary); border: 1px solid var(--tg-divider); 
            border-radius: var(--radius); transition: background-color 0.3s, border-color 0.3s, box-shadow 0.3s;
            box-shadow: 0 4px 12px var(--tg-shadow);
          }
          .stats-card { padding: 1.25rem; margin-bottom:1.5rem; text-align:center; }
          .stats-card p { margin:0; font-size:1.1rem; font-weight: 600; line-height:1.6; }
          .stats-card small { font-size:0.9rem; color: var(--tg-text-secondary); display:block; margin-top:0.25rem; font-weight: 400; }
          .controls-card { padding: 1rem; margin-bottom:1.5rem; display:flex; flex-direction:column; align-items:center; gap:1rem; }
          #custom-select-button {
            width: 100%; padding: 0.75rem 1rem; font-weight: 600; font-size: 1rem; text-align: right;
            cursor: pointer; color: var(--tg-text); background-color: var(--tg-bg);
            border: 1px solid var(--tg-divider);
          }
          #custom-select-options { background: var(--tg-bg); border: 1px solid var(--tg-divider); }
          .custom-option { color: var(--tg-text); }
          .country-count { color: var(--tg-text-secondary); }
          .custom-option:hover { background-color: var(--tg-primary); color: #fff !important; }
          .custom-option:hover .country-count { color: #fff; }
          #items-per-page, .pagination-nav span, .pagination-nav button { background-color: var(--tg-bg-secondary); border: 1px solid var(--tg-divider); color: var(--tg-text-secondary); font-weight: 600; }
          body.light-theme #items-per-page { color: var(--tg-text); }
          .view-btn { border: none; color: var(--tg-text-secondary); }
          .view-btn.active { background: var(--tg-primary); color: #fff; }
          .proxy-card { background-color: var(--tg-bg-secondary); border-bottom: 1px solid var(--tg-divider); contain: layout paint; }
          .info-item{ 
            background: var(--tg-bg); color: var(--tg-text-secondary); 
            min-width: 0; 
          }
          .info-item span {
            word-break: break-all;
          }
          .info-item i { color: var(--tg-secondary); }
          .action-btn { color: #fff; }
          .light-theme .action-btn-main { color: #fff; }
          .light-theme .action-btn-secondary { color: #fff; }
          .connect-btn { background: var(--tg-primary); }
          .connect-btn:hover { background: var(--tg-primary-hover); }
          .copy-btn { background: var(--tg-secondary); }
          .copy-btn:hover { filter: brightness(1.2); }
          .copy-btn.success { background:var(--tg-green) !important; color: #fff !important; }
          .action-btn-main { background-color: var(--tg-primary); }
          .action-btn-main:hover { background-color: var(--tg-primary-hover); }
          .action-btn-main.success { background-color: var(--tg-green) !important; }
          .action-btn-secondary { background-color: var(--tg-secondary); }
          .custom-select-container { position: relative; width: 100%; }
          #custom-select-button { display: flex; justify-content: space-between; align-items: center; border-radius: var(--radius); }
          #custom-select-value { display: flex; align-items: center; gap: 0.75rem; }
          .chevron-icon { transition: transform 0.2s ease; }
          .custom-select-container.open .chevron-icon { transform: rotate(180deg); }
          .custom-select-options {
            position: absolute; top: calc(100% + 8px); left: 0; right: 0;
            z-index: 100; max-height: 250px; overflow-y: auto; padding: 0.5rem;
            opacity: 0; visibility: hidden; transform: translateY(10px);
            transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
            display: flex; flex-direction: column;
            border-radius: var(--radius); box-shadow: 0 12px 40px rgba(0,0,0,0.3);
          }
          .custom-select-container.open .custom-select-options { opacity: 1; visibility: visible; transform: translateY(0); }
          .custom-option {
            display: flex; align-items: center; justify-content: space-between; background: transparent; border: none;
            padding: 0.75rem 1rem; text-align: right; font-weight: 500;
            width: 100%; cursor: pointer; border-radius: 8px; transition: background-color 0.2s ease, color 0.2s;
          }
          .option-content { display: flex; align-items: center; gap: 0.75rem; }
          .country-count { font-size: 0.8em; font-weight: 600; }
          .flag-icon { vertical-align: middle; border-radius: 3px; }
          .pagination-controls { 
            display: flex; 
            align-items: center; 
            justify-content: space-between; 
            width: 100%; 
          }
          #items-per-page { padding: 0.6rem 1rem; appearance: none; cursor:pointer; border-radius: var(--radius);}
          .pagination-nav span { padding: 0.6rem; min-width: 65px; text-align: center; border-radius: var(--radius); }
          .pagination-nav button { cursor:pointer; padding: 0.6rem; border-radius: var(--radius); }
          .pagination-nav button:disabled { opacity: 0.4; cursor: not-allowed; }
          .pagination-nav { display: flex; align-items: center; gap: 0.5rem; }
          .view-controls { display: flex; gap: 0; border: 1px solid var(--tg-divider); border-radius: var(--radius); overflow: hidden; }
          .view-btn { padding: 0.6rem; cursor: pointer; transition: all 0.2s; }
          #showing-info { color: var(--tg-text-secondary); font-size: 0.9rem; margin: 0; }
          .proxy-list { display:grid; grid-template-columns: 1fr; gap:0.75rem; }
          @media (min-width: 600px) { body:not(.list-view-active) .proxy-list { grid-template-columns: 1fr 1fr; } }
          .proxy-card { padding: 1rem; border-radius: var(--radius); }
          .card-header{font-weight:600; margin-bottom:1rem;font-size:1.1rem; display: flex; justify-content: flex-start; align-items: center; gap: 0.75rem;}
          .card-body { padding: 0.5rem 0 0; display: flex; flex-direction: column; gap: 0.5rem; direction: ltr; text-align: left; }
          .info-item{display:flex;align-items:center;gap:.6rem; font-family: monospace, sans-serif; font-size: 0.9rem; padding: 0.6rem 0.8rem; border-radius: 8px; }
          .info-item i { flex-shrink: 0; }
          .card-actions{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:1rem;}
          .action-btn{padding:.75rem;border-radius: var(--radius);border:none;cursor:pointer;font-weight:600;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:.4rem;transition: all 0.2s;}
          .main-actions-container { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; width: 100%; }
          .action-btn-main, .action-btn-secondary { width: 100%; padding: .8rem; border-radius: var(--radius); border: none; cursor: pointer; font-weight: 700; font-size: 1rem; display: flex; align-items: center; justify-content: center; gap: .5rem; transition: all 0.2s; }
          .action-btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
          .proxy-card-fade-in { animation: fadeIn 0.3s ease-out forwards; }
          .list-view-active .proxy-list { gap: 1px; }
          .list-view-active .proxy-card { display: flex; flex-direction: row; align-items: center; justify-content: space-between; padding: 0.75rem 1rem; border-radius: 0; box-shadow: none; }
          .list-view-active .card-header { margin-bottom: 0; font-size: 1rem; flex-grow: 1; }
          .list-view-active .card-body { display: none; }
          .list-view-active .card-actions { display: flex; gap: 0.5rem; margin-top: 0; width: auto; }
          .list-view-active .action-btn { padding: 0.6rem; }
        </style>
      </head>
      <body>
        <div id="app">
          <div class="header">
            ${telegramChannelLink !== "#" ? `<a href="${telegramChannelLink}" target="_blank" class="telegram-link"><i data-feather="send"></i> <span>کانال تلگرام</span></a>` : '<div></div>'}
            <button id="theme-toggle" aria-label="Toggle Theme"><i data-feather="moon"></i></button>
          </div>
          <h1 class="main-title">DadeHub</h1>
          <p class="subtitle">لیست به‌روز پروکسی‌های تلگرام</p>
          <div class="stats-card card-ui">
            <p><strong>${allProxies.length}</strong> پروکسی فعال<small>آخرین بروزرسانی: ${tehranTime}</small></p>
          </div>
          <div class="controls-card card-ui">
            <div id="custom-country-filter" class="custom-select-container">
              <button id="custom-select-button" class="card-ui">
                <span id="custom-select-value">همه کشورها</span>
                <i data-feather="chevron-down" class="chevron-icon"></i>
              </button>
              <div id="custom-select-options" class="custom-select-options"></div>
            </div>
            <div class="pagination-controls">
              <select id="items-per-page" class="card-ui" aria-label="Items per page">
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
              <div class="pagination-nav">
                <button id="prev-page" class="card-ui" aria-label="Previous Page"><i data-feather="chevron-right"></i></button>
                <span id="page-info" class="card-ui"></span>
                <button id="next-page" class="card-ui" aria-label="Next Page"><i data-feather="chevron-left"></i></button>
              </div>
              <div class="view-controls">
                <button id="card-view-btn" class="view-btn" aria-label="Card View"><i data-feather="grid"></i></button>
                <button id="list-view-btn" class="view-btn" aria-label="List View"><i data-feather="list"></i></button>
              </div>
            </div>
            <div class="main-actions-container">
                <button id="copy-all-btn" class="action-btn-main"><i data-feather="clipboard"></i> کپی صفحه</button>
                <button id="random-page-btn" class="action-btn-secondary"><i data-feather="shuffle"></i> صفحه شانسی</button>
            </div>
            <p id="showing-info"></p>
          </div>
          <div class="proxy-list" id="proxy-list"></div>
        </div>
        <script src="https://unpkg.com/feather-icons"></script>
        <script>
          // All JS code is the same as the previous stable version.
          document.addEventListener('DOMContentLoaded', () => {
            const allProxies = ${JSON.stringify(allProxies)};
            const persianCountryMap = ${JSON.stringify(persianCountryNames)};
            const proxyCounts = ${JSON.stringify(proxyCountsByCountry)};
            const getFlagImageHtml = ${getFlagImageHtml.toString()};
            let filteredProxies = [...allProxies];
            let currentPage = 1, itemsPerPage = 10;
            const proxyListEl = document.getElementById('proxy-list');
            const itemsPerPageSelect = document.getElementById('items-per-page');
            const pageInfoEl = document.getElementById('page-info');
            const showingInfoEl = document.getElementById('showing-info');
            const prevPageBtn = document.getElementById('prev-page');
            const nextPageBtn = document.getElementById('next-page');
            const copyAllBtn = document.getElementById('copy-all-btn');
            const randomPageBtn = document.getElementById('random-page-btn');
            const customFilter = document.getElementById('custom-country-filter');
            const customFilterBtn = document.getElementById('custom-select-button');
            const customFilterValue = document.getElementById('custom-select-value');
            const customFilterOptions = document.getElementById('custom-select-options');
            const cardViewBtn = document.getElementById('card-view-btn');
            const listViewBtn = document.getElementById('list-view-btn');
            const themeToggleBtn = document.getElementById('theme-toggle');

            const getSunTimes = (date, lat, lon) => {
                const PI = Math.PI, sin = Math.sin, cos = Math.cos, asin = Math.asin, rad = PI / 180, dayMs = 86400000, J1970 = 2440588, J2000 = 2451545;
                const toDays = (date) => date.valueOf() / dayMs - 0.5 + J1970 - J2000;
                const solarMeanAnomaly = (d) => rad * (357.5291 + 0.98560028 * d);
                const eclipticLongitude = (M) => M + rad * (1.9148 * sin(M) + 0.02 * sin(2 * M)) + rad * 102.9372 + PI;
                const declination = (L) => asin(sin(L) * sin(rad * 23.4397));
                const solarTransitJ = (ds, M, L) => J2000 + ds + 0.0053 * sin(M) - 0.0069 * sin(2 * L);
                const fromJulian = (j) => new Date((j + 0.5 - J1970) * dayMs);
                const getSetJ = (h, lw, phi, dec, n, M, L) => {
                    const w = Math.acos((sin(rad * h) - sin(phi) * sin(dec)) / (cos(phi) * cos(dec)));
                    const a = J2000 + n + 0.0053 * sin(M) - 0.0069 * sin(2 * lw);
                    return solarTransitJ(a, M, L) + w / (2 * PI);
                };
                const d = toDays(date); const lw = lon * rad; const phi = lat * rad;
                const M = solarMeanAnomaly(d); const L = eclipticLongitude(M); const dec = declination(L);
                const n = Math.round(d - (lw / (2 * PI)));
                const Jset = getSetJ(-0.833, lw, phi, dec, n, M, L);
                const Jrise = n * 2 - Jset + (2 * (J2000 + n)) - (2 * solarTransitJ(n, M, L));
                return { sunrise: fromJulian(Jrise), sunset: fromJulian(Jset) };
            };

            function populateCountryFilter() {
                const countries = [...new Set(allProxies.map(p => p.country).filter(Boolean))].sort((a, b) => (persianCountryMap[a] || a).localeCompare(persianCountryMap[b] || b, 'fa'));
                const allCountriesHTML = \`<button class="custom-option" data-value="all"><span class="option-content">\${getFlagImageHtml(null)}<span>همه کشورها</span></span><span class="country-count">\${allProxies.length}</span></button>\`;
                const countryOptionsHTML = countries.map(code => \`<button class="custom-option" data-value="\${code}"><span class="option-content">\${getFlagImageHtml(code)} <span>\${persianCountryMap[code] || code}</span></span><span class="country-count">\${proxyCounts[code] || 0}</span></button>\`).join('');
                customFilterOptions.innerHTML = allCountriesHTML + countryOptionsHTML;
            }

            function renderProxies() {
              proxyListEl.innerHTML = '';
              const totalPages = Math.ceil(filteredProxies.length / itemsPerPage) || 1;
              currentPage = Math.max(1, Math.min(currentPage, totalPages));
              const start = (currentPage - 1) * itemsPerPage;
              const end = start + itemsPerPage;
              const paginatedProxies = filteredProxies.slice(start, end);
              paginatedProxies.forEach(proxy => {
                const connectLink = \`tg://proxy?server=\${proxy.host}&port=\${proxy.port}&secret=\${proxy.secret}\`;
                const countryName = persianCountryMap[proxy.country] || proxy.country || 'N/A';
                const card = document.createElement('div');
                card.className = 'proxy-card';
                card.innerHTML = \`<div class="card-header"><span class="country">\${getFlagImageHtml(proxy.country)} \${countryName}</span></div><div class="card-body"><div class="info-item"><i data-feather="server"></i><span>\${proxy.host}</span></div><div class="info-item"><i data-feather="hash"></i><span>\${proxy.port}</span></div></div><div class="card-actions"><a href="\${connectLink}" target="_blank" class="action-btn connect-btn"><i data-feather="link"></i> اتصال</a><button class="action-btn copy-btn" data-link="\${connectLink}"><i data-feather="copy"></i> کپی</button></div>\`;
                proxyListEl.appendChild(card);
              });
              
              requestAnimationFrame(() => {
                const newCards = proxyListEl.querySelectorAll('.proxy-card');
                newCards.forEach(card => card.classList.add('proxy-card-fade-in'));
              });

              feather.replace();
              updatePaginationInfo();
            }
            
            function updatePaginationInfo() {
              const totalPages = Math.ceil(filteredProxies.length / itemsPerPage) || 1;
              const startItem = filteredProxies.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
              const endItem = Math.min(currentPage * itemsPerPage, filteredProxies.length);
              pageInfoEl.textContent = \`\${currentPage} / \${totalPages}\`;
              showingInfoEl.textContent = \`نمایش \${startItem}–\${endItem} از \${filteredProxies.length}\`;
              prevPageBtn.disabled = currentPage === 1;
              nextPageBtn.disabled = currentPage === totalPages;
              randomPageBtn.disabled = totalPages <= 1;
            }

            function setViewMode(mode) {
                if (mode === 'list') {
                    document.body.classList.add('list-view-active');
                    cardViewBtn.classList.remove('active');
                    listViewBtn.classList.add('active');
                    if (itemsPerPageSelect.value === '10') { itemsPerPageSelect.value = '20'; }
                } else {
                    document.body.classList.remove('list-view-active');
                    cardViewBtn.classList.add('active');
                    listViewBtn.classList.remove('active');
                    if (itemsPerPageSelect.value === '20') { itemsPerPageSelect.value = '10'; }
                }
                itemsPerPage = parseInt(itemsPerPageSelect.value, 10);
                localStorage.setItem('viewMode', mode);
            }

            function applyTheme(theme) {
                if (theme === 'light') {
                    document.body.classList.add('light-theme');
                    themeToggleBtn.innerHTML = '<i data-feather="moon"></i>';
                } else {
                    document.body.classList.remove('light-theme');
                    themeToggleBtn.innerHTML = '<i data-feather="sun"></i>';
                }
                feather.replace();
                localStorage.setItem('themePreference', theme);
            }

            populateCountryFilter();
            const savedViewMode = localStorage.getItem('viewMode') || 'card';
            setViewMode(savedViewMode);
            renderProxies();

            const savedTheme = localStorage.getItem('themePreference');
            if (savedTheme) {
                applyTheme(savedTheme);
            } else {
                try {
                    const tehranCoords = { lat: 35.7, lon: 51.4 };
                    const now = new Date();
                    const { sunrise, sunset } = getSunTimes(now, tehranCoords.lat, tehranCoords.lon);
                    const isDayTime = now > sunrise && now < sunset;
                    applyTheme(isDayTime ? 'light' : 'dark');
                } catch(e) {
                    applyTheme('dark');
                }
            }

            themeToggleBtn.addEventListener('click', () => {
                const currentTheme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
                applyTheme(currentTheme === 'light' ? 'dark' : 'light');
            });
            
            customFilterBtn.addEventListener('click', () => customFilter.classList.toggle('open'));
            document.addEventListener('click', (e) => { if (!customFilter.contains(e.target)) customFilter.classList.remove('open'); });
            
            customFilterOptions.addEventListener('click', e => {
                const target = e.target.closest('.custom-option');
                if (!target) return;
                customFilterValue.innerHTML = target.querySelector('.option-content').innerHTML;
                customFilter.classList.remove('open');
                filteredProxies = (target.dataset.value === 'all') ? [...allProxies] : allProxies.filter(p => p.country === target.dataset.value);
                currentPage = 1;
                renderProxies();
            });

            proxyListEl.addEventListener('click', e => {
              const button = e.target.closest('.copy-btn');
              if (!button) return;
              navigator.clipboard.writeText(button.dataset.link).then(() => {
                button.innerHTML = '<i data-feather="check-circle"></i> کپی شد';
                button.classList.add('success');
                feather.replace();
                setTimeout(() => {
                  button.innerHTML = '<i data-feather="copy"></i> کپی';
                  button.classList.remove('success');
                  feather.replace();
                }, 2000);
              });
            });

            copyAllBtn.addEventListener('click', () => {
              const paginatedProxies = filteredProxies.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
              if (paginatedProxies.length === 0) return;
              const proxyListString = paginatedProxies.map(p => \`tg://proxy?server=\${p.host}&port=\${p.port}&secret=\${p.secret}\`).join('\\n');
              navigator.clipboard.writeText(proxyListString).then(() => {
                const originalText = copyAllBtn.textContent;
                copyAllBtn.innerHTML = '<i data-feather="check-circle"></i> کپی شد!';
                copyAllBtn.classList.add('success');
                feather.replace();
                setTimeout(() => {
                  copyAllBtn.innerHTML = '<i data-feather="clipboard"></i> ' + originalText;
                  copyAllBtn.classList.remove('success');
                  feather.replace();
                }, 2000);
              });
            });
            
            randomPageBtn.addEventListener('click', () => {
              const totalPages = Math.ceil(filteredProxies.length / itemsPerPage) || 1;
              if (totalPages <= 1) return;
              let randomPage;
              do { randomPage = Math.floor(Math.random() * totalPages) + 1; } while (randomPage === currentPage);
              currentPage = randomPage;
              renderProxies();
            });

            itemsPerPageSelect.addEventListener('change', e => { itemsPerPage = parseInt(e.target.value, 10); currentPage = 1; renderProxies(); });
            prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderProxies(); } });
            nextPageBtn.addEventListener('click', () => { if (currentPage < Math.ceil(filteredProxies.length / itemsPerPage)) { currentPage++; renderProxies(); } });
            
            cardViewBtn.addEventListener('click', () => { setViewMode('card'); renderProxies(); });
            listViewBtn.addEventListener('click', () => { setViewMode('list'); renderProxies(); });
          });
        </script>
      </body>
      </html>
    `;
    return fullHtml;
}


export default {
    async fetch(request, env, ctx) {
        const CACHE_KEY = "v26_html_cache"; //
        const ETAG_KEY = "v26_source_etag";
        const LAST_MODIFIED_KEY = "v26_source_last_modified";
        const sourceUrl = (env.DATA_HUB || 'https://raw.githubusercontent.com/hookzof/socks5_list/master/tg/mtproto.json').split(',')[0].trim();
        const storedEtag = await env.PROXY_CACHE.get(ETAG_KEY);
        const headers = {};
        if (storedEtag) { headers['If-None-Match'] = storedEtag; }
        const sourceResponse = await fetch(sourceUrl, { headers });
        if (sourceResponse.status === 304) {
            const cachedHtml = await env.PROXY_CACHE.get(CACHE_KEY);
            if (cachedHtml) { return new Response(cachedHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
        }
        if (sourceResponse.ok) {
            const proxies = await sourceResponse.json();
            const newEtag = sourceResponse.headers.get('etag');
            const lastModified = sourceResponse.headers.get('last-modified') || new Date().toUTCString();
            let allProxies = proxies.filter((p, i, self) => p && p.host && p.port && p.secret && i === self.findIndex(x => x.host === p.host && x.port === p.port && x.secret === p.secret));
            shuffleArray(allProxies);
            const fullHtml = generateHtml(allProxies, lastModified, env);
            ctx.waitUntil(env.PROXY_CACHE.put(CACHE_KEY, fullHtml));
            if (newEtag) { ctx.waitUntil(env.PROXY_CACHE.put(ETAG_KEY, newEtag)); }
            ctx.waitUntil(env.PROXY_CACHE.put(LAST_MODIFIED_KEY, lastModified));
            return new Response(fullHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        const staleHtml = await env.PROXY_CACHE.get(CACHE_KEY);
        if (staleHtml) { return new Response(staleHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
        return new Response('خطا در دریافت لیست پروکسی‌ها و هیچ نسخه‌ی پشتیبانی یافت نشد.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    },
};