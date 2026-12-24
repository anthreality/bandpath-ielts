import { stages } from "./stages/index.js";
document.querySelector("#ladder").innerHTML = stages.map((s, i) => `<li style="--i:${i}">${s.title} (band ${s.band})</li>`).join("");
