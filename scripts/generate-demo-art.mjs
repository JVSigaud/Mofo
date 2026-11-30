// Ilustrações vetoriais originais para os dados fictícios. Não são fotos de estoque real.
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const folder = resolve('public/images');
await mkdir(folder, { recursive:true });
const line = '#403d38';
const defs = `<defs>
 <linearGradient id="cloth" x1="0" x2="1"><stop stop-color="white" stop-opacity=".18"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#171b18" stop-opacity=".15"/></linearGradient>
 <pattern id="floral" width="75" height="80" patternUnits="userSpaceOnUse"><path d="M24 48q12-12 9-24m-5 15q-15-14-15-1 2 8 15 1m5-9q15-12 15 0-5 6-15 0" fill="#657b5a"/><g fill="#edb4bf"><ellipse cx="34" cy="18" rx="10" ry="7"/><ellipse cx="28" cy="24" rx="9" ry="8"/><ellipse cx="40" cy="25" rx="9" ry="7"/></g><circle cx="34" cy="23" r="4" fill="#a84b66"/></pattern>
 <pattern id="check" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#eae8df"/><path d="M0 0h22v22H0zm22 22h22v22H22z" fill="#444c47"/></pattern>
 <filter id="shadow" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="5" dy="14" stdDeviation="10" flood-color="#32352b" flood-opacity=".15"/></filter>
</defs>`;
const hanger = `<path d="M285 121c-1-24 32-29 34-9 1 16-19 17-19 32v16l-126 66q-12 9 2 13h248q14-4 2-13L300 160" fill="none" stroke="#97744d" stroke-width="5" stroke-linecap="round"/>`;
const buttons = (x=300,ys=[300,345,390,435,480]) => ys.map(y=>`<circle cx="${x}" cy="${y}" r="5" fill="#e5ddc8" stroke="#787066" stroke-width="1.5"/>`).join('');
const items = [
 ['vestido-jardim','Vestido floral ilustrado','#e7e8df','dress','#bd7186','floral'],
 ['camisa-rosa','Camisa rosa ilustrada','#ede6e3','shirt','#cb9a9b',''],
 ['jeans-azul','Calça jeans ilustrada','#e5e8e5','pants','#557a91',''],
 ['bolsa-caramelo','Bolsa caramelo ilustrada','#ebe6dc','bag','#ab744b',''],
 ['cardiga-verde','Cardigã verde ilustrado','#e8e8df','cardigan','#71826a',''],
 ['saia-xadrez','Saia quadriculada ilustrada','#e5e7e3','skirt','#e9e8df','check'],
 ['blusa-nuvem','Blusa branca ilustrada','#dfe5de','tee','#f5f0df',''],
 ['vestido-noite','Vestido escuro ilustrado','#e9e4e3','dress','#303e38',''],
 ['lenco-floral','Lenço floral ilustrado','#e5e8df','scarf','#bb7385','floral'],
 ['jaqueta-azul','Jaqueta azul ilustrada','#e7e6e0','shirt','#5e7b89',''],
];
function garment(type,color,pattern) {
 let shape=''; let details='';
 if(type==='dress') { shape='M239 182l-25 20-22 144 53 35-75 289q126 36 260 0l-75-289 53-35-22-144-25-20-27 94h-68z';details='<path d="M245 381q55 17 110 0m-74 25-24 240m62-240 23 240m-97-265q55-22 110 0"/>'; }
 if(type==='shirt'||type==='cardigan') { shape='M237 203l-56 20-69 210 60 23 51-128-7 264q83 18 168 0l-7-264 51 128 60-23-69-210-56-20-63 24z'; details=type==='cardigan'?'<path d="M237 203l63 161 63-161M300 364v230m-67-94h43v42h-43m94-42h40v42h-40"/>':'<path d="M237 203l34 79 29-55 29 55 34-79M300 281v311m-59-280h42v46h-42zm76 0h42v46h-42z"/>'; details+=buttons(300,type==='cardigan'?[391,435,479,523,567]:[299,349,399,449,499,549]); }
 if(type==='pants'){shape='M218 219h164l27 445-87 4-22-265-22 265-87-4z';details='<path d="M219 250h163M300 250v153m-74-145q-3 64-23 64m170-64q3 64 23 64M243 363l-20 272m133-272 22 272"/><circle cx="300" cy="235" r="5" fill="#d2bc84"/>';}
 if(type==='skirt'){shape='M239 226h122l94 403q-155 47-310 0z';details='<path d="M234 257h132m-103 0-50 356m88-356v378m35-378 50 356"/>';}
 if(type==='tee'){shape='M240 222l-53 7-76 103 68 55 49-57-12 221q82 22 168 0l-12-221 49 57 68-55-76-103-53-7q-60 53-120 0z';details='<path d="M240 222q60 90 120 0M218 537q82 17 164 0"/>';}
 if(type==='bag'){shape='M188 346q112-22 224 0l10 208q-120 31-244 0z';details='<path d="M192 363c-104-239 318-239 214 0" fill="none" stroke-width="15"/><path d="M187 369l113 79 113-79M192 529q110 24 217 0"/><rect x="282" y="431" width="36" height="28" rx="5" fill="#d2ad6b"/>';}
 if(type==='scarf'){shape='M300 190l175 243-175 239-175-239z';details='<path d="M300 216l156 217-156 215-156-215z" fill="none" stroke="#496253" stroke-width="20"/><path d="M300 218l-35 208 35 220m-153-212 117-8 191 8"/>';}
 const cloth = `<path d="${shape}" fill="${color}" stroke="${line}" stroke-opacity=".45" stroke-width="2"/>${pattern?`<path d="${shape}" fill="url(#${pattern})"/>`:''}<path d="${shape}" fill="url(#cloth)"/>`;
 return `<g filter="url(#shadow)">${cloth}<g fill="none" stroke="${line}" stroke-opacity=".43" stroke-width="2.5" stroke-linejoin="round">${details}</g></g>`;
}
for(const [slug,title,bg,type,color,pattern] of items){
 const art=garment(type,color,pattern);
 for(const detail of [false,true]){
  const content=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="${detail?'174 266 252 336':'0 0 600 800'}"><title>${detail?'Detalhe: ':''}${title}</title>${defs}<rect x="-50" y="-50" width="700" height="900" fill="${bg}"/><ellipse cx="300" cy="720" rx="130" ry="12" fill="#18291d" opacity=".04"/>${!['bag','scarf'].includes(type)?hanger:''}${art}</svg>`;
  await writeFile(resolve(folder,`${slug}${detail?'-detail':''}.svg`),content);
 }
}
const flower=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="#c75c7c"><ellipse cx="50" cy="31" rx="15" ry="22"/><ellipse cx="50" cy="69" rx="15" ry="22"/><ellipse cx="30" cy="50" rx="22" ry="15"/><ellipse cx="70" cy="50" rx="22" ry="15"/></g><circle cx="50" cy="50" r="14" fill="#f1d3d9"/><circle cx="50" cy="50" r="6" fill="#8a6642"/></svg>`;
await writeFile(resolve(folder,'flower.svg'),flower);
const botanical=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><g fill="none" stroke="#788567" stroke-width="3"><path d="M40 590Q170 420 105 213T270 18M95 490q170-53 217-208M116 350Q1 246 16 130"/></g><g fill="#788567"><path d="M94 491Q12 461 36 399q71 21 58 92M110 435q82-97 116-41-29 63-116 41M126 327Q65 294 80 230q68 25 46 97M159 135q83-27 100 26-49 17-100-26M245 45q-27-53 21-43 23 14-21 43M211 407q-19-81 51-73 25 41-51 73M281 321q64-17 80-64-66-17-80 64"/></g><g fill="#c75c7c"><path d="M104 218q-77-25-53-72 26-44 70-9 55-33 78 10 28 51-32 72-31 46-63-1"/><path d="M277 285q-51-27-29-60 24-22 49-3 42-20 55 16 8 37-26 43-27 35-49 4"/></g><g fill="none" stroke="#efb8c5" stroke-width="9" stroke-linecap="round"><path d="M91 176q51-55 74-6 5 39-43 28-32-12-7-29 28-17 24 9"/><path d="M278 253q25-27 42-7 12 20-17 23-24-4-13-17"/></g><g fill="#faf9f6"><path d="M12 159q-31-31 0-43 5-36 30-12 34-8 32 24 26 24-9 39-23 29-53-8"/></g><circle cx="37" cy="139" r="12" fill="#8a6642"/></svg>`;
await writeFile(resolve(folder,'botanical.svg'),botanical);
console.log('22 ilustrações originais criadas em public/images.');
