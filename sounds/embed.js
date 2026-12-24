// Puts the recorded loops into index.html (the SND table). Run after replacing a sound file: node sounds/embed.js
// A new length also needs LOOPS[name].len in AUD (index.html).
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const FILES={drill:"REO_Roadbreaker_Drill_Loop.mp3"};
const line="const SND={"+Object.entries(FILES).map(([k,f])=>k+':"'+fs.readFileSync(path.join(__dirname,f)).toString("base64")+'"').join(",")+"};";
const file=path.join(root,"index.html"),src=fs.readFileSync(file,"utf8"),re=/^const SND=\{.*\};/m;
if(!re.test(src))throw Error("SND table not found in index.html");
fs.writeFileSync(file,src.replace(re,()=>line));
fs.copyFileSync(file,path.join(root,"MD","index.html"));
console.log("embedded",Object.keys(FILES).join(", "),Math.round(line.length/1024)+" KB");
