'use client';
import { useEffect, useMemo, useState } from 'react';
import { adToBs, bsToAdIso, formatGregorian, getBsDate, getMonthGrid, getMonthName, getPatroYearEvents, getTodayBs, toNepaliDigits, PATRO_COVERAGE } from '../lib/calendar';
import { CalendarDays, ArrowLeftRight, CalendarHeart, Grid2X2, House, ChevronLeft, ChevronRight, Sun, Moon, Copy, Check, Clock3, Sparkles, Menu, X, ArrowUpRight, Cake, CalendarRange, Languages, Search, ExternalLink, Info } from 'lucide-react';

type Tab = 'home'|'calendar'|'convert'|'festivals'|'tools';
type PersonalDate = { id: string; title: string; date: string; note: string; category: 'Birthday'|'Anniversary'|'Reminder'; repeatYearly: boolean };
const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const nepWeekdays = ['आइत','सोम','मङ्गल','बुध','बिही','शुक्र','शनि'];
const pad=(n:number)=>String(n).padStart(2,'0');
const nep=(n:number)=>toNepaliDigits(n);
const MONTHS_EN=['Baisakh','Jestha','Ashadh','Shrawan','Bhadra','Ashwin','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra'];
const MONTHS_NE=['बैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुष','माघ','फागुन','चैत'];
const UI_NE:Record<string,string>={
'TODAY IN BIKRAM SAMBAT':'आजको विक्रम संवत्','LIVE · NPT':'प्रत्यक्ष · नेपाली समय','NEPAL STANDARD TIME':'नेपाल मानक समय','Open calendar':'पात्रो खोल्नुहोस्','YOUR EVERYDAY COMPANION':'तपाईंको दैनिक साथी','Explore SAMVAT':'SAMVAT अन्वेषण गर्नुहोस्','Made for every day.':'हरेक दिनका लागि।','Calendar':'पात्रो','Explore the Nepali months':'नेपाली महिनाहरू हेर्नुहोस्','Date converter':'मिति रूपान्तरण','Move between BS and AD':'वि.सं. र ई.सं. बीच रूपान्तरण','Festivals':'चाडपर्व','Celebrate what matters':'महत्त्वपूर्ण पर्वहरू मनाउनुहोस्','THE NEPALI PATR0':'नेपाली पात्रो','Your calendar':'तपाईंको पात्रो','Every day, in both calendars.':'हरेक दिन, दुवै पात्रोमा।','Today':'आज','Bikram Sambat calendar':'विक्रम संवत् पात्रो','Selected date':'छानिएको मिति','Select a date to explore':'मिति हेर्न छान्नुहोस्','SELECTED DATE':'छानिएको मिति','GREGORIAN DATE':'इस्वी संवत् मिति','TWO CALENDARS, ONE MOMENT':'दुई पात्रो, एउटै समय','Move seamlessly between Bikram Sambat and Gregorian dates.':'विक्रम संवत् र इस्वी संवत् बीच सहज रूपमा रूपान्तरण गर्नुहोस्।','GREGORIAN DATE (AD)':'इस्वी मिति (AD)','BIKRAM SAMBAT DATE (BS)':'विक्रम संवत् मिति (BS)','Convert date':'मिति रूपान्तरण गर्नुहोस्','CONVERSION RESULT':'रूपान्तरणको नतिजा','Conversion is limited to the verified date range supported by the calendar engine.':'रूपान्तरण पात्रो इन्जिनले समर्थन गर्ने प्रमाणित मिति सीमाभित्र उपलब्ध छ।','MOMENTS THAT BRING US TOGETHER':'हामीलाई जोड्ने उत्सवहरू','Festivals & holidays':'चाडपर्व तथा बिदाहरू','Events and almanac details supplied by NepDate Patro.':'NepDate Patro द्वारा उपलब्ध गराइएका पर्व तथा पात्रो विवरण।','Data coverage':'डेटा उपलब्धता','Informational almanac data, not an official Government of Nepal holiday notice.':'यो जानकारीमूलक पात्रो डेटा हो, नेपाल सरकारको आधिकारिक बिदा सूचना होइन।','Holiday':'बिदा','SMALL TOOLS, EVERYDAY CLARITY':'दैनिक उपयोगी उपकरणहरू','Calendar tools':'पात्रो उपकरणहरू','Useful date calculations, kept simple.':'मिति गणना सरल तरिकाले।','Age calculator':'उमेर गणक','Calculate the time between your birth date and today.':'जन्ममिति र आजको बीचको उमेर गणना गर्नुहोस्।','DATE OF BIRTH':'जन्ममिति','Date difference':'मिति अन्तर','Find the number of days between two dates.':'दुई मितिबीचका दिन गणना गर्नुहोस्।','START DATE':'सुरु मिति','END DATE':'अन्तिम मिति','Rooted in time':'समयसँग जरा गाडिएको','YOUR CALENDAR':'तपाईंको पात्रो','Theme':'थिम','Language':'भाषा','Free · Private · Offline-ready':'निःशुल्क · निजी · अफलाइन उपलब्ध','Created by':'निर्माता','Time, in its':'समयको आफ्नै','truest form.':'लय।','A thoughtful space for Nepal’s time, traditions and everyday moments.':'नेपालको समय, परम्परा र दैनिक क्षणहरूका लागि सुन्दर डिजिटल पात्रो।','THE NEPALI CALENDAR, REIMAGINED':'नयाँ स्वरूपमा नेपाली पात्रो','Loading date':'मिति लोड हुँदैछ','My important dates':'मेरा महत्त्वपूर्ण मितिहरू','Private reminders saved only in this browser.':'निजी सम्झनाहरू यस ब्राउजरमा मात्र सुरक्षित हुन्छन्।','Add date':'मिति थप्नुहोस्','No personal dates yet. Add birthdays, anniversaries or reminders.':'अहिलेसम्म व्यक्तिगत मिति छैन। जन्मदिन, वार्षिकोत्सव वा सम्झना थप्नुहोस्।','Title':'शीर्षक','Date':'मिति','Note (optional)':'टिप्पणी (ऐच्छिक)','Save date':'मिति सुरक्षित गर्नुहोस्','Delete':'हटाउनुहोस्','Birthday':'जन्मदिन','Anniversary':'वार्षिकोत्सव','Reminder':'सम्झना','Saved in this browser only':'यस ब्राउजरमा मात्र सुरक्षित','Please enter a valid date within NepDate supported range.':'NepDate ले समर्थन गर्ने सीमाभित्रको मान्य मिति प्रविष्ट गर्नुहोस्।'};
const tr=(value:string,lang:'en'|'ne')=>lang==='ne'?(UI_NE[value]||value):value;

type NrbHoliday = { id:number; name:string; start:string|null; end?:string; scope:string; };
const NRB_2083_SOURCE='https://www.nrb.org.np/contents/uploads/2026/03/Holiday-List-2083-English.pdf';
const NRB_2083_HOLIDAYS:NrbHoliday[]=[
 {id:1,name:'Nepali New Year',start:'2026-04-14',scope:'National'},
 {id:2,name:'World Labor Day (May 1), Buddha Jayanti, Ubhauli Parwa, Chandi Purnima (Baishakh Purnima)',start:'2026-05-01',scope:'National / observance'},
 {id:3,name:'Republic Day',start:'2026-05-29',scope:'National'},
 {id:4,name:'Rakshabandhan',start:'2026-08-28',scope:'Community observance'},
 {id:5,name:'Gai Jatra',start:'2026-08-29',scope:'Kathmandu Valley and Newar community across Nepal'},
 {id:6,name:'Shri Krishna Janmastami, Gaura Parba',start:'2026-09-04',scope:'Gaura Parba for employees celebrating Gaura'},
 {id:7,name:'Haritalika Teej',start:'2026-09-14',scope:'For female employees'},
 {id:8,name:'Constitution Day',start:'2026-09-19',scope:'National'},
 {id:9,name:'Indra Jatra',start:'2026-09-25',scope:'Inside Kathmandu Valley'},
 {id:10,name:'Jitiya Parwa',start:'2026-10-04',scope:'For female employees celebrating Jitiya Parwa'},
 {id:11,name:'Ghatasthapana',start:'2026-10-11',scope:'National observance'},
 {id:12,name:'Dashain Holiday',start:'2026-10-17',end:'2026-10-23',scope:'Holiday period'},
 {id:13,name:'Tihar Holiday',start:'2026-11-08',end:'2026-11-12',scope:'Holiday period'},
 {id:14,name:'Phalgunanda Jayanti',start:'2026-11-11',scope:'For employees following Kiratism'},
 {id:15,name:'Chhath Parwa',start:'2026-11-15',scope:'Community observance'},
 {id:16,name:'International Day of Persons with Disabilities',start:'2026-12-03',scope:'For employees with disabilities'},
 {id:17,name:'Dhanya Purnima, Udhauli Parba, Yomari Punhi, Jyapu Dibas',start:'2026-12-24',scope:'Community observances'},
 {id:18,name:'Christmas Day',start:'2026-12-25',scope:'National / observance'},
 {id:19,name:'Tamu Lhosar and Dura mhaipru nakuma',start:'2026-12-30',scope:'For Dura communities across the country'},
 {id:20,name:'Prithvi Jayanti',start:'2027-01-11',scope:'National'},
 {id:21,name:'Maghi Parwa / Maghe Sankranti',start:'2027-01-15',scope:'National / observance'},
 {id:22,name:'Martyrs’ Day (Sahid Diwas)',start:'2027-01-30',scope:'National'},
 {id:23,name:'Sonam Lhosar',start:'2027-02-07',scope:'Community observance'},
 {id:24,name:'National Democracy Day',start:'2027-02-19',scope:'National'},
 {id:25,name:'Mahashivaratri',start:'2027-03-06',scope:'National / observance'},
 {id:26,name:'International Women’s Day',start:'2027-03-08',scope:'For specified employees'},
 {id:27,name:'Gyalpo Lhosar',start:'2027-03-09',scope:'Community observance'},
 {id:28,name:'Phagu Purnima',start:'2027-03-21',scope:'Including 56 hilly and mountainous districts'},
 {id:29,name:'Phagu Purnima',start:'2027-03-22',scope:'Jhapa, Morang, Sunsari, Siraha, Udayapur, Dhanusha, Mahottari, Sarlahi, Rautahat, Bara, Parsa, Nawalparasi (Bardaghat Susta East and West), Rupandehi, Kapilvastu, Dang, Banke, Bardiya, Kailali and Kanchanpur'},
 {id:30,name:'Ghode Jatra',start:'2027-04-06',scope:'Inside Kathmandu Valley'},
 {id:31,name:'Bhoto Jatra',start:null,scope:'Inside Kathmandu Valley · date to be announced'},
 {id:32,name:'Id (Id ul Fitri)',start:null,scope:'Date to be announced'},
 {id:33,name:'Bakr Id (Id ul Azha)',start:null,scope:'Date to be announced'},
 {id:34,name:'Siruwa Pawani Parwa',start:null,scope:'Jhapa, Morang, Sunsari, Siraha and Saptari · date to be announced'},
 {id:35,name:'Mohammad Jayanti',start:null,scope:'For employees following Islam · date to be announced'},
 {id:36,name:'Guru Nanak Jayanti',start:null,scope:'For employees following Sikhism · date to be announced'},
];

type HolidaySeed = { id:number; name:string; month:number; day:number; endMonth?:number; endDay?:number; scope:string };
const bsHoliday = (year:number, item:HolidaySeed):NrbHoliday => ({
 id:item.id,
 name:item.name,
 start:bsToAdIso(getBsDate(year,item.month,item.day)),
 end:item.endMonth&&item.endDay?bsToAdIso(getBsDate(year,item.endMonth,item.endDay)):undefined,
 scope:item.scope,
});
const MOHA_2082_HOLIDAYS: NrbHoliday[] = [
 {id:1,name:'Nepali New Year',month:1,day:1,scope:'National'},
 {id:2,name:'International Labour Day',month:1,day:18,scope:'National'},
 {id:3,name:'Buddha Jayanti, Chandi Purnima and Ubhauli Parwa',month:1,day:29,scope:'National'},
 {id:4,name:'Republic Day',month:2,day:15,scope:'National'},
 {id:5,name:'Haritalika Teej',month:5,day:10,scope:'For female employees'},
 {id:6,name:'Raksha Bandhan',month:5,day:24,scope:'National'},
 {id:7,name:'Gai Jatra',month:5,day:25,scope:'Newar community nationwide; Kathmandu Valley jattra holiday'},
 {id:8,name:'Shri Krishna Janmashtami',month:5,day:31,scope:'National'},
 {id:9,name:'Constitution Day',month:6,day:3,scope:'National'},
 {id:10,name:'Indra Jatra',month:6,day:21,scope:'Inside Kathmandu Valley'},
 {id:11,name:'Jitiya Parwa',month:6,day:30,scope:'For female employees celebrating Jitiya'},
 {id:12,name:'Ghatasthapana',month:7,day:6,scope:'National'},
 {id:13,name:'Dashain Holiday',month:7,day:13,endMonth:7,endDay:18,scope:'National · Phulpati to Dwadashi'},
 {id:14,name:'Tihar Holiday',month:8,day:3,endMonth:8,endDay:7,scope:'National · Lakshmi Puja to day after Bhai Tika'},
 {id:15,name:'Chhath Parwa',month:8,day:10,scope:'National'},
 {id:16,name:'International Day of Persons with Disabilities',month:8,day:17,scope:'For employees with disabilities'},
 {id:17,name:'Dhanya Purnima, Udhauli, Yomari Punhi and Jyapu Day',month:8,day:18,scope:'National / community observances'},
 {id:18,name:'Christmas Day',month:9,day:10,scope:'For Christian community'},
 {id:19,name:'Tamu Lhosar',month:9,day:15,scope:'National / community observance'},
 {id:20,name:'Prithvi Jayanti',month:9,day:27,scope:'National'},
 {id:21,name:'Maghi Parwa / Maghe Sankranti',month:10,day:1,scope:'National'},
 {id:22,name:'Sonam Lhosar',month:10,day:5,scope:'National / community observance'},
 {id:23,name:'Martyrs’ Day',month:10,day:16,scope:'National'},
 {id:24,name:'Mahashivaratri',month:11,day:3,scope:'National'},
 {id:25,name:'National Democracy Day',month:11,day:7,scope:'National'},
 {id:26,name:'Gyalpo Lhosar',month:11,day:6,scope:'National / community observance'},
 {id:27,name:'International Women’s Day',month:11,day:24,scope:'National / specified employees'},
 {id:28,name:'Phagu Purnima (Holi)',month:11,day:18,scope:'56 hill and mountain districts'},
 {id:29,name:'Phagu Purnima (Holi)',month:11,day:19,scope:'Specified Terai districts'},
 {id:30,name:'Ram Navami',month:12,day:13,scope:'National'},
 {id:31,name:'Ghod Jatra',month:12,day:4,scope:'Inside Kathmandu Valley'},
 {id:32,name:'Bhoto Jatra',month:2,day:18,scope:'Inside Kathmandu Valley · observed 1 June 2025'},
 {id:33,name:'Id (Id ul Fitr)',month:12,day:8,scope:'Muslim community · lunar date; Nepal mission calendar listed 22 March 2026 as tentative'},
 {id:34,name:'Bakr Id (Id ul Azha)',month:2,day:24,scope:'Muslim community · observed 7 June 2025'},
 {id:35,name:'Siruwa Pawani',month:1,day:2,scope:'Jhapa, Morang, Sunsari, Siraha and Saptari · observed around Nepali New Year'},
 {id:36,name:'Mohammad Jayanti',month:5,day:20,scope:'For employees following Islam · reported 5 September 2025'},
 {id:37,name:'Guru Nanak Jayanti',month:7,day:19,scope:'For employees following Sikhism · observed 5 November 2025'},
].map(item => bsHoliday(2082,item));

export default function App(){
 const [tab,setTab]=useState<Tab>('home'); const [dark,setDark]=useState(false); const [lang,setLang]=useState<'en'|'ne'>('en'); const [now,setNow]=useState<Date|null>(null); const [bs,setBs]=useState({year:2083,month:8,day:25}); const [viewYear,setViewYear]=useState(2083); const [viewMonth,setViewMonth]=useState(8); const [selected,setSelected]=useState<number|null>(null); const [direction,setDirection]=useState<'ad'|'bs'>('ad'); const [adInput,setAdInput]=useState('2026-12-11'); const [bsInput,setBsInput]=useState('2083-08-25'); const [result,setResult]=useState(''); const [copied,setCopied]=useState(false); const [birth,setBirth]=useState('2000-01-01'); const [from,setFrom]=useState('2026-01-01'); const [to,setTo]=useState('2026-12-11'); const [mobileMenu,setMobileMenu]=useState(false);
 const [personalDates,setPersonalDates]=useState<PersonalDate[]>([]);
 const [personalDatesReady,setPersonalDatesReady]=useState(false);
 const [showDateForm,setShowDateForm]=useState(false);
 const [personalTitle,setPersonalTitle]=useState('');
 const [personalDate,setPersonalDate]=useState('');
 const [personalNote,setPersonalNote]=useState('');
 const [personalCategory,setPersonalCategory]=useState<PersonalDate['category']>('Reminder');
 const [repeatYearly,setRepeatYearly]=useState(false); const [holidayYear,setHolidayYear]=useState(2083); const [holidayFilter,setHolidayFilter]=useState<'all'|'national'|'regional'|'pending'>('all'); const [holidayMonth,setHolidayMonth]=useState(0); const [holidaySearch,setHolidaySearch]=useState('');
 const patroEvents=useMemo(()=>getPatroYearEvents(bs.year),[bs.year]);
 useEffect(()=>{document.documentElement.lang=lang==='ne'?'ne':'en'},[lang]);
 useEffect(()=>{try{const raw=localStorage.getItem('samvat-important-dates-v1');if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))setPersonalDates(parsed.filter((x:any)=>x&&typeof x.id==='string'&&typeof x.title==='string'&&typeof x.date==='string'));}}catch{}finally{setPersonalDatesReady(true)}},[]);
 useEffect(()=>{if(personalDatesReady){try{localStorage.setItem('samvat-important-dates-v1',JSON.stringify(personalDates));}catch{}}},[personalDates,personalDatesReady]);
 useEffect(()=>{const tick=()=>{const d=new Date();setNow(d);try{const today=getTodayBs();setBs({year:today.year,month:today.month,day:today.day});}catch{}};tick();const id=setInterval(tick,1000);if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});return()=>clearInterval(id)},[]);
 const todayAd=now?bsToAdIso(getTodayBs()):'—';
 const grid=useMemo(()=>{try{return getMonthGrid(viewYear,viewMonth)}catch{return null}},[viewYear,viewMonth]);
 const time=now?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kathmandu',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(now):'--:--:--';
 function shiftMonth(delta:number){let m=viewMonth+delta,y=viewYear;if(m<1){m=12;y--}if(m>12){m=1;y++}setViewMonth(m);setViewYear(y);setSelected(null)}
 function goToday(){try{const x=getTodayBs();setBs({year:x.year,month:x.month,day:x.day});setViewYear(x.year);setViewMonth(x.month);setSelected(x.day);setTab('calendar')}catch{}}
 function convert(){try{if(direction==='ad'){const v=adToBs(adInput);setResult(`${v.long({lang:'en',weekday:true})} BS`)}else{const [y,m,d]=bsInput.split('-').map(Number);const v=getBsDate(y,m,d);const iso=bsToAdIso(v);const weekday=new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'}).format(new Date(`${iso}T00:00:00Z`));setResult(`${formatGregorian(iso,lang)} · ${new Intl.DateTimeFormat(lang==='ne'?'ne-NP':'en-US',{weekday:'long',timeZone:'UTC'}).format(new Date(`${iso}T00:00:00Z`))}`)}}catch(e){setResult(e instanceof Error?e.message:'Please enter a valid date within NepDate supported range.')}}
 async function copyResult(){if(!result)return;await navigator.clipboard?.writeText(result);setCopied(true);setTimeout(()=>setCopied(false),1500)}
 function savePersonalDate(){const title=personalTitle.trim();if(!title||!personalDate)return;const item:PersonalDate={id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,title,date:personalDate,note:personalNote.trim(),category:personalCategory,repeatYearly};setPersonalDates(items=>[...items,item].sort((a,b)=>a.date.localeCompare(b.date)));setPersonalTitle('');setPersonalDate('');setPersonalNote('');setPersonalCategory('Reminder');setRepeatYearly(false);setShowDateForm(false)}
 const nav=[{id:'home' as Tab,label:lang==='en'?'Today':'आज',icon:House},{id:'calendar' as Tab,label:lang==='en'?'Calendar':'पात्रो',icon:CalendarDays},{id:'convert' as Tab,label:lang==='en'?'Convert':'रूपान्तरण',icon:ArrowLeftRight},{id:'festivals' as Tab,label:lang==='en'?'Festivals':'चाडपर्व',icon:CalendarHeart},{id:'tools' as Tab,label:lang==='en'?'Tools':'उपकरण',icon:Grid2X2}];
 const bsParts=bsInput.split('-').map(Number); const bsYear=bsParts[0]||2083, bsMonth=bsParts[1]||1, bsDay=bsParts[2]||1; let bsMonthLength=30; try{bsMonthLength=getBsDate(bsYear,bsMonth,1).monthLength}catch{}
 const selectStyle={} as const;
 return <main className={dark?'app dark':'app light'}>
  <aside className="rail"><div className="brand"><div className="brand-mark">स</div><span>SAMVAT</span></div><div className="rail-label">{tr('YOUR CALENDAR',lang)}</div>{nav.map(n=><button key={n.id} onClick={()=>setTab(n.id)} className={`rail-link ${tab===n.id?'active':''}`}><n.icon size={19}/><span>{n.label}</span></button>)}<div className="rail-bottom"><button className="icon-btn" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>} </button><button className="icon-btn" onClick={()=>setLang(lang==='en'?'ne':'en')} aria-label="Change language"><Languages size={18}/></button></div></aside>
  <section className="workspace"><header className="topbar"><button className="mobile-brand" onClick={()=>setTab('home')}><span className="brand-mark">स</span><b>SAMVAT</b></button><div className="crumb">{nav.find(n=>n.id===tab)?.label}<span> / </span><small>{tr('Rooted in time',lang)}</small></div><div className="top-actions"><span className="live-dot"/><span className="npt">{time} NPT</span><button className="icon-btn desktop-only" onClick={()=>setLang(lang==='en'?'ne':'en')}><Languages size={17}/></button><button className="icon-btn desktop-only" onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button><button className="icon-btn mobile-only" onClick={()=>setMobileMenu(!mobileMenu)}>{mobileMenu?<X/>:<Menu/>}</button></div></header>
  {mobileMenu&&<div className="mobile-menu">{nav.map(n=><button key={n.id} onClick={()=>{setTab(n.id);setMobileMenu(false)}}><n.icon size={18}/>{n.label}</button>)}<button onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}{tr('Theme',lang)}</button><button onClick={()=>setLang(lang==='en'?'ne':'en')}><Languages/>{tr('Language',lang)}</button></div>}
  <div className="content">
  {tab==='home'&&<><div className="eyebrow"><Sparkles size={14}/> THE NEPALI CALENDAR, REIMAGINED</div><div className="hero-title"><h1>{lang==='en'?<>Time, in its<br/><em>truest form.</em></>:<>समयको आफ्नै<br/><em>लय।</em></>}</h1><p>{lang==='en'?'A thoughtful space for Nepal’s time, traditions and everyday moments.':'नेपालको समय, संस्कृति र दैनिक जीवनको लागि एक सुन्दर पात्रो।'}</p></div><div className="today-card"><div className="today-top"><span>{tr('TODAY IN BIKRAM SAMBAT',lang)}</span><span className="today-pill"><span className="live-dot"/> {tr('LIVE · NPT',lang)}</span></div><div className="today-main"><div><div className="bs-big">{now?nep(bs.day):'—'}</div><div className="bs-month">{getMonthName(bs.month,lang)} <span>{lang==='en'?bs.year:nep(bs.year)}</span></div><div className="today-ad">{now?formatGregorian(todayAd,lang):tr('Loading date',lang)} <span>· AD</span></div></div><div className="clock-display"><span className="clock-kicker"><span className="live-dot"/> {lang==='ne'?'नेपालको प्रत्यक्ष समय':'NEPAL LIVE TIME'}</span><strong>{time}</strong><span className="clock-zone">NPT · UTC+05:45</span><span className="clock-date">{now?new Intl.DateTimeFormat(lang==='ne'?'ne-NP-u-nu-deva':'en-GB',{timeZone:'Asia/Kathmandu',weekday:'long',day:'numeric',month:'long'}).format(now):'—'}</span></div></div><div className="today-footer"><div><Clock3 size={15}/><span>{tr('NEPAL STANDARD TIME',lang)}</span><b>{time}</b></div><button onClick={goToday}>{tr('Open calendar',lang)} <ArrowUpRight size={15}/></button></div></div><div className="section-head"><div><span className="eyebrow">{tr('YOUR EVERYDAY COMPANION',lang)}</span><h2>{tr('Explore SAMVAT',lang)}</h2></div><span className="muted">{tr('Made for every day.',lang)}</span></div><div className="quick-grid"><button className="quick-card" onClick={()=>setTab('calendar')}><div className="quick-icon red"><CalendarDays/></div><b>{tr('Calendar',lang)}</b><span>{tr('Explore the Nepali months',lang)}</span><ArrowUpRight className="quick-arrow" size={16}/></button><button className="quick-card" onClick={()=>setTab('convert')}><div className="quick-icon gold"><ArrowLeftRight/></div><b>{tr('Date converter',lang)}</b><span>{tr('Move between BS and AD',lang)}</span><ArrowUpRight className="quick-arrow" size={16}/></button><button className="quick-card" onClick={()=>setTab('festivals')}><div className="quick-icon green"><CalendarHeart/></div><b>{tr('Festivals',lang)}</b><span>{tr('Celebrate what matters',lang)}</span><ArrowUpRight className="quick-arrow" size={16}/></button></div></>}
  {tab==='calendar'&&<><div className="page-heading"><div><div className="eyebrow">{tr('THE NEPALI PATR0',lang)}</div><h1>{tr('Your calendar',lang)}<span className="period">.</span></h1><p>{tr('Every day, in both calendars.',lang)}</p></div><button className="outline-btn" onClick={goToday}>{tr('Today',lang)}</button></div><div className="calendar-panel"><div className="calendar-toolbar"><div><h2>{getMonthName(viewMonth,lang)} <span>{lang==='ne'?nep(viewYear):viewYear}</span></h2><p>{tr('Bikram Sambat calendar',lang)}</p></div><div className="calendar-picker-controls"><select aria-label={lang==='ne'?'वर्ष छान्नुहोस्':'Choose year'} value={viewYear} onChange={e=>{setViewYear(Number(e.target.value));setSelected(null)}}>{Array.from({length:299},(_,i)=>1901+i).map(y=><option key={y} value={y}>{lang==='ne'?nep(y):y}</option>)}</select><select aria-label={lang==='ne'?'महिना छान्नुहोस्':'Choose month'} value={viewMonth} onChange={e=>{setViewMonth(Number(e.target.value));setSelected(null)}}>{Array.from({length:12},(_,i)=>i+1).map(m=><option key={m} value={m}>{lang==='ne'?MONTHS_NE[m-1]:MONTHS_EN[m-1]}</option>)}</select><div className="month-controls"><button className="icon-btn" aria-label={tr('Previous month',lang)} onClick={()=>shiftMonth(-1)}><ChevronLeft/></button><button className="icon-btn" aria-label={tr('Next month',lang)} onClick={()=>shiftMonth(1)}><ChevronRight/></button></div></div></div><div className="weekdays">{(lang==='en'?weekdays:nepWeekdays).map(x=><span key={x}>{x}</span>)}</div><div className="calendar-grid">{grid?.flatMap((week,i)=>week.map((day,j)=><button key={`${i}-${j}`} disabled={day.outside} onClick={()=>setSelected(day.day)} className={`day-cell ${day.outside?'outside':''} ${day.today?'is-today':''} ${selected===day.day?'is-selected':''} ${day.weekend?'weekend':''}`}><span>{lang==='en'?day.day:nep(day.day)}</span>{day.today&&<i/>}</button>))}</div><div className="calendar-legend"><span><i className="legend-today"/>{tr('Today',lang)}</span><span><i className="legend-selected"/>{tr('Selected date',lang)}</span><span className="muted">{tr('Select a date to explore',lang)}</span></div>{selected&&<div className="selected-info"><div><span>{tr('SELECTED DATE',lang)}</span><b>{lang==='ne'?`${nep(selected)} ${getMonthName(viewMonth,'ne')} ${nep(viewYear)} वि.सं.`:`${selected} ${getMonthName(viewMonth,'en')} ${viewYear} BS`}</b></div><div><span>{tr('GREGORIAN DATE',lang)}</span><b>{bsToAdIso(getBsDate(viewYear,viewMonth,selected))}</b></div></div>}</div></>}
  {tab==='convert'&&<><div className="page-heading"><div><div className="eyebrow">{tr('TWO CALENDARS, ONE MOMENT',lang)}</div><h1>{tr('Date converter',lang)}<span className="period">.</span></h1><p>{tr('Move seamlessly between Bikram Sambat and Gregorian dates.',lang)}</p></div></div><div className="converter-card"><div className="direction-switch"><button className={direction==='ad'?'chosen':''} onClick={()=>{setDirection('ad');setResult('')}}>AD <span>→</span> BS</button><button className={direction==='bs'?'chosen':''} onClick={()=>{setDirection('bs');setResult('')}}>BS <span>→</span> AD</button></div><label className="field-label">{tr(direction==='ad'?'GREGORIAN DATE (AD)':'BIKRAM SAMBAT DATE (BS)',lang)}</label>{direction==='ad'?<input className="date-input" type="date" value={adInput} onChange={e=>setAdInput(e.target.value)}/>:<div className="bs-inputs bs-date-picker"><select aria-label={lang==='ne'?'वर्ष':'BS year'} value={bsYear} onChange={e=>{const y=Number(e.target.value);let max=30;try{max=getBsDate(y,bsMonth,1).monthLength}catch{}setBsInput(`${y}-${pad(bsMonth)}-${pad(Math.min(bsDay,max))}`)}}>{Array.from({length:299},(_,i)=>1901+i).map(y=><option key={y} value={y}>{lang==='ne'?nep(y):y}</option>)}</select><select aria-label={lang==='ne'?'महिना':'BS month'} value={bsMonth} onChange={e=>{const m=Number(e.target.value);let max=30;try{max=getBsDate(bsYear,m,1).monthLength}catch{}setBsInput(`${bsYear}-${pad(m)}-${pad(Math.min(bsDay,max))}`)}}>{Array.from({length:12},(_,i)=>i+1).map(m=><option key={m} value={m}>{lang==='ne'?MONTHS_NE[m-1]:MONTHS_EN[m-1]}</option>)}</select><select aria-label={lang==='ne'?'गते':'BS day'} value={bsDay} onChange={e=>setBsInput(`${bsYear}-${pad(bsMonth)}-${pad(Number(e.target.value))}`)}>{Array.from({length:bsMonthLength},(_,i)=>i+1).map(d=><option key={d} value={d}>{lang==='ne'?nep(d):d}</option>)}</select></div>}<button className="primary-btn full" onClick={convert}>{tr('Convert date',lang)} <ArrowUpRight size={17}/></button>{result&&<div className="result-box"><span>{tr('CONVERSION RESULT',lang)}</span><div>{result}</div><button className="icon-btn" onClick={copyResult}>{copied?<Check size={17}/>:<Copy size={17}/>}</button></div>}<p className="range-note">{tr('Conversion is limited to the verified date range supported by the calendar engine.',lang)}</p></div></>}
  {tab==='festivals'&&(()=>{
   const availableYears = [2082, 2083, 2084];
   const holidays = holidayYear===2082 ? MOHA_2082_HOLIDAYS : holidayYear===2083 ? NRB_2083_HOLIDAYS : [];
   const archiveUrl = holidayYear===2082 ? 'https://www.moha.gov.np/en/post/government-and-public-holidays-in-2082-2' : holidayYear===2083 ? 'https://moha.gov.np/en/page/government-and-public-holidays-in-2083' : '';
   const getBs = (date:string) => { try { return adToBs(date); } catch { return null; } };
   const isNational = (item:NrbHoliday) => /national/i.test(item.scope);
   const filteredHolidays = holidays.filter(item=>{
    const bsDate = item.start ? getBs(item.start) : null;
    const categoryMatch = holidayFilter==='all' ||
      (holidayFilter==='pending' && !item.start) ||
      (holidayFilter==='national' && !!item.start && isNational(item)) ||
      (holidayFilter==='regional' && !!item.start && !isNational(item));
    const monthMatch = holidayMonth===0 || (bsDate?.month===holidayMonth);
    const searchMatch = !holidaySearch.trim() || `${item.name} ${item.scope}`.toLowerCase().includes(holidaySearch.trim().toLowerCase());
    return categoryMatch && monthMatch && searchMatch;
   }).sort((a,b)=>{
    if(!a.start) return 1; if(!b.start) return -1;
    return a.start.localeCompare(b.start);
   });
   const datedCount=holidays.filter(x=>x.start).length;
   const nationalCount=holidays.filter(x=>x.start && isNational(x)).length;
   const pendingCount=holidays.filter(x=>!x.start).length;
   return <>
    <div className="page-heading holiday-page-heading">
     <div><div className="eyebrow">NEPAL · OFFICIAL HOLIDAY CALENDAR</div><h1>Holidays & Festivals<span className="period">.</span></h1><p>Explore Nepal’s government holiday notices, festivals and year-wise holiday archives.</p></div>
     <div className="holiday-year-actions"><label className="holiday-year-select"><span>BS YEAR</span><select value={holidayYear} onChange={e=>{setHolidayYear(Number(e.target.value));setHolidayMonth(0);setHolidayFilter('all');setHolidaySearch('')}}>{availableYears.map(y=><option key={y} value={y}>{y} BS</option>)}</select></label><a className="holiday-archive-link" href={`/holidays/${holidayYear}/`}>Open shareable year page <ArrowUpRight size={13}/></a></div>
    </div>
    <div className="holiday-summary holiday-summary-four">
     <div><b>{holidays.length}</b><span>Listed entries</span></div>
     <div><b>{nationalCount}</b><span>National scope entries</span></div>
     <div><b>{datedCount}</b><span>With published dates</span></div>
     <div><b>{pendingCount}</b><span>Date to be announced</span></div>
    </div>
    <section className="holiday-controls">
     <div className="holiday-filter-heading"><span>FILTER HOLIDAYS</span><button onClick={()=>{setHolidayFilter('all');setHolidayMonth(0);setHolidaySearch('')}}>Reset filters</button></div>
     <div className="holiday-filters holiday-filter-list">
      <button className={holidayFilter==='all'?'active':''} onClick={()=>setHolidayFilter('all')}>All</button>
      <button className={holidayFilter==='national'?'active':''} onClick={()=>setHolidayFilter('national')}>National scope</button>
      <button className={holidayFilter==='regional'?'active':''} onClick={()=>setHolidayFilter('regional')}>Regional / community</button>
      <button className={holidayFilter==='pending'?'active':''} onClick={()=>setHolidayFilter('pending')}>Date pending</button>
     </div>
     <div className="holiday-secondary-filters">
      <label className="holiday-month-select"><span>NEPALI MONTH</span><select value={holidayMonth} onChange={e=>setHolidayMonth(Number(e.target.value))}><option value={0}>All months</option>{MONTHS_EN.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label>
      <label className="holiday-search"><Search size={16}/><input value={holidaySearch} onChange={e=>setHolidaySearch(e.target.value)} placeholder="Search holidays and festivals..."/>{holidaySearch&&<button type="button" onClick={()=>setHolidaySearch('')} aria-label="Clear search"><X size={15}/></button>}</label>
     </div>
    </section>
    <div className="holiday-results-heading"><b>{filteredHolidays.length} results</b><span>{holidayYear} BS · Sorted by date</span></div>
    {holidayYear===2084 && <div className="holiday-year-notice"><Info size={18}/><div><b>Upcoming holiday year</b><p>The official 2084 government holiday notice has not been published in the sources checked. SAMVAT will show dates here after an official notice is released; no dates are estimated.</p></div></div>}
    <div className="official-holiday-list">{holidayYear!==2084 ? (<>
     {filteredHolidays.map(item=>{const bsDate=item.start?getBs(item.start):null;const dateText=bsDate?`${bsDate.long({lang,weekday:true})}${item.end?` — ${adToBs(item.end).long({lang,weekday:true})}`:''}`:(lang==='ne'?'मिति घोषणा हुन बाँकी':'Date to be announced');const national=item.start&&isNational(item);return <article className="official-holiday-item" key={item.id}>
      <div className="official-holiday-date">{bsDate?<><b>{lang==='ne'?nep(bsDate.day):bsDate.day}</b><span>{getMonthName(bsDate.month,lang)}</span></>:<CalendarHeart size={20}/>}</div>
      <div className="official-holiday-copy"><b>{item.name}</b><span>{dateText}</span><small>{item.scope}</small></div>
      <span className={`official-holiday-tag ${!item.start?'tba':national?'national':'regional'}`}>{!item.start?'Pending':national?'National scope':'Regional / community'}</span>
     </article>})}
     {filteredHolidays.length===0&&<div className="holiday-no-results">No matching holidays found. Try changing your filters.</div>}
    </>) : null}</div>
    <div className="official-source-note"><Info size={17}/><div><b>Official sources · Ministry of Home Affairs and Nepal Rastra Bank</b><span>Government public holidays should be checked against the Ministry of Home Affairs notice. The 2083 list displayed above is the Nepal Rastra Bank holiday list and may include banking schedules or group-specific entries; it is not a replacement for the Government of Nepal public-holiday notice. Historical and future years link to their available official notices.</span>{holidayYear===2083 && <><a href="https://moha.gov.np/en/page/government-and-public-holidays-in-2083" target="_blank" rel="noreferrer">View MoHA government holiday notice <ExternalLink size={13}/></a><a href={NRB_2083_SOURCE} target="_blank" rel="noreferrer">View NRB 2083 banking holiday list <ExternalLink size={13}/></a></>}{holidayYear===2082 && <a href="https://www.moha.gov.np/en/post/government-and-public-holidays-in-2082-2" target="_blank" rel="noreferrer">View MoHA 2082 notice <ExternalLink size={13}/></a>}</div></div>
   <section className="personal-dates">
    <div className="personal-head"><div><div className="eyebrow">{lang==='ne'?'तपाईंका निजी मितिहरू':'YOUR PRIVATE DATES'}</div><h2>{tr('My important dates',lang)}</h2><p>{tr('Private reminders saved only in this browser.',lang)}</p></div><button className="primary-btn add-date-btn" onClick={()=>setShowDateForm(v=>!v)}><CalendarHeart size={16}/>{tr('Add date',lang)}</button></div>
    {showDateForm&&<div className="personal-form"><div className="personal-form-grid"><label><span className="field-label">{tr('Title',lang)}</span><input className="date-input" value={personalTitle} onChange={e=>setPersonalTitle(e.target.value)} placeholder={lang==='ne'?'जस्तै: आमाको जन्मदिन':'e.g. Mom’s birthday'} maxLength={80}/></label><label><span className="field-label">{tr('Date',lang)}</span><input className="date-input" type="date" value={personalDate} onChange={e=>setPersonalDate(e.target.value)}/></label><label><span className="field-label">{lang==='ne'?'प्रकार':'CATEGORY'}</span><select className="date-input" value={personalCategory} onChange={e=>setPersonalCategory(e.target.value as PersonalDate['category'])}><option value="Birthday">{tr('Birthday',lang)}</option><option value="Anniversary">{tr('Anniversary',lang)}</option><option value="Reminder">{tr('Reminder',lang)}</option></select></label><label><span className="field-label">{tr('Note (optional)',lang)}</span><input className="date-input" value={personalNote} onChange={e=>setPersonalNote(e.target.value)} placeholder={lang==='ne'?'थप विवरण':'Add a note'} maxLength={240}/></label></div><label className="repeat-toggle"><input type="checkbox" checked={repeatYearly} onChange={e=>setRepeatYearly(e.target.checked)}/><span>{lang==='ne'?'हरेक वर्ष दोहोर्याउनुहोस्':'Repeat every year'}</span></label><div className="personal-form-actions"><button className="outline-btn" onClick={()=>setShowDateForm(false)}>{lang==='ne'?'रद्द':'Cancel'}</button><button className="primary-btn" onClick={savePersonalDate} disabled={!personalTitle.trim()||!personalDate}>{tr('Save date',lang)}</button></div></div>}
    {!personalDates.length?<div className="personal-empty"><div className="personal-empty-icon"><CalendarHeart size={25}/></div><b>{lang==='ne'?'अहिलेसम्म कुनै व्यक्तिगत मिति छैन।':'No personal dates yet.'}</b><span>{lang==='ne'?'जन्मदिन, वार्षिकोत्सव वा सम्झना थप्नुहोस्।':'Add birthdays, anniversaries or reminders.'}</span><button className="text-action" onClick={()=>setShowDateForm(true)}>{tr('Add date',lang)} <ArrowUpRight size={14}/></button></div>:<div className="personal-list">{personalDates.map(item=><article className="personal-item" key={item.id}><div className="personal-date-badge"><b>{new Date(`${item.date}T12:00:00`).getDate()}</b><span>{new Intl.DateTimeFormat(lang==='ne'?'ne-NP':'en-US',{month:'short'}).format(new Date(`${item.date}T12:00:00`))}</span></div><div className="personal-copy"><b>{item.title}</b><span>{tr(item.category,lang)}{item.repeatYearly?(lang==='ne'?' · हरेक वर्ष':' · Every year'):''} · {new Intl.DateTimeFormat(lang==='ne'?'ne-NP':'en-GB',{dateStyle:'long'}).format(new Date(`${item.date}T12:00:00`))}</span>{item.note&&<small>{item.note}</small>}</div><button className="icon-btn" title={tr('Delete',lang)} aria-label={tr('Delete',lang)} onClick={()=>setPersonalDates(items=>items.filter(x=>x.id!==item.id))}><X size={16}/></button></article>)}</div>}
    <div className="privacy-note"><span className="live-dot"/>{tr('Saved in this browser only',lang)} · {lang==='ne'?'सर्भरमा अपलोड हुँदैन':'Never uploaded to a server'}</div>
   </section>
</>;
  })()}
  {tab==='tools'&&<><div className="page-heading"><div><div className="eyebrow">{tr('SMALL TOOLS, EVERYDAY CLARITY',lang)}</div><h1>{tr('Calendar tools',lang)}<span className="period">.</span></h1><p>{tr('Useful date calculations, kept simple.',lang)}</p></div></div><div className="tool-grid"><div className="tool-card"><div className="quick-icon gold"><Cake/></div><h2>{tr('Age calculator',lang)}</h2><p>{tr('Calculate the time between your birth date and today.',lang)}</p><label className="field-label">{tr('DATE OF BIRTH',lang)}</label><input className="date-input" type="date" value={birth} onChange={e=>setBirth(e.target.value)}/><div className="tool-result">{(()=>{const b=new Date(`${birth}T12:00:00`),n=new Date();if(Number.isNaN(+b)||b>n)return tr('Enter a valid birth date',lang);let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}return lang==='ne'?`${nep(y)} वर्ष · ${nep(m)} महिना · ${nep(d)} दिन`:`${y} years · ${m} months · ${d} days`})()}</div></div><div className="tool-card"><div className="quick-icon green"><CalendarRange/></div><h2>{tr('Date difference',lang)}</h2><p>{tr('Find the number of days between two dates.',lang)}</p><label className="field-label">{tr('START DATE',lang)}</label><input className="date-input" type="date" value={from} onChange={e=>setFrom(e.target.value)}/><label className="field-label">{tr('END DATE',lang)}</label><input className="date-input" type="date" value={to} onChange={e=>setTo(e.target.value)}/><div className="tool-result">{Number.isNaN(+new Date(from))||Number.isNaN(+new Date(to))?tr('Enter valid dates',lang):lang==='ne'?`${nep(Math.abs(Math.round((new Date(`${to}T12:00:00`).getTime()-new Date(`${from}T12:00:00`).getTime())/86400000)))} दिनको अन्तर`:`${Math.abs(Math.round((new Date(`${to}T12:00:00`).getTime()-new Date(`${from}T12:00:00`).getTime())/86400000))} days apart`}</div></div></div></>}
  </div><footer><div className="footer-brand"><span className="brand-mark">स</span><div><b>SAMVAT</b><span>{tr('Rooted in Time. Inspired by Tradition.',lang)}</span></div></div><div className="footer-meta">{tr('Free · Private · Offline-ready',lang)}<br/>{tr('Created by',lang)} <a href="https://bparash.com.np" target="_blank" rel="noreferrer">Parash Bhattarai <ArrowUpRight size={12}/></a></div></footer>
  </section><nav className="bottom-nav">{nav.map(n=><button key={n.id} onClick={()=>setTab(n.id)} className={tab===n.id?'active':''}><n.icon size={20}/><span>{n.label}</span></button>)}</nav>
 </main>
}
