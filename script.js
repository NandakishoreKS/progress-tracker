/* ---------- PASSWORD SYSTEM ---------- */

let password = localStorage.getItem("journalPassword") || "myjournal@123";

function unlock(){
  if(unlockInput.value === password){
    lockScreen.style.display="none";
    resetAutoLockTimer();
  }else lockMsg.innerText="Incorrect password";
}

/* ---------- AUTO-LOCK ---------- */

let autoLockTimer;
function resetAutoLockTimer(){
  clearTimeout(autoLockTimer);
  autoLockTimer=setTimeout(()=>lockScreen.style.display="flex",
    (settings.lockMinutes||3)*60000);
}
["click","mousemove","keypress","touchstart"].forEach(e=>{
  document.addEventListener(e,resetAutoLockTimer);
});

/* ---------- DATA ---------- */

let entries = JSON.parse(localStorage.getItem("tracker")) || [];
let settings = JSON.parse(localStorage.getItem("settings")) || {
  theme:"light", defaultMood:"😊 Happy", autoSave:true, lockMinutes:3
};
let editingIndex=null;

/* ---------- SETTINGS WINDOW ---------- */

function openSettings(){settingsWindow.classList.remove("hidden");}
function closeSettings(){settingsWindow.classList.add("hidden");}

function applySettings(){
  defaultTheme.value=settings.theme;
  defaultMood.value=settings.defaultMood;
  autoSaveToggle.checked=settings.autoSave;
  lockTime.value=settings.lockMinutes;
  document.body.classList.toggle("dark",settings.theme==="dark");
  moodEl.value=settings.defaultMood;
}

function saveSettings(){
  settings.theme=defaultTheme.value;
  settings.defaultMood=defaultMood.value;
  settings.autoSave=autoSaveToggle.checked;
  settings.lockMinutes=Number(lockTime.value)||3;
  localStorage.setItem("settings",JSON.stringify(settings));
  document.body.classList.toggle("dark",settings.theme==="dark");
  resetAutoLockTimer();
}

/* ---------- CHANGE PASSWORD ---------- */

function changePassword(){
  if(currentPass.value!==password){passMsg.innerText="Current password incorrect";return;}
  if(!newPass.value){passMsg.innerText="New password cannot be empty";return;}
  password=newPass.value;
  localStorage.setItem("journalPassword",password);
  currentPass.value=newPass.value="";
  passMsg.style.color="#9bffb0";
  passMsg.innerText="Password updated";
}

/* ---------- THEME ---------- */

function toggleTheme(){
  document.body.classList.toggle("dark");
  settings.theme=document.body.classList.contains("dark")?"dark":"light";
  saveSettings();
}

/* ---------- STORAGE ---------- */

function persist(){localStorage.setItem("tracker",JSON.stringify(entries));updateChart();}

/* ---------- ENTRY ACTIONS ---------- */

function saveEntry(){
  const t=titleEl.value.trim(), d=detailsEl.value.trim(), m=moodEl.value;
  if(!t||!d) return alert("Please fill all fields");
  const now=new Date();
  const item={title:t,details:d,mood:m,date:now.toLocaleString(),
              day:now.toDateString(),iso:now.toISOString().split("T")[0]};
  if(editingIndex!==null){entries[editingIndex]=item;editingIndex=null;}
  else entries.push(item);
  if(settings.autoSave) persist();
  titleEl.value=detailsEl.value="";
  moodEl.value=settings.defaultMood;
  renderEntries();
}

function deleteEntry(i){
  if(!confirm("Delete this entry?")) return;
  entries.splice(i,1);persist();renderEntries();
}

function editEntry(i){
  const e=entries[i];
  titleEl.value=e.title;detailsEl.value=e.details;moodEl.value=e.mood;
  editingIndex=i;scrollTo({top:0,behavior:"smooth"});
}

/* ---------- FILTERS ---------- */

function clearCalendar(){calendarEl.value="";renderEntries();}

/* ---------- RENDER ---------- */

function moodClass(m){
  return m.includes("Happy")?"happy":
         m.includes("Calm")?"calm":
         m.includes("Productive")?"productive":
         m.includes("Tired")?"tired":
         m.includes("Stressed")?"stressed":"";
}

function renderEntries(){
  const s=searchEl.value.toLowerCase(), d=calendarEl.value;
  entriesEl.innerHTML="";
  const filtered=entries.filter(e =>
    (!d||e.iso===d)&&(
      e.title.toLowerCase().includes(s)||
      e.details.toLowerCase().includes(s)||
      e.mood.toLowerCase().includes(s)
    )
  );
  if(!filtered.length){entriesEl.innerHTML=`<p class="empty">No entries found ✨</p>`;return;}
  const groups={};
  filtered.forEach(e=>groups[e.day]=(groups[e.day]||[]).concat(e));
  Object.keys(groups).forEach(day=>{
    entriesEl.innerHTML+=`<div class="date-label">${day}</div>`;
    groups[day].forEach(e=>{
      const i=entries.indexOf(e);
      entriesEl.innerHTML+=`
        <div class="entry">
          <strong>${e.title}</strong> — <small>${e.date}</small>
          <p>${e.details}</p>
          <span class="mood-tag ${moodClass(e.mood)}">${e.mood}</span>
          <div class="actions">
            <button class="edit-btn" onclick="editEntry(${i})">Edit</button>
            <button class="delete-btn" onclick="deleteEntry(${i})">Delete</button>
          </div>
        </div>`;
    });
  });
}

/* ---------- CHART ---------- */

const ctx=document.getElementById("moodChart");let chart;
function updateChart(){
  const moods={"😊 Happy":0,"😌 Calm":0,"💪 Productive":0,"😔 Tired":0,"😡 Stressed":0};
  entries.forEach(e=>moods[e.mood]++);
  if(chart) chart.destroy();
  chart=new Chart(ctx,{type:"bar",data:{labels:Object.keys(moods),
    datasets:[{data:Object.values(moods)}]}});
}

/* ---------- DOM + INIT ---------- */

const titleEl=document.getElementById("title");
const detailsEl=document.getElementById("details");
const moodEl=document.getElementById("mood");
const searchEl=document.getElementById("search");
const entriesEl=document.getElementById("entries");
const calendarEl=document.getElementById("calendar");
const settingsWindow=document.getElementById("settingsWindow");

["😊 Happy","😌 Calm","💪 Productive","😔 Tired","😡 Stressed"]
  .forEach(m=>moodEl.innerHTML+=`<option value="${m}">${m}</option>`);

applySettings();
renderEntries();
updateChart();
