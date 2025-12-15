const pointsSystem = [25,18,15,12,10,8,6,4,2,1];
let currentRace = 0;

const drivers = [
  {name:"Max Verstappen", team:"Red Bull", weight:0.3, wins:0, points:0, podiums:[]},
  {name:"Lewis Hamilton", team:"Mercedes", weight:0.2, wins:0, points:0, podiums:[]},
  {name:"Charles Leclerc", team:"Ferrari", weight:0.15, wins:0, points:0, podiums:[]},
  {name:"Sergio Perez", team:"Red Bull", weight:0.1, wins:0, points:0, podiums:[]},
  {name:"Lando Norris", team:"McLaren", weight:0.08, wins:0, points:0, podiums:[]},
  {name:"George Russell", team:"Mercedes", weight:0.07, wins:0, points:0, podiums:[]},
  {name:"Carlos Sainz", team:"Ferrari", weight:0.05, wins:0, points:0, podiums:[]},
  {name:"Oscar Piastri", team:"McLaren", weight:0.03, wins:0, points:0, podiums:[]},
  {name:"Fernando Alonso", team:"Aston Martin", weight:0.02, wins:0, points:0, podiums:[]},
  {name:"Lance Stroll", team:"Aston Martin", weight:0.02, wins:0, points:0, podiums:[]},
  {name:"Esteban Ocon", team:"Alpine", weight:0.01, wins:0, points:0, podiums:[]},
  {name:"Pierre Gasly", team:"Alpine", weight:0.01, wins:0, points:0, podiums:[]},
  {name:"Alex Albon", team:"Williams", weight:0.01, wins:0, points:0, podiums:[]},
  {name:"Franco Colapinto", team:"Williams", weight:0.005, wins:0, points:0, podiums:[]},
  {name:"Kevin Magnussen", team:"Haas", weight:0.005, wins:0, points:0, podiums:[]},
  {name:"Nico Hulkenberg", team:"Haas", weight:0.005, wins:0, points:0, podiums:[]},
  {name:"Yuki Tsunoda", team:"AlphaTauri", weight:0.002, wins:0, points:0, podiums:[]},
  {name:"Daniel Ricciardo", team:"AlphaTauri", weight:0.002, wins:0, points:0, podiums:[]},
  {name:"Valtteri Bottas", team:"Alfa Romeo", weight:0.002, wins:0, points:0, podiums:[]},
  {name:"Zhou Guanyu", team:"Alfa Romeo", weight:0.002, wins:0, points:0, podiums:[]},
];

window.addEventListener("DOMContentLoaded", () => {
  loadState();
  updateTables();
});

function runRace() {
  if(currentRace >= 22) return;
  currentRace++;

  const shuffled = weightedShuffle(drivers);

  // podium შედეგების განთავსება
  const podium = shuffled.slice(0,3);
  podium.forEach((driver,i)=>{
    if(i===0) driver.wins++;
    driver.podiums.push(i+1);
  });

  shuffled.forEach((driver, i)=>{
    if(i < pointsSystem.length) driver.points += pointsSystem[i];
  });

  updateTables();
  saveState();
}

// Weighted shuffle
function weightedShuffle(array){
  const copy = [...array];
  const result = [];
  while(copy.length > 0){
    const sum = copy.reduce((a,b)=>a+b.weight,0);
    let r = Math.random() * sum;
    for(let i=0;i<copy.length;i++){
      r -= copy[i].weight;
      if(r <= 0){
        result.push(copy[i]);
        copy.splice(i,1);
        break;
      }
    }
  }
  return result;
}

// Drivers table update
function updateTables(){
  const tbody = document.querySelector("#driversTable tbody");
  tbody.innerHTML = "";

  drivers.sort((a,b)=>b.points - a.points).forEach((driver,i)=>{
    const tr = document.createElement("tr");
    tr.classList.remove("p1","p2","p3");
    if(i===0) tr.classList.add("p1");
    if(i===1) tr.classList.add("p2");
    if(i===2) tr.classList.add("p3");

    const className = driver.team.toLowerCase().replace(/\s/g,'');

    // ბოლო 3 სვეტი: 1st, 2nd, 3rd
    const lastRace = driver.podiums[driver.podiums.length-1] || '';
    const first = lastRace===1 ? '🏆' : '';
    const second = lastRace===2 ? '🥈' : '';
    const third = lastRace===3 ? '🥉' : '';

    tr.innerHTML = `
      <td>${i+1}</td>
      <td>${driver.name}</td>
      <td class="${className}">${driver.team}</td>
      <td><input value="${driver.points}" readonly></td>
      <td>${first}</td>
      <td>${second}</td>
      <td>${third}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("raceInfo").innerText = `Race: ${currentRace} / 22`;
  updateTeams();
}

function updateTeams(){
  const teamPoints = {};
  drivers.forEach(d=>{
    teamPoints[d.team] = (teamPoints[d.team] || 0) + d.points;
  });

  const tbody = document.querySelector("#teamsTable tbody");
  tbody.innerHTML = "";

  Object.entries(teamPoints).sort((a,b)=>b[1]-a[1]).forEach(([team,pts],i)=>{
    const className = team.toLowerCase().replace(/\s/g,'');
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i+1}</td>
      <td class="${className}">${team}</td>
      <td class="${className}">${pts}</td>
    `;
    tbody.appendChild(tr);
  });
}

function saveState(){
  localStorage.setItem("f1_race", currentRace);
  localStorage.setItem("f1_drivers", JSON.stringify(drivers));
}

function loadState(){
  currentRace = Number(localStorage.getItem("f1_race")) || 0;
  const saved = JSON.parse(localStorage.getItem("f1_drivers") || "[]");
  if(saved.length === drivers.length){
    saved.forEach((d,i)=>{
      drivers[i].points = d.points;
      drivers[i].wins = d.wins;
      drivers[i].podiums = d.podiums || [];
    });
  }
}

function resetSeason(){
  localStorage.clear();
  drivers.forEach(d=>{ d.points=0; d.wins=0; d.podiums=[]; });
  currentRace=0;
  updateTables();
}
