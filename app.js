const $=id=>document.getElementById(id);
const KEY="my-planner-tasks-v1";
let tasks=JSON.parse(localStorage.getItem(KEY)||"[]");
let view="today";
const today=()=>new Date().toLocaleDateString("en-CA");
$("taskDate").value=today(); $("dateFilter").value=today();

function save(){localStorage.setItem(KEY,JSON.stringify(tasks));render();}
function taskDateTime(t){return new Date(`${t.date}T${t.time}:00`);}
function visibleTasks(){
 const selected=$("dateFilter").value||today();
 return tasks.filter(t=>view==="all" || (view==="today" && t.date===selected) || (view==="upcoming" && t.date>=today() && !t.done))
 .sort((a,b)=>taskDateTime(a)-taskDateTime(b));
}
function render(){
 const list=$("taskList");list.innerHTML="";
 const shown=visibleTasks();
 shown.forEach(t=>{
  const row=document.createElement("div");row.className="task"+(t.done?" done":"");
  const check=document.createElement("input");check.type="checkbox";check.checked=t.done;check.setAttribute("aria-label","Mark task complete");check.addEventListener("change",()=>{t.done=check.checked;save();});
  const main=document.createElement("div");main.className="task-main";
  const name=document.createElement("div");name.className="task-name";name.textContent=t.name;
  const meta=document.createElement("div");meta.className="meta";meta.textContent=`${t.date} · ${t.time}`;
  main.append(name,meta);
  const badge=document.createElement("span");badge.className="priority "+t.priority;badge.textContent=t.priority;
  const del=document.createElement("button");del.className="delete";del.textContent="×";del.setAttribute("aria-label","Delete task");del.addEventListener("click",()=>{tasks=tasks.filter(x=>x.id!==t.id);save();});
  row.append(check,main,badge,del);list.append(row);
 });
 $("emptyState").hidden=shown.length>0;
 $("listHeading").textContent=view==="today"?"Today's timetable":view==="upcoming"?"Upcoming tasks":"All tasks";
 const todays=tasks.filter(t=>t.date===today());const completed=todays.filter(t=>t.done).length;
 $("progressCount").textContent=`${completed} / ${todays.length}`;
 $("progressBar").style.width=(todays.length?completed/todays.length*100:0)+"%";
 document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{view=b.dataset.view;render();}));
$("dateFilter").addEventListener("change",()=>{if(view!=="today")view="today";render();});
$("taskForm").addEventListener("submit",e=>{
 e.preventDefault();
 const task={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name:$("taskName").value.trim(),date:$("taskDate").value,time:$("taskTime").value,priority:$("taskPriority").value,remind:Number($("remind").value),done:false};
 if(!task.name||!task.date||!task.time)return;
 tasks.push(task);$("taskName").value="";save();scheduleReminder(task);
});
async function enableNotifications(){
 if(!("Notification" in window)){alert("This browser does not support notifications.");return;}
 const permission=await Notification.requestPermission();
 if(permission==="granted"){alert("Notifications are enabled. Keep this app available for reminders.");}
 else alert("Notifications were not enabled. You can change this in your browser settings.");
}
$("notifyBtn").addEventListener("click",enableNotifications);
function scheduleReminder(t){
 if(!("Notification" in window)||Notification.permission!=="granted")return;
 const when=taskDateTime(t).getTime()-t.remind*60000;const delay=when-Date.now();
 if(delay>0 && delay<2147480000){
  setTimeout(()=>{if(!t.done)new Notification("My Planner",{body:`${t.name} · ${t.time}`});},delay);
 }
}
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
tasks.filter(t=>!t.done).forEach(scheduleReminder);
render();