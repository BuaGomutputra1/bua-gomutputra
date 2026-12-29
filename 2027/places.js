/* Where friends might be, and which clock they're on. Anything not listed uses the clock of the phone they're holding. */
const PLACES=`Asia/Bangkok:Bangkok,Chiang Mai,Phuket,Pattaya,Hua Hin,Khon Kaen,Thailand,กรุงเทพ,กรุงเทพฯ,เชียงใหม่,ภูเก็ต,ไทย
Asia/Taipei:Taipei,Taichung,Kaohsiung,Tainan,Taiwan,台北,臺北
America/Los_Angeles:Los Angeles,LA,San Francisco,SF,San Diego,Seattle,Portland,Las Vegas,Irvine,Pasadena,San Jose,Berkeley,Sacramento,Santa Monica,California
America/New_York:New York,New York City,NYC,Brooklyn,Boston,Washington DC,Philadelphia,Miami,Atlanta,Orlando,Detroit,Pittsburgh,New Jersey
Europe/London:London,Manchester,Edinburgh,Oxford,Cambridge,Bristol,Birmingham,Leeds,Glasgow,UK,England,Scotland,United Kingdom
America/Chicago:Chicago,Houston,Dallas,Austin,Minneapolis,Nashville,New Orleans,Texas
America/Denver:Denver,Salt Lake City,Boulder,Colorado
America/Phoenix:Phoenix,Arizona
Pacific/Honolulu:Honolulu,Hawaii
America/Toronto:Toronto,Montreal,Ottawa
America/Vancouver:Vancouver
America/Mexico_City:Mexico City
America/Bogota:Bogota,Colombia
America/Sao_Paulo:Sao Paulo,Rio de Janeiro
America/Argentina/Buenos_Aires:Buenos Aires,Argentina
Asia/Tokyo:Tokyo,Osaka,Kyoto,Sapporo,Fukuoka,Japan
Asia/Seoul:Seoul,Busan,South Korea,Korea
Asia/Hong_Kong:Hong Kong
Asia/Macau:Macau
Asia/Shanghai:Shanghai,Beijing,Shenzhen,Guangzhou,Chengdu,China
Asia/Singapore:Singapore
Asia/Kuala_Lumpur:Kuala Lumpur,Penang,Malaysia
Asia/Jakarta:Jakarta
Asia/Makassar:Bali
Asia/Manila:Manila,Cebu,Philippines
Asia/Ho_Chi_Minh:Ho Chi Minh City,Hanoi,Da Nang,Vietnam
Asia/Phnom_Penh:Phnom Penh,Cambodia
Asia/Vientiane:Vientiane,Laos
Asia/Yangon:Yangon,Myanmar
Asia/Kolkata:Mumbai,Delhi,New Delhi,Bangalore,Chennai,Kolkata,India
Asia/Kathmandu:Kathmandu,Nepal
Asia/Colombo:Colombo,Sri Lanka
Asia/Karachi:Karachi,Lahore,Pakistan
Asia/Dhaka:Dhaka,Bangladesh
Asia/Dubai:Dubai,Abu Dhabi
Asia/Qatar:Doha,Qatar
Asia/Riyadh:Riyadh,Saudi Arabia
Asia/Jerusalem:Tel Aviv,Jerusalem,Israel
Europe/Istanbul:Istanbul,Turkey
Europe/Paris:Paris,Lyon,Nice,France
Europe/Berlin:Berlin,Munich,Hamburg,Frankfurt,Germany
Europe/Madrid:Madrid,Barcelona,Spain
Europe/Rome:Rome,Milan,Florence,Venice,Italy
Europe/Amsterdam:Amsterdam,Rotterdam,Netherlands
Europe/Brussels:Brussels,Belgium
Europe/Zurich:Zurich,Geneva,Lausanne,Switzerland
Europe/Vienna:Vienna,Austria
Europe/Prague:Prague
Europe/Copenhagen:Copenhagen,Denmark
Europe/Stockholm:Stockholm,Sweden
Europe/Oslo:Oslo,Norway
Europe/Helsinki:Helsinki,Finland
Europe/Dublin:Dublin,Ireland
Europe/Lisbon:Lisbon,Porto,Portugal
Europe/Athens:Athens,Greece
Europe/Warsaw:Warsaw,Poland
Atlantic/Reykjavik:Reykjavik,Iceland
Africa/Cairo:Cairo,Egypt
Africa/Nairobi:Nairobi,Kenya
Africa/Lagos:Lagos,Nigeria
Africa/Johannesburg:Cape Town,Johannesburg,South Africa
Australia/Sydney:Sydney,Canberra
Australia/Melbourne:Melbourne
Australia/Brisbane:Brisbane,Gold Coast
Australia/Perth:Perth
Pacific/Auckland:Auckland,Wellington,Queenstown,New Zealand
Pacific/Tarawa:Tarawa`.split('\n').map(l=>{const i=l.indexOf(':');return[l.slice(0,i),l.slice(i+1).split(',')]});
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.]/g,'').trim();
function zoneOf(place){const tries=[plain(place),...place.split(',').map(plain)];for(const t of tries)if(t)for(const[z,n]of PLACES)if(n.some(x=>plain(x)===t))return z;return Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Bangkok'}
/* minutes ahead of UTC on New Year's Eve */
function ahead(z){const d=new Date(Date.UTC(2026,11,31,12)),p={};for(const x of new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(d))p[x.type]=+x.value;return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-d)/6e4)}
/* "Your midnight in Paris comes 6 hours after Jo's." from: minutes ahead of UTC where the sender is */
function apart(place,from,name){const m=from-ahead(zoneOf(place)),a=Math.abs(m),h=Math.floor(a/60),r=a%60,where=place?` in ${place}`:'';
 if(!m)return`You and ${name} share the same midnight.`;
 const s=r===30?(h===1?'an hour and a half':h?`${h} and a half hours`:'half an hour'):r?`${h?`${h} hour${h===1?'':'s'} and `:''}${r} minutes`:h===1?'1 hour':`${h} hours`;return`Your midnight${where} comes ${s} ${m>0?'after':'before'} ${name}'s.`}
/* spell a listed city the usual way: "los angeles" becomes "Los Angeles" */
const tidy=p=>{for(const[,n]of PLACES)for(const x of n)if(plain(x)===plain(p))return x;return p.replace(/^\p{Ll}/u,x=>x.toUpperCase())};
