const $=id=>document.getElementById(id);
const RUNS=["Outdoor Run","Treadmill Run","Easy Run","Steady Run","Long Run","Recovery Run","Brisk Walk","Race / Event"];
const SPORTS=["Football","Futsal","Badminton","Basketball","Volleyball","Pingpong"];
let records=JSON.parse(localStorage.getItem("adarRecords")||"[]"), gpsWatch=null, gpsStart=null, gpsDistance=0, gpsLast=null;
$("date").value=new Date().toISOString().slice(0,10);
function save(){localStorage.setItem("adarRecords",JSON.stringify(records));render()}
function isRun(a){return RUNS.includes(a)}
function pace(r){if(!r.distance||!r.duration||!isRun(r.activity)||r.activity==="Brisk Walk")return "";let p=r.duration/r.distance;return `${Math.floor(p)}:${String(Math.round((p%1)*60)).padStart(2,"0")} /km`}
function render(){
 $("totalActivities").textContent=records.length;
 let run=records.filter(r=>isRun(r.activity)&&r.activity!=="Brisk Walk"), sports=records.filter(r=>SPORTS.includes(r.activity));
 let km=run.reduce((s,r)=>s+(+r.distance||0),0);
 $("totalDistance").innerHTML=km.toFixed(2)+' <i>km</i>';$("runCount").textContent=run.length;$("sportCount").textContent=sports.length;
 $("loadTotal").textContent=records.reduce((s,r)=>s+(+r.duration||0)*(+r.rpe||0),0);
 const latest=records[0];$("latest").innerHTML=latest?itemHTML(latest):"Belum ada rekod. Mulakan dengan merekod aktiviti pertama.";
 $("historyList").innerHTML=records.length?records.map(itemHTML).join(""):'Tiada rekod lagi.';
}
function itemHTML(r){return `<div class="activity"><div><b>${esc(r.activity)}</b><small>${esc(r.date)} · ${r.duration||0} min · RPE ${r.rpe||"-"}</small>${r.notes?`<small>${esc(r.notes)}</small>`:""}</div><strong>${r.distance?Number(r.distance).toFixed(2)+" km":""}${pace(r)?`<small>${pace(r)}</small>`:""}</strong></div>`}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");["home","log","history"].forEach(x=>$(x).classList.toggle("hidden",x!==b.dataset.tab));if(b.dataset.tab==="history")render()});
$("rpe").oninput=()=> $("rpeVal").textContent=$("rpe").value;
$("save").onclick=()=>{let duration=+$("duration").value;if(!duration){alert("Sila masukkan tempoh aktiviti.");return}
 records.unshift({id:Date.now(),activity:$("activity").value,date:$("date").value,duration,distance:$("distance").value,hr:$("hr").value,rpe:$("rpe").value,notes:$("notes").value});
 save();$("duration").value=$("distance").value=$("hr").value=$("notes").value="";$("gpsStatus").textContent="Aktiviti berjaya disimpan pada peranti ini.";document.querySelector('[data-tab="home"]').click()};
function haversine(a,b){const rad=x=>x*Math.PI/180,R=6371,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),x=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
$("gps").onclick=()=>{
 if(!navigator.geolocation){$("gpsStatus").textContent="GPS tidak disokong oleh pelayar ini.";return}
 if(gpsWatch!==null){navigator.geolocation.clearWatch(gpsWatch);gpsWatch=null;let mins=Math.max(1,Math.round((Date.now()-gpsStart)/60000));$("duration").value=mins;$("distance").value=gpsDistance.toFixed(2);$("activity").value="Outdoor Run";$("gps").textContent="● Mula GPS larian";$("gpsStatus").textContent="GPS dihentikan. Semak rekod dan tekan Simpan aktiviti.";return}
 gpsStart=Date.now();gpsDistance=0;gpsLast=null;$("gps").textContent="■ Hentikan GPS";$("gpsStatus").textContent="Sedang mendapatkan lokasi… pastikan GPS telefon aktif.";
 gpsWatch=navigator.geolocation.watchPosition(pos=>{let p={lat:pos.coords.latitude,lon:pos.coords.longitude};if(gpsLast){let d=haversine(gpsLast,p);if(d<0.15)gpsDistance+=d}gpsLast=p;let mins=(Date.now()-gpsStart)/60000,pace=mins>0&&gpsDistance>0?mins/gpsDistance:0;$("gpsStatus").textContent=`GPS aktif · ${gpsDistance.toFixed(2)} km · ${Math.floor(pace)}:${String(Math.floor((pace%1)*60)).padStart(2,"0")} min/km`},err=>{$("gpsStatus").textContent="Lokasi tidak dapat dibaca: "+err.message},{enableHighAccuracy:true,maximumAge:1000,timeout:15000});
};
$("export").onclick=()=>{let rows=[["date","activity","duration_min","distance_km","avg_hr","rpe","notes"],...records.map(r=>[r.date,r.activity,r.duration,r.distance,r.hr,r.rpe,r.notes])];let csv=rows.map(row=>row.map(x=>'"'+String(x??"").replace(/"/g,'""')+'"').join(",")).join("\n");let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="adar-run-records.csv";a.click();URL.revokeObjectURL(a.href)};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();