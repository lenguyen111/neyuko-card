import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const src=dirname(fileURLToPath(import.meta.url));
const root=resolve(process.argv[2] || process.cwd());
const read=(p)=>readFileSync(p,'utf8');
const profile=resolve(root,'components/ProfileExperience.tsx');
const desktop=resolve(root,'app/desktop.css');
if(!existsSync(profile)||!existsSync(desktop)) throw new Error('Pass the neyuko-card repository directory as an argument.');
let code=read(profile), css=read(desktop);
const beforeImport="import Ambient from './Ambient';";
const beforeHero='aria-labelledby="tab-profile"><div className="scene-clock"';
if(!code.includes("import CityTimeHero from './CityTimeHero';")){
 if(!code.includes(beforeImport)||!code.includes(beforeHero))throw new Error('ProfileExperience.tsx differs from the inspected version. No files changed.');
 code=code.replace(beforeImport,beforeImport+"\nimport CityTimeHero from './CityTimeHero';").replace(beforeHero,'aria-labelledby="tab-profile"><CityTimeHero paused={paused}/><div className="scene-clock"');
}else if(!code.includes('<CityTimeHero paused={paused}/>'))throw new Error('Existing CityTimeHero import without matching component. No files changed.');
const marker='/* Daikanyama city banner:';
if(!css.includes(marker)) css+='\n'+read(resolve(src,'city-hero.css'));
const files=[['public/city-time.html',read(resolve(src,'public/city-time.html'))],['components/CityTimeHero.tsx',read(resolve(src,'components/CityTimeHero.tsx'))]];
for(const [rel,body] of files){const dest=resolve(root,rel);if(existsSync(dest)&&read(dest)!==body)throw new Error(`Existing ${rel} differs. No files changed.`);}
for(const [rel,body] of files){const dest=resolve(root,rel);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,body);}
writeFileSync(profile,code);writeFileSync(desktop,css);
console.log('City hero integrated. Run npm run typecheck and npm run dev.');
