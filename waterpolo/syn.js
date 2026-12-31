
{
const $=i=>document.getElementById(i),R=Math.random,H=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const cv=$('c'),g=cv.getContext('2d');
/* ---------- data ---------- */
// n name, s short name, c cap, k number colour, r [speed, shooting, defence, keeper, strength] out of 5
const CLUBS=[
 {n:'Harbour Otters',s:'Otters',c:'#d9391e',k:'#fff',r:[4,3,3,3,3,3,4,3,3,3]},
 {n:'Saltmarsh Herons',s:'Herons',c:'#3b4bb8',k:'#fff',r:[3,3,3,4,3,3,3,3,3,4]},
 {n:'Lido Barracudas',s:'Barracudas',c:'#f5c518',k:'#2a2200',r:[3,5,2,3,3,4,3,4,2,3]},
 {n:'Northpier Seals',s:'Seals',c:'#2b2f36',k:'#fff',r:[2,3,4,4,5,3,2,2,5,4]},
 {n:'Coral Bay Mantas',s:'Mantas',c:'#f0608f',k:'#fff',r:[5,3,3,2,2,3,5,3,2,2]},
 {n:'Ironquay Pikes',s:'Pikes',c:'#4b8f2f',k:'#fff',r:[3,2,5,3,4,2,3,3,4,3]},
 {n:'Lagoon Eels',s:'Eels',c:'#7a3bb0',k:'#fff',r:[4,4,2,3,2,4,4,4,2,3]},
 {n:'Fjord Orcas',s:'Orcas',c:'#f3f6f8',k:'#111',r:[3,4,3,3,4,3,3,3,4,3]}];
// the other league clubs. They sit after your dream team's place in the list, so they are added once that is in
const MORE=[
 ['Muddy Lane Ducks','Ducks','#8a6b3a','#fff','2121221212'],['Drizzle Newts','Newts','#5fae6b','#06301a','2212112221'],['Bathtub Bobbers','Bobbers','#f28fb1','#3a0b1c','1222221122'],['Soggy Socks','Socks','#9aa3ab','#101820','1212312121'],['Splashback Toads','Toads','#6d7f1f','#fff','2221211222'],['Leaky Buckets','Buckets','#4aa3d8','#04202f','2212221211'],['Rubber Rings','Rings','#ffcf3f','#3a2a00','3222222222'],
 ['Market Row Minnows','Minnows','#19a7a0','#fff','4222133322'],['Canal Street Carp','Carp','#d97b1f','#fff','2333323232'],['Mill Pond Moorhens','Moorhens','#2a2320','#ff5a40','3222232323'],['Dockside Crabs','Crabs','#c62d2d','#ffe9c9','2243422243'],['Weir Lane Perch','Perch','#7d9b2c','#fff','3323233222'],['Tideway Terns','Terns','#e9edf0','#c62d2d','4312133323'],['Boathouse Voles','Voles','#75513a','#fff','3232322333'],
 ['Abyss Krakens','Krakens','#3a1d5c','#7df3e1','3454443355'],['Trench Sharks','Sharks','#5b6b78','#fff','4543443444'],['Riptide Rays','Rays','#0b6fb8','#fff','5434355444'],['Thunder Reef Marlins','Marlins','#12326b','#ffd92e','5533344533'],['Cape Storm Narwhals','Narwhals','#a9d8ea','#0b2b3a','3445533354'],['Obsidian Morays','Morays','#17171c','#8dff5a','4454434545'],['Polar Leopards','Leopards','#dfe6ec','#17171c','4445543455']];
// food drawings, on a 40 by 40 grid
const E=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`,D=(d,c)=>`<path d="${d}" fill="${c}"/>`,dots=(c,q,z=1.6)=>q.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${z}" fill="${c}" stroke="none"/>`).join('');
const FOOD={
 sandwich:D('M5 27 20 9l15 18Z','#f3cf8e')+D('M4 27q4 5 8 0 4 5 8 0 4 5 8 0 4 5 8 0v4H4Z','#6db33f')+D('M5 30h30v4H5Z','#e8371f')+D('M9 26 20 13l11 13Z','#fff0cf'),
 pizza:D('M6 11 20 36 34 11Z','#ffd25a')+D('M4 11q16-10 32 0l-2 4q-14-8-28 0Z','#d08a3c')+E(16,18,3.4,3.2,'#d8321c')+E(25,19,3.4,3.2,'#d8321c')+E(20,27,3,3,'#d8321c'),
 margherita:E(20,20,16,16,'#d99a4a')+E(20,20,12.5,12.5,'#e8472e')+E(15,15,3.4,3,'#fff')+E(26,18,3.4,3,'#fff')+E(18,27,3.4,3,'#fff')+D('M20 20q5-5 7 6-6 0-7-6Z','#4b9b2f'),
 avocado:D('M20 4c6 0 8 8 11 14 4 9-2 18-11 18S5 27 9 18C12 12 14 4 20 4Z','#4f7a28')+D('M20 8c4 0 6 7 8 12 3 7-2 12-8 12s-11-5-8-12c2-5 4-12 8-12Z','#d8e58a')+E(20,24,5,5,'#8a5230'),
 fish:D('M28 20 37 12v16Z','#6d9bb0')+E(18,20,14,8.5,'#a9cbd8')+D('M15 12q5-6 9 1Z','#6d9bb0')+dots('#222',[[9,18]],1.8)+dots('#4f7a8c',[[15,22],[20,18],[21,23]]),
 burger:D('M5 19q1-13 15-13t15 13Z','#e2a04a')+D('M4 19h32l-4 5-5-3-5 3-5-3-5 3Z','#6db33f')+D('M5 24h30v4H5Z','#6b3a20')+D('M6 28h28q0 6-5 6H11q-5 0-5-6Z','#e2a04a')+dots('#fff3d0',[[14,12],[20,10],[26,12]]),
 steak:D('M8 12c7-9 25-6 27 6 1 8-6 8-10 12-5 6-15 5-18-3-2-5-2-11 1-15Z','#a8452f')+D('M12 15c5-6 17-4 18 3 1 5-5 5-8 8-4 4-9 3-11-2-1-3-1-6 1-9Z','#cf6a50')+E(16,19,3,3,'#fff4e2'),
 praline:D('M6 24q0-14 14-14t14 14Z','#5a2e18')+D('M4 24h32l-4 10H8Z','#f3d9a4')+D('M10 19q5-6 9 0 5-6 10 0','none')+E(20,10,4,3,'#c98a4b'),
 pie:D('M6 20h28l-4 14H10Z','#d9a35a')+D('M4 20q3-12 16-12t16 12Z','#f0c37a')+D('M16 15l2-3M20 15v-4M24 15l-2-3','none'),
 choc:D('M8 6h24v28H8Z','#6b3a20')+D('M20 6v28M8 15.500h24M8 25h24','none')+D('M8 22l24-3v15H8Z','#e8371f'),
 hummus:D('M4 18h32q-1 16-16 16T4 18Z','#3b8fb0')+E(20,18,16,6,'#ecd3a0')+E(20,18,8,2.600,'#d9a94a')+dots('#c2541f',[[14,17],[25,19]]),
 cheese:D('M4 24 30 9q6 4 6 15Z','#ffe08a')+D('M4 24h32v9H4Z','#ffcf4a')+E(14,28,2.500,2,'#d99a1f')+E(26,29,3,2.200,'#d99a1f'),
 granola:D('M4 18h32q-1 16-16 16T4 18Z','#fff')+E(20,18,16,6,'#d6a05a')+E(13,17,3,2.500,'#4452b0')+E(22,16,3,2.500,'#d8321c')+E(28,19,3,2.200,'#4452b0'),
 donut:E(20,20,16,16,'#d99a4a')+E(20,19,14,13,'#f0608f')+E(20,20,5,5,'#f3fdfc')+dots('#fff',[[12,14],[28,14],[11,23],[29,24],[20,10],[21,29]]),
 ravioli:D('M7 7q3 3 6.500 0 3 3 6.500 0 3 3 6.500 0 3 3 6.500 0v26q-3-3-6.500 0-3-3-6.500 0-3-3-6.500 0-3-3-6.500 0Z','#f5d98a')+E(20,20,8,8,'#fbe9b5')+D('M17 21q3-6 7-3-1 5-7 3Z','#4b9b2f'),
 muffin:D('M9 20h22l-4 15H13Z','#e8a13c')+D('M5 20q0-6 5-7 3-8 11-8t10 7q5 1 4 8Z','#9c5a2c')+dots('#3b2a6b',[[14,15],[21,10],[27,15],[20,17]],2)+D('M15 21l1 13M20 21v13M25 21l-1 13','none'),
 mussel:D('M6 26C5 12 18 4 34 7 36 20 26 34 6 26Z','#2f3e5c')+D('M9 25C10 15 19 9 31 9 31 18 23 27 9 25Z','#f0a04a'),
 tortilla:E(20,24,16,9,'#e0a63a')+E(20,20,16,9,'#ffd25a')+D('M20 20 34 24 25 28Z','#fff0b5')+dots('#c98a2a',[[12,18],[18,16],[26,17]]),
 pavlova:D('M5 24h30l-4 10H9Z','#fff4e6')+D('M6 24q4-10 14-10t14 10Z','#fff')+E(14,17,3.500,3.500,'#e8371f')+E(25,17,3.500,3.500,'#e8371f')+E(20,12,3.500,3.500,'#5fa83a'),
 tempura:D('M8 32C4 18 14 8 27 10c6 1 5 8 0 8-8 0-11 5-10 13Z','#f2b84a')+D('M27 10l8-6 1 6-7 4Z','#f07a4a')+dots('#fff0c0',[[14,17],[20,14],[12,24]],1.8),
 nacho:D('M20 5 36 33H4Z','#f5b93a')+D('M12 19q3-4 8-2t7 1l5 10q-5 5-8 0-3 5-6 0-4 4-9-1Z','#ff8f1f')+dots('#4b9b2f',[[17,22],[24,24],[14,27]],2),
 meatball:E(20,26,17,8,'#f6e2a8')+E(20,18,11,10,'#7d4425')+D('M10 16q5-9 11-8 8 1 9 8-3 5-6 1-2 6-6 1-4 4-8-2Z','#e8371f')};
const T=c=>`<rect x="3" y="3" width="34" height="34" rx="8" fill="${c}"/>`,Ln=(d,c='#fff',w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
Object.assign(FOOD,{
 biscotti:D('M6 25 26 7q7-1 8 5L14 31q-8 1-8-6Z','#d9a35a')+D('M10 25 28 10q3 0 3 3L14 28q-4 0-4-3Z','#f3d9a4')+E(17,22,2.4,1.6,'#8a5230')+E(24,16,2.4,1.6,'#8a5230'),
 jelly:D('M9 30q1-20 11-20t11 20Z','#e8371f')+D('M4 30h32q-2 5-8 5H12q-6 0-8-5Z','#fff')+Ln('M15 28q0-10 3-14M25 28q0-10-3-14','#ff9a8a',2),
 egg:D('M20 4c8 0 13 11 13 19 0 8-6 13-13 13S7 31 7 23C7 15 12 4 20 4Z','#f0608f')+D('M8 17l4-3 4 4 4-4 4 4 4-4 4 3 1 6-5 3-4-4-4 4-4-4-4 4-5-3Z','#ffd92e')+dots('#fff',[[15,10],[20,9],[25,10],[14,30],[20,32],[26,30]]),
 falafel:E(13,26,8,7,'#9a6428')+E(27,26,8,7,'#8a5520')+E(20,15,8,7,'#a8702e')+dots('#5f8f35',[[11,24],[15,28],[25,24],[29,28],[18,13],[22,17]],1.4)+dots('#e3b56a',[[14,23],[28,23],[20,11]],1.2),
 popcorn:D('M9 17h22l-3 19H12Z','#fff')+D('M13 17h4l1 19h-4ZM23 17h4l-1 19h-4Z','#e8371f')+E(12,15,5,4.5,'#fff0b5')+E(28,15,5,4.5,'#fff0b5')+E(20,14,5.5,5,'#ffe08a')+E(16,9,5,4.5,'#fff0b5')+E(24,9,5,4.5,'#fff7d6'),
 fondue:D('M6 18h24q0 14-12 14T6 18Z','#d9391e')+Ln('M29 22h8','#6b3a20',3)+E(18,18,12,4.5,'#ffd25a')+Ln('M20 18 30 5','#7f9a9c',2)+D('M16 14l6-2 2 5-6 3Z','#e2a04a')+D('M12 33h12v3H12Z','#2b2f36'),
 salami:E(16,20,12,14,'#b8362c')+dots('#ffd9cf',[[11,13],[18,11],[22,17],[13,20],[19,24],[11,27],[17,30]],1.7)+E(28,24,8,10,'#c9483a')+dots('#ffd9cf',[[26,19],[31,23],[27,28]],1.5),
 lolly:D('M18.500 25h3v12h-3Z','#fff')+E(20,15,12,12,'#f0608f')+Ln('M20 15q3-3 4 1t-5 4-6-6 9-7 9 8','#fff',2.4),
 soup:D('M4 18h32q-1 16-16 16T4 18Z','#fff')+E(20,18,16,6,'#f0902f')+Ln('M12 18q4-4 8-1t8 0','#fff4e2',2)+D('M22 15q4-4 6-1-2 3-6 1Z','#4b9b2f'),
 carrot:D('M13 13q9-4 13 3L10 36Q4 32 13 13Z','#f07a1f')+Ln('M13 20l5 2M11 26l5 2','#b9530f',1.6)+D('M20 13q-3-8 2-9 3 3 2 8 4-6 8-4 0 5-6 8Z','#5fa83a'),
 ketchup:D('M13 14h14l3 6v13q0 3-3 3H13q-3 0-3-3V20Z','#d9271c')+D('M17 8h6l2 6H15ZM18 4h4v4h-4Z','#fff')+D('M10 22h20v8H10Z','#fff')+E(20,26,4,3,'#e8472e'),
 corn:D('M20 4q8 2 8 15t-8 16q-8-3-8-16T20 4Z','#ffd92e')+dots('#d99a1f',[[17,11],[22,10],[16,17],[20,16],[25,17],[17,23],[22,23],[20,29]],1.4)+D('M9 16q5 9 11 20-14-2-11-20ZM31 16q-5 9-11 20 14-2 11-20Z','#5fa83a'),
 noodles:D('M4 19h32q-1 15-16 15T4 19Z','#e8371f')+E(20,19,16,6,'#f3d58a')+Ln('M9 19q5-5 11 0t11-1M12 22q6-4 15 0','#c98a2a',1.5)+Ln('M23 17 36 3M27 18 39 7','#6b3a20',2),
 mallow:E(13,29,8,3.5,'#e58aa8')+D('M5 20h16v9H5Z','#f7b7cd')+E(13,20,8,3.5,'#ffdbe6')+E(28,29,8,3.5,'#e6e2d8')+D('M20 20h16v9H20Z','#fff')+E(28,20,8,3.5,'#fff')+D('M13 9h15v7H13Z','#fff')+E(20.500,9,7.500,3,'#fff'),
 taco:D('M8 18q4-7 8-4 4-6 9-2 6-2 8 6Z','#6db33f')+dots('#e8371f',[[14,14],[21,12],[28,14]],2.4)+D('M4 32Q5 14 20 14t16 18Z','#f5b93a')+dots('#c98a2a',[[12,26],[20,20],[27,26],[19,28]],1.3)});
// made-up company logos for the icons
Object.assign(FOOD,{
 start:T('#e8371f')+Ln('M14 13a10 10 0 1 0 12 0M20 8v11','#fff',3.5),
 motors:T('#3b4bb8')+D('M7 25v-5l5-1 4-6h10l4 6 3 2v4Z','#fff')+E(14,26,3.5,3.5,'#ffd92e')+E(27,26,3.5,3.5,'#ffd92e'),
 bank:T('#2f7d4f')+D('M8 16 20 8l12 8Z','#fff')+D('M10 18h4v9h-4ZM18 18h4v9h-4ZM26 18h4v9h-4ZM8 28h24v4H8Z','#fff'),
 desk:T('#ef8a3c')+D('M7 18h26v4H7ZM9 22h3v10H9ZM22 22h9v10h-9Z','#fff')+Ln('M12 18v-5l6-4','#053b47',2)+E(19,10,3,2,'#ffd92e')+Ln('M25 27h3','#053b47',1.6),
 pen:T('#17bccd')+D('M10 31l2-8L26 9l5 5-14 14Z','#fff')+D('M10 31l2-8 5 5Z','#ffd92e')+Ln('M22 13l5 5','#053b47',1.6),
 shop:T('#f0608f')+D('M10 15h20l2 17H8Z','#fff')+Ln('M15 19v-5a5 5 0 0 1 10 0v5','#053b47',2),
 audio:T('#7a3bb0')+Ln('M10 24v-4a10 10 0 0 1 20 0v4')+D('M8 22h6v9H8ZM26 22h6v9h-6Z','#ffd92e'),
 mail:T('#ffd92e')+D('M7 12h26v17H7Z','#fff')+Ln('M7 13l13 9 13-9','#053b47',2),
 guard:T('#2b2f36')+D('M20 7l11 4q0 15-11 22Q9 26 9 11Z','#fff')+Ln('M14 19l5 5 8-9','#4b8f2f',3.5),
 mast:T('#0a7f8f')+Ln('M20 17 14 33M20 17l6 16M16 27h8','#fff',2.4)+E(20,15,2.5,2.5,'#ffd92e')+Ln('M13 20a8 8 0 0 1 0-10M27 20a8 8 0 0 0 0-10','#fff',2.2),
 wifi:T('#4452b0')+Ln('M8 17q12-10 24 0M12.500 22.500q7.500-6 15 0','#fff',3)+E(20,28,2.8,2.8,'#ffd92e'),
 shred:T('#d9391e')+D('M12 6h16v10H12Z','#fff')+D('M7 16h26v6H7Z','#2b2f36')+Ln('M12 24v8M16 24v6M20 24v8M24 24v6M28 24v8','#fff',2),
 villa:T('#6db33f')+D('M7 21 20 9l13 12Z','#e8371f')+D('M11 21h18v11H11Z','#fff')+D('M18 25h5v7h-5Z','#5a2e18'),
 book:T('#075e6e')+D('M20 13q-6-4-13-2v17q7-2 13 2 6-4 13-2V11q-7-2-13 2Z','#fff')+Ln('M20 13v17','#053b47',2)});
Object.assign(FOOD,{
 kiosk:T('#17a08a')+D('M10 18h20v14H10Z','#fff')+D('M7 10h26v7q-3 3-6.500 0-3 3-6.500 0-3 3-6.500 0-3 3-6.500 0Z','#e8371f')+D('M14 22h12v5H14Z','#ffd92e'),
 code:T('#20242c')+Ln('M14 13l-7 7 7 7M26 13l7 7-7 7','#6fe08a',3)+Ln('M22 11l-4 18','#fff',2.6),
 box:T('#d08a3c')+D('M8 14 20 9l12 5v13l-12 5-12-5Z','#fff')+Ln('M8 14l12 5 12-5M20 19v13','#053b47',2)+D('M14 11.500l12 5v4l-3 1v-4l-12-4.500Z','#e8371f'),
 barcode:T('#fff')+Ln('M9 10v17M15 10v17M23 10v17M31 10v17','#17171c',3)+Ln('M12 10v17M19 10v17M27 10v17','#17171c',1.4)+Ln('M7 20h26','#e8371f',2),
 wig:T('#8a4fc4')+D('M9 29Q5 8 20 8t11 21l-5 3q1-9-2-14-6 3-10 2-2 6 0 12Z','#ffd92e')+Ln('M13 15q3-4 8-4','#a87a12',1.6),
 petrol:T('#e8371f')+D('M10 8h13v24H10Z','#fff')+D('M13 11h7v6h-7Z','#17bccd')+Ln('M23 20h3v7q0 3 2.500 3t2.500-3V15l-4-4','#fff',2.4),
 pixel:T('#141a4a')+`<g stroke="none">${D('M12 9h4v4h-4ZM24 9h4v4h-4ZM12 13h16v4H12ZM8 17h24v8H8ZM8 25h4v5H8ZM28 25h4v5h-4ZM14 25h4v4h-4ZM22 25h4v4h-4Z','#6fe0e8')+D('M13 18h4v4h-4ZM23 18h4v4h-4Z','#141a4a')}</g>`,
 motel:T('#0c5fa8')+D('M7 21h26v11H7Z','#fff')+D('M10 24h4v8h-4ZM18 24h4v8h-4ZM26 24h4v8h-4Z','#e8371f')+D('M20 5l2 4 4 .500-3 3 1 4.500-4-2-4 2 1-4.500-3-3 4-.500Z','#ffd92e')});
// sad snacks for the beginners
Object.assign(FOOD,{
 rice:D('M4 20h32q-1 15-16 15T4 20Z','#8fc3dc')+D('M6 20q2-12 14-12t14 12Z','#fff')+dots('#d8d4c8',[[14,14],[20,12],[26,15],[17,17],[23,18],[11,18]],1.2),
 cola:D('M10 6h20l-3 29H13Z','#e6f6f4')+D('M11 12h18l-2 22H13Z','#5a2a14')+Ln('M22 12 27 2','#e8371f',2.4),
 gravy:D('M5 15h22q4 0 8-4 0 9-7 12-2 8-11 8T5 15Z','#fff')+E(17,15,12,4,'#6b3f1c')+dots('#94622f',[[12,15],[18,14],[22,16]],1.8)+Ln('M6 17q-5 0-3 5t5 3','#053b47',1.4),
 sausage:D('M5 22Q4 16 11 15q10 3 19-4 7-1 6 6Q24 29 10 28q-5-1-5-6Z','#33211a')+Ln('M13 18l2 6M20 17l3 6M27 14l3 5','#7a4a2c',2)+Ln('M12 10q-2-3 0-5M22 8q2-3 0-5','#7f9a9c',1.8),
 peas:D('M8 12h24v22H8Z','#a9b7bd')+E(20,12,12,4.500,'#dfe6e8')+D('M8 18h24v10H8Z','#7f9a4a')+dots('#c2d67a',[[14,23],[20,22],[26,23]],2.6)+dots('#8f9f3c',[[14,11],[19,12],[25,11]],2),
 plate:E(20,21,17,15,'#f7f4ea')+E(20,21,11,9,'#e6e0cf')+dots('#c98a4b',[[17,20],[24,24]],1.2),
 oldegg:E(20,21,16,13,'#f3f1e4')+E(20,21,8,7,'#7c8a5a')+E(20,21,5.500,4.500,'#c9b04a')+Ln('M8 9q-2-3 0-5M32 9q2-3 0-5','#7f9a4a',1.8),
});
Object.assign(FOOD,{
 toast:D('M8 14q-3-9 12-9t12 9l-1 20H9Z','#3a2a22')+D('M12 15q-1-6 8-6t8 6l-1 15H13Z','#5c4334')+Ln('M15 4q-2-2 0-4M24 4q2-2 0-4','#7f9a9c',2),
 chips:Ln('M13 20 11 7M18 20V5M23 20l1-14M28 20l3-11','#e8d58a',4)+D('M7 17h26l-4 18H11Z','#8fc3dc'),
 lettuce:D('M20 34C8 32 5 22 10 17 8 9 18 7 21 11c7-4 13 3 10 9 4 7-3 14-11 14Z','#a9b45a')+Ln('M20 32Q19 22 21 14M20 26l-6-5M20 24l6-4','#7d6a35',1.8),
 gruel:D('M4 18h32q-1 16-16 16T4 18Z','#8a6a4a')+E(20,18,16,6,'#b9b7a2')+dots('#8f8d78',[[14,17],[21,20],[27,17]],2),
 cone:E(20,31,15,5,'#f7b7cd')+E(18,27,9,6,'#f0608f')+D('M14 24 25 4l7 7Z','#d99a4a')+Ln('M20 14l7 5','#8a5230',1.4),
 cereal:D('M4 18h32q-1 16-16 16T4 18Z','#f3f6f8')+E(20,18,16,6,'#dfeef2')+Ln('M12 17a2 1.500 0 1 0 4 0 2 1.500 0 1 0-4 0M22 19a2 1.500 0 1 0 4 0 2 1.500 0 1 0-4 0','#c08a4a',2)+Ln('M29 16 36 4','#7f9a9c',3),
 mould:D('M7 14q-2-8 13-8t13 8l-2 20H9Z','#e2c08a')+E(15,17,4.5,4,'#6f9a6a')+E(26,24,4,3.5,'#6f9a6a')+E(17,28,2.500,2.200,'#6f9a6a'),
 water:D('M10 6h20l-3 29H13Z','#e6f6f4')+D('M11.500 17h17L27 34H13Z','#7fd0dc'),
 banana:D('M9 6l5-1c0 12 8 20 20 20l1 4C20 36 6 24 9 6Z','#c99a2e')+dots('#4a2f18',[[13,17],[18,25],[26,29]],2.2),
 crumbs:E(20,27,16,6,'#fff')+dots('#c98a4b',[[12,26],[17,28],[21,25],[26,28],[29,25],[19,30]],1.8),
 butter:D('M7 18l6-6h20l-5 6Z','#fff0a0')+D('M7 18h21v11H7Z','#ffd92e')+D('M28 18l5-6v11l-5 6Z','#e8bd1a')+Ln('M11 29v4M20 29v5','#ffd92e',3),
 holes:D('M4 22 28 7q8 4 8 13v13H4Z','#ffcf4a')+E(13,26,4.500,4.500,'#fff')+E(26,17,4,4,'#fff')+E(27,28,3.500,3.500,'#fff')});
// food-pun versions of real players. w: the player the pun is on; r as for clubs. Ratings are invented. Anyone with a keeper rating above 1, or a 1 in the last column, is a keeper.
// strength out of 5, added to each player's ratings below. It decides how fast you must tap to win a spin
const STRENGTH={pav:3,tem:4,nac:3,mit:4,man:4,per:3,aze:2,hal:5,you:4,fil:3,prl:2,pij:5,var:3,jok:4,vam:4,mah:3,gra:2,gen:2,fig:5,ste:3,mus:2,ort:2,
 est:4,gya:4,kas:4,ben:4,bir:3,sap:5,udo:4,mil:5,buk:5,rud:4,sch:5,vil:3,sze:4,att:4,b01:2,b02:1,b03:1,b04:3,b05:1,b06:1,b07:2,b08:1,b09:1,b10:1,b11:1,b12:2,
 bij:4,joh:4,eas:3,dif:3,arg:3,fou:4,zal:3,lon:5,vel:3,kra:3,kes:3,til:2,kil:3,mal:3,tah:5,
 kis:4,iko:4,bos:4,bar:3,wig:3,pet:3,pix:4,mos:4,cup:3,ras:4,faj:3,ded:5,zer:4,hoo:4,foc:4,giu:2,far:4,sim:5,dim:3,kar:3,b20:1,b21:3,b22:1,b23:2,b13:2,b14:2,b15:4,b16:3,b17:2,b18:2,b19:2};
// five more ratings each, out of 5: passing, stamina, ball control, eggbeater (leg power) and, for keepers, reflexes. Invented like the rest
const EXTRA={pav:'33345',tem:'42345',nac:'43334',mit:'43243',man:'43441',per:'54531',aze:'44521',hal:'34351',you:'44331',fil:'53441',prl:'44521',pij:'22451',var:'54531',jok:'33341',vam:'43431',mah:'35331',gra:'43421',gen:'34421',fig:'33351',ste:'45441',mus:'44431',ort:'35421',
 est:'55541',gya:'35441',kas:'54541',ben:'53541',bir:'35431',sap:'53541',udo:'54441',mil:'43551',buk:'44451',rud:'53441',sch:'33451',vil:'45531',sze:'33345',att:'42354',b01:'12121',b02:'21111',b03:'12211',b04:'11131',b05:'13111',b06:'22221',b07:'11121',b08:'12111',b09:'11211',b10:'11111',b11:'11111',b12:'21121',
 bij:'33344',joh:'43355',eas:'33344',dif:'45541',arg:'43531',fou:'44441',zal:'45441',lon:'33351',vel:'45441',kra:'44541',kes:'44441',til:'34431',kil:'44431',mal:'44441',tah:'33351',
 kis:'54541',iko:'54541',bos:'44541',bar:'45441',wig:'44441',pet:'45451',pix:'44541',mos:'44355',cup:'34441',ras:'43431',faj:'43541',ded:'32351',zer:'33344',hoo:'44441',foc:'33441',giu:'44531',far:'54541',sim:'43451',dim:'44541',kar:'45441',b20:'22121',b21:'11221',b22:'12211',b23:'11122',b13:'22221',b14:'23321',b15:'22231',b16:'32231',b17:'33231',b18:'32321',b19:'22222'};
const RATE=['Speed','Shooting','Defence','Keeper','Strength','Passing','Stamina','Ball control','Eggbeater','Reflexes'];
// what a swimmer shows, in order: field players first, then keepers
const SHOWN=[[0,1,5,7,2,8,4,6],[3,9,2,8,5]];
// how far a rating is from average, -2 to 2; an average swimmer plays exactly as before these ratings were added
// (weak ratings count a little less than strong ones, so a beginners' team still has a chance)
const st5=(p,i)=>{const v=(p.r[i]||3)-3;return v<0?v*.55:v},PASS=5,STAM=6,CTRL=7,EGG=8,REFL=9;
// overall out of 99, worked out from the ratings
const overall=(r,gk)=>Math.round(25+14.7*(gk?r[3]*.5+r[9]*.25+r[2]*.12+r[8]*.08+r[5]*.05:r[0]*.18+r[1]*.27+r[2]*.18+r[4]*.09+r[5]*.09+r[7]*.09+r[8]*.06+r[6]*.04)),
 who=(c,i)=>c.sq?.[i]||c.bt?.[i],
 teamOv=c=>Math.round(c.bt?[0,1,2,3,4,5,6].reduce((a,i)=>a+(c.bt[i]?.ov??overall(c.r,!i)),0)/7:c.sq?c.sq.reduce((a,p)=>a+p.ov,0)/7:(overall(c.r)*6+overall(c.r,true))/7);
// the third helping
Object.assign(FOOD,{
 cupcake:D('M10 22h20l-3 14H13Z','#e8371f')+Ln('M15 24l1 10M20 24v10M25 24l-1 10','#ff9a8a',1.6)+E(20,20,12,5,'#ffb3cf')+E(20,14,9,5,'#ffc9dd')+E(20,9,5.500,4,'#ffdbe8')+E(20,5,2.6,2.6,'#d9271c')+dots('#4fc3d6',[[12,20],[24,14],[27,21]],1.1)+dots('#ffd92e',[[17,14],[20,21]],1.1),
 raspberry:D('M20 12q13-2 13 9-2 11-13 16Q9 32 7 21q0-11 13-9Z','#d4204f')+dots('#f0608f',[[13,18],[20,17],[27,18],[11,23],[17,23],[23,23],[29,23],[15,28],[21,29],[26,28],[20,33]],2.3)+D('M20 13q-9 1-11-5 6 1 8 1-1-4 3-6 4 2 3 6 2 0 8-1-2 6-11 5Z','#5fa83a'),
 fajita:D('M8 14q12-10 24 0l-7 22H15Z','#f3d9a4')+E(20,13,12,5,'#7a4a2c')+Ln('M12 13l5-6M19 14l1-8M25 13l4-6','#e8371f',2.6)+Ln('M15 14l1-7M23 13l2-7','#5fa83a',2.6)+Ln('M15 34q0-10-4-18','#c98a2a',1.6)+dots('#c98a2a',[[21,24],[24,20],[19,30]],1.2),
 dumpling:D('M4 28q2-14 16-15 14 1 16 15-4 6-16 6T4 28Z','#f7e8c8')+Ln('M8 21q3 0 4 4M14 16q2 1 2 6M20 14v7M26 16q-2 1-2 6M32 21q-3 0-4 4','#c9a266',2)+Ln('M14 9q-3-3 0-6M25 9q3-3 0-6','#7f9a9c',1.8),
 sundae:D('M9 18h22q-2 10-8 12v4h5v3H12v-3h5v-4q-6-2-8-12Z','#cdeff0')+E(14,15,6,6,'#ffb3cf')+E(26,15,6,6,'#fff3d6')+E(20,11,6.500,6,'#8a4b26')+D('M14 10q6-6 12 0l-2 4-3-2-3 3Z','#3a1c0e')+E(20,4.500,2.4,2.4,'#d9271c'),
 hotdog:D('M3 23q0-9 9-9h16q9 0 9 9 0 10-9 10H12q-9 0-9-10Z','#e0a458')+D('M2 20q0-5 5-5h26q5 0 5 5t-5 5H7q-5 0-5-5Z','#b8462c')+Ln('M7 20l4-3 4 5 4-5 4 5 4-5 4 5 3-3','#ffd92e',2.4),
 focaccia:D('M5 13q15-5 30 0l1 18q-16 5-32 0Z','#e2a94f')+D('M4 27q16 5 32 0v5q-16 5-32 0Z','#b97a2c')+dots('#c98a3a',[[11,16],[20,15],[29,16],[14,22],[25,22]],2)+dots('#d9271c',[[16,18],[27,20],[9,23]],2.3)+Ln('M20 19l4-2M21 24l-4 1M31 23l2-2','#4b8b2f',1.8),
 gelato:D('M12 20h16l-8 18Z','#dca557')+Ln('M15 21l7 11M25 21l-7 11','#a86c2c',1.4)+E(14,16,7,7,'#a9d68a')+E(26,16,7,7,'#ffb3cf')+E(20,9,7.500,7,'#fff3d6')+D('M27 8 36 3l1 3-9 5Z','#dca557'),
 tea:D('M6 14h22v11q0 9-9 9h-4q-9 0-9-9Z','#fff')+Ln('M28 17q8-1 7 5t-8 6','#053b47',2.4)+E(17,14,11,3.500,'#b98a5a')+Ln('M22 14q4 2 3 9','#7f9a9c',1.4)+D('M22 23h6v7h-6Z','#5fa83a'),
 cracker:D('M7 8h26v25H7Z','#e6c98c')+dots('#a87a3a',[[13,14],[20,14],[27,14],[13,21],[27,21],[13,28],[20,28],[27,28]],1.5)+Ln('M20 8l-3 7 5 5-3 6 3 7','#7a5320',1.8),
 melted:D('M18.500 6h3v13h-3Z','#e6c98c')+D('M5 30q0-7 7-8 1-9 8-9t8 9q8 1 7 8-1 5-15 5T5 30Z','#f0608f')+D('M10 28q4-5 10-4 6-1 9 3-3 3-9 3t-10-2Z','#ff9cbd')+E(31,20,1.8,2.6,'#f0608f'),
 olive:E(20,28,17,8,'#fff')+E(20,27,11,4.500,'#e6f3f2')+Ln('M8 9 32 25','#c98a2a',2.4)+E(19,17,6.500,5.500,'#7f9a2f')+E(24,20,2,2,'#d9271c')});
Object.assign(FOOD,{
 cargo:T('#0c5fa8')+D('M5 25h30l-4 8H9Z','#e8371f')+D('M9 17h7v7H9Z','#ffd92e')+D('M17 17h7v7h-7Z','#fff')+D('M13 9h7v7h-7Z','#6fe08a')+D('M26 11h6v13h-6Z','#fff'),
 sim:T('#e6447c')+D('M11 8h12l7 7v18H11Z','#fff')+D('M14.500 18h12v11h-12Z','#ffd92e')+Ln('M14.500 22h4M14.500 26h4M22.500 22h4M22.500 26h4M20.500 18v11','#053b47',1.5),
 marina:T('#17bccd')+D('M19 7v18H8Z','#fff')+D('M22 11v14h9Z','#ffd92e')+D('M7 27h26l-4 6H11Z','#053b47'),
 carpet:T('#6b2a5a')+D('M9 9h22v22H9Z','#e8371f')+D('M12 12h16v16H12Z','#ffd92e')+D('M20 13l6 7-6 7-6-7Z','#0f7f95')+Ln('M7 11v18M33 11v18','#fff',1.6)});
const STARS=[
 ['pav','Josip Pavlova','pavlova','Josip Pavić, Croatia',[2,2,3,5]],
 ['tem','Stefano Tempura','tempura','Stefano Tempesti, Italy',[1,2,4,5]],
 ['nac','Viktor Nacho','nacho','Viktor Nagy, Hungary',[3,2,3,4]],
 ['mit','Branislav Meatrovic','meatball','Branislav Mitrović, Serbia',[3,3,3,4]],
 ['man','Dusan Sandwich','sandwich','Dušan Mandić, Serbia',[4,5,3,1]],
 ['per','Felipe Pepperoni','pizza','Felipe Perrone, Spain',[4,4,4,1]],
 ['aze','Tony Avocado','avocado','Tony Azevedo, USA',[4,5,2,1]],
 ['hal','Ben Haddock','fish','Ben Hallock, USA',[3,4,4,1]],
 ['you','Aaron Burger','burger','Aaron Younger, Australia',[4,4,3,1]],
 ['fil','Filip Filletovic','steak','Filip Filipović, Serbia',[4,5,3,1]],
 ['prl','Andrija Pralinovic','praline','Andrija Prlainović, Serbia',[5,4,3,1]],
 ['pij','Dusko Pietlovic','pie','Duško Pijetlović, Serbia',[2,5,4,1]],
 ['var','Denes Vargherita','margherita','Dénes Varga, Hungary',[5,4,3,1]],
 ['jok','Maro Chocovic','choc','Maro Joković, Croatia',[3,5,3,1]],
 ['vam','Marton Hummus','hummus','Márton Vámos, Hungary',[3,5,3,1]],
 ['mah','Krisztian Manchego','cheese','Krisztián Manhercz, Hungary',[5,3,4,1]],
 ['gra','Alvaro Granola','granola','Álvaro Granados, Spain',[4,5,2,1]],
 ['gen','Kostas Genidoughnut','donut','Konstantinos Genidounias, Greece',[5,4,2,1]],
 ['fig','Pietro Ravioli','ravioli','Pietro Figlioli, Italy',[3,5,4,1]],
 ['ste','Maggie Muffins','muffin','Maggie Steffens, USA',[5,4,4,1]],
 ['mus','Maddie Mussels','mussel','Maddie Musselman, USA',[4,5,3,1]],
 ['ort','Bea Tortilla','tortilla','Bea Ortiz, Spain',[5,4,3,1]],
 ['bij','Marko Biscotti','biscotti','Marko Bijač, Croatia',[2,2,3,4]],
 ['joh','Ashleigh Jellyson','jelly','Ashleigh Johnson, USA',[3,2,4,5]],
 ['eas','Laura Easteregg','egg','Laura Ester, Spain',[2,2,4,4]],
 ['dif','Francesco Di Falafel','falafel','Francesco Di Fulvio, Italy',[5,4,3,1]],
 ['arg','Stelios Argyropopcorn','popcorn','Stylianos Argyropoulos, Greece',[4,5,2,1]],
 ['fou','Ioannis Fonduelis','fondue','Ioannis Fountoulis, Greece',[4,4,3,1]],
 ['zal','Gergo Zalami','salami','Gergő Zalánki, Hungary',[5,4,2,1]],
 ['lon','Luka Lollicar','lolly','Luka Lončar, Croatia',[2,4,4,1]],
 ['vel','Alessandro Veloute','soup','Alessandro Velotto, Italy',[4,3,5,1]],
 ['kra','Simone van de Carrots','carrot','Simone van de Kraats, Netherlands',[4,5,3,1]],
 ['kes','Rita Ketchupelyi','ketchup','Rita Keszthelyi, Hungary',[4,5,3,1]],
 ['til','Tilly Corns','corn','Tilly Kearns, Australia',[5,3,3,1]],
 ['kil','Kiley Noodleshul','noodles','Kiley Neushul, USA',[4,4,3,1]],
 ['mal','Blai Mallowrach','mallow','Blai Mallarach, Spain',[4,4,4,1]],
 ['tah','Roger Tacohull','taco','Roger Tahull, Spain',[3,4,4,1]],
 ['cup','Luca Cupcake','cupcake','Luca Cupido, USA',[4,4,3,1]],
 ['ras','Strahinja Raspberryvic','raspberry','Strahinja Rašović, Serbia',[4,5,3,1]],
 ['faj','Loren Fajitavic','fajita','Loren Fatović, Croatia',[4,5,3,1]],
 ['ded','Nikola Dedumpling','dumpling','Nikola Dedović, Serbia',[3,4,4,1]],
 ['zer','Manos Zerdessert','sundae','Emmanouil Zerdevas, Greece',[3,2,4,5]],
 ['hoo','Johnny Hotdog','hotdog','Johnny Hooper, USA',[4,4,3,1]],
 ['foc','Judith Focaccia','focaccia','Judith Forca, Spain',[4,5,3,1]],
 ['giu','Sofia Gelatini','gelato','Sofia Giustini, Italy',[4,5,2,1]]].map(p=>[...p,0]).concat([
 // icons: great players of the past as invented companies
 ['est','Manuel Estart','start','Manel Estiarte, Spain',[5,5,4,1]],
 ['gya','Dezso Gyarmotors','motors','Dezső Gyarmati, Hungary',[5,5,4,1]],
 ['kas','Tamas Kashbank','bank','Tamás Kásás, Hungary',[4,5,5,1]],
 ['ben','Tibor Benedesk','desk','Tibor Benedek, Hungary',[4,5,4,1]],
 ['bir','Peter Biropens','pen','Péter Biros, Hungary',[5,4,4,1]],
 ['sap','Aleksandar Shoppic','shop','Aleksandar Šapić, Serbia',[4,5,3,1]],
 ['udo','Vanja Audiovicic','audio','Vanja Udovičić, Serbia',[4,5,4,1]],
 ['mil','Igor Mailanovic','mail','Igor Milanović, Yugoslavia',[4,5,4,1]],
 ['buk','Perica Bookic','book','Perica Bukić, Yugoslavia and Croatia',[4,4,5,1]],
 ['rud','Ratko Router','wifi','Ratko Rudić, Yugoslavia',[4,4,5,1]],
 ['sch','Terry Shredder','shred','Terry Schroeder, USA',[3,5,5,1]],
 ['vil','Brenda Villas','villa','Brenda Villa, USA',[5,5,3,1]],
 ['sze','Zoltan Szecurity','guard','Zoltán Szécsi, Hungary',[3,3,4,5]],
 ['kis','Gergely Kiosk','kiosk','Gergely Kiss, Hungary',[4,5,4,1]],
 ['iko','Danilo Icodinovic','code','Danilo Ikodinović, Serbia',[4,4,4,1]],
 ['bos','Miho Boxkovic','box','Miho Bošković, Croatia',[5,5,3,1]],
 ['bar','Samir Barcode','barcode','Samir Barać, Croatia',[4,4,5,1]],
 ['wig','Wolf Wigshop','wig','Wolf Wigo, USA',[4,5,3,1]],
 ['pet','Heather Petrol','petrol','Heather Petri, USA',[5,4,4,1]],
 ['pix','Eraldo Pixelo','pixel','Eraldo Pizzo, Italy',[4,5,4,1]],
 ['far','Tamas Cargo','cargo','Tamás Faragó, Hungary',[5,5,4,1]],
 ['sim','Dubravko Simcard','sim','Dubravko Šimenc, Croatia',[3,5,4,1]],
 ['dim','Tania Di Marina','marina','Tania Di Mario, Italy',[4,5,3,1]],
 ['kar','Gyorgy Carpeti','carpet','György Kárpáti, Hungary',[5,4,4,1]],
 ['mos','Merrill Motels','motel','Merrill Moses, USA',[2,3,4,5]],
 ['att','Francesco Attelco','mast','Francesco Attolico, Italy',[2,3,5,5]]].map(p=>[...p,1]),[
 // beginners: weak on purpose, and invented so that nobody real is called bad
 ['b01','Barry Burntoast','toast','',[2,1,2,1]],
 ['b02','Colin Coldchips','chips','',[1,2,1,1]],
 ['b03','Wendy Wiltlettuce','lettuce','',[2,2,1,1]],
 ['b04','Gary Gruel','gruel','',[1,1,3,1]],
 ['b05','Dave Droppedcone','cone','',[3,1,1,1]],
 ['b06','Sally Soggycereal','cereal','',[2,2,2,1]],
 ['b07','Morris Mouldybread','mould','',[1,1,2,1]],
 ['b08','Trevor Tapwater','water','',[2,1,1,1]],
 ['b09','Nora Brownbanana','banana','',[1,3,1,1]],
 ['b10','Keith Crumbs','crumbs','',[1,1,1,1]],
 ['b11','Percy Butterhands','butter','',[2,1,1,1],1],
 ['b12','Holly Holecheese','holes','',[1,1,2,2],1],
 ['b13','Penny Plainrice','rice','',[2,2,2,1]],
 ['b14','Freddy Flatcola','cola','',[3,2,2,1]],
 ['b15','Larry Lumpygravy','gravy','',[1,3,3,1]],
 ['b16','Bruno Burntsausage','sausage','',[2,3,3,1]],
 ['b17','Tina Tinnedpeas','peas','',[3,2,3,1]],
 ['b18','Pat Paperplate','plate','',[3,3,2,1]],
 ['b19','Oscar Oldegg','oldegg','',[2,1,2,3],1],
 ['b20','Lenny Lukewarmtea','tea','',[2,2,1,1]],
 ['b21','Stan Stalecracker','cracker','',[1,2,3,1]],
 ['b22','Milly Meltedlolly','melted','',[3,2,1,1]],
 ['b23','Ollie Onlyolive','olive','',[1,1,2,2],1]].map(([a,b,c,d,e,k])=>[a,b,c,d,e,2,k])).map(([id,n,f,w,r,icon,k])=>{const gk=!!k||r[3]>1;r=[...r,STRENGTH[id],...EXTRA[id].split('').map(Number)];const ov=overall(r,gk);return{id,n,f,w,r,icon,gk,ov,tier:icon===2?0:ov>90?4:ov>86?3:ov>81?2:1}}).sort((a,b)=>b.ov-a.ov);
// the five tiers, by overall before any training (p.icon only says where the name comes from: 0 food, 1 company, 2 invented)
const TIER=['Beginner','Pro','Star','Legend','Icon'],TIERS=['Beginners','Pros','Stars','Legends','Icons'];
// play styles: [name, what it does]. Beginners and club swimmers have none
const STYLES={receiver:['Receiver','Catches passes from further away and is safe for longer after a catch'],trickster:['Trickster','Spin bar fills faster and fakes fool keepers more often'],sniper:['Sniper','More accurate shots, with a smaller aim ring'],acrobat:['Acrobat','Back shots, lobs and volleys are far more accurate, and back shots keep all their power'],cannon:['Cannon','Shots fly faster'],playmaker:['Playmaker','Faster, straighter passes'],engine:['Engine','Sprints for twice as long'],thief:['Thief','Wins more steals and gives away fewer fouls'],wall:['Wall','Blocks more shots'],spinner:['Spinner','Needs fewer taps to win a spin, and can spin again sooner'],octopus:['Octopus','Keeper with a longer reach'],launcher:['Launcher','Keeper who throws fast passes to start attacks']};
for(const[k,ids]of Object.entries({spinner:'pij sap gen lon iko',acrobat:'cup faj giu dim',receiver:'hal mus udo mil tah bar foc sim',trickster:'aze prl est zal pix hoo',sniper:'man vam gra ben kes kra wig',cannon:'fil jok fig bir arg kis ras',playmaker:'per var kas fou bos far',engine:'you mah ort gya dif til kar',thief:'ste rud vil kil pet',wall:'buk sch vel mal ded',octopus:'zer pav tem sze joh mos',launcher:'nac mit att bij eas'}))for(const p of STARS)if(ids.split(' ').includes(p.id))p.sty=k;
const STAR=Object.fromEntries(STARS.map(p=>[p.id,p]));
// place name and its spot in the builder's pool, in the engine's swimmer order
// celebrations: [name, what they do, price, seconds, needs room]. The first five are free
const CELS=[['Roar','Both fists up and a big shout',0,2.5],['Fist pump','Punches the air again and again',0,2.6],['Big muscles','Shows off both arms',0,2.8],['Point to the fans','This one was for you',0,2.6],['Splash slap','Smacks the water with both hands',0,2.6],['Backflip','Leaps out of the pool and flips right over',300,2.4,1],['Twirl','Two fast spins with arms out wide',150,2.3],['Robot','Beep boop',120,2.6],['Dab','To the left, then to the right',80,2.4],['Hush','Finger on lips for the other fans',80,2.4],['Rocket','Sinks under, then blasts off',220,2.4,1],['Rock the baby','Gently, side to side',100,2.6],['Sleepy','That was too easy',60,2.4],["Chef's kiss",'Delicious goal',150,2.4]];
const PLACE=[['Keeper',50,87],['Left wing',18,15],['Left driver',19,42],['Point',50,61],['Right driver',81,42],['Right wing',82,15],['Centre',50,15]];
const DREAM=8,DIVS=[['Puddle League',9,0],['Town Baths League',16,1],['Coast League',0,1],['Deep End League',23,2]],SQ0=['b11','b01','b02','b06','b04','b05','b10'];
const LEN=[60,120,180],DIF=['Friendly','Club','Elite'];
const HX=12.5,HY=9,GW=1.9,GH=1.35,GR=9.8,SHOTCLOCK=25,EXCL=12;
const SKIN=['#f2c6a0','#d99a6c','#a86a42','#6f4329','#eab58c'];
// attack spots: [metres from goal line, y]; index is the swimmer's number, 0 is the keeper
const SPOT=[0,[2.7,-6],[6.3,-4.6],[7.9,0],[6.3,4.6],[2.7,6],[2.5,0]],MARK=[0,1,2,6,4,5,3];
// skin tones, light to dark, and how much of the darker skin's detail goes with each
const TONE=['#f1cdb4','#e8bd9f','#dba882','#c98e66','#a86d49','#7d4b31','#58331f'],DEEP=[0,0,.05,.2,.55,.9,1];
// named players get a tone like the real person's; everyone else gets a mix
const TONED={aze:3,per:2,fig:2,gen:2,vil:3,ort:2,ste:0,mus:1,hal:0,you:1,man:1,fil:1,prl:1,pij:1,mit:1,jok:1,pav:1,tem:2,att:2,est:2,sap:1,udo:1,mil:1,buk:1,rud:1,nac:0,var:1,vam:0,mah:0,gra:2,gya:1,kas:0,ben:1,bir:1,sze:0,sch:1,bij:1,joh:5,eas:1,dif:2,arg:2,fou:2,zal:0,lon:1,vel:2,kra:0,kes:0,til:0,kil:1,mal:1,tah:1,kis:0,iko:1,bos:1,bar:1,wig:1,pet:0,pix:2,mos:1,cup:1,ras:1,faj:1,ded:1,zer:2,hoo:1,foc:2,giu:1,far:1,sim:1,dim:2,kar:2},WOMEN='foc giu dim b22 ste mus ort vil joh eas kra kes til kil pet b03 b06 b09 b12 b13 b17'.split(' ');
// face shapes: length, width, jaw, cheeks, chin, nose, brow. A named player gets the same broad shape as the real person, as far as
// it is known (long, square, round and so on), with how much beard (0 to 9) and hair colour. The rest of the face is made up
const CUTS=['short02','short01','short04','buzz','short01','short02','buzz','short04','bald'],WCUTS=['ponytail01','blunt','braid01','long01'];
const SHAPES={oval:[.1,-.1,-.1,0,0,0,0],long:[1,-.5,-.2,-.35,.35,.35,.1],square:[.1,.45,1,-.1,.5,0,.5],round:[-.7,.6,.1,.9,-.35,-.1,-.2],heart:[.1,.25,-.9,.1,.25,-.1,0],lean:[.55,-.35,.15,-1,.4,.3,.5],broad:[.25,.9,.75,.45,.3,.4,.6],soft:[-.25,.1,-.4,.5,-.2,-.2,-.5],strong:[.75,.2,.75,-.3,.8,.35,.6]},HAIR={k:'#120c09',d:'#1f130c',b:'#3c2616',f:'#7d5636',g:'#6d6862'},
 FACED=Object.fromEntries('pav:strong:4d tem:long:6d nac:long:2b mit:broad:4d man:strong:3d per:oval:4d aze:square:2k hal:long:1f you:square:2b fil:lean:3d prl:lean:5d pij:broad:4d var:long:3b jok:broad:4d vam:long:3b mah:oval:2b gra:oval:4k gen:oval:5k fig:square:4k ste:oval:0f mus:long:0f ort:oval:0k bij:oval:4d joh:round:0k eas:long:0d dif:lean:5k arg:oval:6k fou:lean:5k zal:heart:2b lon:broad:4d vel:square:5k kra:long:0f kes:oval:0b til:heart:0f kil:square:0f mal:lean:4d tah:broad:5d est:lean:1k gya:square:0d kas:long:2b ben:strong:2d bir:oval:2d sap:square:3d udo:strong:3d mil:strong:1d buk:oval:1d rud:broad:8d sch:strong:0d vil:round:0k sze:square:1b kis:strong:2b iko:oval:3d bos:lean:4d bar:lean:3d wig:long:1b pet:long:0f pix:square:0k mos:square:3k cup:square:3d ras:strong:4d faj:lean:4d ded:broad:5d zer:long:5k hoo:oval:2f foc:oval:0d giu:heart:0d far:strong:3d sim:broad:1d dim:oval:0k:blunt b22:heart:0b:ponytail01 kar:lean:0k att:lean:3k'.split(' ').map(x=>{const[i,s,h,c]=x.split(':');return[i,[s,+h[0],h[1],c]]})),SKEYS=Object.keys(SHAPES);
const faceOf=(id,k,n,w)=>{const q=i=>{const x=Math.sin(n*12.9898+i*78.233)*43758.5453;return x-Math.floor(x)},f=FACED[id]||[SKEYS[Math.floor(q(9)*SKEYS.length)],w?0:Math.floor(q(10)*7),k>3?'k':'dbdkbfd'[Math.floor(q(11)*7)]],s=w?.62:1;return{face:[...SHAPES[f[0]].map((v,i)=>(v+(q(i)-.5)*.5)*s),w?0:f[1]/9],hair:HAIR[f[2]],style:f[3]||(w?WCUTS:CUTS)[Math.floor(q(12)*(w?WCUTS:CUTS).length)]}};
const looksOf=(id,k,o)=>{const n=(id||'').split('').reduce((x,c,i)=>x+c.charCodeAt(0),o);return{...faceOf(id,k,id?n+id.charCodeAt(1)*7+id.charCodeAt(2)*3:o*3+k,WOMEN.includes(id)),body:WOMEN.includes(id)?3+n%2:n%3,deep:DEEP[k],blue:k<2&&n%3===0}};
const toneOf=(id,i,t,a,b)=>TONED[id]??(id?[0,4,6,2,1,5,3,0,4,2,5,1,3,6,0,2,4,1,5,2,0,3,5][+id.slice(1)-1]:[1,4,0,5,2,6,3][(i*3+t*2+a+b)%7]);
/* ---------- saved settings ---------- */
// training: S.tr says how many steps each rating of a player has gained. A step is a quarter of a point, four at most, and never past 5
const TRMAX=4,trOf=(id,i)=>S.tr[id]?.[i]||0,trRoom=(p,i)=>p.r0[i]<5&&trOf(p.id,i)<TRMAX&&p.r[i]<5;
function trApply(){for(const p of STARS){p.r0=p.r0||[...p.r];p.r0.forEach((v,i)=>p.r[i]=Math.min(5,v+trOf(p.id,i)*.25));p.ov=overall(p.r,p.gk)}}
const DEF=()=>({club:0,len:1,dif:1,sound:true,cup:null,dream:{name:'Dream team',cap:0,sq:[...SQ0]},own:null,coins:150,look:0,night:0,map:0,lg:null,divs:{},won:{},ch:{},sold:{},bids:{},cel:{},joys:[],tr:{}}),S={};
// puts a save into S and repairs anything in it that does not add up. S stays the same object all along
function loadS(o){const D=DEF();for(const k in D)S[k]=o&&typeof o==='object'&&k in o?o[k]:D[k];
// a save from before food orders keeps its team name and colour and starts again with the beginners
{const t={};if(S.tr&&typeof S.tr==='object')for(const k in S.tr)if(STAR[k]&&S.tr[k]&&typeof S.tr[k]==='object')for(const i in S.tr[k]){const n=Math.floor(S.tr[k][i]);if(i>=0&&i<10&&n>0)(t[k]=t[k]||{})[i]=Math.min(TRMAX,n)}S.tr=t;trApply()}
S.night=S.night?1:0;for(const k of['divs','won','ch','sold','bids','cel'])if(!S[k]||typeof S[k]!=='object')S[k]={};
if(!(S.lg&&Array.isArray(S.lg.teams)&&S.lg.teams.length===8&&Array.isArray(S.lg.tab)&&S.lg.tab.length===8&&DIVS[S.lg.div]))S.lg=null;
if(!Array.isArray(S.own)){S.own=[...SQ0];S.club=DREAM;S.dif=0;if(S.dream)S.dream.sq=[...SQ0]}
// sold: {player: [club, place in its team]}. Anyone you sold is not yours until you buy them back
for(const k in S.sold){const v=S.sold[k];if(!STAR[k]||S.own.includes(k)&&!SQ0.includes(k)||!Array.isArray(v)||!(v[0]>=0&&v[0]<30)||v[0]===DREAM||!(v[1]>=0&&v[1]<7)||STAR[k].gk!==!v[1])delete S.sold[k]}
S.own=[...new Set([...SQ0,...S.own])].filter(x=>STAR[x]&&!S.sold[x]);if(!(S.coins>=0))S.coins=150;S.coins=Math.floor(S.coins);
{const d=S.dream,q=d&&d.sq;if(!Array.isArray(q)||q.length!==7||new Set(q).size!==7||!q.every((x,i)=>S.own.includes(x)&&STAR[x].gk===!i)){S.dream={name:'Dream team',cap:0,sq:[...SQ0]};for(const x of SQ0){delete S.sold[x];if(!S.own.includes(x))S.own.push(x)}}if(!CLUBS[S.dream.cap])S.dream.cap=0}
S.joys=Array.isArray(S.joys)?[...new Set(S.joys)].filter(i=>CELS[i]?.[2]>0):[];for(const k in S.cel)if(!STAR[k]||!CELS[S.cel[k]]||CELS[S.cel[k]][2]&&!S.joys.includes(S.cel[k]))delete S.cel[k]}
const local=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}return null};
loadS(local('eggbeater'));
function setDream(){const d=S.dream,q=d.sq.map(x=>STAR[x]),c=CLUBS[d.cap],n=String(d.name).replace(/[<>&"]/g,'').trim().slice(0,12)||'Dream team',av=i=>Math.round(q.slice(1).reduce((a,p)=>a+p.r[i],0)/6*10)/10;
 CLUBS[DREAM]={n,s:n,c:c.c,k:c.k,r:[av(0),av(1),av(2),q[0].r[3],av(4),av(5),av(6),av(7),av(8),q[0].r[9]],sq:q}}
setDream();for(const[n,s,c,k,q]of MORE)CLUBS.push({n,s,c,k,r:q.split('').map(Number)});if(!CLUBS[S.club])S.club=0;
const save=()=>{local('eggbeater',S);dirtied()};
/* ---------- sound ---------- */
let AC,noise,cafeOpen=false;
function audio(){if(AC||!S.sound)return;try{AC=new (window.AudioContext||webkitAudioContext)();noise=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}catch{AC=null}}
function hiss(f,q,v,t,type='bandpass'){if(!AC||!S.sound||(G.demo&&!cafeOpen))return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain(),n=AC.currentTime;s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(.0001,n);a.gain.linearRampToValueAtTime(v,n+Math.min(.15,t*.2));a.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(b).connect(a).connect(AC.destination);s.start(n,R());s.stop(n+t)}
function tone(f,t,v,type='square',trill=0){if(!AC||!S.sound||(G.demo&&!cafeOpen))return;const o=AC.createOscillator(),a=AC.createGain(),n=AC.currentTime;o.type=type;o.frequency.value=f;if(trill){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=34;lg.gain.value=trill;l.connect(lg).connect(o.frequency);l.start(n);l.stop(n+t)}a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(a).connect(AC.destination);o.start(n);o.stop(n+t)}
const sfx={whistle:(t=.35)=>tone(2350,t,.05,'square',160),throw:()=>hiss(1400,.8,.15,.18),splash:()=>hiss(900,.5,.12,.3),catch:()=>tone(190,.09,.18,'sine'),post:()=>tone(520,.3,.2,'triangle'),cheer:()=>hiss(1000,.4,.35,2.6),ooh:()=>hiss(500,.7,.22,1.1),drum:()=>{tone(74,.28,.3,'sine');hiss(180,.8,.16,.14)},horn:()=>tone(196,.9,.12,'sawtooth')};
/* ---------- match state ---------- */
const dirOf=t=>t?-1:1;
let G={demo:true},pool0=null;const DF=()=>G.dif??S.dif;
const far=(a,b)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=p(a),y=p(b);return H(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
function start(a,b,demo){
 recReset();
 pool0=null;
 const A=CLUBS[a],B=CLUBS[b],clash=far(A.c,B.c)<130;
 G={demo,club:[A,B],id:[a,b],col:[[A.c,A.k],clash?(far(A.c,'#ffffff')<130?['#1f2a44','#fff']:['#ffffff',B.c]):[B.c,B.k]],
  score:[0,0],q:1,clock:demo?999:LEN[S.len],shot:SHOTCLOCK,poss:-1,phase:'set',pt:1.6,time:0,ps:[],fx:[],cheer:0,cur:null,so:null,penK:0,chg:-1,stats:{shots:[0,0],saves:[0,0],steals:[0,0],out:[0,0]},
  ball:{x:0,y:0,z:0,vx:0,vy:0,vz:0,o:null,last:null,cd:0,shot:false,tested:false,to:null,spin:0}};
 for(let t=0;t<2;t++)for(let i=0;i<7;i++){const w=who(G.club[t],i),id=w?.id,k=toneOf(id,i,t,a,b);G.ps.push({...looksOf(id,k,i+t),t,i,x:0,y:0,vx:0,vy:0,f:t?Math.PI:0,st:1,ex:0,stun:0,safe:0,tk:0,arm:0,dec:0,ph:R()*6,skin:TONE[k],r:w?w.r:G.club[t].r,nm:w?.n,sty:w?.sty,ex0:!demo&&t===1&&!!w,held:0})}
 sprintOff();
}
const P=(t,i)=>G.ps[t*7+i],on=p=>p.ex<=0,human=t=>!G.demo&&t===0;
function loose(x,y){const b=G.ball;Object.assign(b,{x,y,z:0,vx:0,vy:0,vz:0,o:null,shot:false,to:null,cd:0,last:null})}
function sprintOff(){ // quarter start: both sides on their goal lines, ball in the middle
 for(const p of G.ps){p.x=-dirOf(p.t)*(HX-.7);p.y=p.i?(p.i-3.5)*2.4:0;p.vx=p.vy=0;p.ex=p.stun=p.tk=p.rush=0;p.st=1;p.f=p.t?Math.PI:0}
 loose(0,0);G.pch=-1;G.poss=-1;G.shot=SHOTCLOCK;G.phase='set';G.pt=G.demo?.5:1.8;G.cur=P(0,3);
 say('Quarter '+G.q,'Sprint for the ball',G.pt)}
function kickoff(t){recReset();G.rep=null;
 for(const p of G.ps){const d=dirOf(p.t),s=SPOT[p.i];p.vx=p.vy=0;p.ex=p.stun=p.tk=p.rush=0;p.f=p.t?Math.PI:0;if(!p.i){p.x=-d*(HX-.8);p.y=0}else{p.x=-d*(p.t===t?[0,2,3,.4,3,2,5][p.i]:3.5+(p.i%3)*1.4);p.y=s[1]*(p.i===6?0:1)}}
 loose(0,0);give(P(t,3));P(t,3).safe=1;G.phase='set';G.pt=.9}
function give(p){const b=G.ball;b.o=p;b.shot=false;b.to=null;b.z=.2;b.last=p;p.held=0;p.safe=Math.max(p.safe,p.sty==='receiver'?1.1:.55);p.dec=.45+R()*.35;
 if(G.poss!==p.t){G.poss=p.t;G.shot=SHOTCLOCK;for(const q of G.ps)if(q.t===p.t&&q.ex>0)comeBack(q)}
 if(human(p.t))G.cur=p;if(G.chg>=0&&!human(p.t))G.chg=-1}
function comeBack(q){q.ex=0;q.y=cl(q.y,-HY+.4,HY-.4);q.x=cl(q.x,-HX+.5,HX-.5)}
/* ---------- throws ---------- */
function toss(p,tx,ty,tz,v,o={}){const b=G.ball,d=Math.max(.6,H(tx-p.x,ty-p.y)),z0=o.kind==='screw'?.3:p.i?1:1.1,t=d/v;
 b.x=p.x+Math.cos(p.f)*.3;b.y=p.y+Math.sin(p.f)*.3;b.z=z0;b.vx=(tx-p.x)/d*v;b.vy=(ty-p.y)/d*v;b.vz=(tz-z0)/t+.5*GR*t;
 b.o=null;b.last=p;b.cd=.35;b.from=H(dirOf(p.t)*HX-p.x,p.y);b.shot=!!o.shot;b.lob=!!o.lob;b.kind=o.kind||'';b.pk=o.pk||'';b.vtry=false;b.off=HX-Math.abs(P(1-p.t,0).x);b.pen=!!o.shot&&G.phase==='pen';if(b.pen){if(!calm&&!G.demo)G.slow=.55;for(let i=0;i<18;i++){const a=i/18*6.283;G.fx.push({x:p.x,y:p.y,z:.3,vx:Math.cos(a)*3,vy:Math.sin(a)*3,vz:3+R()*2,l:.9,m:.9})}}b.tested=false;b.to=o.to||null;b.age=0;p.f=Math.atan2(ty-p.y,tx-p.x)+(o.kind==='back'||o.pk==='look'?Math.PI:0);p.arm=.35;splash(p.x,p.y,5);sfx.throw()}
const gap=(p,t)=>{let m=99;for(const q of G.ps)if(q.t!==t&&q.i&&on(q))m=Math.min(m,H(q.x-p.x,q.y-p.y));return m};
function lane(p,q){let m=3;const dx=q.x-p.x,dy=q.y-p.y,l=dx*dx+dy*dy||1;for(const o of G.ps)if(o.t!==p.t&&on(o)){const u=cl(((o.x-p.x)*dx+(o.y-p.y)*dy)/l,0,1);if(u*Math.sqrt(l)<1.1)continue;m=Math.min(m,H(p.x+dx*u-o.x,p.y+dy*u-o.y))}return m}
// high: the ball will go over everyone, so a blocked lane doesn't matter and further forward is better
function bestMate(p,ax=0,ay=0,high=false){let best=null,bs=-99;const aim=H(ax,ay)>.3,d=dirOf(p.t);
 for(const q of G.ps){if(q.t!==p.t||q===p||!on(q))continue;const dx=q.x-p.x,dy=q.y-p.y,D=H(dx,dy);if(D<(high?3:1.2)||D>(high?24:19))continue;
  let s=Math.min(gap(q,q.t),3)*.6+(high?dx*d*.12:Math.min(lane(p,q),2)*.7+dx*d*.07-D*.05)-(q.i?0:3);
  if(aim)s=s*.35+(dx*ax+dy*ay)/D/H(ax,ay)*6-D*.06;
  if(s>bs){bs=s;best=q}}
 return best&&{q:best,s:bs}}
// where a wet pass lands: on open water between the swimmer and the goal. Nothing if a defender is there or it isn't forward
function ahead(p,q){const d=dirOf(p.t);if(!q.i||(q.x-p.x)*d<1||(HX-q.x*d)<3.6)return null;const gx=d*(HX-1)-q.x,gy=-q.y*.8,D=H(gx,gy)||1,x=q.x+gx/D*2.3,y=q.y+gy/D*2.3;return gap({x,y},p.t)>1.1&&lane(p,{x,y})>.8?[x,y]:null}
/* passes: '' is the plain one, 'high' drops in over the defence, 'wet' lands on the water ahead for a swimmer to chase,
   'one' sends an arriving pass straight on, and 'look' goes to someone behind without turning, so it is hard to read */
const PASSN={high:'High pass',wet:'Wet pass',one:'One-touch',look:'No-look pass'};
function pass(p,q,k=''){const D=H(q.x-p.x,q.y-p.y),e=(gap(p,p.t)<1.2&&k!=='one'?.6:.22)*(p.sty==='playmaker'?.35:1)*(1-st5(p,PASS)*.18),w=k==='wet'&&ahead(p,q);if(k==='wet'&&!w)k='';
 if(!k&&p.i&&D>1.5&&Math.cos(Math.atan2(q.y-p.y,q.x-p.x)-p.f)<-.45)k='look';
 let v=(9+D*.22)*({playmaker:1.15,launcher:1.3}[p.sty]||1)*(1+st5(p,PASS)*.04)*(k==='one'?1.2:1);if(k==='high')v=D/(.95+D*.045);
 const t=D/v,j=()=>(R()-.5)*e*2*(k==='high'?1.5:1);
 if(w)toss(p,w[0]+j(),w[1]+j(),.05,v*.9,{to:q,pk:k});else toss(p,q.x+q.vx*t*(k==='high'?.45:.8)+j(),cl(q.y+q.vy*t*(k==='high'?.45:.8)+j(),-HY+.5,HY-.5),.6,v,{to:q,pk:k});
 if(human(p.t)){if(q.i)G.cur=q;if(k){say(PASSN[k],'',.75);if(k==='one'&&G.train?.k==='pass'&&G.train.last!==p){G.train.n++;G.train.last=p}}}}
// computer players pick a pass to suit: over a blocked lane, or into space
function aiPass(p,m){const q=m.q,k=!p.i||!q.i?'':lane(p,q)<.9&&H(q.x-p.x,q.y-p.y)>5?(R()<.5?'high':''):R()<.22?'wet':'';pass(p,q,k)}
// what holding or sprinting would do right now, for the marks on the water
const HIGH_T=.22,passKind=()=>G.pch>=HIGH_T?'high':keys.sprint?'wet':'',passAim=c=>{const k=passKind(),m=bestMate(c,inp.x,inp.y,k==='high');if(!m)return null;const w=k==='wet'&&ahead(c,m.q);return{q:m.q,k:k==='wet'&&!w?'':k,x:w?w[0]:m.q.x,y:w?w[1]:m.q.y}};
// the backhand's show: a leap, a whip round, a fan of spray and a moment of slow motion. Looks only, the shot is the same
const BACK=.75;
function flourish(p){p.back=BACK;if(human(p.t)&&!calm)G.slow=.55;
 for(const l of[.6,.85,1.1])G.fx.push({ring:1,x:p.x,y:p.y,z:0,vx:0,vy:0,vz:0,l,m:l});
 for(let i=0;i<30;i++){const a=p.f+i/30*6.28,v=3+R()*2.6;G.fx.push({x:p.x+Math.cos(a)*1.3,y:p.y+Math.sin(a)*1.3,z:.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:2.5+R()*3.2,l:1,m:1})}sfx.splash()}
// a curl of spray that follows a screw shot, and the burst of a volley. Looks only
function curl(p,a){for(let i=0;i<26;i++){const k=i/26,t=k*12.6,u=2+k*7,w=Math.cos(t)*1.5;G.fx.push({x:p.x+Math.cos(a)*(.5+k*.7),y:p.y+Math.sin(a)*(.5+k*.7),z:.12,vx:Math.cos(a)*u-Math.sin(a)*w,vy:Math.sin(a)*u+Math.cos(a)*w,vz:1.6+Math.sin(t)*1.4,l:.8,m:.8})}sfx.splash()}
function smash(p){if(human(p.t)&&!calm)G.slow=.5;for(const l of[.5,.75,1])G.fx.push({ring:1,x:p.x,y:p.y,z:0,vx:0,vy:0,vz:0,l,m:l});for(let i=0;i<28;i++){const a=i/28*6.283,v=2+R()*2.5;G.fx.push({x:p.x+Math.cos(a)*.5,y:p.y+Math.sin(a)*.5,z:.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:3+R()*3.5,l:1,m:1})}sfx.splash();sfx.post()}
// a pass on its way to your swimmer can be hit first time. The press must come in the last VOL seconds, the later the better
const VOL=.42,volleyOn=()=>{const b=G.ball,c=G.cur;return G.phase==='play'&&!G.demo&&!b.o&&!b.shot&&!!c&&c.i>0&&b.to===c&&b.last&&b.last!==c&&b.last.t===c.t&&H(HX-c.x,c.y)<10.5},
 passOn=()=>{const b=G.ball,c=G.cur;return G.phase==='play'&&!G.demo&&!b.o&&!b.shot&&!!c&&c.i>0&&b.to===c&&!!b.last&&b.last!==c&&b.last.t===c.t},
 volleyIn=()=>{const b=G.ball,c=G.cur;return Math.max(0,H(b.x-c.x,b.y-c.y)-1)/(H(b.vx,b.vy)||1)};
// the lob's show: it drips all the way over, and hangs for a moment with a sparkle at the top. Looks only
function float(b,dt){if(R()<dt*45&&G.fx.length<240)G.fx.push({x:b.x,y:b.y,z:b.z,vx:b.vx*.25+(R()-.5)*.5,vy:b.vy*.25+(R()-.5)*.5,vz:0,l:.9,m:.9});
 if(b.vz>0&&b.vz<=GR*dt){if(b.last&&human(b.last.t)&&!calm)G.slow=.5;G.fx.push({ring:1,crown:2,x:b.x,y:b.y,z:b.z,vx:0,vy:0,vz:0,l:.55,m:.55});tone(1320,.5,.07,'sine')}}
// the skip shot's show, set off where the ball hits the water. Looks only, as with the backhand
function crash(b){if(b.last&&human(b.last.t)&&!calm)G.slow=.6;const v=H(b.vx,b.vy)||1,ux=b.vx/v,uy=b.vy/v;
 G.fx.push({ring:1,crown:1,x:b.x,y:b.y,z:0,vx:0,vy:0,vz:0,l:.8,m:.8});
 for(const l of[.5,.75,1,1.3])G.fx.push({ring:1,x:b.x,y:b.y,z:0,vx:0,vy:0,vz:0,l,m:l});
 for(let i=0;i<40;i++){const a=R()*6.28,q=.6+R()*2,k=R()*3.5;G.fx.push({x:b.x+Math.cos(a)*.3,y:b.y+Math.sin(a)*.3,z:.1,vx:Math.cos(a)*q+ux*k,vy:Math.sin(a)*q+uy*k,vz:3+R()*4.5,l:1.1,m:1.1})}sfx.splash();sfx.post()}
// widest sideways miss in metres; the aim ring is drawn at this size
const spread=(p,pow,kind,skill)=>{const D=H(dirOf(p.t)*HX-p.x,p.y);return(p.sty==='sniper'?.6:p.sty==='acrobat'&&(kind==='back'||kind==='volley')?.45:1)*(kind==='back'?(.12+Math.max(0,D-3)*.75)*skill:kind==='screw'?(.2+Math.max(0,D-4.5)*.55)*(1.3-p.r[1]*.1)*skill*1.6:1.3*((.12+D*.045+(gap(p,p.t)<1.2?.28-st5(p,EGG)*.07:0))*(1.49-p.r[1]*.16)*skill+(pow>.93?.35:0)))};
// 'screw' is flicked straight off the water: slower, low, wild from range, and out before anyone reacts. 'volley' hits a pass first time
// kind: 'back' is a backhand (shielded from pressure, late for the keeper to read, wild from range); 'skip' bounces off the water
function shoot(p,aim,pow,lob,skill=1,kind=''){const d=dirOf(p.t),gx=d*HX,D=H(gx-p.x,p.y),sh=p.r[1];
 const e=spread(p,pow,kind,skill)/(kind==='back'?1:1.3);
 let ty=aim*(GW-.3)+(R()+R()-1)*e*1.3,tz=.25+R()*.75+(pow>.93?R()*.9:0),v=lob?Math.max(3.6,D/1.15):11+pow*7.5+sh*.35;
 if(G.phase==='pen'&&human(p.t)&&!lob)tz=Math.max(.08,.2+G.aimZ*.95+(R()+R()-1)*e*.5+(pow>.93?R()*.7:0));
 if(lob){const a=p.sty==='acrobat'?.45:1;tz=.45+(R()-.5)*e*a;ty=aim*(GW-.3)+(ty-aim*(GW-.3)+(R()+R()-1)*Math.max(0,D-6)*1.3)*a}
 if(kind==='back'){v*=p.sty==='acrobat'?1:.88;ty=aim*(GW-.35)+(R()+R()-1)*e;tz=.25+R()*.7}
 if(p.sty==='cannon'&&!lob)v*=1.16;
 let ex=gx;if(kind==='skip'){const u=.72;ex=p.x+(gx-p.x)*u;ty=p.y+(ty+(R()-.5)*.35-p.y)*u;tz=0}
 if(kind==='screw'){v=12+sh*.4;tz=.12+R()*.4}
 if(kind==='volley')v=19+sh*.45;
 if(kind==='back')flourish(p);if(kind==='screw')curl(p,Math.atan2(ty-p.y,ex-p.x));if(kind==='volley')smash(p);
 if(lob){for(let i=0;i<16;i++){const a=i/16*6.28;G.fx.push({x:p.x+Math.cos(a)*.5,y:p.y+Math.sin(a)*.5,z:.2,vx:Math.cos(a)*1.1,vy:Math.sin(a)*1.1,vz:4+R()*3,l:1.1,m:1.1})}if(human(p.t))say('Lob','',.75)}
 if(human(p.t)&&kind)say({back:'Backhand',skip:'Bounce shot',screw:'Screw shot',volley:'Volley'}[kind],'',.75);
 G.stats.shots[p.t]++;toss(p,ex,ty,tz,v,{shot:true,lob,kind});G.ball.hit=[Math.max(1,Math.round(D)),Math.round(H(G.ball.vx,G.ball.vy)*3.6)];if(G.phase==='pen'){G.penK=2;if(!G.so)G.phase='play'}}
/* ---------- spin and fake ---------- */
const TAP=.15,SPIN_T=1.8,SPIN_M=.35;
// taps a second needed to fill the bar in time, for strength 1 to 5, then easier on Friendly and harder on Elite
const tapsNeeded=p=>([8,6.8,5.7,4.7,3.8][cl(p.r[4]||3,1,5)-1]+[-1,0,.7][DF()])*(p.sty==='spinner'?.72:1);
function spin(c){const s=G.spin;if(s){s.m+=TAP*(c.sty==='trickster'?1.4:1);s.kick=.12;splash(c.x,c.y,3);sfx.catch();return}
 if(G.chg>=0)return fake(c);
 if(c.scd>0||c.roll>0)return;let q=null,m=1.9;for(const o of G.ps)if(o.t!==c.t&&o.i&&on(o)){const D=H(o.x-c.x,o.y-c.y);if(D<m){m=D;q=o}}
 if(!q)return say('','Get next to a defender to spin',.9);
 G.spin={p:c,q,m:SPIN_M,t:SPIN_T,drain:Math.max(.05,tapsNeeded(c)*TAP-(1-SPIN_M)/SPIN_T),kick:0,a:Math.atan2(q.y-c.y,q.x-c.x)};say('',['Tap Spin as fast as you can','Tap Spin really fast','Tap Spin fast','Keep tapping Spin','Keep tapping Spin'][c.sty==='spinner'?4:cl(c.r[4]||3,1,5)-1],SPIN_T)}
function spinStep(dt){const s=G.spin;if(!s)return;const{p,q}=s;if(G.phase!=='play'||G.ball.o!==p||!on(q)){G.spin=null;return}
 s.t-=dt;s.kick=Math.max(0,s.kick-dt);s.m-=s.drain*dt;s.a+=dt*(1.2+s.m*3);p.safe=Math.max(p.safe,.2);p.vx=p.vy=q.vx=q.vy=0;
 q.x=cl(p.x+Math.cos(s.a),-HX+.35,HX-.35);q.y=cl(p.y+Math.sin(s.a),-HY+.35,HY-.35);p.f=s.a+Math.PI;q.f=s.a+Math.PI;if(R()<dt*20)splash(p.x,p.y,2);
 if(s.m>=1){G.spin=null;p.scd=p.sty==='spinner'?.15:.8;p.roll=.4;p.side=q.y>p.y?-1:1;p.safe=1.1;q.stun=1.5;q.dizzy=1.5;if(!calm&&human(p.t))G.slow=.45;G.fx.push({ring:1,crown:1,x:p.x,y:p.y,z:0,vx:0,vy:0,vz:0,l:.8,m:.8});for(let i=0;i<36;i++){const a=i/36*6.283,v=2.5+R()*2;G.fx.push({x:p.x+Math.cos(a)*.9,y:p.y+Math.sin(a)*.9,z:.1,vx:Math.cos(a+1.1)*v,vy:Math.sin(a+1.1)*v,vz:3+R()*3.5,l:1.1,m:1.1})}sfx.splash();tone(740,.3,.1,'triangle');G.cheer=Math.max(G.cheer,.8);say('Spun them','',.8);if(human(p.t))bump('spin')}
 else if(s.m<=0||s.t<=0){G.spin=null;p.scd=p.sty==='spinner'?.4:1;p.stun=.6;G.stats.steals[q.t]++;sfx.ooh();give(q);say('','They held you off',.9)}}
function fake(c){if(G.phase!=='play'||c.fcd>0)return;const k=P(1-c.t,0);if(H(k.x-c.x,k.y-c.y)>=9)return say('','Get closer to goal to fake',.8);
 if(G.chg>=0)G.chg=0;c.arm=.35;c.fcd=2.5;splash(c.x,c.y,5);const bite=R()<[.85,.7,.5][DF()]+(c.sty==='trickster'?.25:0);
 if(bite){k.fool=.75;k.foolY=c.y>.3?1.5:c.y<-.3?-1.5:R()<.5?1.5:-1.5;k.arm=.6;splash(k.x,k.y,8)}say('',bite?'Keeper bit on the fake':'Keeper stayed put',.8)}
/* ---------- keeper rush ---------- */
const RUSH_X=7; // furthest a keeper will come, in metres from the goal line
function rush(t){const k=P(t,0),b=G.ball;if(k.rush>0){k.rush=0;return}
 if(k.rcd>0||k.stun>0||(b.o&&b.o.t===t)||(b.shot&&!b.o))return;
 if(Math.abs(b.x+dirOf(t)*HX)>RUSH_X)return human(t)&&say('','Wait until the ball is closer to your goal',.9);
 k.rush=2.2;k.rcd=human(t)?3:5;splash(k.x,k.y,12);sfx.splash();say('',human(t)?'Your keeper rushes out':'Their keeper rushes out',.8)}
// a rushing keeper who reaches the swimmer either takes the ball or is beaten and left stranded
function smother(k){const o=G.ball.o;if(!o||o.t===k.t||o.safe>0||G.spin||H(o.x-k.x,o.y-k.y)>1.25)return;k.rush=0;splash(k.x,k.y,16);k.arm=.4;
 if(R()<.5+(k.r[3]-3)*.07){o.stun=.6;G.stats.saves[k.t]++;sfx.catch();sfx.ooh();give(k);k.safe=1;say('','Keeper takes it',.9)}
 else if(R()<.4){sfx.whistle();say('Penalty','The keeper fouled '+(o.nm||G.club[o.t].s),1.5);return startPen(o.t,o)}
 else{k.stun=.9;o.safe=Math.max(o.safe,.6);say('','Past the keeper',.9)}}
/* ---------- fouls ---------- */
function tackle(p,skill=0){const o=G.ball.o;if(!o||p.tk>0||p.stun>0||!on(p))return;p.tk=.75;p.arm=.3;
 const D=H(o.x-p.x,o.y-p.y);splash(p.x,p.y,6);if(D>1.55||o.safe>0||o.t===p.t)return;
 const back=((p.x-o.x)*Math.cos(o.f)+(p.y-o.y)*Math.sin(o.f))/(D||1)<-.3,win=.27+p.r[2]*.06+skill-(back?.15:0)+(p.sty==='thief'?.1:0)-st5(o,CTRL)*.04,r=R();
 if(r<win){o.stun=.6;G.stats.steals[p.t]++;sfx.splash();give(p);p.safe=.7;return}
 if(r<win+(p.sty==='thief'?.15:.3)){const dg=H(dirOf(o.t)*HX-o.x,o.y),rough=back||dg<6;o.safe=1.6;p.stun=.9;sfx.whistle();
  if(dg<7&&R()<(back?.9:.45)){say('Penalty',G.club[o.t].n,1.5);return startPen(o.t,o)}
  if(rough&&R()<.6&&!G.ps.some(q=>q.t===p.t&&q.ex>0)){p.ex=EXCL;p.x=-dirOf(p.t)*(HX-1);p.y=(p.y<0?-1:1)*(HY+.75);p.vx=p.vy=0;G.stats.out[p.t]++;G.shot=Math.max(G.shot,18);say('Sent out',(p.nm||G.club[p.t].s+' number '+(p.i+1))+' for '+EXCL+' seconds',1.4);if(G.cur===p)G.cur=null}
  else say('','Free throw',.8);
  return}
 p.stun=.45}
// looks only: gold and club-coloured paper when a penalty goes in
function confetti(t){const x=dirOf(t)*(HX-.5),cs=['#ffe14d','#ffffff',G.col[t][0],'#e8371f'];for(let i=0;i<90;i++){const l=1.4+R()*1.2;G.fx.push({c:cs[i%4],x:x-dirOf(t)*R()*2,y:(R()-.5)*5,z:.3+R(),vx:-dirOf(t)*R()*3,vy:(R()-.5)*5,vz:6+R()*6,l,m:l})}}
function startPen(t,s){recReset();G.beat=0;const d=dirOf(t),k=P(1-t,0);G.phase='pen';G.pt=0;G.aim=0;G.aimZ=.35;G.chg=-1;G.penK=0;
 for(const p of G.ps){if(p===s||p===k||!p.i||!on(p))continue;p.vx=p.vy=0;p.x=d*(HX-8.2-(p.i%2)*.9);p.y=(p.i-3)*2.4+(p.t?1.1:0);p.f=d>0?0:Math.PI}
 if(s.ex>0)s.ex=0;s.x=d*(HX-5);s.y=0;s.vx=s.vy=0;s.f=d>0?0:Math.PI;s.stun=0;k.x=d*(HX-.35);k.y=0;k.vx=k.vy=0;loose(s.x,0);give(s);G.shooter=s;s.dec=1+R()*1.2;
 if(!G.demo)note(human(t)?'Aim left, right, up and down, then hold and release shoot':'Move up or down to save it')}
/* ---------- results ---------- */
/* ---------- replay ----------
   the last six seconds are kept 30 times a second. After one of your goals they are put back into the match a
   moment at a time, drawn from close up, and then the match gets its own state back */
const PF=['x','y','vx','vy','f','ph','arm','stun','ex','tk','fcd','roll','side','rush','fool','foolY','back','dizzy','safe','st','bl','scd','rcd','vol','held','dec'],RN2=420;
let rep=null,rec=[],recN=0,recT=-1;
function snap(q){const F=q&&q.p||new Float64Array(14*PF.length);let k=0;for(const p of G.ps)for(const f of PF)F[k++]=p[f]||0;const sp=G.spin;
 return{p:F,b:{...G.ball},sp:sp&&{...sp},g:{time:G.time,phase:G.phase,pt:G.pt,cur:G.cur,chg:G.chg,hold:G.hold,aim:G.aim,aimZ:G.aimZ,shooter:G.shooter,penZ:G.penZ,penK:G.penK,next:G.next,cheer:G.cheer,slow:G.slow}}}
function record(){if(G.demo||!['play','pen','goal'].includes(G.phase)||G.time-recT<.032&&G.time>=recT)return;recT=G.time;const i=recN%RN2;rec[i]=snap(rec[i]);rec[i].fx=G.fx.filter(f=>!f.rc).map(f=>{f.rc=1;return{...f}});recN++}
const recReset=()=>{recN=0;recT=-1};
// show the moment t, part of the way from one kept moment to the next
// (with the moments either side, a and b are joined by a curve instead of a straight line, so slow motion has no corners)
const bend=(p,a,b,q,u)=>{const m=(b-p)/2,n=(q-a)/2,v=u*u,w=v*u;return a*(2*w-3*v+1)+m*(w-2*v+u)+b*(3*v-2*w)+n*(w-v)},even=(a,b)=>a&&b&&b.g.time-a.g.time<.06&&b.g.time>a.g.time;
function putBack(a,b,u,z,c){const soft=b&&even(z,a)&&even(a,b)&&even(b,c);let k=0;for(const p of G.ps)for(const f of PF){let v=a.p[k];if(soft&&(f==='x'||f==='y')&&Math.abs(b.p[k]-v)<.6)v=bend(z.p[k],v,b.p[k],c.p[k],u);else if(b&&(f==='x'||f==='y'||f==='ph'))v+=(b.p[k]-v)*u;else if(b&&f==='f')v+=Math.atan2(Math.sin(b.p[k]-v),Math.cos(b.p[k]-v))*u;p[f]=v;k++}
 const id=G.ball.shotId;Object.assign(G.ball,a.b);G.ball.shotId=id;if(b){const fly=soft&&[z,a,b,c].every(e=>e.b.o===a.b.o)&&[[z,a],[a,b],[b,c]].every(([d,e])=>Math.abs(d.b.vx-e.b.vx)+Math.abs(d.b.vy-e.b.vy)+Math.abs(d.b.vz-e.b.vz)<1.6);for(const f of['x','y','z'])G.ball[f]=fly?bend(z.b[f],a.b[f],b.b[f],c.b[f],u):a.b[f]+(b.b[f]-a.b[f])*u;if(a.b.o===b.b.o&&b.b.age>a.b.age)G.ball.age+=(b.b.age-a.b.age)*u}Object.assign(G,a.g);G.spin=a.sp;if(b)G.time+=(b.g.time-a.g.time)*u}
// first the build-up from high at the side, then the goal up to three times: from beside the scorer, from behind the net, and then the celebration
const ANG=['Replay','Behind the goal','Celebration','Build-up'];
function angle(n){const r=rep,w=r.w,T0=r.T0,last=r.A[r.A.length-1].g.time;r.n=n;r.i=0;[r.t,r.end]=n===3?[r.A[0].g.time,w.shot-.85]:calm||last<w.goal+.5?[T0,Math.min(last,w.goal+1.1)]:n===0?[T0,w.goal+.16]:n===1?[Math.max(T0,w.shot-.16),w.goal+.42]:[w.goal+.12,w.goal+.12+CELS[celOf(w.p)||0][3]];r.last=n!==3&&(calm||n===2||last<w.goal+.5);while(r.i<r.A.length-2&&r.A[r.i+1].g.time<=r.t)r.i++;$('rsub').textContent=n===3?r.chain:r.stats;
 r.t0=r.t;r.hero={p:w.p,shot:w.shot,kind:w.k,aim:w.aim,hide:new Set(),solo:n===2,wide:n===3};G.fx=[];$('rep').querySelector('.tag').textContent=ANG[n];if(!calm){const e=$('wipe');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}}
function startRep(){const w=G.rep;G.rep=null;const n=Math.min(recN,RN2),L=[];for(let i=recN-n;i<recN;i++)L.push(rec[i%RN2]);
 const first=L[0]?.g.time??0,T0=Math.max(first,w.shot-(w.pen?.9:1.05));
 // the build-up goes back to where the team won the ball, at most eight seconds, and at least three when there are three
 let k=L.findIndex(x=>x.g.time>=w.shot),beg=w.shot;while(!w.pen&&k>0&&L[k-1].g.phase==='play'&&L[k].g.time-L[k-1].g.time<.2&&w.shot-L[k-1].g.time<8){k--;beg=L[k].g.time;if(L[k].b.o?.t===1){beg-=.6;break}}
 beg=Math.max(first,Math.min(beg,w.shot-3));for(let i=1;i<L.length;i++)if(L[i].g.time>beg&&L[i].g.time<=T0&&L[i].g.time-L[i-1].g.time>.2)beg=L[i].g.time;const build=!w.pen&&w.shot-beg>1.8,A=L.filter(x=>x.g.time>=(build?beg:T0));if(L.filter(x=>x.g.time>=T0).length<12)return;
 const line=[];if(build)for(const x of A){const o=x.b.o;if(x.g.time>=w.shot)break;if(o&&o.t===1)line.length=0;else if(o&&line[line.length-1]!==o)line.push(o)}const nick=o=>who(G.club[0],o.i)?.n.split(' ').pop()||'Number '+(o.i+1);
 rep={w,A,T0,i:0,keep:snap(),fx:G.fx,cheered:false,stats:'',chain:line.length>1?line.slice(-4).map(nick).join(' to '):'All their own work'};clearKeys();sayT=0;$('s1').textContent=$('s2').textContent='';note('');$('touch').classList.remove('on');
 const p=w.p,st=who(G.club[0],p.i);$('rpic').innerHTML=st?food(st.f):capSvg({c:G.col[0][0],k:G.col[0][1]});$('rkind').textContent=w.kind;$('rname').textContent=st?st.n:G.club[0].s+' number '+(p.i+1);const f=w.hit;$('rshot').innerHTML=f?`<b>${f[0]} metre${f[0]>1?'s':''}</b><b>${f[1]} km/h</b>`:'';rep.stats=[st&&'Overall '+st.ov,w.n>1&&w.n+' goals this match'].filter(Boolean).join(', ');$('rep').hidden=false;if(R3&&!S.look&&(!r3Auto||repOk&&r3T<20)&&R3.boost(true)){repUp=true;repT=16;repN=0}angle(build?3:0)}
// d is real seconds. Slow while the ball is in the air
function stepRep(d){const r=rep,w=r.w;{const h=r.t-w.shot;d*=r.n===3?1.3:h<-.4?.85:h<.2?.24:r.n===2?.9:r.t<w.goal+.15?.45:.65}r.t+=d;if(r.t>=r.end)return r.last?endRep():angle(r.n===3?0:r.n+1);
 while(r.i<r.A.length-2&&r.A[r.i+1].g.time<=r.t){r.i++;for(const f of r.A[r.i].fx)G.fx.push({...f})}const a=r.A[r.i],b=r.A[r.i+1];
 for(const f of G.fx){f.l-=d;f.x+=f.vx*d;f.y+=f.vy*d;f.z+=f.vz*d;f.vz-=GR*d}G.fx=G.fx.filter(f=>f.l>0&&(f.ring||f.z>-.1));const fx=G.fx;
 putBack(a,b,cl((r.t-a.g.time)/(b.g.time-a.g.time||1),0,1),r.A[r.i-1],r.A[r.i+2]);G.fx=fx;if(r.n===2&&r.t>G.time)G.time=r.t;G.slow=0;G.penZ=0;if(!r.cheered&&r.t>=w.goal){r.cheered=true;sfx.cheer()}}
// starts beside the scorer, then swings round behind to follow the ball in
function repCam(){const n=rep.n,o=rep.t-rep.t0;
 if(n===3){let x=0,y=0,m=0;for(const a of rep.A){const q=1-Math.abs(a.g.time-rep.t-.15)/.9;if(q>0&&a.g.time<=rep.w.shot){x+=a.b.x*q;y+=a.b.y*q;m+=q}}x/=m||1;y/=m||1;const tall=Ht>W,e=calm?.5:cl(o/Math.max(1,rep.end-rep.t0),0,1),z=1-.22*e;return[cl(x-1.5+2*e,-HX,HX),4.6*z,cl(y*.55,-3,3)+9.5*z,cl(x+.5,-HX+1.5,HX-1.5),.2,y*.8,tall?62:44]}
 if(n===1){const p=rep.w.p,b=G.ball,k=cl((rep.t-rep.w.shot)/Math.max(.2,rep.w.goal-rep.w.shot),0,1),s=p.y>0?-1:1,tall=Ht>W;return[HX+1.75+.25*o,1.42+.12*o,s*(1.0+.35*o),p.x+(b.x-p.x)*k*.8,.12+(b.z-.3)*k*.5,p.y*(1-k)+b.y*k,tall?66:50]}
 if(n===2){const p=rep.w.p,tall=Ht>W,a=p.f+.62-.30*o,big=CELS[celOf(p)||0][4]||0,d=(tall?2.9:2.25)-.12*o+big*1.7;return[cl(p.x+Math.cos(a)*d,-HX+.6,HX-.5),.78+.12*o,cl(p.y+Math.sin(a)*d,-HY-.6,HY+.9),p.x,.34+big*.30,p.y,tall?48:38]}
 const w=rep.w,p=w.p,b=G.ball,u=cl((rep.t-w.shot-.04)/.6,0,1),e=calm?1:u*u*(3-2*u),s0=w.k==='back'?-1:1,side=w.y*s0>6.5?-s0:s0,a=(calm?1:.42+.50*e)*Math.PI*.93,d=3.9+.5*e,k=cl((rep.t-w.shot)/.45,0,1)*.62*(1-cl((rep.t-w.goal-.2)/.3,0,1)),x=cl(p.x,-HX+1,HX-1),tall=Ht>W;
 return[Math.min(HX-.4,x+Math.cos(a)*d*(tall?1.35:1)),1.15+.55*e,cl(p.y+side*Math.sin(a)*d,-HY-.6,HY+.9),x+(Math.min(b.x,HX+.4)-x)*k,.28+(b.z*.5-.1)*k*.6,p.y+(b.y-p.y)*k,tall?58:42]}
function dropRep(){rep=null;$('rep').hidden=true;if(R3){if(repUp)R3.boost(false);repUp=false;R3.over=null;R3.cut=true}}
function endRep(){if(!rep)return;const r=rep;dropRep();putBack(r.keep);G.fx=r.fx;G.pt=Math.min(G.pt,.02);$('touch').classList.toggle('on',touch)}
$('rskip').onclick=endRep;
/* ---------- challenges: [name, what to do, three targets] ---------- */
const CHAL={back:['Behind their back','Score backhand goals',[2,8,20]],lob:['Rainmaker','Score lob goals',[2,8,20]],skip:['Stone skipper','Score bounce shot goals',[2,8,20]],screw:['Corkscrew','Score screw shot goals',[2,8,20]],volley:['First time','Score volley goals',[1,5,15]],pen:['Cool head','Score penalties',[2,10,25]],spin:['Washing machine','Win spins',[5,20,60]],save:['Brick wall','Make saves',[10,50,150]],steal:['Pickpocket','Win steals',[10,40,120]],win:['Winning habit','Win matches',[3,15,40]],big:['Making waves','Win by five goals or more',[1,5,15]],lg:['League winner','Finish top of a league',[1,2,4]]},CPAY=[50,120,300];
function bump(k,n=1){if(G.demo||G.train||!n)return;const a=S.ch[k]=(S.ch[k]>0?S.ch[k]:0),b=S.ch[k]=a+n;CHAL[k][2].forEach((t,i)=>{if(a<t&&b>=t){S.coins+=CPAY[i];(G.done=G.done||[]).push([CHAL[k][0]+' '+'I'.repeat(i+1),CPAY[i]])}});save()}
const chDone=()=>Object.entries(CHAL).reduce((x,[k,c])=>x+c[2].filter(t=>S.ch[k]>=t).length,0);
// how far out the last shot was and how hard
const shotSaid=()=>{const f=G.ball.shot&&G.ball.hit;return f?`${f[0]} metre${f[0]>1?'s':''}, ${f[1]} km/h`:''};
function goal(t){{const b=G.ball,k=b.pen?'pen':b.lob?'lob':b.kind;if(human(t)&&b.last&&b.last.t===t){if(CHAL[k])bump(k);const p=b.last;p.goals=(p.goals||0)+1;if(!G.so&&!G.train)G.rep={p,y:p.y,pen:b.pen,n:p.goals,goal:G.time,shot:G.time-(b.age||0),kind:b.pen?'Penalty goal':b.lob?'Lob goal':{back:'Backhand goal',skip:'Bounce shot goal',screw:'Screw shot goal',volley:'Volley goal'}[b.kind]||'Goal',k:b.pen?'':b.lob?'lob':b.kind,aim:Math.atan2(b.vy,b.vx),hit:b.shot&&b.hit}}}G.score[t]++;G.cheer=2.5;splash(G.ball.x,G.ball.y,26);sfx.whistle(.5);sfx.cheer();note('');if(G.ball.pen)confetti(t);
 if(G.so)return soDone(true);
 const w=G.ball.last;G.phase='goal';G.pt=2.3;G.next=1-t;say(w&&w.t===t&&(G.ball.pen?'Penalty goal':G.ball.lob?'Lob goal':{back:'Backhand goal',skip:'Bounce shot goal',screw:'Screw shot goal',volley:'Volley goal'}[G.ball.kind])||'Goal',(w&&w.t===t&&w.nm?w.nm+(w.ex0?', who you sold':''):G.club[t].s+(w&&w.t===t?', number '+(w.i+1):''))+(w&&w.t===t&&shotSaid()?'\n'+shotSaid():''),2.3)}
function out(){const b=G.ball,l=b.last?b.last.t:0;if(G.so&&G.phase==='pen')return soDone(false);
 if(Math.abs(b.x)>=HX){const def=b.x>0?1:0;sfx.ooh();if(l===def){const w=near(1-def,b.x,b.y);w.x=dirOf(1-def)*(HX-2);w.y=(b.y<0?-1:1)*(HY-1);restart(w,'Corner')}else restart(P(def,0),'')}
 else{const w=near(1-l,b.x,b.y);w.x=cl(b.x,-HX+1,HX-1);w.y=Math.sign(b.y)*(HY-.7);restart(w,'Out of play')}}
function restart(p,m){give(p);p.safe=1.3;G.shot=Math.max(G.shot,15);if(m){sfx.whistle(.2);say('',m,.9)}}
function near(t,x,y,no){let m=1e9,r=null;for(const p of G.ps)if(p.t===t&&p.i&&on(p)&&p!==no){const d=H(p.x-x,p.y-y);if(d<m){m=d;r=p}}return r}
function endQuarter(){sfx.horn();if(G.train)return drillEnd();if(G.q<4){G.phase='brk';G.pt=2.2;say('End of quarter '+G.q,G.score.join(' – '),2)}
 else if(G.score[0]===G.score[1]){G.so={r:[[],[]],n:0};G.reg=[...G.score];G.phase='brk';G.pt=2.4;say('Shootout','Five each, then sudden death',2.2)}
 else finish()}
function finish(){G.phase='over';sfx.cheer();G.cheer=9;if(G.demo)return start(0|R()*4,4+(0|R()*4),true);setTimeout(result,900)}
function soNext(){const t=G.so.n%2,i=1+((G.so.n>>1)%6);for(const p of G.ps)p.ex=0;startPen(t,P(t,i))}
function soDone(ok){if(G.phase==='sow')return;const s=G.so,t=s.n%2;s.r[t].push(ok);s.n++;if(!ok)sfx.ooh();say(ok?'Goal':'Missed','Shootout '+s.r.map(r=>r.filter(x=>x).length).join(' – ')+(ok&&shotSaid()?'\n'+shotSaid():''),1.6);G.phase='sow';G.pt=1.6}
function soOver(){const [a,b]=G.so.r,x=a.filter(v=>v).length,y=b.filter(v=>v).length,la=Math.max(0,5-a.length),lb=Math.max(0,5-b.length);
 return a.length>=5&&b.length>=5?a.length===b.length&&x!==y:x>y+lb||y>x+la}
/* ---------- AI ---------- */
const skillOf=t=>human(t)||G.demo?1:DF();
function go(p,tx,ty,dt,rush){const dx=tx-p.x,dy=ty-p.y,D=H(dx,dy);swim(p,D>.15?dx/D*Math.min(1,D):0,D>.15?dy/D*Math.min(1,D):0,rush&&D>1.5,dt)}
function swim(p,ix,iy,spr,dt){if(p.stun>0)ix=iy=0,spr=false;const m=H(ix,iy);if(m>1){ix/=m;iy/=m}
 spr=spr&&p.st>.03&&m>.2;p.st=cl(p.st+(spr?(p.sty==='engine'?-.1:-.2)*(1-st5(p,STAM)*.14):.13*(1+st5(p,STAM)*.15))*dt,0,1);
 let v=(spr?4.7:3.15)*(.84+p.r[0]*.053);if(G.ball.o===p)v*=.9;if(p.t===1&&!G.demo)v*=[.88,.99,1.06][DF()];
 const a=1-Math.exp(-5*dt);p.vx+=(ix*v-p.vx)*a;p.vy+=(iy*v-p.vy)*a;
 if(m>.15){const f=Math.atan2(iy,ix);p.f+=Math.atan2(Math.sin(f-p.f),Math.cos(f-p.f))*(1-Math.exp(-10*dt))}
 if(spr&&R()<dt*14)splash(p.x-Math.cos(p.f)*.8,p.y-Math.sin(p.f)*.8,2)}
function owner(p,dt){const d=dirOf(p.t),gx=d*HX,D=H(gx-p.x,p.y),pr=gap(p,p.t),sk=skillOf(p.t);p.dec-=dt;
 if(!p.i){swim(p,0,0,false,dt);p.f=d>0?0:Math.PI;if(p.held>.9){const m=bestMate(p);if(m)pass(p,m.q)}return}
 if(p.dec<=0){p.dec=.22+R()*.35+(sk?0:.25);
  const ang=cl(Math.abs(gx-p.x)/D*1.3,.3,1),q=D<9.5?(1.15-D/10.5)*cl(pr/1.7,.3,1)*ang:0;
  if(R()<q*(.34+sk*.1)||G.shot<2.2||(D<3&&R()<.6)){const k=P(1-p.t,0),side=k.y>.15?-1:k.y<-.15?1:R()<.5?-1:1;return shoot(p,side*(.7+R()*.3),.5+R()*.4,(D>3.5&&D<7.5&&R()<.1)||(HX-Math.abs(k.x)>2&&D>2.5&&R()<[.2,.35,.5][DF()]),[2,1.4,1.05][sk],D<3.5&&pr<1.4&&R()<.5?'back':'')}
  const m=bestMate(p);if(m&&(m.s>1.1&&(pr<1.4?R()<.7:R()<.28)||p.held>4))return aiPass(p,m)}
 let tx=gx-d*(D>5?3.5:4),ty=p.y*.55,n=near(1-p.t,p.x,p.y);if(n&&H(n.x-p.x,n.y-p.y)<1.6)ty+=(p.y>n.y?1:-1)*2.2;
 go(p,tx,cl(ty,-HY+1,HY-1),dt,D>9&&p.st>.35)}
function field(p,dt){const b=G.ball,d=dirOf(p.t),sk=skillOf(p.t);
 if(!b.o){const lead=b.to===p?1:.5,tt=b.z>.3?Math.max(0,(b.vz+Math.sqrt(b.vz*b.vz+2*GR*b.z))/GR)*lead:.25;
  if(b.to===p||(!b.shot&&near(p.t,b.x,b.y,b.cd>0?b.last:null)===p))return go(p,cl(b.x+b.vx*tt,-HX+.4,HX-.4),cl(b.y+b.vy*tt,-HY+.4,HY-.4),dt,true)}
 const w=Math.sin(G.time*.55+p.i*1.9+p.t);
 if(G.poss===p.t){const s=SPOT[p.i];return go(p,d*(HX-s[0]-w*.9),s[1]+Math.cos(G.time*.7+p.i)*.9,dt,Math.abs(d*(HX-s[0])-p.x)>5&&p.st>.3)}
 if(G.poss<0)return go(p,-d*4,p.y*.9,dt,false);
 let m=P(1-p.t,MARK[p.i]);const o=b.o;
 if(o&&o.i&&near(p.t,o.x,o.y)===p){go(p,o.x-d*.5,o.y*.96,dt,true);
  if((!human(p.t))&&H(o.x-p.x,o.y-p.y)<1.4&&R()<dt*[.22,.42,.75][sk])tackle(p,(sk-1)*.05);return}
 if(p.i!==6&&!on(P(p.t,3))&&p.i===3)m=P(1-p.t,6);
 const gx=-d*HX,dx=gx-m.x,dy=-m.y,D=H(dx,dy)||1,c=m.i===6?.7:1.15;
 go(p,m.x+dx/D*c,m.y+dy/D*c,dt,H(m.x-p.x,m.y-p.y)>4&&p.st>.25);
 if(b.shot&&H(b.x-p.x,b.y-p.y)<3)p.arm=Math.max(p.arm,.15)}
function keeper(p,dt){const b=G.ball,d=dirOf(p.t),gx=-d*HX,sk=human(p.t)||G.demo?1:DF();let tx,ty,v=1.4+p.r[3]*.23+(sk-1)*.25;
 const inc=b.shot&&b.last&&b.last.t!==p.t;
 if(G.penK>0||G.phase==='pen'){tx=gx+d*.35;if(human(p.t)){p.vy+=(cl(inp.y*1.2,-1,1)*3-p.vy)*Math.min(1,dt*9);p.y=cl(p.y+p.vy*dt,-GW,GW);p.x=tx;if(inc)p.arm=.2;return}
  ty=inc&&b.age>.12?cl(b.y+b.vy*Math.max(0,(gx-b.x)/(b.vx||1)),-1.7,1.7):Math.sin(G.time*2.4)*.35}
 else if(p.stun>0){p.vx=p.vy=0;return}
 else if(p.rush>0&&!(p.fool>0)&&G.poss!==p.t&&Math.abs(b.x-gx)<RUSH_X+.5){v=4.5+p.r[0]*.1;tx=b.x;ty=b.y;p.arm=Math.max(p.arm,.1);if(inc){const t=cl((p.x-b.x)/(b.vx||1),0,1);tx=p.x;ty=b.y+b.vy*t}if(R()<dt*16)splash(p.x,p.y,2);smother(p);if(b.o===p)return}
 else if(inc){const t=Math.max(0,(gx-b.x)/(b.vx||1));ty=b.age>({back:.28,screw:.27,volley:.2}[b.kind]||.17)-st5(p,REFL)*.03?cl(b.y+b.vy*t,-1.8,1.8):p.y;tx=b.lob&&b.age>.45?gx+d*.15:p.x;v*=1.65+st5(p,REFL)*.06;p.arm=.25}
 else if(p.fool>0){tx=p.x;ty=p.foolY;v*=1.5}
 else{p.rush=0;const q=b.o;if(!human(p.t)&&q&&q.i&&q.t!==p.t&&!(p.rcd>0)&&H(q.x-gx,q.y)<5.5&&gap(q,q.t)>1.7&&R()<dt*[.5,1,1.6][sk])rush(p.t);
  if(Math.abs(p.x-gx)>1.8)v*=1.5;const dx=b.x-gx,D=H(dx,b.y)||1,o=cl(D*.13,.45,1.15);tx=gx+d*o;ty=cl(b.y/D*1.7,-1.35,1.35);
  if(!b.o&&!b.to&&H(dx,b.y)<3.2){tx=b.x;ty=b.y;v*=1.5}}
 const dx=tx-p.x,dy=ty-p.y,D=H(dx,dy),s=D>.02?Math.min(v,D/dt*.5)/D:0;p.vx=dx*s;p.vy=dy*s;p.x+=p.vx*dt;p.y+=p.vy*dt;p.f=Math.atan2(b.y-p.y,b.x-p.x)}
/* ---------- ball ---------- */
// a lob is saved less often the further the keeper had come off the line when it was thrown
const lobSave=(b,k)=>b.off>1.8?.1:1.05-Math.min(b.off,1.1)*(human(k.t)?.34:G.demo?.48:[.65,.48,.34][DF()])+(k.r[3]-3)*.04;
function ballStep(dt){const b=G.ball;b.cd-=dt;b.age+=dt;
 if(b.o){const p=b.o;p.held+=dt;const up=(G.cur===p&&G.chg>=0&&(G.phase==='pen'||G.hold>=TAP_T))||p.arm>0;b.x=p.x+Math.cos(p.f)*(up?-.1:.62);b.y=p.y+Math.sin(p.f)*(up?-.1:.62);b.z=up?1.25:.12;b.vx=p.vx;b.vy=p.vy;return}
 const px=b.x,py=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=dt*8;
 if(b.z>0||b.vz>0){if(b.lob&&b.shot)float(b,dt);b.vz-=GR*dt;b.z+=b.vz*dt;if(b.z<=0){const v=H(b.vx,b.vy);splash(b.x,b.y,cl(v,3,12));if(v>7&&b.vz<-1.5){if(b.kind==='skip'&&b.shot)crash(b);b.z=.01;b.vz*=-.42;b.vx*=.8;b.vy*=.8}else if(b.pk==='wet'&&b.to){b.pk='wet';b.z=b.vz=0;b.vx*=.22;b.vy*=.22}else{b.z=b.vz=0;b.vx*=.4;b.vy*=.4;b.to=null}sfx.splash()}}
 else{const k=Math.exp(-1.6*dt);b.vx*=k;b.vy*=k;if(H(b.vx,b.vy)<3)b.shot=false}
 const v=H(b.vx,b.vy);
 if(b.shot&&!b.tested&&b.last){const k=P(1-b.last.t,0);
  if((px-k.x)*(b.x-k.x)<=0&&px!==b.x){b.tested=true;const dy=Math.abs(b.y-k.y),reach=1.12+(k.rush>0?.1:0)+k.r[3]*.04+(k.sty==='octopus'?.3:0),sk=human(k.t)||G.demo?1:DF();
   if(dy<reach&&b.z<1.7&&R()<(b.lob?lobSave(b,k):(1-(dy/reach)**2*.7)*(1.24-v*.02)+(sk-1)*.07+(human(k.t)?[.12,.05,0][DF()]:0)-({back:.17,skip:.17,screw:.05,volley:.05}[b.kind]||0)-(b.pen&&human(b.last.t)?G.aimZ*.12:0)+(k.r[3]-3)*.045+(b.from<6?st5(k,REFL)*.035:0)+(k.sty==='octopus'?.05:0)+(k.rush>0?.05:0))){G.stats.saves[k.t]++;splash(k.x,k.y,14);k.arm=.5;sfx.ooh();sfx.catch();
    if(G.so&&G.phase==='pen')return soDone(false);
    if(v<14||R()<.45){b.pen?say('Saved','',1):say('','Saved',.8);return give(k)}
    if(b.pen)say('Saved','',1);
    b.shot=false;b.vx*=-.28;b.vy=(b.y-k.y>0?1:-1)*(2+R()*4);b.vz=1.5;b.x=k.x+dirOf(k.t)*.3;b.cd=.25;b.last=k;G.shot=Math.max(G.shot,15);return}}}
 if(Math.abs(b.x)>=HX&&Math.abs(px)<HX){const u=(HX-Math.abs(px))/(Math.abs(b.x-px)||1),y=py+(b.y-py)*u,ay=Math.abs(y);
  if(b.z<GH+.12&&ay<GW+.12){if(ay>GW-.1||b.z>GH-.1){sfx.post();sfx.ooh();b.x=Math.sign(b.x)*(HX-.05);b.vx*=-.45;b.vy+=(R()-.5)*3;b.shot=false;b.to=null;G.shot=Math.max(G.shot,15);if(G.so&&G.phase==='pen')soDone(false);return}
   return goal(b.x>0?0:1)}
  return out()}
 if(Math.abs(b.y)>HY)return out();
 if(G.phase==='pen'){if(G.so&&b.age>2.5)soDone(false);return}
 for(const p of G.ps){if(!on(p)||(b.cd>0&&p===b.last)||p.stun>0)continue;const D=H(p.x-b.x,p.y-b.y);
  if(b.shot&&(v>6||b.lob)){if(p.i&&p.t!==b.last.t&&D<(p.arm>0?.7:.42)+(p.sty==='wall'?.25:0)&&b.z<(p.arm>0?1.7+st5(p,EGG)*.1:.9)&&!p.bl){p.bl=.4;if(R()<(p.arm>0?.55:.22)+(p.sty==='wall'?.25:0)+(p.arm>0?st5(p,EGG)*.05:0)-st5(b.last,EGG)*.04-(b.kind==='screw'?.15:0)){b.vx*=-.2;b.vy=(R()-.5)*7;b.vz=2;b.shot=false;b.last=p;b.cd=.2;splash(p.x,p.y,10);sfx.catch();say('','Blocked',.8);return}}continue}
  if(D<(b.to===p?(p.sty==='receiver'?1.5:1)+st5(p,CTRL)*.1:.72-(b.to&&b.last&&b.last.t!==p.t?st5(b.last,PASS)*.05+({look:.2,one:.14}[b.pk]||0):0))&&b.z<1.55){if(b.to&&p.t!==b.last?.t&&R()<.35){b.vx*=.3;b.vy*=.3;b.to=null;b.cd=.15;b.last=p;continue}
   sfx.catch();const own=b.to===p,wet=own&&b.pk==='wet',otp=own&&G.phase==='play'&&p.i&&(human(p.t)?p.otp>0:R()<.08),vol=own&&p.vol>0&&human(p.t)&&G.phase==='play'?(VOL-p.vol)/VOL:-1;give(p);if(wet){p.safe=Math.max(p.safe,1);p.st=Math.min(1,p.st+.25)}if(otp&&vol<0){p.otp=0;const m=human(p.t)?bestMate(p,inp.x,inp.y):bestMate(p);if(m&&(human(p.t)||m.s>1.4&&m.q.i))return pass(p,m.q,'one')}if(vol>=0){p.vol=0;shoot(p,aimY(),.7,false,AIM[DF()]*(.6+vol*1.5),'volley')}return}}}
/* ---------- input ---------- */
const inp={x:0,y:0},keys={},pad={x:0,y:0};let sprintHeld=false;
const KEY={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyJ:'pass',Space:'pass',KeyK:'shoot',KeyL:'lob',KeyI:'spin',KeyU:'fake',ShiftLeft:'sprint',ShiftRight:'sprint'};
const live=()=>!G.demo&&!paused&&!rep&&['play','pen'].includes(G.phase);
function down(k,at=performance.now()){if(keys[k])return;keys[k]=1;if(!live())return;const b=G.ball,c=G.cur,mine=b.o&&b.o===c&&human(c.t),pen=G.phase==='pen';
 if(pen&&!(mine&&c===G.shooter))return;
 if(k==='spin'){if(mine&&c.i&&!pen){G.pch=-1;spin(c)}return}
 if(G.spin)return;
 if(k==='fake'){if(mine){if(c.i&&!pen)fake(c)}else if(!pen&&G.poss!==0)rush(0);return}
 if(k==='pass'){if(mine){if(!pen){G.pch=0;G.chg=-1}}else if(passOn()){if(volleyIn()<=.6){c.otp=.68;c.arm=.5}}else if(c)tackle(c)}
 if(k==='shoot'){G.pch=-1;if(mine){if(c.i){if(!pen)G.aim=aimY();G.chg=0;G.hold=0;G.held0=at;G.steer=false}}else if(volleyOn()){if(!b.vtry){b.vtry=true;if(volleyIn()<=VOL){c.vol=VOL+.08;c.arm=.5}else say('','Too early to volley',.7)}}else if(c)c.arm=.7}
 if(k==='lob'){G.pch=-1;if(mine){if(c.i)shoot(c,G.chg>=0||pen?G.aim:aimY(),.5,true,.6);G.chg=-1}else{const a=G.ps.filter(p=>p.t===0&&p.i&&on(p)).sort((p,q)=>H(p.x-b.x,p.y-b.y)-H(q.x-b.x,q.y-b.y));G.cur=a[0]===c?a[1]:a[0];G.lock=2.5}}}
function up(k,at=performance.now()){if(k==='pass'&&G.pch>=0){const c=G.cur;if(live()&&G.phase==='play'&&c&&G.ball.o===c&&!G.spin){const pk=passKind(),m=bestMate(c,inp.x,inp.y,pk==='high');if(m)pass(c,m.q,pk)}G.pch=-1}keys[k]=0;if(k==='shoot'&&G.chg>=0){const c=G.cur;if(G.held0)G.hold=(at-G.held0)/1000;if(live()&&G.ball.o===c&&c.i)shoot(c,G.aim,G.chg,false,AIM[DF()],kindNow());G.chg=-1}}
const AIM=[.4,.55,.7],TAP_T=.18,
 // back on the stick is a backhand, a quick tap is a screw shot, and a stick left alone for the whole hold is a bounce shot
 kindNow=()=>G.phase==='pen'?'':inp.x<-.35?'back':G.chg>=0&&G.hold<TAP_T?'screw':G.chg>=0&&!G.steer&&H(inp.x,inp.y)<.25?'skip':'';
// where the aim line starts: a corner with up/down; with no input, go away from the keeper
const aimY=()=>Math.abs(inp.y)>.25?Math.sign(inp.y)*(.6+Math.abs(inp.y)*.38):P(1,0).y>0?-.6:.6;
addEventListener('keydown',e=>{if(rep&&!paused&&(e.code==='Escape'||e.code==='Enter')){e.preventDefault();return endRep()}if(e.code==='KeyP'||e.code==='Escape'){if(!G.demo&&!e.repeat)pause();return}const k=KEY[e.code];if(!k||G.demo||paused||!$('box').hidden)return;e.preventDefault();if(!e.repeat)down(k,e.timeStamp)});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)up(k,e.timeStamp)});
function clearKeys(){for(const k in keys)keys[k]=0;stickOff();if(G)G.chg=G.pch=-1}
addEventListener('blur',()=>{clearKeys();if(live())pause()});
const stick=$('stick');let sid=null;
const mv=e=>{if(e.pointerId!==sid)return;const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.37),y=(e.clientY-r.top-r.height/2)/(r.width*.37),m=H(x,y);if(m>1){x/=m;y/=m}pad.x=x;pad.y=y;$('nub').style.transform=`translate(${x*r.width*.29}px,${y*r.width*.29}px)`};
// the stick jumps to wherever the thumb lands on the pool, and goes back to its corner on release
function stickOff(){sid=null;pad.x=pad.y=0;stick.style.cssText='';$('nub').style.transform=''}
cv.addEventListener('pointerdown',e=>{if(sid!==null||G.demo||paused||!$('touch').classList.contains('on'))return;e.preventDefault();sid=e.pointerId;cv.setPointerCapture(sid);
 const d=stick.offsetWidth,m=44,x=cl(e.clientX,m,W-m),y=cl(e.clientY,m,Ht-m);
 stick.style.cssText=`position:fixed;bottom:auto;opacity:.5;left:${x-d/2}px;top:${y-d/2}px`;mv(e)});
cv.addEventListener('pointermove',mv);
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.pointerId===sid)stickOff()});
for(const b of document.querySelectorAll('#pad button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(b.dataset.k,e.timeStamp)});for(const n of['pointerup','pointercancel'])b.addEventListener(n,e=>up(b.dataset.k,e.timeStamp))}
let touch=matchMedia('(pointer:coarse)').matches;addEventListener('touchstart',()=>{touch=true;if(!G.demo&&!rep)$('touch').classList.add('on')},{passive:true});
/* ---------- main step ---------- */
function step(dt){record();G.time+=dt;G.cheer=Math.max(0,G.cheer-dt);G.penK=Math.max(0,G.penK-dt);G.penZ=G.phase==='pen'?1:Math.max(0,(G.penZ||0)-dt);
 inp.x=cl((keys.r?1:0)-(keys.l?1:0)+pad.x,-1,1);inp.y=cl((keys.d?1:0)-(keys.u?1:0)+pad.y,-1,1);
 for(const f of G.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=GR*dt}G.fx=G.fx.filter(f=>f.l>0&&(f.ring||f.z>-.1));
 for(const p of G.ps){for(const k of['stun','safe','tk','arm','bl','scd','roll','fool','fcd','back','dizzy','rush','rcd','vol'])p[k]=Math.max(0,(p[k]||0)-dt);p.ph+=dt*(2+H(p.vx,p.vy)*2.6)}
 if(G.train&&drillStep(dt))return;const ph=G.phase;spinStep(dt);
 if(ph==='pen'&&G.shooter&&human(G.shooter.t)){G.aim=cl(G.aim+inp.x*1.7*dt,-1,1);G.aimZ=cl(G.aimZ-inp.y*1.4*dt,0,1)}
 else if(G.chg>=0||ph==='pen')G.aim=cl((G.aim||0)+inp.y*1.9*dt,-1,1);
 if(ph==='set'){G.pt-=dt;ballStep(dt);if(G.pt<=0){G.phase='play';if(!G.ball.o)sfx.whistle()}return}
 if(ph==='goal'){G.pt-=dt;G.ball.x=cl(G.ball.x,-HX-.8,HX+.8);if(G.pt<=0)kickoff(G.next);return}
 if(ph==='brk'){G.pt-=dt;if(G.pt<=0){if(G.so)soNext();else{G.q++;G.clock=LEN[S.len];sprintOff()}}return}
 if(ph==='sow'){G.pt-=dt;if(G.pt<=0)soOver()?finish():soNext();return}
 if(ph==='over')return;
 if(ph==='pen'){const s=G.shooter;G.pt+=dt;if(G.ball.o&&(G.beat=(G.beat||0)-dt)<=0){G.beat=.75;sfx.drum()}if(G.chg>=0)G.chg=Math.min(1,G.chg+dt*1.1);
  if(G.ball.o===s){s.dec-=dt;if(human(s.t)?G.pt>8:s.dec<=0)shoot(s,(R()<.5?-1:1)*(.65+R()*.35),.6+R()*.25,false,1);G.chg=G.ball.o?G.chg:-1}
  keeper(P(1-s.t,0),dt);ballStep(dt);return}
 G.clock-=dt;if(G.clock<=0&&!(G.ball.shot&&!G.ball.o)){G.clock=0;return endQuarter()}
 if(G.poss>=0&&!G.ball.shot)G.shot-=dt;
 if(G.shot<=0){const o=1-G.poss;sfx.horn();const n=near(o,G.ball.x,G.ball.y);G.shot=SHOTCLOCK;restart(n,'Shot clock ran out')}
 // which swimmer the player controls
 if(!G.demo){G.lock=Math.max(0,(G.lock||0)-dt);const b=G.ball;if(b.o&&human(b.o.t))G.cur=b.o;else if(b.to&&human(b.to.t)&&b.to.i)G.cur=b.to;else if(!G.lock||!G.cur||!on(G.cur)){const n=near(0,b.x,b.y),c=G.cur;if(!c||!c.i||!on(c)||H(c.x-b.x,c.y-b.y)>H(n.x-b.x,n.y-b.y)+1.6)G.cur=n}
  if(G.pch>=0){if(b.o===G.cur&&human(b.o.t))G.pch+=dt;else G.pch=-1}
  if(G.chg>=0){G.chg=Math.min(1,G.chg+dt*1.25);if(G.held0)G.hold=(performance.now()-G.held0)/1000;else G.hold=(G.hold||0)+dt;if(H(inp.x,inp.y)>.25)G.steer=true}}
 const b=G.ball;
 for(const p of G.ps){if(p.ex>0){p.ex-=dt;if(p.ex<=0)comeBack(p);continue}
  if(G.spin&&(p===G.spin.p||p===G.spin.q))continue;
  if(p.roll>0&&b.o===p){p.vx=dirOf(p.t)*6;p.vy=p.side*2.4;p.f=(p.t?Math.PI:0)+p.roll/.4*6.28*p.side}
  else if(p===G.cur&&!G.demo&&(p.i||b.o===p)){let x=inp.x,y=inp.y;if(G.chg>=0){x*=.45;y*=.08}
   if(b.o!==p&&(H(x,y)<.2||b.to===p&&!b.o&&(b.pk==='high'||b.pk==='wet')))field(p,dt);else swim(p,x,y,keys.sprint&&G.chg<0,dt);
   if(b.o===p&&!p.i&&p.held>5){const m=bestMate(p);if(m)pass(p,m.q)}}
  else if(b.o===p)owner(p,dt);else if(!p.i){keeper(p,dt);continue}else field(p,dt);
  p.x=cl(p.x+p.vx*dt,-HX+.35,HX-.35);p.y=cl(p.y+p.vy*dt,-HY+.35,HY-.35);
  if(!p.i){p.x=p.t?Math.max(p.x,HX-RUSH_X-.5):Math.min(p.x,-HX+RUSH_X+.5)}}
 for(let i=0;i<14;i++)for(let j=i+1;j<14;j++){const p=G.ps[i],q=G.ps[j];if(!on(p)||!on(q))continue;const dx=q.x-p.x,dy=q.y-p.y,D=H(dx,dy);if(D<.95&&D>.001){const k=(.95-D)/D*.25;if(p.i){p.x-=dx*k;p.y-=dy*k}if(q.i){q.x+=dx*k;q.y+=dy*k}}}
 ballStep(dt)}
function splash(x,y,n){if(G.fx.length>260)return;G.fx.push({ring:1,x,y,z:0,vx:0,vy:0,vz:0,l:.8,m:.8});for(let i=0;i<n;i++){const a=R()*6.3,v=R()*2.2;G.fx.push({x,y,z:.1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:1.5+R()*3,l:.8,m:.8})}}
/* ---------- drawing ---------- */
let R3=null;let W=1,Ht=1,s=30,s0=30,zoom=1,cam=0,cy=0,dpr=1;const KY=.76,KZ=.85;
// the graphics chip gave up: carry on in the simple look
function lost3(){R3=C3=L3=null;$('cafe').classList.remove('real');show3();say('','The 3D picture stopped, so this is the simple look. Reload the page to get 3D back.',5)}
// the size comes from the picture itself: an iPad can still give the old window size when it says the size has changed
function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth||innerWidth;Ht=cv.clientHeight||innerHeight;cv.width=W*dpr;cv.height=Ht*dpr;s0=Math.min(W/17,Ht/18.6);s=s0*zoom;cy=Ht>W?Ht*.45:Ht*.565;R3?.resize(W,Ht);if(C3)C3.resize(W,Ht,c3Rat);lockPlace()}
// so it is also checked while playing, in case no message comes at all
let sizeN=0;function sizeCheck(){if(++sizeN%12)return;const w=cv.clientWidth,h=cv.clientHeight;if(w&&h&&(w!==W||h!==Ht||Math.min(2,devicePixelRatio||1)!==dpr))size()}
const X=x=>(x-cam)*s+W/2,Y=(y,z=0)=>cy+(y*KY-z*KZ)*s;
// tileable light pattern for the water
const tile=document.createElement('canvas');{const n=192,q=tile.getContext('2d');tile.width=tile.height=n;const pts=[...Array(20)].map(()=>[R()*n,R()*n]),im=q.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=1e9,b=1e9;for(const p of pts){let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d}else if(d<b)b=d}
  const i=(y*n+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.max(0,1-(b-a)/7)**2*255}q.putImageData(im,0,0)}
let pat;const crowd=[...Array(1600)].map(()=>({c:['#e8371f','#ffd92e','#f3fdfc','#3b4bb8','#f0608f','#075e6e','#ef8a3c'][0|R()*7],k:SKIN[0|R()*5],p:R()*6,o:R()}));
// marker above a swimmer's head with its tip at x, y and w half its width. st is the sprint energy left, which drains it; without st it is an outline
function marker(x,y,w,st){const h=w*1.25,path=()=>{g.beginPath();g.moveTo(x-w,y-h);g.lineTo(x+w,y-h);g.lineTo(x,y);g.closePath()};g.save();g.lineJoin='round';path();if(st===undefined){g.strokeStyle='#053b47aa';g.lineWidth=w*.55;g.stroke();g.strokeStyle='#fff';g.lineWidth=w*.25;g.stroke()}
 else{g.strokeStyle='#053b47';g.lineWidth=w*.62;g.stroke();g.strokeStyle='#fff';g.lineWidth=w*.34;g.stroke();g.fillStyle='#5d7a80';g.fill();g.clip();g.fillStyle='#ff3b22';const k=Math.sqrt(cl(st,0,1));g.fillRect(x-w,y-h*k,w*2,h)}g.restore()}
const bob=()=>calm?0:Math.sin(G.time*5);
const circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},ell=(x,y,a,b,c,rot=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,rot,0,7);g.fill()};
const line=(pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
function water(l,a){g.save();g.globalAlpha=a;g.beginPath();g.rect(X(-HX-1.6),Y(-HY-1.1),(HX*2+3.2)*s,(HY*2+2.2)*KY*s);g.clip();const k=s/40*(l?1.5:1);g.translate(X(0)+Math.sin(G.time*.3+l)*s+(l?-1:1)*G.time*s*.12,Y(0)+Math.cos(G.time*.24+l)*s*.5);g.scale(k*1.3,k*KY);g.fillStyle=pat;g.fillRect(-3000,-3000,6000,6000);g.restore()}
function pool(){
 const top=Y(-HY-1.1),bot=Y(HY+1.1),lx=X(-HX-1.6),pw=(HX*2+3.2)*s;
 g.fillStyle='#0a5566';g.fillRect(0,0,W,Ht);
 // stands
 const base=top-s*1.75,rh=s*.92;let n=0;
 for(let r=Math.min(22,Math.ceil(base/rh)+1);r>=0;r--){const y=base-r*rh;g.fillStyle=r%2?'#0c6172':'#0b5a6a';g.fillRect(0,y-rh*.2,W,rh);
  const st=s*.8,off=(-cam*s*.92+(r%2)*st/2)%st;for(let x=off-st,j=0;x<W+st;x+=st,j++){const f=crowd[(r*71+j+Math.round(cam*1.15)*0)%1600];if(f.o<.13)continue;const h=(G.cheer>0?Math.abs(Math.sin(G.time*7+f.p))*.3:Math.sin(G.time*1.4+f.p)*.03)*s;
   ell(x,y+s*.42-h,s*.27,s*.32,f.c);circ(x,y-h,s*.18,f.k);if(G.cheer>0&&f.o>.5){line([[x-s*.2,y+s*.25-h],[x-s*.3,y-s*.3-h]],f.k,s*.09);line([[x+s*.2,y+s*.25-h],[x+s*.3,y-s*.3-h]],f.k,s*.09)}}}
 // boards and deck
 g.fillStyle='#e6f6f4';g.fillRect(0,top-s*.75,W,Ht);
 g.fillStyle='#c5e4e3';for(let x=((-cam*s)%s+s)%s-s;x<W;x+=s){g.fillRect(x,top-s*.75,1.5,s*.75);g.fillRect(x,bot,1.5,Ht-bot)}for(let y=bot+s*.8;y<Ht;y+=s*.8)g.fillRect(0,y,W,1.5);
 g.fillStyle='#e8371f';g.fillRect(0,top-s*1.65,W,s*.92);g.fillStyle='#b42511';g.fillRect(0,top-s*.8,W,s*.09);
 g.font=`${s*.52}px "Bowlby One",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
 for(let i=-3;i<4;i++)g.fillText(i%2?CLUBS[(i+8)%8].n:'Eggbeater',X(i*7),top-s*1.2);
 // water
 const wg=g.createLinearGradient(0,top,0,bot);wg.addColorStop(0,'#0fa6be');wg.addColorStop(1,'#2fd0d6');g.fillStyle=wg;g.fillRect(lx,top,pw,bot-top);
 g.fillStyle='#0b8ba63d';for(let y=-7.5;y<8;y+=3)g.fillRect(lx,Y(y)-s*.12,pw,s*.24);
 g.fillStyle='#087d97';g.fillRect(lx,top,pw,s*.22);
 water(0,.2);water(1,.13);
 g.strokeStyle='#fff';g.lineWidth=s*.12;g.strokeRect(lx,top,pw,bot-top);
 // distance lines, painted faintly on the water
 g.lineWidth=Math.max(1.5,s*.07);for(const d of[-1,1])for(const[m,c]of[[2,'#e8371f99'],[6,'#ffe14d99']]){g.strokeStyle=c;g.beginPath();g.moveTo(X(d*(HX-m)),Y(-HY));g.lineTo(X(d*(HX-m)),Y(HY));g.stroke()}
 g.strokeStyle='#ffffff88';g.beginPath();g.moveTo(X(0),Y(-HY));g.lineTo(X(0),Y(HY));g.stroke()}
function rope(y){for(let x=-HX;x<=HX+.01;x+=.42){const d=HX-Math.abs(x);if(X(x)<-9||X(x)>W+9)continue;const w=Math.sin(G.time*2+x*1.3)*.05;ell(X(x),Y(y,w),s*.19,s*.13,d<2?'#e8371f':d<6?'#ffd92e':'#f3fdfc');ell(X(x),Y(y,w)-s*.04,s*.11,s*.04,'#ffffff88')}}
function goalDraw(d,front){const x=X(d*HX),bx=X(d*(HX+1)),z=GH,a=Y(-GW,z),b=Y(GW,z),a0=Y(-GW),b0=Y(GW),w=s*.15;g.lineCap='round';
 if(!front){g.fillStyle='#ffffff30';g.beginPath();g.moveTo(x,a);g.lineTo(bx,Y(-GW,.35));g.lineTo(bx,Y(GW,.35));g.lineTo(x,b);g.fill();
  g.strokeStyle='#ffffffaa';g.lineWidth=1;g.beginPath();for(let i=0;i<=12;i++){const y=-GW+i*GW/6;g.moveTo(x,Y(y,z));g.lineTo(bx,Y(y,.35));g.lineTo(bx,Y(y))}for(let i=1;i<5;i++){const u=i/4;g.moveTo(x+(bx-x)*u,Y(-GW,z-(z-.35)*u));g.lineTo(x+(bx-x)*u,Y(GW,z-(z-.35)*u))}g.stroke();
  line([[x,a0],[x,a]],'#fff',w);line([[x,a],[x,b]],'#fff',w)}
 else{line([[x,b],[x,b0]],'#fff',w);line([[x+w*.3,b],[x+w*.3,b0]],'#b9d9dc',w*.3);ell(x,b0,s*.3,s*.13,'#ffffff99')}}
function man(p){if(p.gone)return;const x=X(p.x);if(x<-60||x>W+60)return;const y0=Y(p.y),v=H(p.vx,p.vy),bk=p.back>0?1-p.back/BACK:-1,F=p.f+(bk<0?0:(1-(1-bk)**3)*6.283),fx=Math.cos(F),fy=Math.sin(F)*KY,b=G.ball,own=b.o===p,[cap,ink]=G.col[p.t],up=own&&((G.cur===p&&G.chg>=0)||G.phase==='pen'),rise=(bk>=0?Math.sin(Math.PI*Math.min(1,bk*1.05))*1.25:p.arm>0||up?.32:0)+Math.sin(p.ph*.6)*.03,y=y0-rise*s,sw=v>1.1;
 // body under the water
 g.globalAlpha=.42;const tr=sw?1:.45;line([[x,y0+s*.12],[x-fx*s*tr,y0+s*.25-fy*s*tr]],p.skin,s*.4);
 for(const e of[-1,1]){const k=Math.sin(p.ph*2+e*1.57)*.16;line([[x-fx*s*tr*.8,y0+s*.25-fy*s*tr*.8],[x-fx*s*(tr+.65)-fy*e*s*(.2+k),y0+s*.4-fy*s*(tr+.65)+fx*e*s*(.14+k)]],p.skin,s*.16)}g.globalAlpha=1;
 ell(x,y0+s*.16,s*.62,s*.27,'#ffffff44');
 if(p.rush>0){g.setLineDash([s*.3,s*.2]);g.lineDashOffset=-G.time*s*4;g.strokeStyle='#ffe14d';g.lineWidth=s*.12;g.beginPath();g.ellipse(x,y0+s*.14,s*.95,s*.56,0,0,7);g.stroke();g.setLineDash([])}
 // shoulders and arms
 g.lineCap='round';const dark='#00000026';
 const px=-Math.sin(F),py=Math.cos(F)*KY;
 if(bk>=0){line([[x,y+s*.1],[x,y0+s*.1]],p.skin,s*.62);ell(x,y0+s*.16,s*.8,s*.34,'#ffffffaa');whip(x,y+s*.12,F,bk)}
 for(const e of[-1,1]){const sx=x+px*e*s*.33,sy=y+s*.08+py*e*s*.33;let hx,hy;
  if(bk>=0){const k=e>0?.98:-.7;hx=sx+fx*s*k;hy=sy+fy*s*k-s*.12}
  else if(p.arm>0||(up&&e>0)){hx=sx+px*e*s*(p.i?.12:.5)+fx*s*.15;hy=sy-s*(p.i?.85:.6)}
  else if(own&&e>0){hx=X(b.x);hy=Y(b.y,b.z)}
  else if(sw){const c=p.ph*1.5+(e>0?0:Math.PI);hx=sx+fx*Math.cos(c)*s*.7;hy=sy+fy*Math.cos(c)*s*.7-Math.max(0,Math.sin(c))*s*.4}
  else{const c=Math.sin(p.ph*1.3+e);hx=sx+px*e*s*(.38+c*.1)+fx*s*.2;hy=sy+py*e*s*(.38+c*.1)+fy*s*.2+s*.05}
  line([[sx,sy],[hx,hy]],p.skin,s*.19)}
 ell(x,y+s*.1,s*.46,s*.3,p.skin);ell(x,y+s*.2,s*.42,s*.17,dark);
 // head, cap, ear guards, number
 const hx=x+fx*s*.08,hy=y-s*.28;circ(hx,hy,s*.33,p.skin);
 const c=cap,nk=ink;
 g.fillStyle=c;g.beginPath();g.arc(hx-fx*s*.03,hy-s*.05-fy*s*.05,s*.345,0,7);g.fill();
 if(fy>-.2){g.save();g.beginPath();g.arc(hx,hy,s*.35,0,7);g.clip();ell(hx+fx*s*.2,hy+s*.23,s*.23,s*.17,p.skin);g.restore();for(const e of[-1,1])circ(hx+fx*s*.2+e*s*.085,hy+s*.17,s*.032,'#222')}
 for(const e of[-1,1]){if(Math.abs(px)<.6&&py*e<0)continue;const ex=hx+px*e*s*.31-(Math.abs(px)<.6?fx*s*.08:0),ey=hy+s*.12+py*e*s*.08;circ(ex,ey,s*.105,nk);circ(ex,ey,s*.06,cap)}
 g.strokeStyle='#ffffff77';g.lineWidth=s*.05;g.beginPath();g.arc(hx,hy-s*.04,s*.27,-2.6,-1.7);g.stroke();
 if(s>19){g.fillStyle=nk;g.font=`700 ${s*.3}px Rubik,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(p.i+1,hx,hy-s*.17)}
 if(p===G.cur&&!G.demo){const ty=y-s*1.25-(up?s*.5:0),mw=Math.max(9,s*.34),by=ty-mw*1.25-s*.42;marker(x,ty+bob()*s*.04,mw,p.st);g.fillStyle='#fff';g.strokeStyle='#053b47';
  if(p.nm){const z=Math.max(13,s*.42);g.font=`700 ${z}px Rubik,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeText(p.nm,x,y0+s*.95);g.fillText(p.nm,x,y0+s*.95);if(p.sty){g.fillStyle='#ffe14d';g.font=`700 ${z*.9}px Rubik,sans-serif`;const n=STYLES[p.sty][0];g.strokeText(n,x,y0+s*.95+z*1.1);g.fillText(n,x,y0+s*.95+z*1.1)}}
  if(G.chg>=0){const w=s*1.7;g.fillStyle='#053b47';g.fillRect(x-w/2-2,by-2,w+4,s*.26+4);g.fillStyle=G.chg>.93?'#e8371f':'#ffd92e';g.fillRect(x-w/2,by,w*G.chg,s*.26)}}
 if(p.ex0&&p.ex<=0){const z=Math.max(12,s*.38);g.font=`700 ${z}px Rubik,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#053b47';g.fillStyle='#ffd0c4';g.strokeText(p.nm,x,y-s*.85);g.fillText(p.nm,x,y-s*.85)}
 if(p.roll>0)whip(x,y+s*.1,F,1-p.roll/.4*.8);
 if(p.dizzy>0)dizzy(p,x,y-s*.75);
 if(p.ex>0){g.fillStyle='#fff';g.strokeStyle='#053b47';g.lineWidth=4;g.font=`700 ${Math.max(14,s*.5)}px Rubik,sans-serif`;g.textAlign='center';g.strokeText(Math.ceil(p.ex),x,y-s*.95);g.fillText(Math.ceil(p.ex),x,y-s*.95)}}
// the whirlpool under a spin: it opens up and turns faster as the bar fills, and fades as you roll away
function whirl(){const q=G.spin;if(q)pool0={x:(q.p.x+q.q.x)/2,y:(q.p.y+q.q.y)/2,m:cl(q.m,0,1),a:(pool0?.a||0)+.1+cl(q.m,0,1)*.16,o:1};else if(pool0&&(pool0.o-=.035,pool0.a+=.16,pool0.o<=0))pool0=null;
 const w=pool0;if(!w)return;const x=X(w.x),y=Y(w.y)+s*.15,rad=s*(1.5+w.m*1.5);g.lineCap='round';ell(x,y,rad,rad*KY*.8,`rgba(5,94,110,${.28*w.o})`);ell(x,y,rad*.55,rad*.55*KY*.8,`rgba(5,59,71,${.3*w.o})`);
 for(let k=0;k<5;k++){let p=null;for(let i=0;i<=16;i++){const u=i/16,t=w.a+k*1.2566+u*3.4,d=rad*(.12+u*.95),n=[x+Math.cos(t)*d,y+Math.sin(t)*d*KY*.8];if(p)line([p,n],`rgba(${k%2?'143,240,234':'255,255,255'},${w.o*(.25+.7*Math.sin(Math.PI*u))})`,s*(.06+.16*Math.sin(Math.PI*u)));p=n}}}
// stars round the head of a swimmer who has just been spun
function dizzy(p,x,y){for(let i=0;i<4;i++){const a=G.time*7+i*1.571,cx=x+Math.cos(a)*s*.62,cy=y+Math.sin(a)*s*.2,q=s*.15;g.fillStyle='#ffe14d';g.strokeStyle='#053b47';g.lineWidth=1;g.beginPath();for(let j=0;j<10;j++){const t=j*.6283-1.57,e=j%2?q*.45:q;g.lineTo(cx+Math.cos(t)*e,cy+Math.sin(t)*e)}g.closePath();g.fill();g.stroke()}}
function spinDraw(){const s0=G.spin;if(!s0)return;const p=s0.p,x=X(p.x),y=Y(p.y)-s*2.1,w=Math.max(120,s*4),h=Math.max(16,s*.5),k=s0.kick*30;
 g.fillStyle='#053b47';g.fillRect(x-w/2-4,y-4-k/2,w+8,h+8+k);g.fillStyle=s0.m<.25?'#e8371f':'#ffd92e';g.fillRect(x-w/2,y-k/2,w*cl(s0.m,0,1),h+k);
 g.strokeStyle='#fff';g.lineWidth=s*.12;g.lineCap='round';for(const o of[0,3.14]){g.beginPath();g.ellipse(x,Y(p.y)+s*.1,s*1.5,s*1.05,0,s0.a*2+o,s0.a*2+o+1.9);g.stroke()}}
// everything but the shooter and the goal goes dark for a penalty, with two beams from above
function spot(){const a=Math.min(1,G.penZ),x=X(dirOf(G.shooter.t)*(HX-2.4)),y=Y(0),q=g.createRadialGradient(x,y,s*3,x,y,s*8.5);q.addColorStop(0,'rgba(3,32,41,0)');q.addColorStop(1,`rgba(3,32,41,${.78*a})`);g.fillStyle=q;g.fillRect(0,0,W,Ht);
 for(const[e,tx]of[[-1,G.shooter.x],[1,dirOf(G.shooter.t)*HX]]){const bx=X(tx),sway=Math.sin(G.time*1.3+e)*s*.4;g.fillStyle=`rgba(255,246,190,${.13*a})`;g.beginPath();g.moveTo(x+e*s*6-s*.3,-10);g.lineTo(x+e*s*6+s*.3,-10);g.lineTo(bx+s*1.7+sway,y+s*.7);g.lineTo(bx-s*1.7+sway,y+s*.7);g.fill()}}
function aimDraw(c){if(rep)return;const b=G.ball,pen=G.phase==='pen';if(G.demo||!c||b.o!==c||c.t||!((G.chg>=0&&(pen||G.hold>=TAP_T))||(pen&&c===G.shooter)))return;
 const kind=kindNow(),pow=Math.max(0,G.chg),hot=pow>.93,ty=G.aim*(GW-.3),col=hot?'#e8371f':'#ffe14d',pts=[[X(b.x),Y(b.y,b.z)]],tx=X(HX),yy=Y(ty,.6);
 if(kind==='skip'){const u=.72;pts.push([X(c.x+(HX-c.x)*u),Y(c.y+(ty-c.y)*u)])}pts.push([tx,yy]);
 g.lineCap='round';g.lineJoin='round';line(pts,'#053b4788',s*.2);g.setLineDash([s*.42,s*.3]);g.lineDashOffset=-G.time*s*3;line(pts,col,s*.11);g.setLineDash([]);
 if(kind==='skip'){g.strokeStyle='#fff';g.lineWidth=s*.07;g.beginPath();g.ellipse(...pts[1],s*.35,s*.18,0,0,7);g.stroke()}
 const rr=Math.max(.24,Math.min(1.6,spread(c,pow,kind,AIM[DF()])))*s*KY;ell(tx,yy,rr*.6,rr,hot?'#e8371f44':'#ffe14d44');g.strokeStyle='#053b47';g.lineWidth=s*.16;g.beginPath();g.ellipse(tx,yy,rr*.6,rr,0,0,7);g.stroke();g.strokeStyle=col;g.lineWidth=s*.08;g.stroke();circ(tx,yy,s*.1,col)}
// the sheet of water that follows the arm round
function whip(x,y,F,u){const a=1-u;g.lineCap='round';for(let i=0;i<14;i++){const q=i/14,f0=F-q*2.7,f1=f0-.24,rad=s*(1.45+q*.45);g.strokeStyle=`rgba(${i%2?'255,255,255':'143,240,234'},${(1-q)*a*.95})`;g.lineWidth=s*(.5*(1-q)+.06);g.beginPath();g.moveTo(x+Math.cos(f0)*rad,y+Math.sin(f0)*KY*rad);g.lineTo(x+Math.cos(f1)*rad,y+Math.sin(f1)*KY*rad);g.stroke()}}
// a crown of water: a ring of curved points that shoots up, spreads and falls back
function crown(f){const u=1-f.l/f.m,h=Math.sin(Math.PI*Math.min(1,u*1.1+.12))*s*2.7,w=s*(.65+u*1.2),x=X(f.x),y=Y(f.y),n=8;
 for(const[back,c]of[[1,`rgba(143,240,234,${.75*(1-u*.7)})`],[0,`rgba(255,255,255,${.85*(1-u*.7)})`]]){g.fillStyle=c;g.beginPath();
  for(let i=0;i<=n;i++){const a=(back?Math.PI:0)+i/n*Math.PI,a2=a+Math.PI/n/2,bx=x+Math.cos(a)*w,by=y+Math.sin(a)*w*.45;i?g.lineTo(bx,by):g.moveTo(bx,by);
   if(i<n){const k=.7+.3*Math.sin(i*2.4+back),tx=x+Math.cos(a2)*w*1.45,ty=y+Math.sin(a2)*w*.6-h*k;g.quadraticCurveTo(bx,by-h*k*.6,tx,ty);const a3=a+Math.PI/n;g.quadraticCurveTo(x+Math.cos(a3)*w,y+Math.sin(a3)*w*.45-h*k*.45,x+Math.cos(a3)*w,y+Math.sin(a3)*w*.45)}}
  g.fill()}
 ell(x,y,w*1.05,w*.45,`rgba(255,255,255,${.5*(1-u)})`)}
// rays bursting from the top of a lob
function sparkle(f){const u=1-f.l/f.m,x=X(f.x),y=Y(f.y,f.z0??(f.z0=f.z)),a=1-u;g.lineCap='round';for(let i=0;i<12;i++){const t=i/12*6.283+.26,q=i%2?1:1.5,r0=s*(.5+u*.7),r1=r0+s*.75*q*Math.sin(Math.PI*(u*.8+.2));line([[x+Math.cos(t)*r0,y+Math.sin(t)*r0],[x+Math.cos(t)*r1,y+Math.sin(t)*r1]],i%2?`rgba(255,255,255,${a})`:`rgba(255,225,77,${a})`,s*.13*a+1)}}
// a rainbow of water along the lob's path, and a ring on the water below that closes in as the ball drops
function arc(b,r){const n=trail.length;['#ffe14d','#ffffff','#8ff0ea'].forEach((c,j)=>{for(let i=1;i<n;i++){const k=i/n,p=trail[i-1],q=trail[i],o=(1-j)*r*.62;g.globalAlpha=k*.85;line([[X(p[0]),Y(p[1],p[2]+.12)-o],[X(q[0]),Y(q[1],q[2]+.12)-o]],c,r*.6*(.4+k*.6))}});g.globalAlpha=1;
 g.strokeStyle='#ffffffbb';g.lineWidth=s*.08;g.beginPath();g.ellipse(X(b.x),Y(b.y)+s*.06,s*(.35+b.z*.3),s*(.18+b.z*.15),0,0,7);g.stroke()}
// a bright tail behind the ball and the white line it scores across the water
function comet(r,col='143,240,234'){const n=trail.length;for(let i=1;i<n;i++){const k=i/n,a=trail[i-1],b=trail[i];line([[X(a[0]),Y(a[1])],[X(b[0]),Y(b[1])]],`rgba(255,255,255,${k*.8})`,r*(.4+(1-k)*1.8));
  const p=[[X(a[0]),Y(a[1],a[2]+.12)],[X(b[0]),Y(b[1],b[2]+.12)]];line(p,`rgba(${col},${k*.8})`,r*k*2.8);line(p,`rgba(255,255,255,${k*.95})`,r*k*1.5)}}
// two strands twisting round the ball's path
function ribbon(r){const n=trail.length;if(n<3)return;for(const e of[-1,1])for(let i=1;i<n;i++){const k=i/n,P=j=>{const t=trail[j],o=trail[Math.max(0,j-1)],q=trail[Math.min(n-1,j+1)],dx=X(q[0])-X(o[0]),dy=Y(q[1],q[2])-Y(o[1],o[2]),D=H(dx,dy)||1,w=Math.sin(t[3]*2.2)*e*r*(1.5-.7*j/n);return[X(t[0])-dy/D*w,Y(t[1],t[2]+.12)+dx/D*w]};line([P(i-1),P(i)],`rgba(${e>0?'255,225,77':'255,255,255'},${k*.95})`,r*(.15+k*.55))}}
const trail=[];
function ballDraw(){const b=G.ball,x=X(b.x),y=Y(b.y,b.z+.12),r=s*.27*(b.lob&&b.shot?1+Math.max(0,b.z)*.16:1);
 if(!b.o){ell(x,Y(b.y)+s*.06,r*1.05,r*.5,'#053b4755');if(b.shot){const tw=b.pen||b.lob||!!b.kind,e=trail[trail.length-1];if(!e||H(e[0]-b.x,e[1]-b.y)>.05)trail.push([b.x,b.y,b.z,(e?e[3]+H(e[0]-b.x,e[1]-b.y):0)]);while(trail.length>(b.lob?70:tw?26:9))trail.shift();if(b.pen&&!b.lob){comet(r,'255,225,77');circ(x,y,r*1.9,'#ffe14d55')}else if(b.lob){arc(b,r);circ(x,y,r*1.5,'#ffffff55')}else if(b.kind==='skip'){comet(r);circ(x,y,r*1.6,'#c9fffb77')}else if(tw){circ(x,y,r*1.55,'#ffe14d55');ribbon(r)}else trail.forEach((t,i)=>circ(X(t[0]),Y(t[1],t[2]+.12),r*i/10,'#ffffff66'))}else if(b.pk&&b.to){const e=trail[trail.length-1];if(!e||H(e[0]-b.x,e[1]-b.y)>.05)trail.push([b.x,b.y,b.z,0]);while(trail.length>16)trail.shift();comet(r*.8,TRAIL[b.pk])}else trail.length=0}else trail.length=0;
 circ(x,y,r,'#f2b90c');circ(x-r*.12,y-r*.14,r*.84,'#ffe14d');g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.translate(x,y);g.rotate(b.spin);g.strokeStyle='#8a5a00';g.lineWidth=Math.max(1,r*.12);for(const e of[-1,1]){g.beginPath();g.arc(e*r*1.25,0,r*.95,0,7);g.stroke()}g.beginPath();g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.restore()}
/* first-person penalties: a small perspective camera just behind the shooter's eyes.
   World x runs away from the viewer, y runs to the right and z is up */
let fpT=0;
const penAim=()=>AIM[DF()];
const FP={x:HX-5.9,z:1.15},fpOn=()=>!G.demo&&!rep&&!!G.shooter&&G.shooter.t===0&&G.phase!=='brk'&&G.phase!=='over'&&(G.phase==='pen'||G.phase==='sow'||(G.phase==='goal'?G.ball.pen&&G.pt>.5:G.penZ>0&&G.ball.pen));
function fpDraw(){
 const f=Math.min(W*(W<640?.8:.62),Ht*.9)*5.9/(GW*2),hor=Ht*(Ht>W?.34:.37)+Math.sin(G.time*1.7)*3,sway=Math.sin(G.time*.9)*.03,k=P(1,0),b=G.ball;
 const S=d=>f/Math.max(.35,d),pt=(x,y,z)=>{const q=S(x-FP.x);return[W/2+(y-sway)*q,hor+(FP.z-z)*q]},gs=S(5.9),end=pt(HX+1.6,0,0)[1],deck=pt(HX+3.4,0,.05)[1];
 // crowd, board and deck
 g.fillStyle='#07404d';g.fillRect(0,0,W,Ht);
 const cs=S(9.3),top=pt(HX+3.4,0,1.1)[1];
 for(let r=Math.ceil(top/(cs*.62))+1;r>=0;r--){const y=top-r*cs*.62-cs*.1,st=cs*.62;for(let i=-1,x=(r%2)*st/2-sway*cs;x<W+st;x+=st,i++){const c=crowd[(r*53+i+7)%1600];if(c.o<.1)continue;const h=(G.cheer>0?Math.abs(Math.sin(G.time*8+c.p))*.22:Math.sin(G.time*1.6+c.p)*.03)*cs;ell(x,y+cs*.3-h,cs*.22,cs*.27,c.c);circ(x,y-h,cs*.145,c.k);if(G.cheer>0&&c.o>.45)for(const e of[-1,1])line([[x+e*cs*.17,y+cs*.18-h],[x+e*cs*.25,y-cs*.26-h]],c.k,cs*.07)}}
 g.fillStyle='rgba(3,32,41,.42)';g.fillRect(0,0,W,top);
 g.fillStyle='#e8371f';g.fillRect(0,top,W,deck-top);g.fillStyle='#b42511';g.fillRect(0,deck-3,W,3);
 g.font=`${(deck-top)*.5}px "Bowlby One",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';for(let i=-3;i<4;i++)g.fillText(i%2?CLUBS[(i+8)%8].n:'Eggbeater',W/2+i*Math.max(cs*4.6,(deck-top)*5.4),(top+deck)/2);
 g.fillStyle='#e6f6f4';g.fillRect(0,deck,W,end-deck);
 // water: long waves that widen towards you
 const wg=g.createLinearGradient(0,end,0,Ht);wg.addColorStop(0,'#5fdcdd');wg.addColorStop(.25,'#1fbccb');wg.addColorStop(1,'#07798f');g.fillStyle=wg;g.fillRect(0,end,W,Ht-end);g.fillStyle='#ffffffcc';g.fillRect(0,end-2,W,3);
 g.lineCap='round';for(let i=0;i<46;i++){const u=(i*.618+G.time*.035)%1,d=7.2/(1+u*9),q=S(d),y=hor+FP.z*q,c=crowd[i],x=((c.p*317+i*131)%(W+q))-q*.5+Math.sin(G.time+i)*q*.05;if(y<end+2)continue;g.strokeStyle=i%3?`rgba(255,255,255,${.1+.2*Math.sin(Math.PI*u)})`:'rgba(5,94,110,.28)';g.lineWidth=Math.max(1,q*.018);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+q*.22,y-q*.05,x+q*.45,y);g.quadraticCurveTo(x+q*.6,y+q*.035,x+q*.8,y);g.stroke()}
 const two=pt(HX-2,0,0)[1];g.fillStyle='#e8371f77';g.fillRect(0,two,W,Math.max(2,gs*.04));
 // net, keeper, frame
 const L=pt(HX,-GW,0),Rr=pt(HX,GW,0),TL=pt(HX,-GW,GH),TR=pt(HX,GW,GH),bl=pt(HX+1,-GW,.35),br=pt(HX+1,GW,.35),pw=gs*.13;
 g.fillStyle='rgba(3,50,62,.35)';g.fillRect(TL[0],TL[1],TR[0]-TL[0],L[1]-TL[1]);
 const hit=G.phase==='goal'||(b.pen&&b.x>HX-.05)?Math.max(0,1-Math.abs((G.pt||0)-2)):0;g.strokeStyle='#ffffff99';g.lineWidth=1;g.beginPath();
 for(let i=0;i<=16;i++){const u=i/16,x0=TL[0]+(TR[0]-TL[0])*u,x1=bl[0]+(br[0]-bl[0])*u,bow=hit*Math.sin(G.time*22+i)*gs*.05;g.moveTo(x0,TL[1]);g.quadraticCurveTo((x0+x1)/2+bow,(TL[1]+bl[1])/2,x1,bl[1]);g.lineTo(x1,pt(HX+1,0,0)[1])}
 for(let i=1;i<=7;i++){const u=i/7,y=TL[1]+(bl[1]-TL[1])*u,a=TL[0]+(bl[0]-TL[0])*u,c=TR[0]+(br[0]-TR[0])*u;g.moveTo(a,y);g.lineTo(c,y)}g.stroke();
 const inNet=b.x>HX-.05,ballFar=!b.o&&b.x>k.x;if(!b.o&&ballFar)fpBall(pt,S);
 for(const p of G.ps)if(p===k)fpKeeper(p,pt,S);
 g.globalAlpha=.3;line([[L[0],L[1]],[L[0],L[1]+gs*.5]],'#fff',pw);line([[Rr[0],Rr[1]],[Rr[0],Rr[1]+gs*.5]],'#fff',pw);g.globalAlpha=1;
 g.lineJoin='round';line([L,TL,TR,Rr],'#8fb3ba',pw*1.12);line([L,TL,TR,Rr],'#fff',pw*.82);for(const q of[L,Rr])ell(q[0],q[1]+2,pw*1.5,pw*.5,'#ffffffcc');
 // target
 const mine=G.phase==='pen'&&b.o===G.shooter;
 if(mine){const pow=Math.max(0,G.chg),hot=pow>.93,col=hot?'#e8371f':'#ffe14d',t=pt(HX,G.aim*(GW-.3),.2+G.aimZ*.95),h=fpHand(pt),rr=cl(spread(G.shooter,pow,'',penAim()),.16,1.2)*gs;
  g.setLineDash([gs*.16,gs*.13]);g.lineDashOffset=-G.time*gs*.9;for(const[c,w]of[['#053b4799',.09],[col,.045]]){g.strokeStyle=c;g.lineWidth=gs*w;g.beginPath();g.moveTo(h[0],h[1]);g.quadraticCurveTo((h[0]+t[0])/2,Math.min(h[1],t[1])-gs*.12,t[0],t[1]);g.stroke()}g.setLineDash([]);
  g.fillStyle=hot?'#e8371f44':'#ffe14d44';g.beginPath();g.arc(t[0],t[1],rr,0,7);g.fill();for(const[c,w]of[['#053b47',.06],[col,.03]]){g.strokeStyle=c;g.lineWidth=gs*w;g.beginPath();g.arc(t[0],t[1],rr,0,7);g.moveTo(t[0]-rr*.45,t[1]);g.lineTo(t[0]+rr*.45,t[1]);g.moveTo(t[0],t[1]-rr*.45);g.lineTo(t[0],t[1]+rr*.45);g.stroke()}}
 if(!b.o&&!ballFar)fpBall(pt,S);
 for(const q of G.fx)if(!q.ring&&q.x>FP.x+.8){const c=pt(q.x,q.y,q.z);circ(c[0],c[1],cl(S(q.x-FP.x)*.035*(q.c?1.3:1),1.2,13),q.c||'#ffffffcc')}
 // dark edges, then your own arm
 const v=g.createRadialGradient(W/2,(TL[1]+L[1])/2,gs*2.4,W/2,(TL[1]+L[1])/2,Math.max(W,Ht)*.8);v.addColorStop(0,'rgba(3,32,41,0)');v.addColorStop(1,'rgba(3,32,41,.72)');g.fillStyle=v;g.fillRect(0,0,W,Ht);
 fpArm(pt,mine);
 // water running down your view
 for(let i=0;i<7;i++){const c=crowd[i+90],x=c.o*W,y=((c.p/6.3+G.time*.035*(1+c.o))%1.15)*Ht,z=5+c.o*9;ell(x,y,z*.6,z,'#ffffff2e');ell(x-z*.15,y-z*.35,z*.18,z*.28,'#ffffff77')}
 if(mine&&G.chg>=0){const short=Ht<=480,w=short?Math.min(240,W*.3):Math.min(260,W*.5),bx=(short?W*.383:W/2)-w/2,y=L[1]+gs*(Ht>W?.75:.42);g.fillStyle='#053b47';g.fillRect(bx-4,y-4,w+8,24);g.fillStyle=G.chg>.93?'#e8371f':'#ffd92e';g.fillRect(bx,y,w*G.chg,16)}
 if(fpT<.35){g.fillStyle=`rgba(3,32,41,${1-fpT/.35})`;g.fillRect(0,0,W,Ht)}}
const fpHand=pt=>{const c=Math.max(0,G.chg),q=S1(),h=pt(FP.x+1.25-c*.22,.46+c*.12+Math.sin(G.time*1.7)*.012,.93+c*.14);return[Math.min(h[0],W-q*.2),h[1]+q*.12]};
function fpArm(pt,mine){const b=G.ball,sk=G.shooter.skin,q=S1(),u=mine?0:cl((b.pen?b.age:1)/.3,0,1);if(!mine&&u>=1)return;
 // after the throw the arm swings forward and down out of view
 const h=mine?fpHand(pt):[W/2+q*(.42-.5*u),hor1()+q*(.15+u*1.1)],ex=W/2+q*.95,ey=Math.max(Ht+q*.2,h[1]+q*.9),w=q*.23;
 g.lineCap='round';for(const[c,ww,o]of[[sk,w,0],['#00000022',w*.34,w*.32]]){g.strokeStyle=c;g.lineWidth=ww;g.beginPath();g.moveTo(h[0]+o,h[1]+q*.14);g.quadraticCurveTo(h[0]+q*.16+o,h[1]+q*.42,ex+o,ey);g.stroke()}
 if(mine)ballArt(h[0],h[1],q*.15,G.time*.4);
 // palm behind and fingers over the ball
 for(let i=0;i<4;i++){const a=.25+i*.36;line([[h[0]+Math.cos(a)*q*.17,h[1]+Math.sin(a)*q*.17],[h[0]+Math.cos(a+.1)*q*.075,h[1]+Math.sin(a+.1)*q*.075-q*.02]],sk,q*.052)}
 ell(h[0]+q*.1,h[1]+q*.15,q*.12,q*.1,sk,.6)}
const S1=()=>Math.min(W*(W<640?.8:.62),Ht*.9)*5.9/(GW*2)/1.25,hor1=()=>Ht*(Ht>W?.34:.37);
function ballArt(x,y,r,a){circ(x,y,r,'#f2b90c');circ(x-r*.12,y-r*.14,r*.84,'#ffe14d');g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.translate(x,y);g.rotate(a);g.strokeStyle='#8a5a00';g.lineWidth=Math.max(1,r*.1);for(const e of[-1,1]){g.beginPath();g.arc(e*r*1.25,0,r*.95,0,7);g.stroke()}g.beginPath();g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.restore();ell(x-r*.35,y-r*.45,r*.25,r*.15,'#ffffff88',-.6)}
let fpTrail=[];
function fpBall(pt,S){const b=G.ball,d=b.x-FP.x;if(d<.5)return;const off=.46*Math.max(0,1-(b.age||0)*6),c=pt(b.x,b.y+off,b.z),r=S(d)*.15,w=pt(b.x,b.y+off,0);
 if(b.x<HX)ell(w[0],w[1],r*1.1,r*.3,'#053b4755');fpTrail.push([c[0],c[1],r]);if(fpTrail.length>12)fpTrail.shift();fpTrail.forEach((t,i)=>circ(t[0],t[1],t[2]*(.3+i/14),`rgba(255,225,77,${i/30})`));circ(c[0],c[1],r*1.5,'#ffe14d44');ballArt(c[0],c[1],r,b.spin)}
function fpKeeper(p,pt,S){const q=S(p.x-FP.x),[cap,ink]=G.col[p.t],dive=p.arm>0||G.ball.shot,lean=cl(p.vy*.2,-.75,.75),up=dive?.42:.16+Math.sin(G.time*5)*.05,c=pt(p.x,p.y,up),wl=pt(p.x,p.y,0)[1],flap=Math.sin(G.time*5)*.12;
 ell(c[0],wl+q*.04,q*.62,q*.1,'#ffffff66');g.save();g.beginPath();g.rect(0,0,W,wl+q*.03);g.clip();g.translate(c[0],c[1]);g.rotate(lean);g.lineCap='round';
 // arms wide while waiting, thrown up and across for the save
 for(const e of[-1,1]){const hx=e*q*(dive?.62:.72),hy=dive?-q*.62:-q*(.3+flap*e);line([[e*q*.2,q*.02],[e*q*.46,dive?-q*.2:q*.04],[hx,hy]],p.skin,q*.13);circ(hx,hy,q*.085,p.skin);for(let i=-1;i<2;i++)line([[hx,hy],[hx+i*q*.05+e*q*.02,hy-q*.13]],p.skin,q*.035)}
 g.fillStyle=p.skin;g.beginPath();g.moveTo(-q*.3,q*.04);g.quadraticCurveTo(0,-q*.14,q*.3,q*.04);g.lineTo(q*.22,q*.9);g.lineTo(-q*.22,q*.9);g.fill();line([[0,q*.08],[0,q*.4]],'#00000022',q*.02);
 g.fillStyle=p.skin;g.fillRect(-q*.075,-q*.2,q*.15,q*.2);ell(0,-q*.31,q*.155,q*.19,p.skin);
 g.fillStyle=cap;g.beginPath();g.moveTo(-q*.17,-q*.32);g.quadraticCurveTo(-q*.19,-q*.55,0,-q*.55);g.quadraticCurveTo(q*.19,-q*.55,q*.17,-q*.32);g.quadraticCurveTo(0,-q*.42,-q*.17,-q*.32);g.fill();
 for(const e of[-1,1]){circ(e*q*.17,-q*.3,q*.055,ink);circ(e*q*.17,-q*.3,q*.03,cap);const look=cl((G.ball.o?G.aim:G.ball.y-p.y)*.012,-.014,.014)*q;circ(e*q*.06,-q*.3,q*.026,'#fff');circ(e*q*.06+look,-q*.3,q*.014,'#111');line([[e*q*.035,-q*.345],[e*q*.09,-q*.355]],'#2b1a10',q*.014)}
 dive?ell(0,-q*.2,q*.035,q*.03,'#5a1f14'):line([[-q*.04,-q*.205],[q*.04,-q*.205]],'#5a1f14',q*.014);
 g.fillStyle=ink;g.font=`700 ${q*.12}px Rubik,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('1',0,-q*.465);g.restore();
 for(let i=0;i<5;i++)ell(c[0]+(i-2)*q*.16,wl+q*.03+Math.sin(G.time*4+i)*q*.012,q*.11,q*.03,'#ffffffaa')}
/* the 3D look: 3d/scene.js draws the match and this adds the names, aim line and bars on top */
let r3T=0,r3Slow=0,r3Big=0,r3Auto=true;const tail3=[],TRAIL={'':'150,215,255',back:'255,105,190',lob:'150,255,215',skip:'60,225,255',screw:'190,140,255',volley:'255,130,30',pen:'255,205,60',high:'255,225,77',wet:'90,235,255',one:'255,150,60',look:'255,120,200'};
// the streak behind a shot, in a colour for each kind; it stays where the ball has been, whatever the camera does
function streak(){const b=G.ball,P3=R3.project,up=rep?.n===3;if(up&&b.o&&!b.o.t){const q=P3(b.o.x,b.o.y,1.15),t=who(G.club[0],b.o.i)?.n;if(q&&t){g.font='700 20px Rubik,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#04202acc';g.strokeText(t,q[0],q[1]);g.fillStyle='#fff';g.fillText(t,q[0],q[1])}}
 const k=up?'':b.pen?'pen':b.shot&&b.lob?'lob':b.shot?b.kind||'':b.pk||b.kind||'',len=k==='lob'?.42:.24;if((b.shot||up||b.pk&&b.to)&&!b.o){const a=R3.ballAt(),q=tail3[tail3.length-1];if(q&&(G.time<q.t||H(a[0]-q.x,a[1]-q.y)>4))tail3.length=0;if(!q||G.time>q.t)tail3.push({x:a[0],y:a[1],z:a[2],t:G.time})}while(tail3.length&&(G.time-tail3[0].t>len||G.time<tail3[0].t||tail3.length>70))tail3.shift();if(tail3.length<2)return;
 const c=TRAIL[k]||TRAIL[''],n=tail3.length,hd=P3(...R3.ballAt()),pts=tail3.map(p=>P3(p.x,p.y,p.z));if(pts.some(p=>!p))return;const band=(w,col,al,off)=>{let l=null;for(let i=0;i<n;i++){const p=pts[i],e=pts[Math.min(n-1,i+1)],f=pts[Math.max(0,i-1)],dx=e[0]-f[0],dy=e[1]-f[1],m=H(dx,dy)||1,u=cl(1-(G.time-tail3[i].t)/len,0,1),r=p[2]*w*(.25+.75*u),s=off?off(tail3[i].t)*p[2]*.15:0,x=p[0]-dy/m*s,y=p[1]+dx/m*s,q=[x-dy/m*r,y+dx/m*r,x+dy/m*r,y-dx/m*r];
   if(l&&!(hd&&H(x-hd[0],y-hd[1])<hd[2]*.11)){g.fillStyle=`rgba(${col},${al*u*u})`;g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(q[0],q[1]);g.lineTo(q[2],q[3]);g.lineTo(l[2],l[3]);g.fill()}l=q}};
 g.save();g.globalCompositeOperation='lighter';const big=k==='volley'||k==='pen'?1.35:1;if(rep&&!up){for(let j=1;j<=7;j++)band(.017*j*big,c,.085);band(.012*big,'255,255,255',.22)}else{band(.24*big,c,.16);band(.13*big,c,.38);band(.035*big,'255,255,255',.42)}if(k==='screw')for(const o of[0,3.14])band(.016,'235,220,255',.8,t=>Math.sin(t*52+o));if(k==='volley'||k==='pen')band(.075,'255,225,120',.45);g.restore()}
function over3(){const b=G.ball,c=G.cur,P3=R3.project,fp=fpOn(),oval=(x,y,r,col,w,a=0,e=6.2832)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();let up=true;for(let i=0;i<=40;i++){const t=a+(e-a)*i/40,q=P3(x+Math.cos(t)*r,y+Math.sin(t)*r,.04);if(!q){up=true;continue}up?g.moveTo(q[0],q[1]):g.lineTo(q[0],q[1]);up=false}g.stroke()},text=(t,x,y,z,col='#fff')=>{g.font=`700 ${z}px Rubik,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#04202acc';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
 g.lineCap='round';g.lineJoin='round';
 // streak behind a shot
 const bp=R3.ball();streak();buoy(P3);
 if(!G.demo&&!fp&&G.phase!=='over'){
  for(const p of G.ps){if(p.ex0&&p.ex<=0){const n=P3(p.x,p.y,1.05);if(n)text(p.nm,n[0],n[1]-8,cl(n[2]*.32,12,15),'#ffd0c4')}if(p.rush>0){g.setLineDash([9,7]);g.lineDashOffset=-G.time*40;oval(p.x,p.y,.8,'#ffe14d',3);g.setLineDash([])}if(p.ex>0){const q=P3(p.x,p.y,.8);if(q)text(Math.ceil(p.ex),q[0],q[1],18)}}
  if(c&&G.phase!=='goal'){const q=P3(c.x,c.y,.95),n=P3(c.x,c.y+.92,0);
   if(q){const y=q[1]-(G.chg>=0?q[2]*.5:0);const mw=cl(q[2]*.34,11,19),top=y-mw*1.25-14;marker(q[0],y-2+bob()*mw*.12,mw,c.st);if(G.chg>=0){const w=64;g.fillStyle='#053b47';g.fillRect(q[0]-w/2-2,top-11,w+4,13);g.fillStyle=G.chg>.93?'#e8371f':'#ffd92e';g.fillRect(q[0]-w/2,top-9,w*G.chg,9)}}
   if(n&&c.nm){const z=cl(n[2]*.36,13,17);text(c.nm,n[0],n[1]+4,z);if(c.sty)text(STYLES[c.sty][0],n[0],n[1]+4+z*1.15,z*.88,'#ffe14d')}}
  if(G.phase==='play'&&b.o===c&&c){const m=passAim(c);if(m){const q=P3(m.q.x,m.q.y,.95),col='rgb('+TRAIL[m.k]+')';if(q){marker(q[0],q[1]-2,cl(q[2]*.24,8,13));if(m.k==='high')text(PASSN.high,q[0],q[1]-cl(q[2]*.24,8,13)*1.25-16,15,'#ffe14d')}if(m.k){oval(m.x,m.y,.8,col,4);oval(m.x,m.y,.45,'#fff',2)}}}
  // a ring closes in as a pass arrives, and turns yellow when it is time to volley
  if(passOn()&&!b.vtry){const t=volleyIn(),y=t<=(volleyOn()?VOL:.6);if(t<1.6)oval(c.x,c.y,.75+t*2.4,y?'#ffe14d':'#ffffff',y?5:3)}
  if(G.spin){const q=P3(G.spin.p.x,G.spin.p.y,1.35);if(q){const w=140,h=16,k=G.spin.kick*30,x=q[0],y=q[1]-46;g.fillStyle='#053b47';g.fillRect(x-w/2-4,y-4-k/2,w+8,h+8+k);g.fillStyle=G.spin.m<.25?'#e8371f':'#ffd92e';g.fillRect(x-w/2,y-k/2,w*cl(G.spin.m,0,1),h+k)}}}
 // aim line and target
 const pen=G.phase==='pen';if(!G.demo&&c&&!c.t&&b.o===c&&bp&&((G.chg>=0&&(G.hold>=TAP_T||G.phase==='pen'))||(pen&&c===G.shooter))){const kind=kindNow(),pow=Math.max(0,G.chg),hot=pow>.93,ty=G.aim*(GW-.3),tz=fp?.2+G.aimZ*.95:.6,col=hot?'#ff5a40':'#ffe14d',t=P3(HX,ty,tz),rr=cl(spread(c,pow,kind,fp?penAim():AIM[DF()]),.16,1.6);
  if(t){const pts=[],[ax,ay,az]=R3.ballAt(),skip=kind==='skip',u=.72;for(let i=0;i<=20;i++){const k=i/20;let z;if(skip)z=k<u?az*(1-k/u):tz*(k-u)/(1-u);else z=az+(tz-az)*k+Math.sin(k*Math.PI)*.18;const q=P3(ax+(HX-ax)*k,ay+(ty-ay)*k,Math.max(.03,z));if(q)pts.push(q)}
   g.setLineDash([12,9]);g.lineDashOffset=-G.time*70;line(pts,'#04202a88',6);line(pts,col,3);g.setLineDash([]);if(skip)oval(ax+(HX-ax)*u,ay+(ty-ay)*u,.35,'#fff',2.5);
   g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,q=P3(HX,ty+Math.cos(a)*rr,tz+Math.sin(a)*rr);if(q)i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.fillStyle=hot?'#ff5a4033':'#ffe14d33';g.fill();g.strokeStyle='#04202a';g.lineWidth=5;g.stroke();g.strokeStyle=col;g.lineWidth=2.5;g.stroke();circ(t[0],t[1],3.5,col)}
  if(fp&&G.chg>=0){const l=P3(HX,0,0),short=Ht<=480,w=short?Math.min(240,W*.3):Math.min(260,W*.5),bx=(short?W*.383:W/2)-w/2,y=l[1]+l[2]*(Ht>W?.75:.42);g.fillStyle='#053b47';g.fillRect(bx-4,y-4,w+8,24);g.fillStyle=G.chg>.93?'#e8371f':'#ffd92e';g.fillRect(bx,y,w*G.chg,16)}}
 // small map
 if(S.map&&!G.demo&&!fp&&!(G.penZ>0)){const tall=touch&&Ht>W,w=tall?105:Math.min(150,W*.36),h=w*.7,x=tall?16:W/2-w/2,y=tall?Ht-h-stick.offsetHeight-26:Ht-h-(touch?12:52);g.fillStyle='#053b47aa';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle='#1597a8';g.fillRect(x,y,w,h);const mx=v=>x+(v+HX)/(HX*2)*w,my=v=>y+(cl(v,-HY,HY)+HY)/(HY*2)*h;for(const p of G.ps){circ(mx(p.x),my(p.y),p===c?5.5:4.2,p===c?'#fff':'#053b47');circ(mx(p.x),my(p.y),3.2,G.col[p.t][0])}circ(mx(b.x),my(b.y),3,'#ffe14d')}}
// drop detail when frames are slow, and go back to the simple look if that is not enough
// a replay that runs slowly goes back to the match's own sharpness, and later replays stay there
let repOk=true,repUp=false,repT=0,repN=0;
function pace3(ms){if(!r3Auto||paused||document.hidden){r3Big=0;return}if(repUp){if(++repN>4)repT+=(Math.min(ms,250)-repT)*.08;if(repN>12&&repT>27){repOk=repUp=false;R3.boost(false);r3T=20}return}r3Big=ms>600?r3Big+1:0;ms=Math.min(ms,400);if(r3Big>2){r3Big=0;r3Slow=1600;r3T=99}r3T+=(ms-r3T)*.05;r3Slow=r3T>36?r3Slow+ms:Math.max(0,r3Slow-ms*2);if(rep&&r3Slow>500&&R3.lens()){R3.lens(0);r3Slow=0;r3T=20;return}if(r3Slow<1600)return;r3Slow=0;const q=R3.q;
 if(q.ratio>1.25)R3.quality(1,1.25);else if(q.level>0)R3.quality(0,1);else if(q.ratio>.7)R3.quality(0,.7);else if(r3T>45){S.look=1;save();lookUi();show3();say('','3D was running slowly here, so this is the simple look. You can change it in the menu.',5)}r3T=20}
const show3=()=>{$('gl').hidden=!(R3&&!S.look)};
async function load3(){if(S.look||R3)return show3();try{const m=await import('./3d/scene.js');const a=await m.create({canvas:$('gl'),HX,HY,GW,GH,boards:CLUBS.slice(0,8).map(c=>c.n)});$('gl').addEventListener('webglcontextlost',lost3);a.resize(W,Ht);R3=a;a.setNight(!!S.night)}catch(e){console.warn('3D look not available',e);R3=null}show3();lookUi()}
let d3=0;
// the realistic restaurant. It loads the first time it is needed, and the drawn one stands in until then
// c3Slow: too slow even at its coarsest, so the next order goes back to the drawn one
let C3=null,c3Slow=false,c3T=0,c3Rat=0,c3Busy=false;
async function loadC3(){if(C3||c3Busy||!R3||S.look)return;c3Busy=true;try{C3=await R3.cafe();C3.night(!!S.night);c3Rat=Math.min(2,devicePixelRatio||1);C3.resize(W,Ht,c3Rat);if(cafeOpen&&!order)offer()}catch(e){console.warn('3D restaurant not available',e)}}
const real3=()=>$('cafe').classList.contains('real'),free3=()=>{const a=$('serve').getBoundingClientRect();return Ht<=480&&W>=Ht?{x:0,y:0,w:Math.max(40,a.left),h:Ht}:{x:0,y:0,w:W,h:Math.max(40,a.top)}};
function drawC3(){const t=performance.now(),ms=t-d3;d3=t;C3.place(free3());C3.frame({dt:Math.min(.25,ms/1000),calm});g.clearRect(0,0,W,Ht);
 // slow computers get a coarser picture
 if(r3Auto&&!document.hidden){c3T+=(Math.min(ms,400)-c3T)*.05;if(c3T>36&&c3Rat>.6){c3Rat=Math.max(.6,c3Rat*.75);C3.resize(W,Ht,c3Rat);c3T=16}else if(c3T>70)c3Slow=true}}
function draw3(){if(lockAt){if(L3)drawL3();return}if(cafeOpen){if(C3&&real3())drawC3();return}
 if(show){const t=performance.now(),a=$('celeb').getBoundingClientRect(),side=a.height>Ht*.9,big=CELS[show.cel][4]||0,fw=side?W-a.width:W,fh=side?Ht:a.top,d=(big?5.6:4.1)*Math.max(1,.8*Ht/fh,.62*Ht/fw);show.sx=side?-a.width/2:0;show.sy=side?0:(Ht-fh)/2;R3.over=[show.p.x+d*.34,1.25,show.p.y+d*.94,show.p.x,big?.55:.35,show.p.y,38];R3.frame({G,dt:Math.min(.1,(t-d3)/1000),fp:false,kind:'',calm:true,fade:1,show});pace3(t-d3);d3=t;return g.clearRect(0,0,W,Ht)}
fpT=fpOn()?fpT+1/60:0;const t=performance.now();if(rep){R3.over=repCam();R3.frame({G,dt:Math.min(.1,(t-d3)/1000),fp:false,kind:rep.w.k==='lob'?'':rep.w.k,calm,fade:1,rep:rep.hero,cel:celOf});pace3(t-d3);d3=t;g.clearRect(0,0,W,Ht);return streak()}R3.frame({G,dt:Math.min(.1,(t-d3)/1000),fp:fpOn(),kind:kindNow(),calm,cel:celOf,fade:fpOn()?Math.min(1,.15+fpT/.35):1});pace3(t-d3);d3=t;g.clearRect(0,0,W,Ht);over3()}
// night in the simple look: the pool goes dark and the floodlights leave bright pools of light on it
function dark2(){g.fillStyle='#04103399';g.fillRect(0,0,W,Ht);g.save();g.globalCompositeOperation='lighter';for(const[x,y]of[[-8,-5],[8,-5],[-8,5],[8,5],[0,0]]){const a=X(x),b=Y(y),r=s*7,q=g.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,'rgba(120,190,215,.26)');q.addColorStop(1,'rgba(120,190,215,0)');g.fillStyle=q;g.fillRect(a-r,b-r,r*2,r*2)}g.restore()}
function draw(){g.setTransform(dpr,0,0,dpr,0,0);if(R3&&!S.look)return draw3();pat=pat||g.createPattern(tile,'repeat');
 if(fpOn()){fpT+=1/60;fpDraw();if(S.night){g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#06123a55';g.fillRect(0,0,W,Ht)}return}fpT=0;fpTrail=[];
 pool();if(S.night)dark2();for(const f of G.fx)if(f.ring&&!f.crown){g.strokeStyle=`rgba(255,255,255,${f.l/f.m*.6})`;g.lineWidth=s*.06;const r=(1-f.l/f.m)*1.3+.3;g.beginPath();g.ellipse(X(f.x),Y(f.y),r*s,r*s*KY*.8,0,0,7);g.stroke()}
 whirl();rope(-HY);goalDraw(-1);goalDraw(1);
 const L=[...G.ps.map(p=>({y:p.y,f:()=>man(p)})),{y:G.ball.o?G.ball.o.y+(Math.sin(G.ball.o.f)>-.2?.01:-.01):G.ball.y,f:ballDraw}].sort((a,b)=>a.y-b.y);let done=false;
 for(const o of L){if(!done&&o.y>GW){goalDraw(-1,1);goalDraw(1,1);done=true}o.f()}if(!done){goalDraw(-1,1);goalDraw(1,1)}
 // pass target
 const c=G.cur;if(!G.demo&&G.phase==='play'&&G.ball.o===c&&c){const m=passAim(c);if(m){const q=m.q;marker(X(q.x),Y(q.y)-s*1.25,Math.max(7,s*.24));if(m.k){g.strokeStyle='rgb('+TRAIL[m.k]+')';g.lineWidth=4;g.beginPath();g.ellipse(X(m.x),Y(m.y),s*.8,s*.8*KY*.8,0,0,7);g.stroke()}}}
 if(!rep&&passOn()&&!G.ball.vtry&&volleyIn()<1.6){const t=volleyIn(),r=(.75+t*2.4)*s,y=t<=(volleyOn()?VOL:.6);g.strokeStyle=y?'#ffe14d':'#ffffff';g.lineWidth=y?5:3;g.beginPath();g.ellipse(X(c.x),Y(c.y),r,r*KY*.8,0,0,7);g.stroke()}
 aimDraw(c);
 for(const f of G.fx)if(!f.ring)circ(X(f.x),Y(f.y,f.z),s*.06*(1+f.l)*(f.c?1.5:1),f.c||'#ffffffcc');
 for(const f of G.fx)if(f.crown)f.crown===2?sparkle(f):crown(f);
 rope(HY);spinDraw();buoy((x,y)=>[X(x),Y(y),s]);
 if(!G.demo&&G.penZ>0&&G.shooter)spot();
 if(S.map&&!G.demo&&W/s<27&&zoom<1.04){const tall=touch&&Ht>W,w=tall?105:Math.min(150,W*.36),h=w*.7,x=tall?16:W/2-w/2,y=tall?Math.min(Y(HY+1.1)+14,Ht-h-stick.offsetHeight-22):Ht-h-(touch?12:52);g.fillStyle='#053b47aa';g.fillRect(x-4,y-4,w+8,h+8);g.fillStyle='#17bccd';g.fillRect(x,y,w,h);const mx=v=>x+(v+HX)/(HX*2)*w,my=v=>y+(cl(v,-HY,HY)+HY)/(HY*2)*h;for(const p of G.ps){circ(mx(p.x),my(p.y),p===G.cur?5.5:4.2,p===G.cur?'#fff':'#053b47');circ(mx(p.x),my(p.y),3.2,G.col[p.t][0])}circ(mx(G.ball.x),my(G.ball.y),3,'#ffe14d')}}
/* ---------- interface ---------- */
let sayT=0;function say(a,b,t){if(G.demo)return;$('s1').textContent=a;$('s2').textContent=b;sayT=t}
function note(t){$('note').textContent=t;$('note').hidden=!t}
const put=(i,v)=>{const e=$(i);if(e.textContent!==String(v))e.textContent=v};
const passLab=()=>G.poss?'Steal':passOn()?'One-touch':G.pch>=HIGH_T?'High':G.ball.o===G.cur&&keys.sprint&&passAim(G.cur)?.k==='wet'?'Wet':'Pass';
function hud(){if(G.demo)return;if(!G.train&&$('sh').hidden)$('sh').hidden=false;if(G.train){const d=G.train,t=Math.ceil(G.clock);put('sa',d.n);put('sb',d.n<d.need[0]?d.need[0]:d.need[1]);put('ck','0:'+String(Math.max(0,t)).padStart(2,'0'));put('qt','Training');$('sh').hidden=true;put('tp',passLab());put('ts',G.poss===0?(volleyOn()?'Volley':'Shoot'):'Block');put('tl',G.poss===0?'Lob':'Switch');put('tfake','Fake');return}const so=G.so,sc=so?so.r.map(r=>r.filter(x=>x).length):G.score;put('sa',sc[0]);put('sb',sc[1]);const t=Math.ceil(G.clock);put('ck',so?'Shootout':`${0|t/60}:${String(t%60).padStart(2,'0')}`);put('qt',so?'After '+G.reg.join(' – '):'Quarter '+G.q);put('sh',so?'–':Math.max(0,Math.ceil(G.shot)));$('sh').classList.toggle('low',!so&&G.shot<6);
 const mine=G.poss===0;put('tp',passLab());put('ts',mine?(volleyOn()?'Volley':'Shoot'):'Block');put('tl',mine?'Lob':'Switch');put('tfake',mine?'Fake':P(0,0).rush>0?'Back':'Rush')}
let paused=false;
function box(h){$('card').innerHTML=h;$('box').hidden=false;$('card').querySelector('button')?.focus()}
function unbox(){$('box').hidden=true}
function pause(){if(G.demo||G.phase==='over')return;if(paused){paused=false;unbox();return}paused=true;clearKeys();box(`<h2>Paused</h2><div class="row"><button class="go" id="bRes">Resume</button><button id="bSky"></button><button id="bQuit">${G.train?'Stop training':'Leave match'}</button></div>`);const sk=()=>{$('bSky').textContent=S.night?'Switch to day':'Switch to night'};sk();$('bSky').onclick=()=>{setSky(S.night?0:1);sk()};$('bRes').onclick=pause;$('bQuit').onclick=()=>G.train?openLock(G.train.id):menu()}
function begin(opp){audio();S.opp=opp;save();unbox();paused=false;clearKeys();$('menu').hidden=true;$('hud').hidden=$('pse').hidden=false;start(S.club,opp,false);if(lgMatch)G.dif=DIVS[S.lg.div][2];
 $('touch').classList.toggle('on',touch);put('na',CLUBS[S.club].s);put('nb',CLUBS[opp].s);{const x=(CLUBS[opp].bt||[]).filter(Boolean);if(x.length)say('Quarter 1',x[0].n+(x.length>1?' and '+(x.length-1)+' more you sold play':' plays')+' for them now',2.6)}$('ca').style.background=G.col[0][0];$('cb').style.background=G.col[1][0];
 note(touch?'':'J pass or steal · K shoot · L lob or switch · I spin · U fake or keeper rush · Shift sprint');document.activeElement?.blur()}
function menu(){dropRep();unbox();paused=false;note('');$('s1').textContent=$('s2').textContent='';$('menu').hidden=false;$('hud').hidden=$('pse').hidden=true;$('touch').classList.remove('on');start(S.club,(S.club+3)%8,true);drawMenu();if(clash)askClash();else if(usr?.dirty)sync()}
const setSky=n=>{S.night=n;save();R3?.setNight(!!n);C3?.night(!!n);skyUi()},skyUi=()=>{$('sky').innerHTML=['Day','Night'].map((l,i)=>`<button data-i="${i}" aria-pressed="${i===S.night}">${l}</button>`).join('');for(const b of $('sky').children)b.onclick=()=>{setSky(+b.dataset.i);$('sky').children[S.night].focus()}};
const mapUi=()=>{$('map').innerHTML=['Off','On'].map((l,i)=>`<button data-i="${i}" aria-pressed="${i===+!!S.map}">${l}</button>`).join('');for(const b of $('map').children)b.onclick=()=>{S.map=+b.dataset.i;save();mapUi();$('map').children[S.map].focus()}};
const lookUi=()=>{$('look').innerHTML=['Realistic 3D','Simple'].map((l,i)=>`<button data-i="${i}" aria-pressed="${i===S.look}">${l}</button>`).join('');for(const b of $('look').children)b.onclick=()=>{S.look=+b.dataset.i;save();lookUi();load3()}};
/* cup: S.cup={r:round, live:[club ids in bracket order], mode} */
const RN=['Quarter-final','Semi-final','Final'];let cupMatch=false,lgMatch=false;
function newCup(){const o=CLUBS.map((_,i)=>i).filter(i=>i!==S.club&&i<8).sort(()=>R()-.5).slice(0,7);S.cup={r:0,club:S.club,live:[S.club,...o]};save();showCup()}
function showCup(){const c=S.cup,l=c.live;S.club=c.club;let h='';for(let i=0;i<l.length;i+=2)h+=`<div class="tie ${i?'':'me'}"><span>${CLUBS[l[i]].n}</span><span>${CLUBS[l[i+1]].n}</span></div>`;
 box(`<h2>${RN[c.r]}</h2><div>${h}</div>${exes(l[1])?`<p>${exes(l[1])}</p>`:''}<div class="row"><button class="go" id="bGo">Play ${CLUBS[l[1]].s}</button><button id="bMenu">Main menu</button></div>`);$('bGo').onclick=()=>{cupMatch=true;lgMatch=false;begin(l[1])};$('bMenu').onclick=menu}
function result(){const a=G.score,t=G.so?G.so.r.map(r=>r.filter(x=>x).length):a,win=t[0]>t[1],st=G.stats,row=(n,k)=>`<div class="tie"><span>${st[k][0]}</span><span>${n}</span><span>${st[k][1]}</span></div>`;
 const f=G.so?G.reg:a;let title=win?'You win':'You lose',btn='<button class="go" id="bA">Play again</button>',next=()=>begin(G.id[1]);
 if(cupMatch){const c=S.cup;if(!win){title='Knocked out';S.cup=null;btn='<button class="go" id="bA">New cup</button>';next=newCup}
  else if(c.r===2){title='Cup winners';S.cup=null;S.won.cup=(S.won.cup||0)+1;btn='<button class="go" id="bA">New cup</button>';next=newCup}
  else{const l=c.live,w=[c.club];const pow=i=>might(CLUBS[i])*10+R()*8;for(let i=2;i<l.length;i+=2)w.push(pow(l[i])>pow(l[i+1])?l[i]:l[i+1]);c.live=w;c.r++;btn=`<button class="go" id="bA">Go to the ${RN[c.r].toLowerCase()}</button>`;next=showCup}save()}
  if(lgMatch){lgPlayed(a,t,win);btn='<button class="go" id="bA">See the table</button>';next=showLeague}
 bump('save',st.saves[0]);bump('steal',st.steals[0]);if(win){bump('win');if(a[0]-a[1]>=5)bump('big')}
 const pay=Math.round((win?100:40)+Math.min(60,a[0]*5)),cupWon=title==='Cup winners'?300:0,mine=G.id[0]===DREAM,coins=mine?Math.round(pay*[.8,1,1.4][DF()]*[.7,1,1.3][S.len])+cupWon:0;S.coins+=coins;S.bids={};save();
 $('s1').textContent=$('s2').textContent='';note('');
 box(`<h2>${title}</h2><div class="final">${capSvg({c:G.col[0][0],k:G.col[0][1]})}<div class="num big">${f[0]} – ${f[1]}</div>${capSvg({c:G.col[1][0],k:G.col[1][1]})}</div><p>${G.club[0].n} against ${G.club[1].n}${G.so?', '+t.join(' – ')+' in the shootout':''}</p><div>${row('Shots','shots')}${row('Saves','saves')}${row('Steals','steals')}${row('Sent out','out')}</div><p>${mine?`<b>You earned ${coins} coins${cupWon?', including 300 for the cup':''}.</b> You now have ${S.coins} in total.`:'Play with your own team to earn coins for food.'}</p>${(G.done||[]).map(([n,c])=>`<p class="won"><b>${n}</b> challenge done: ${c} coins</p>`).join('')}<div class="row">${btn}<button id="bF">Order food</button><button id="bM">Main menu</button></div>`);$('bF').onclick=openCafe;$('bA').onclick=next;$('bM').onclick=menu}
/* league: S.lg={div, club, teams:[you, then seven club ids], tab:[[played, won, lost, goals for, against, points]], r:round, end:{pos,prize,to}} */
// three points for a win, two for a shootout win and one for a shootout loss, as in real water polo
const NTH=['1st','2nd','3rd','4th','5th','6th','7th','8th'],PRIZE=[300,180,120,80,60,40,30,20];
function newLeague(){const d=cl(S.divs[S.club]||0,0,3),f=DIVS[d][1],ids=[...Array(d===2?8:7)].map((_,i)=>f+i).filter(i=>i!==S.club).sort(()=>R()-.5).slice(0,7);S.lg={div:d,club:S.club,teams:[S.club,...ids],tab:[...Array(8)].map(()=>[0,0,0,0,0,0]),r:0,end:null};save();showLeague()}
// everyone meets once: seven rounds, with you always in the first pair
const roundOf=r=>{const c=[...Array(7)].map((_,i)=>1+(i+r)%7);return[[0,c[0]],[c[1],c[6]],[c[2],c[5]],[c[3],c[4]]]};
const lgOrder=()=>S.lg.tab.map((t,i)=>i).sort((a,b)=>{const x=S.lg.tab[a],y=S.lg.tab[b];return y[5]-x[5]||(y[3]-y[4])-(x[3]-x[4])||y[3]-x[3]||a-b});
function lgAdd(i,j,x,y,so){const T=S.lg.tab,p=(a,f,g,w)=>{a[0]++;a[w?1:2]++;a[3]+=f;a[4]+=g;a[5]+=w?(so?2:3):so?1:0};p(T[i],x,y,so?so>0:x>y);p(T[j],y,x,so?so<0:y>x)}
function lgPlayed(a,t,win){const L=S.lg;for(const[i,j]of roundOf(L.r))if(!i)lgAdd(0,j,a[0],a[1],G.so?(win?1:-1):0);else{const pw=k=>might(CLUBS[L.teams[k]]),g=k=>Math.max(0,Math.round(6+k*2.2+(R()+R()+R()-1.5)*4)),q=pw(i)-pw(j),x=g(q),y=g(-q);lgAdd(i,j,x,y,x===y?(R()<.5?1:-1):0)}
 if(++L.r===7){const pos=lgOrder().indexOf(0),to=cl(L.div+(pos<2?1:pos>5?-1:0),0,3),prize=Math.round(PRIZE[pos]*(1+L.div*.5));L.end={pos,to,prize};S.divs[L.club]=to;if(L.club===DREAM)S.coins+=prize;if(!pos){S.won[L.div]=(S.won[L.div]||0)+1;bump('lg')}}save()}
function showLeague(){const L=S.lg,T=L.tab,e=L.end;S.club=L.club;const o=e?0:roundOf(L.r)[0][1],n=k=>CLUBS[L.teams[k]],up=L.div<3,dn=L.div>0;
 box(`<h2>${DIVS[L.div][0]}</h2><p>${e?`<b>You finished ${NTH[e.pos]}${e.pos?'':', champions'}.</b> ${e.to>L.div?'You go up to the '+DIVS[e.to][0]+'.':e.to<L.div?'You drop down to the '+DIVS[e.to][0]+'.':'You stay in this league.'}${L.club===DREAM?' Your prize is '+e.prize+' coins.':''}`:`Match ${L.r+1} of 7, against the ${n(o).n} (overall ${teamOv(n(o))}).${exes(L.teams[o])}`}</p><table class="lg"><thead><tr><th><span class="vh">Place</span></th><th>Team</th><th><abbr title="Played">P</abbr></th><th><abbr title="Won">W</abbr></th><th><abbr title="Lost">L</abbr></th><th><abbr title="Goal difference">GD</abbr></th><th><abbr title="Points">Pts</abbr></th></tr></thead><tbody>${lgOrder().map((k,i)=>{const t=T[k],gd=t[3]-t[4];return`<tr class="${k?'':'me '}${up&&i<2?'up':dn&&i>5?'dn':''}"><td>${i+1}</td><td><i style="background:${n(k).c}"></i>${n(k).s}</td><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td><td>${gd>0?'+':gd<0?'−':''}${Math.abs(gd)}</td><td><b>${t[5]}</b></td></tr>`}).join('')}</tbody></table><p class="key">${[up&&'<i class="up"></i>Top two go up',dn&&'<i class="dn"></i>Bottom two go down'].filter(Boolean).join(' ')}. 3 points for a win, 2 for a shootout win, 1 for a shootout loss.</p><div class="row"><button class="go" id="bGo">${e?'Start the next season':'Play '+n(o).s}</button><button id="bTeam">${L.club===DREAM?'Change team':'Main menu'}</button>${L.club===DREAM?'<button id="bMenu">Main menu</button>':''}</div>`);$('box').scrollTop=0;
 $('bGo').onclick=e?newLeague:()=>{lgMatch=true;cupMatch=false;begin(L.teams[o])};$('bTeam').onclick=L.club===DREAM?()=>{menu();openTeam()}:menu;if($('bMenu'))$('bMenu').onclick=menu}
function showChal(){box(`<div class="top"><h2>Challenges</h2><button id="bMenu">Close</button></div><p>Three levels each, worth ${CPAY.join(', ').replace(/, (\d+)$/,' and $1')} coins. They count in every match you play, with any team.</p><div class="chal">${Object.entries(CHAL).map(([k,[n,d,q]])=>{const v=S.ch[k]||0,i=q.findIndex(t=>v<t),t=i<0?q[2]:q[i];return`<div><b>${n}${i<0?'':' '+'I'.repeat(i+1)}</b><span>${i<0?'All done':v+' of '+t}</span><small>${d}</small><u role="img" aria-label="${Math.min(100,Math.round(v/t*100))} percent"><i style="width:${Math.min(100,v/t*100)}%"></i></u></div>`}).join('')}</div>`);$('box').scrollTop=0;$('bMenu').onclick=()=>{unbox();drawMenu();$('chal').focus()}}
const capSvg=c=>`<svg viewBox="0 0 46 38" aria-hidden="true"><path d="M5 27C3 10 13 3 23 3s20 7 18 24c-10 6-26 6-36 0Z" fill="${c.c}" stroke="#053b47" stroke-width="1.5"/><path d="M12 12c3-4 7-5 10-5" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="9" cy="25" r="6" fill="${c.k}" stroke="#053b47"/><circle cx="37" cy="25" r="6" fill="${c.k}" stroke="#053b47"/><path d="M11 31q12 8 24 0" fill="none" stroke="#053b47" stroke-width="1.5"/></svg>`;
const CUPS=k=>{const[a,b]=k==='cup'||k==3?['#ffd92e','#e2a90c']:k==2?['#e6eff0','#a9bdc2']:k==1?['#e59a5c','#b56a30']:['#17bccd','#0b7f93'];return`<svg viewBox="0 0 60 66" aria-hidden="true"><path d="M14 4h32c0 24-5 34-16 36C19 38 14 28 14 4Z" fill="${a}"/><path d="M34 4h12c0 24-5 34-16 36 7-8 7-22 4-36Z" fill="${b}"/><path d="M14 9C3 8 3 24 17 26M46 9c11-1 11 15-3 17" fill="none" stroke="${a}" stroke-width="4"/><path d="M27 38h6v12h-6Z" fill="${b}"/><path d="M16 50h28v12H16Z" fill="#053b47"/></svg>`};
const openTab=id=>{for(const b of $('tabs').children){const on=b.dataset.t===id;b.setAttribute('aria-pressed',on);$(b.dataset.t).hidden=!on}$('menu').scrollTop=0};$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)openTab(b.dataset.t)};$('who').onclick=()=>{openTab('tTeam');$('tabs').children[1].focus()};
function drawMenu(){accUi();$('styles').innerHTML=Object.values(STYLES).map(([n,d])=>`<dt>${n}</dt><dd>${d}</dd>`).join('');const lab=(id,a,b)=>{const e=$(id);e.querySelector('b').textContent=a;e.querySelector('small').textContent=b},me=CLUBS[S.club];$('coins').textContent=S.coins+' coins';lab('orderD','Order food','Win new players');lab('editD','Build team','Pick your seven');lab('celD','Celebrations','Choose how your players show off');lab('lockD','Locker room','Meet your players and train them');lab('mktD','Marketplace','Buy and sell players');lab('play','Play a match','A single game');$('who').innerHTML=`${capSvg(me)}<span><small>Playing as</small><b></b></span><i class="num">${teamOv(me)}</i>`;$('who').querySelector('b').textContent=me.n;$('sname').textContent=me.n;$('useD').innerHTML=`${capSvg(CLUBS[DREAM])}<b></b><small>${S.club===DREAM?'Your team is playing':'Tap to play as your team'}</small>`;$('useD').querySelector('b').textContent=CLUBS[DREAM].n;$('useD').setAttribute('aria-pressed',S.club===DREAM);
 $('clubs').innerHTML=CLUBS.slice(0,8).map((c,i)=>`<button data-i="${i}" aria-pressed="${i===S.club}" title="${c.n}">${capSvg(c)}${c.s}</button>`).join('');
 $('stats').innerHTML=`<div>Overall</div><div class="num" id="mov">${teamOv(CLUBS[S.club])}</div>`+[0,1,5,7,2,8,4,6,3,9].map(i=>[RATE[i],i]).map(([n,i])=>`<div>${n}</div><span role="img" aria-label="${CLUBS[S.club].r[i]} out of 5"><b style="width:${CLUBS[S.club].r[i]*20}%"></b></span>`).join('');
 $('len').innerHTML=LEN.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===S.len}">${l/60} min</button>`).join('');
 lookUi();skyUi();mapUi();$('dif').innerHTML=DIF.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===S.dif}">${l}</button>`).join('');
 lab('cup','Cup',S.cup?'Continue your cup':'Eight teams');lab('lg','League',S.lg&&!S.lg.end?'Match '+(S.lg.r+1)+' of 7':'Start a season');lab('chal','Challenges',`${chDone()} of ${Object.keys(CHAL).length*3} done`);
 const w=[['cup','Knockout cup'],...DIVS.map((d,i)=>[i,d[0]]).reverse()].filter(([k])=>S.won[k]);$('won').innerHTML=w.length?w.map(([k,n])=>`<li>${CUPS(k)}<b>${n}</b>${S.won[k]>1?', won '+S.won[k]+' times':''}</li>`).join(''):'<li>Nothing yet. Win a league or the cup to fill this up.</li>'}
for(const[id,k]of[['clubs','club'],['len','len'],['dif','dif']])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;S[k]=+b.dataset.i;save();drawMenu();$(id).children[S[k]].focus();if(k==='club')start(S.club,(S.club+3)%8,true)};
const food=f=>`<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#053b47" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${FOOD[f]}</g></svg>`;
const bars=(p)=>SHOWN[+p.gk].map(i=>[RATE[i],i]).map(([n,i])=>`<div>${n}</div><span role="img" aria-label="${p.r[i]} out of 5"><b style="width:${p.r[i]*20}%"></b>${trOf(p.id,i)?`<i style="left:${p.r0[i]*20}%;width:${(p.r[i]-p.r0[i])*20}%"></i>`:''}</span>`).join('');
let slot=4,kind=0;const KIND=['Everyone',...TIERS.slice().reverse()],inKind=(p,k)=>!k||p.tier===5-k;
function drawTeam(){const q=S.dream.sq;$('half').style.setProperty('--cap',CLUBS[S.dream.cap].c);
 $('half').innerHTML=PLACE.map(([n,x,y],i)=>`<button data-i="${i}" aria-pressed="${i===slot}" style="left:${x}%;top:${y}%">${food(STAR[q[i]].f)}<b class="num">${STAR[q[i]].ov}</b><span>${STAR[q[i]].n.split(' ')[1]}</span><small>${n}</small></button>`).join('');
 $('caps').innerHTML=CLUBS.slice(0,8).map((c,i)=>`<button data-i="${i}" aria-pressed="${i===S.dream.cap}" aria-label="${c.s} colour" style="background:${c.c}"></button>`).join('');
 $('tov').textContent=teamOv(CLUBS[DREAM]);
 $('kind').innerHTML=KIND.map((k,i)=>`<button data-i="${i}" aria-pressed="${i===kind}">${k}</button>`).join('');
 $('tcel').textContent='Celebration: '+CELS[S.cel[q[slot]]||0][0];$('ptitle').textContent='Choose your '+PLACE[slot][0].toLowerCase()+' ('+S.own.length+' of '+STARS.length+' players)';
 const has=p=>S.own.includes(p.id);
 $('pick').innerHTML=[...STARS.filter(has),...STARS.filter(p=>!has(p))].filter(p=>p.gk===!slot&&inKind(p,kind)).map(p=>{const at=q.indexOf(p.id);return`<button data-id="${p.id}" class="t${p.tier}${has(p)?'':' lock'}" aria-pressed="${at===slot}">${food(p.f)}<span class="nm">${p.n}<b class="num" aria-label="Overall ${p.ov}">${p.ov}</b></span><small><span class="tb">${TIER[p.tier]}</span> ${['After '+p.w,'Past great, after '+p.w,'Invented'][p.icon]}${at>=0?'. Playing '+PLACE[at][0].toLowerCase():has(p)?'':S.sold[p.id]?'. Sold to '+CLUBS[S.sold[p.id][0]].s+', '+price(p)+' coins':'. '+price(p)+' coins, or find them in food orders'}</small><div class="st">${bars(p)}</div>${p.sty?`<div class="sty"><b>${STYLES[p.sty][0]}</b> ${STYLES[p.sty][1]}</div>`:''}</button>`}).join('')}
const dreamed=()=>{setDream();save();drawTeam()};
function openTeam(){S.club=DREAM;$('menu').hidden=true;$('tools').hidden=true;$('team').hidden=false;$('tname').value=S.dream.name;dreamed();$('team').scrollTop=0}
function closeTeam(){$('team').hidden=true;$('tools').hidden=false}
/* ---------- celebrations ----------
   S.joys lists the ones bought and S.cel says who does which. show is the player on the preview stage */
let show=null,celAt=1,celBack=null;
const hasJoy=i=>!CELS[i][2]||S.joys.includes(i),starAt=i=>STAR[S.dream.sq[i]],celOf=p=>p&&p.t===0&&G.id[0]===DREAM?S.cel[S.dream.sq[p.i]]||0:0;
function stage(i,cel){celAt=i;const p=G.ps[i];if(show&&show.p!==p&&R3)R3.cut=true;p.x=0;p.y=2;p.vx=p.vy=0;p.f=Math.PI/2;show={p,cel,key:(show?.key||0)+1,sx:0,sy:0};drawCel()}
function drawCel(){const me=starAt(celAt),c=show.cel,[n,d,cost]=CELS[c],on=(S.cel[me.id]||0)===c,own=hasJoy(c),first=me.n.split(' ')[0];$('ccoin').textContent=S.coins+' coins';
 $('cwho').innerHTML=S.dream.sq.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===celAt}" aria-label="${STAR[x].n}">${food(STAR[x].f)}<span>${STAR[x].n.split(' ')[1]}</span></button>`).join('');
 $('clist').innerHTML=CELS.map(([n,,q],i)=>`<button data-i="${i}" aria-pressed="${i===c}"><b>${n}</b><small>${(S.cel[me.id]||0)===i?'In use':hasJoy(i)?'Yours':q+' coins'}</small></button>`).join('');
 $('cinfo').innerHTML=`<span>${me.n}:</span> <b>${n}.</b> <span>${d}.</span>`;const b=$('cgo');b.disabled=on||!own&&S.coins<cost;b.textContent=on?first+' does this now':own?'Use for '+first:S.coins<cost?`You need ${cost-S.coins} more coins`:`Buy for ${cost} coins`}
function openCel(i,back){celBack=back;for(const k of['menu','team','tools'])$(k).hidden=true;start(DREAM,3,true);show=null;$('celeb').hidden=false;if(R3)R3.cut=true;stage(i,S.cel[S.dream.sq[i]]||0);$('cnote').hidden=!!R3&&!S.look;$('celeb').scrollTop=0}
$('cwho').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;stage(i,S.cel[S.dream.sq[i]]||0);$('cwho').children[i].focus({preventScroll:true})};
$('clist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;stage(celAt,i);$('clist').children[i].focus({preventScroll:true})};
$('cgo').onclick=()=>{const c=show.cel,q=CELS[c][2];if(!hasJoy(c)){if(S.coins<q)return;S.coins-=q;S.joys.push(c);audio();sfx.cheer()}S.cel[starAt(celAt).id]=c;save();stage(celAt,c)};
$('cdone').onclick=()=>{show=null;if(R3){R3.over=null;R3.cut=true}$('celeb').hidden=true;$('tools').hidden=false;const b=celBack;menu();if(b)b()};
$('celD').onclick=()=>openCel(1);$('tcel').onclick=()=>openCel(slot,openTeam);
/* ---------- locker room and training ----------
   lockAt is the player who stands there. Each drill raises its first rating until that is full, then the next one */
let lockAt=null,L3=null,l3Busy=false,l3T=0,l3Rat=0,gym=null;
const DRILLS=[
 {k:'shoot',n:'Shooting practice',d:'Score as many goals as you can in 40 seconds, with only the keeper to beat.',r:[1],t:40,need:[3,6],what:'goals'},
 {k:'pass',n:'Passing practice',d:'Keep the ball moving around three defenders for 40 seconds.',r:[5,7],t:40,need:[16,28],what:'passes'},
 {k:'swim',n:'Buoy race',d:'Swim to as many buoys as you can in 30 seconds. Hold Sprint to go faster.',r:[0,6],t:30,need:[6,9],what:'buoys'},
 {k:'gym',n:'Squats',d:'Tap as fast as you can for 8 seconds. Builds strong legs.',r:[4,8,2],t:8,need:[28,45],what:'squats'},
 {k:'save',n:'Reaction saves',d:'Tap each ball before it goes in. They get faster.',r:[3,9],t:0,need:[12,20],what:'saves'}];
const drillsFor=p=>p.gk?[DRILLS[4],{...DRILLS[3],r:[8,2]}]:DRILLS.slice(0,4),drillRate=(p,d)=>d.r.find(i=>trRoom(p,i));
async function loadL3(){if(L3||l3Busy||S.look)return;l3Busy=true;try{for(let i=0;i<100&&!R3;i++)await new Promise(r=>setTimeout(r,100));if(R3){L3=await R3.locker();l3Rat=Math.min(2,devicePixelRatio||1);if(lockAt)lockShow()}}catch(e){console.warn('3D locker room not available',e)}l3Busy=false}
const lockLook=p=>{const k=toneOf(p.id,0,0,0,0);return{...looksOf(p.id,k,0),tone:TONE[k],num:S.dream.sq.indexOf(p.id)+1||(p.gk?1:7)}};
function lockShow(){const c=CLUBS[S.dream.cap];if(L3&&lockAt)L3.show(lockLook(STAR[lockAt]),{n:S.dream.name,c:c.c,k:c.k})}
const lockFree=()=>{const a=$('lock').getBoundingClientRect();return a.height>Ht*.9?{x:a.right,y:0,w:Math.max(40,W-a.right),h:Ht}:{x:0,y:0,w:W,h:Math.max(40,a.top)}};
function drawL3(){const t=performance.now(),ms=t-d3,v=lockFree();d3=t;L3.place(v,Ht,l3Rat);L3.frame({dt:Math.min(.1,ms/1000),calm});g.clearRect(0,0,W,Ht);if(r3Auto&&!document.hidden){l3T+=(Math.min(ms,400)-l3T)*.05;if(l3T>36&&l3Rat>.6){l3Rat=Math.max(.6,l3Rat*.75);l3T=16}}}
function lockPlace(){if(!lockAt)return;const v=lockFree();$('lgo').style.cssText=`left:${v.x+12}px;top:12px`;Object.assign($('gym').style,{left:v.x+'px',top:v.y+'px',width:v.w+'px',height:v.h+'px'})}
function drawLock(){const p=STAR[lockAt];$('lwho').innerHTML=[...S.dream.sq,...S.own.filter(x=>!S.dream.sq.includes(x))].map(x=>`<button data-id="${x}" aria-pressed="${x===lockAt}" aria-label="${STAR[x].n}">${food(STAR[x].f)}<span>${STAR[x].n.split(' ').pop()}</span></button>`).join('');
 $('lme').innerHTML=`<h2><span>${p.n}</span><b class="num" aria-label="Overall ${p.ov}">${p.ov}</b></h2><p>${p.gk?'Keeper':'Field player'}${p.sty?'. '+STYLES[p.sty][0]+': '+STYLES[p.sty][1].toLowerCase():''}</p><div class="st">${bars(p)}</div>`;
 $('ldr').innerHTML=drillsFor(p).map(d=>{const i=drillRate(p,d);return`<button data-k="${d.k}"${i===undefined?' disabled':''}><b>${d.n}</b><i>${i===undefined?'Full':RATE[i]+' '+(TRMAX-trOf(p.id,i))+' to go'}</i><small>${i===undefined?`${p.n.split(' ')[0]} can't get any better at this.`:d.d}</small></button>`}).join('')}
function openLock(id){dropRep();unbox();paused=false;gymStop();clearKeys();note('');$('s1').textContent=$('s2').textContent='';for(const k of['menu','team','tools','hud','pse'])$(k).hidden=true;$('touch').classList.remove('on');start(DREAM,3,true);if(!STAR[id]||!S.own.includes(id))id=S.dream.sq[1];lockAt=id;$('lock').hidden=false;$('lock').scrollTop=0;$('lnote').hidden=!S.look;$('lface').hidden=!!S.look;$('lface').textContent='See face';drawLock();lockPlace();loadL3();if(L3)L3.face(false);lockShow();$('lwho').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
function closeLock(){lockAt=null;gymStop();$('lock').hidden=true;$('tools').hidden=false;if(R3)R3.cut=true}
$('ldone').onclick=()=>{closeLock();menu()};$('lockD').onclick=()=>{audio();openLock(S.dream.sq[1])};
$('lwho').onclick=e=>{const b=e.target.closest('button');if(!b||gym)return;const x=$('lwho').scrollLeft;lockAt=b.dataset.id;drawLock();lockShow();$('lwho').scrollLeft=x;$('lwho').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
$('lface').onclick=()=>{if(!L3)return;const on=!L3.face();L3.face(on);$('lface').textContent=on?'See body':'See face';$('lface').setAttribute('aria-pressed',on)};
$('ldr').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||gym)return;const p=STAR[lockAt],d=drillsFor(p).find(x=>x.k===b.dataset.k);audio();d.k==='gym'?squats(d):d.k==='save'?saves(d):drill(d,p)};
{let at=null;addEventListener('pointerdown',e=>{if(lockAt&&!gym&&(e.target===$('c')||e.target===$('gl')||e.target===document.body||e.target===document.documentElement))at=e.clientX});addEventListener('pointermove',e=>{if(at!==null&&L3){L3.spin((e.clientX-at)*.011);at=e.clientX}});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>at=null);addEventListener('resize',()=>setTimeout(lockPlace,0))}
// what a drill earns: one step for the first target and two for the second
function reward(id,d,n){const p=STAR[id],got=n>=d.need[1]?2:n>=d.need[0]?1:0,gain=[],was=p.ov;for(let k=0;k<got;k++){const i=drillRate(p,d);if(i===undefined)break;(S.tr[id]=S.tr[id]||{})[i]=trOf(id,i)+1;gain.push(RATE[i]);trApply()}setDream();save();
 const u=[...new Set(gain)];return`<h2>${n} ${n===1?({passes:'pass',buoys:'buoy'})[d.what]||d.what.slice(0,-1):d.what}</h2><p>${gain.length?`${p.n}'s ${u.join(' and ').toLowerCase()} went up${gain.length>1&&u.length===1?' twice':''}.${p.ov>was?` Overall ${was} to ${p.ov}.`:''}`:got?'Nothing left to gain here.':`Get ${d.need[0]} to improve, or ${d.need[1]} to improve twice.`}</p>`}
function drillBox(d,id,n){$('gym').hidden=true;const h=reward(id,d,n),more=drillRate(STAR[id],d)!==undefined;box(h+`<div class="row">${more?'<button class="go" id="bAgain">Train again</button>':''}<button id="bLock"${more?'':' class="go"'}>Locker room</button></div>`);const go=()=>{openLock(id);const q=drillsFor(STAR[id]).find(x=>x.k===d.k);d.k==='gym'?squats(q):d.k==='save'?saves(q):drill(q,STAR[id])};if(more)$('bAgain').onclick=go;$('bLock').onclick=()=>{unbox();if(lockAt){gymStop();drawLock()}else openLock(id);if(n>=d.need[0])L3?.cheer()}}
/* in the locker room */
function gymStop(){if(gym){clearInterval(gym.i);clearTimeout(gym.i)}gym=null;$('gym').hidden=true;$('gym').innerHTML='';$('lgo').hidden=false}
function gymOpen(h){gymStop();gym={n:0,on:true};$('lgo').hidden=true;$('lock').scrollTop=0;$('gym').innerHTML=h;$('gym').className='';$('gym').hidden=false;lockPlace();if(L3)L3.face(false);return gym}
function squats(d){const m=gymOpen('<b class="big">0</b><div class="tbar"><i></i></div><button class="go">Squat</button><p>Tap fast. The clock starts on your first tap.</p>'),q=$('gym'),b=q.querySelector('button'),id=lockAt;let t0=0;q.className='sq';
 const hit=e=>{if(gym!==m||!m.on)return;e.preventDefault();if(!t0){t0=performance.now();q.querySelector('p').hidden=true;m.i=setInterval(()=>{if(gym!==m)return;const u=(performance.now()-t0)/1000/d.t;q.querySelector('i').style.width=Math.min(100,u*100)+'%';if(u>=1){clearInterval(m.i);m.on=false;sfx.horn();drillBox(d,id,m.n)}},50)}m.n++;q.querySelector('b').textContent=m.n;if(m.n%4===1){L3?.squat();tone(150+m.n*2,.06,.12,'sine')}};
 b.onpointerdown=hit;b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)hit(e)};b.focus()}
function saves(d){const m=gymOpen('<b class="big">0</b><div id="net"></div><p>Tap each ball before it goes in. Three goals and it is over.</p>'),q=$('gym'),id=lockAt;let miss=0,last=-1;
 const next=()=>{if(gym!==m)return;let k;do k=Math.floor(R()*6);while(k===last);last=k;const b=document.createElement('button');b.setAttribute('aria-label','Ball '+['top left','top middle','top right','low left','low middle','low right'][k]);b.style.left=[17,50,83][k%3]+'%';b.style.top=[27,73][k>2?1:0]+'%';$('net').replaceChildren(b);let done=false;const end=ok=>{if(done||gym!==m)return;done=true;clearTimeout(m.i);b.remove();if(ok){m.n++;q.querySelector('b').textContent=m.n;sfx.catch();if(m.n%3===0)L3?.squat()}else{miss++;sfx.ooh();q.querySelector('p').textContent=miss>2?'':'Goal. '+(3-miss)+(miss===2?' more and':' more and')+' it is over.'}if(miss>2||m.n>=d.need[1]){m.on=false;return drillBox(d,id,m.n)}m.i=setTimeout(next,170+R()*260)};b.onpointerdown=e=>{e.preventDefault();end(true)};b.onclick=()=>end(true);m.i=setTimeout(()=>end(false),Math.max(480,1150-m.n*36))};m.i=setTimeout(next,900)}
/* in the pool */
function drill(d,p){closeLock();$('menu').hidden=true;unbox();paused=false;clearKeys();const sq=[...S.dream.sq],at=sq.indexOf(p.id),dream=CLUBS[DREAM];if(at>=0)[sq[3],sq[at]]=[sq[at],sq[3]];else sq[3]=p.id;
 CLUBS[DREAM]={...dream,sq:sq.map(x=>STAR[x])};start(DREAM,3,false);CLUBS[DREAM]=dream;G.train={...d,id:p.id,n:0,last:null,wait:0,left:d.t};G.clock=d.t;
 for(const q of G.ps)q.gone=d.k==='pass'?!q.i||q.t===1&&q.i>3:d.k==='swim'?q!==P(0,3):!(q===P(0,3)||q===P(1,0));$('hud').hidden=$('pse').hidden=$('tools').hidden=false;$('touch').classList.toggle('on',touch);put('na',p.n.split(' ').pop());put('nb','Target');$('ca').style.background=G.col[0][0];$('cb').style.background='#ffd92e';drillSet();if(d.k==='swim')buoyNew();
 G.phase='set';G.pt=1.6;say(d.n,d.d,2.6);note(touch?'':d.k==='shoot'?'Hold K to aim, let go to shoot':d.k==='pass'?'J to pass':'Hold Shift to sprint');document.activeElement?.blur()}
function drillSet(){const T=G.train,me=P(0,3);for(const q of G.ps){q.vx=q.vy=q.stun=q.tk=q.rush=q.arm=0;q.st=1;if(q.gone){q.ex=99;q.x=q.t?HX+30:-HX-30;q.y=0}else q.ex=0}
 G.spin=null;G.chg=-1;loose(0,0);if(T.k==='shoot'){me.x=HX-7+R()*1.5;me.y=(R()-.5)*7;me.f=0;P(1,0).x=HX-.8;P(1,0).y=0}else if(T.k==='pass')for(const q of G.ps){if(q.gone)continue;const a=q.i*1.05+(q.t?.5:0),r=q.t?2:5.6;q.x=q.t?Math.cos(a*2)*r:Math.cos(a)*r;q.y=q.t?Math.sin(a*2)*r:Math.sin(a)*r}else{me.x=me.y=0}
 give(me);me.safe=1;T.last=me;G.poss=0}
function buoyNew(){const T=G.train,p=P(0,3);let x,y;do{x=(R()-.5)*20;y=(R()-.5)*13}while(H(x-p.x,y-p.y)<5||H(x-p.x,y-p.y)>10);T.b=[x,y]}
// runs before the match's own rules. True when it has dealt with this moment itself
function drillStep(dt){const T=G.train,b=G.ball;G.shot=SHOTCLOCK;for(const q of G.ps)if(q.gone){q.ex=99;q.x=q.t?HX+30:-HX-30}
 if(G.phase==='over')return false;if(G.phase==='set')return false;
 if(G.phase==='goal'){if(!T.wait){T.wait=.9;if(b.last===P(0,3)){T.n++}}T.wait-=dt;G.clock-=dt;if(T.wait<=0){T.wait=0;if(G.clock<=0){G.clock=0;drillEnd();return true}drillSet();G.phase='play'}ballStep(dt);return true}
 if(G.phase!=='play'){drillSet();G.phase='play';return true}
 if(T.k==='swim'){const p=P(0,3);if(b.o!==p)give(p);if(H(p.x-T.b[0],p.y-T.b[1])<1){T.n++;sfx.catch();splash(T.b[0],T.b[1],8);buoyNew()}}
 else if(T.k==='pass'){if(b.o&&b.o.t===0){if(T.last&&b.o!==T.last)T.n++;T.last=b.o}else if(b.o){T.wait+=dt;if(T.wait>.35){T.wait=0;say('','They got it. Try again',1);drillSet()}}}
 else if(b.o&&b.o!==P(0,3)||!b.o&&!b.shot&&b.last&&b.last!==P(0,3)||!b.o&&b.age>2.2){T.wait+=dt;if(T.wait>.45){T.wait=0;drillSet()}}else if(b.o)T.wait=0;
 return false}
function drillEnd(){const T=G.train;if(G.phase==='over')return;G.phase='over';G.chg=-1;clearKeys();note('');setTimeout(()=>{if(G.train===T&&!lockAt)drillBox(T,T.id,T.n)},500)}
// the buoy to swim to, with an arrow at the edge when it is out of the picture
function buoy(P3){const T=G.train;if(!T||!T.b||G.phase==='over')return;const z=Math.sin(G.time*3)*.04,q=P3(T.b[0],T.b[1],.15+z),p=P3(G.cur.x,G.cur.y,0);if(!q||!p)return;let[x,y,k]=q;const m=34,out=x<m||x>W-m||y<120||y>Ht-m;if(out){const a=Math.atan2(y-p[1],x-p[0]);x=cl(x,m,W-m);y=cl(y,130,Ht-m);g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#ffd92e';g.strokeStyle='#04202a';g.lineWidth=3;g.beginPath();g.moveTo(24,0);g.lineTo(-12,-17);g.lineTo(-12,17);g.closePath();g.fill();g.stroke();g.restore();return}
 g.save();g.strokeStyle='#ffffffcc';g.lineWidth=3;g.beginPath();g.ellipse(x,y+k*.12,k*(.85+.1*Math.sin(G.time*4)),k*(.5+.06*Math.sin(G.time*4)),0,0,7);g.stroke();const r=Math.max(9,k*.34),q2=g.createRadialGradient(x-r*.3,y-r*.8,r*.1,x,y-r*.4,r);q2.addColorStop(0,'#ff9a7a');q2.addColorStop(1,'#d9290f');g.fillStyle=q2;g.beginPath();g.arc(x,y-r*.4,r,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x,y-r*.4,r,r*.26,0,0,7);g.fill();g.restore()}
/* ---------- accounts ----------
   Whoever is signed in to Claude can keep several accounts, each one document in their own private part of
   the page's database. There is no password: the Claude sign-in is the lock.
   usr is the account this device is logged in to: rev is the last online save it has seen, sent is one it
   tried to write, dirty says there is play that is not online yet. Without an account the game stays local */
const DEVICE=['look','sound','map','night'],MAXACC=6,clean=n=>String(n??'').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
let usr=local('eggacc'),store=null,busy=false,syncT=0,clash=null,cloudOk=true;if(!usr||!usr.id||!usr.uid)usr=null;
const keepAcc=()=>local('eggacc',usr),wait10=p=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n({code:'slow'}),10000))]);
let found=null;const cloud=()=>found??=(async()=>{if(!window.claude?.use)return null;const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]),id=d&&u&&await u.id();return id?store={d,id}:null})().catch(()=>null);
const accDoc=id=>store.d.doc('data/users/'+store.id+'/'+id),packed=()=>JSON.stringify(Object.fromEntries(Object.entries(S).filter(([k])=>!DEVICE.includes(k)))),newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const body=(name,rev)=>({name,rev,at:Date.now(),coins:S.coins,team:String(S.dream.name).slice(0,12),save:packed()});
const inMenu=()=>G.demo&&!show&&!$('menu').hidden&&!cafeOpen;
function takeSave(o){const keep=Object.fromEntries(DEVICE.map(k=>[k,S[k]]));loadS({...o,...keep});if(!CLUBS[S.club])S.club=0;setDream();setSold();local('eggbeater',S)}
const unpack=d=>{try{return JSON.parse(d.save)}catch{return null}};
function dirtied(){if(!usr)return;usr.dirty=true;keepAcc();clearTimeout(syncT);syncT=setTimeout(sync,1500)}
function accUi(){$('acct').textContent=usr?usr.name:'Log in';$('acct').classList.toggle('off',!!usr&&!cloudOk);if(usr&&$('astate'))$('astate').textContent=accState()}
const accState=()=>clash?'Played on another device too':!usr.dirty&&cloudOk?'Saved online':cloudOk?'Saving...':'Saved on this device. It will save online when it can connect.';
// one at a time: look at the online save first, then take it, or write ours, or ask when both have moved on
async function sync(){if(!usr||busy||clash)return;busy=true;clearTimeout(syncT);const a=usr;let again=0;
 try{if(!await wait10(cloud())||store.id!==a.uid)throw 0;const q=await wait10(accDoc(a.id).get());if(usr!==a)return;if(q.metadata?.fromCache)throw 0;
  if(!q.exists){cloudOk=true;usr=null;keepAcc();if(inMenu()&&$('box').hidden)box('<h2>Logged out</h2><p>This account was deleted on another device. Your game is still on this one.</p><div class="row"><button class="go" id="bMenu">Close</button></div>'),$('bMenu').onclick=menu;return}
  const d=q.data(),moved=d.rev!==a.rev&&d.rev!==a.sent;
  if(!moved)a.rev=d.rev;
  if(moved&&a.dirty){clash=d;if(inMenu()&&$('box').hidden)askClash()}
  else if(moved){if(inMenu()&&$('box').hidden){const o=unpack(d);if(o){takeSave(o);a.rev=d.rev;a.name=clean(d.name)||a.name;keepAcc();menu()}}}
  else if(a.dirty){a.dirty=false;a.sent=newId();keepAcc();try{await wait10(accDoc(a.id).set(body(a.name,a.sent)))}catch(e){a.dirty=true;if(usr===a)keepAcc();throw e}a.rev=a.sent;if(usr===a)keepAcc();again=a.dirty}
  cloudOk=true}
 catch{cloudOk=false;clearTimeout(syncT);if(usr===a&&a.dirty)syncT=setTimeout(sync,30000)}
 finally{busy=false;accUi()}if(again)syncT=setTimeout(sync,1500)}
function askClash(){const d=clash,o=unpack(d);box(`<h2>Which game?</h2><p>This account was also played on another device. Pick the one to keep. The other one is lost.</p><div class="row"><button class="go" id="bCloud">Other device: ${+d.coins||0} coins</button><button id="bHere">This device: ${S.coins} coins</button></div>`);$('bCloud').disabled=!o;
 $('bCloud').onclick=()=>{takeSave(o);usr.rev=d.rev;usr.dirty=false;clash=null;keepAcc();menu()};$('bHere').onclick=()=>{usr.rev=d.rev;usr.dirty=true;clash=null;keepAcc();menu();sync()}}
const aHead=t=>`<div class="top" id="abox"><h2>${t}</h2><button id="bMenu">Close</button></div>`,aBox=h=>{box(h);$('bMenu').onclick=menu},aSay=t=>{if($('amsg'))$('amsg').textContent=t};
const aFail=e=>aSay(e?.code==='quota_exceeded'?'There is no room left for more accounts. Delete one first.':e?.code==='invalid_argument'?'You can look at this game but not save in it. Ask whoever shared it to let you make changes.':"Can't reach your accounts right now. Check the internet and try again.");
async function openAcct(){if(clash)return askClash();if(usr)return myAcct();
 aBox(aHead('Your accounts')+'<p id="amsg" aria-live="polite">Looking for your accounts...</p>');const mine=$('abox');let L;
 try{if(!await wait10(cloud())){if($('abox')===mine)aSay('Accounts work when you open the game from its Claude link and are signed in to Claude. Your game is still saved on this device.');return}
  L=await wait10(store.d.collection('data/users/'+store.id).get());if(L.metadata?.fromCache&&L.empty)throw 0}catch(e){if($('abox')===mine)aFail(e);return}
 if($('abox')!==mine)return;const A=L.docs.map(x=>({id:x.id,...x.data()})).filter(x=>x.save).sort((a,b)=>b.at-a.at),full=A.length>=MAXACC;
 aBox(aHead(A.length?'Log in':'Make an account')+(A.length?`<div class="bids">${A.map((a,i)=>`<button data-i="${i}">${capSvg(CLUBS[DREAM])}<span><b></b><br><small></small></span><b>Log in</b></button>`).join('')}</div>`:'<p>Your coins, players and leagues get saved online, so you can log back in on any device.</p>')
  +(full?'':`<form id="anew"><label for="aname">${A.length?'Or make a new account':'Pick a name'}</label><div class="row"><input id="aname" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button class="go">Make account</button></div></form>`)
  +`<p id="amsg" aria-live="polite">${full?`You have ${MAXACC} accounts, which is the most you can have.`:'The game you have now moves into a new account. No password needed: only your Claude sign-in can open your accounts.'}</p>`);
 $('card').querySelectorAll('.bids button').forEach((b,i)=>{b.querySelector('span b').textContent=clean(A[i].name)||'Player';b.querySelector('small').textContent=`${clean(A[i].team)}, ${+A[i].coins||0} coins`;b.onclick=()=>logIn(A[i])});
 if(!full)$('anew').onsubmit=async e=>{e.preventDefault();const n=clean($('aname').value),b=$('anew').querySelector('button');if(!n)return aSay('Type a name first.');if(A.some(a=>clean(a.name).toLowerCase()===n.toLowerCase()))return aSay('You already have an account with that name.');
  b.disabled=true;aSay('Making your account...');const id=newId(),rev=newId();try{await wait10(accDoc(id).set(body(n,rev)))}catch(x){b.disabled=false;return aFail(x)}
  usr={id,uid:store.id,name:n,rev,dirty:false};cloudOk=true;keepAcc();dirtied();accUi();if($('anew'))myAcct('Account made. You are logged in.')}}
function logIn(a){const o=unpack(a);if(!o)return aSay("That account's save can't be opened.");
 local('eggguest',S);usr={id:a.id,uid:store.id,name:clean(a.name)||'Player',rev:a.rev,dirty:false};clash=null;cloudOk=true;keepAcc();takeSave(o);menu()}
function myAcct(t){aBox(aHead('')+`<p><b id="astate"></b></p><p id="amsg" aria-live="polite">To play on another device, open the game there and tap Log in.</p><div class="row"><button class="go" id="aout">Log out</button><button id="adel">Delete account</button></div>`);$('abox').querySelector('h2').textContent=usr.name;accUi();if(t)aSay(t);
 $('aout').onclick=async()=>{const a=usr;$('aout').disabled=true;if(a.dirty){aSay('Saving your game online first...');for(let i=0;i<40&&busy;i++)await new Promise(r=>setTimeout(r,250));await sync()}
  if(clash)return askClash();if(usr!==a)return;if(a.dirty){if($('aout')){$('aout').disabled=false;aSay("Your latest play isn't saved online yet, so you're still logged in. Check the internet and try again.")}return}leave()};
 $('adel').onclick=()=>{aBox(aHead('Delete it?')+`<p id="amsg" aria-live="polite">This deletes the account and everything in it, on every device. You can't undo it.</p><div class="row"><button class="go" id="ano">Keep it</button><button id="ayes">Delete account</button></div>`);$('ano').onclick=()=>myAcct();
  $('ayes').onclick=async()=>{const a=usr;$('ayes').disabled=true;try{if(!await wait10(cloud())||store.id!==a.uid)throw 0;clearTimeout(syncT);for(let i=0;i<40&&busy;i++)await new Promise(r=>setTimeout(r,250));await wait10(accDoc(a.id).delete());if(usr===a)leave()}catch(e){if($('ayes'))$('ayes').disabled=false;aFail(e)}}}}
// back to the game this device had before logging in, or a fresh one
function leave(){clearTimeout(syncT);const g=local('eggguest');usr=null;clash=null;cloudOk=true;keepAcc();local('eggguest',null);takeSave(g||{club:DREAM,own:[...SQ0],dif:0});menu()}
$('acct').onclick=()=>{audio();openAcct()};addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>{if(usr)sync()});
$('editD').onclick=openTeam;$('useD').onclick=()=>{S.club=DREAM;save();drawMenu();start(DREAM,3,true)};
$('half').onclick=e=>{const b=e.target.closest('button');if(!b)return;slot=+b.dataset.i;drawTeam();$('half').children[slot].focus({preventScroll:true});if(innerWidth<=640)$('ptitle').scrollIntoView({behavior:'smooth'})};
// choosing someone who already plays swaps the two places
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=S.dream.sq,id=b.dataset.id,at=q.indexOf(id);if(!S.own.includes(id))return askBuy(STAR[id],()=>{unbox();drawTeam();$('pick').querySelector(`[data-id="${id}"]`)?.focus({preventScroll:true})});if(at>=0)q[at]=q[slot];q[slot]=id;dreamed();$('pick').querySelector(`[data-id="${id}"]`).focus({preventScroll:true})};
$('kind').onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=+b.dataset.i;drawTeam();$('kind').children[kind].focus({preventScroll:true})};
$('caps').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.dream.cap=+b.dataset.i;dreamed();$('caps').children[S.dream.cap].focus()};
$('tname').oninput=e=>{S.dream.name=e.target.value;setDream();save()};
/* ---------- marketplace ----------
   S.sold says who went where, S.bids keeps each player's offers until the next match so they can't be rolled again */
const might=c=>{const m=r=>r.reduce((x,y)=>x+y)/r.length,b=m(c.r);return b+(c.bt||[]).reduce((a,p)=>a+(p?m(p.r)-b:0),0)/7};
function setSold(){for(const c of CLUBS)delete c.bt;for(const[k,[c,i]]of Object.entries(S.sold))(CLUBS[c].bt??=[])[i]=STAR[k]}
const listed=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1],exes=c=>{const x=(CLUBS[c].bt||[]).filter(Boolean).map(p=>p.n);return x.length?` <b>Look out for ${listed(x)}, who you sold to them.</b>`:''};
// worth a little less than the food it takes to find them, so matches stay the way to earn
const worth=p=>[10+(p.ov-40)*.6,28+(p.ov-75)*1.7,48+(p.ov-82)*4,90+(p.ov-87)*7,170+(p.ov-91)*7][p.tier],PRICE=[60,100,150,350,600],price=p=>PRICE[p.tier];
const freeAt=(c,p)=>(p.gk?[0]:[6,3,1,5,2,4]).find(i=>!CLUBS[c].bt?.[i]);
// two offers from the league you are in (or would join) and one from the clubs you meet in friendlies and the cup
function offers(p){const ok=c=>c!==DREAM&&freeAt(c,p)!==undefined,mix=a=>a.filter(ok).sort(()=>R()-.5);let o=S.bids[p.id];
 if(!Array.isArray(o)||!o.length||!o.every(([c])=>CLUBS[c]&&ok(c))){const d=cl(S.divs[DREAM]||0,0,3),lg=S.lg&&!S.lg.end&&S.lg.club===DREAM?S.lg.teams.slice(1):[...Array(7)].map((_,i)=>DIVS[d][1]+i),c=new Set(mix(lg).slice(0,2));for(const x of[...mix([0,1,2,3,4,5,6,7]),...mix(CLUBS.map((_,i)=>i))])if(c.size<3)c.add(x);
  o=S.bids[p.id]=[...c].map(x=>[x,Math.round(worth(p)*(.8+R()*.35))]).sort((a,b)=>b[1]-a[1]);save()}return o}
const weakest=p=>p.gk?0:[1,2,3,4,5,6].reduce((a,b)=>STAR[S.dream.sq[b]].ov<STAR[S.dream.sq[a]].ov?b:a);
let tabM=0,kindM=0;
function drawMkt(){const mine=STARS.filter(p=>S.own.includes(p.id)),inT=p=>S.dream.sq.includes(p.id),gone=STARS.filter(p=>S.sold[p.id]),shop=STARS.filter(p=>!S.own.includes(p.id)&&!S.sold[p.id]),buyB=(p,t)=>`<button data-id="${p.id}" class="${S.coins<price(p)?'no':''}" aria-label="${t} ${p.n} for ${price(p)} coins">${price(p)} coins</button>`,role=p=>(p.gk?'Keeper':'Outfield')+(p.sty?', '+STYLES[p.sty][0].toLowerCase():'');$('mcoin').textContent=S.coins+' coins';
 $('mtab').innerHTML=['Your players ('+mine.length+')','Buy players ('+shop.length+')','Players you sold ('+gone.length+')'].map((t,i)=>`<button data-i="${i}" aria-pressed="${i===tabM}">${t}</button>`).join('');
 const card=(p,t,b)=>`<div class="t${p.tier}">${food(p.f)}<span><b>${p.n}, ${p.ov}</b><small><span class="tb">${TIER[p.tier]}</span> ${t}</small></span>${b}</div>`,free=mine.filter(p=>!inT(p));
 $('mkind').hidden=tabM!==1;$('mkind').innerHTML=[...KIND,'Keepers'].map((k,i)=>`<button data-i="${i}" aria-pressed="${i===kindM}">${k}</button>`).join('');
 $('mlist').innerHTML=tabM===1?shop.filter(p=>kindM===6?p.gk:inKind(p,kindM)).map(p=>card(p,role(p),buyB(p,'Buy'))).join('')||'<p>You already have everyone here.</p>':tabM?gone.map(p=>card(p,'Plays for the '+CLUBS[S.sold[p.id][0]].n,buyB(p,'Buy back'))).join('')||'<p>You have not sold anyone yet.</p>'
  :(free.length?'':'<p>Everyone you have is in your team, so there is nobody spare to sell. Order food to find more players.</p>')+[...free,...mine.filter(inT)].map(p=>inT(p)?card(p,'In your team. Swap them out to sell them',''):card(p,role(p),`<button data-id="${p.id}" aria-label="Sell ${p.n}">Sell</button>`)).join('')}
function openMkt(){$('menu').hidden=true;$('tools').hidden=true;$('mkt').hidden=false;drawMkt();$('mkt').scrollTop=0}
const shutM=()=>{unbox();drawMkt();$('mtab').children[tabM].focus({preventScroll:true})},deal=p=>`<div class="deal">${food(p.f)}<h2>${p.n}</h2></div>`;
function sellTo(p,c,n){const i=freeAt(c,p);if(!S.own.includes(p.id)||S.dream.sq.includes(p.id)||i===undefined)return shutM();S.own=S.own.filter(x=>x!==p.id);S.sold[p.id]=[c,i];delete S.bids[p.id];S.coins+=n;setSold();save();tone(1180,.18,.12,'sine');
 box(`${deal(p)}<p><b>Sold for ${n} coins.</b> ${p.n} is now a ${CLUBS[c].n} player. Look for their name the next time you play that team.</p><div class="row"><button class="go" id="bOk">Done</button></div>`);$('bOk').onclick=shutM}
function askSell(p){const o=offers(p);box(`${deal(p)}<p>${['One team wants','Two teams want','Three teams want'][o.length-1]} to buy them. Pick an offer.</p><div class="bids">${o.map(([c,n],i)=>`<button data-i="${i}">${capSvg(CLUBS[c])}<span>${CLUBS[c].n}</span><b>${n} coins</b></button>`).join('')}</div><div class="row"><button id="bNo">Keep ${p.n.split(' ')[0]}</button></div>`);
 $('card').querySelector('.bids').onclick=e=>{const b=e.target.closest('button');if(b)sellTo(p,...o[+b.dataset.i])};$('bNo').onclick=shutM;$('box').scrollTop=0}
// buying: from the market, or back from the club you sold them to. shut is where to go afterwards
function askBuy(p,shut=shutM){const n=price(p),c=S.sold[p.id]&&CLUBS[S.sold[p.id][0]],poor=S.coins<n;box(`${deal(p)}<p>${TIER[p.tier]}, ${p.gk?'keeper':'outfield'}, overall ${p.ov}. ${p.sty?`<b>${STYLES[p.sty][0]}:</b> ${STYLES[p.sty][1].toLowerCase()}. `:''}${c?`Plays for the ${c.n} now.`:''}</p><div class="st">${bars(p)}</div><p>${poor?`You have ${S.coins} coins, so you need <b>${n-S.coins} more</b>.`:`You have ${S.coins} coins.`}</p><div class="row"><button class="go" id="bYes" ${poor?'disabled':''}>Buy for ${n} coins</button><button id="bNo">Not now</button></div>`);$('box').scrollTop=0;
 $('bNo').onclick=shut;if(poor)$('bNo').focus();
 $('bYes').onclick=()=>{if(S.coins<n||S.own.includes(p.id))return;S.coins-=n;delete S.sold[p.id];S.own.push(p.id);setSold();save();(p.tier>2?sfx.cheer:()=>tone(1180,.18,.12,'sine'))();const q=S.dream.sq,at=weakest(p),old=STAR[q[at]];
  box(`${deal(p)}<p><b>They are yours.</b> ${old.n} (${old.ov}) plays ${PLACE[at][0].toLowerCase()} for you now.</p><div class="row"><button class="go" id="bPut">Swap in for ${old.n.split(' ')[1]}</button><button id="bOk">Not now</button></div>`);
  $('bPut').onclick=()=>{q[at]=p.id;setDream();save();shut()};$('bOk').onclick=shut}}
setSold();
$('mktD').onclick=()=>{tabM=0;openMkt()};$('mback').onclick=()=>{$('mkt').hidden=true;$('tools').hidden=false;menu()};$('mfood').onclick=()=>{$('mback').click();openCafe()};
$('mtab').onclick=e=>{const b=e.target.closest('button');if(!b)return;tabM=+b.dataset.i;drawMkt();$('mtab').children[tabM].focus()};
$('mkind').onclick=e=>{const b=e.target.closest('button');if(!b)return;kindM=+b.dataset.i;drawMkt();$('mkind').children[kindM].focus()};
$('mlist').onclick=e=>{const b=e.target.closest('button');if(b)(tabM?askBuy:askSell)(STAR[b.dataset.id])};
/* ---------- restaurant: orders are the packs ---------- */
// odds in percent for each tier, beginner first; the banquet's first dish is always a legend or an icon
const MEALS=[{n:'Snack',c:60,q:1,o:[40,32,20,7,1]},{n:'Lunch',c:150,q:3,o:[30,32,26,10,2]},{n:'Banquet',c:350,q:3,o:[0,35,38,20,7],sure:true}],REFUND=[20,30,45,100,180];
let order=null,tick=0;
const later=(f,ms)=>{const t=++tick;setTimeout(()=>t===tick&&cafeOpen&&f(),ms)};
function openCafe(){audio();paused=true;cafeOpen=true;order=null;for(const i of['menu','team','box','hud','pse','tools'])$(i).hidden=true;$('touch').classList.remove('on');note('');$('s1').textContent=$('s2').textContent='';$('cafe').hidden=false;loadC3();offer()}
function offer(){order=null;$('cafe').classList.toggle('real',!!C3&&!c3Slow&&!!R3&&!S.look);if(real3())C3.offer();const w=$('wtr').className;w.baseVal='snap';$('wtr').getBoundingClientRect();w.baseVal='in';$('serve').innerHTML=`<div class="top"><h1>What would you like?</h1><div>You have <span class="num">${S.coins}</span> coins</div></div><p>Every dish is a player. Win coins by playing matches with your own team; nothing here costs real money.</p>
 <div id="meals">${MEALS.map((m,i)=>`<button data-i="${i}" ${S.coins<m.c?'disabled':''}><span class="num">${m.n}</span><span>${m.c} coins</span><small>${m.q===1?'1 dish':m.q+' dishes'}${m.sure?', the first always a legend (85%) or an icon (15%). Others':'. Each'}: ${[4,3,2,1,0].filter(k=>m.o[k]).map(k=>m.o[k]+'% '+TIER[k].toLowerCase()).join(', ')}</small></button>`).join('')}</div>
 <div class="row"><button id="cTeam">Build your team</button><button id="cMenu">Main menu</button></div>`;
 $('meals').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)buy(MEALS[b.dataset.i])};$('cTeam').onclick=()=>{closeCafe();menu();openTeam()};$('cMenu').onclick=()=>{closeCafe();menu()}}
function closeCafe(){tick++;cafeOpen=false;order=null;$('cafe').hidden=true;$('tools').hidden=false;paused=false}
function cook(m){const got=[];for(let i=0;i<m.q;i++){let x=R()*100,k=0;while(k<4&&x>=m.o[k])x-=m.o[k++];if(m.sure&&!i)k=R()<.15?4:3;const free=STARS.filter(p=>!S.sold[p.id]&&!got.some(d=>d.p===p)),same=free.filter(p=>p.tier===k),pool=same.length?same:free,p=pool[0|R()*pool.length],isNew=!S.own.includes(p.id);
  if(isNew)S.own.push(p.id);else S.coins+=REFUND[p.tier];got.push({p,isNew})}return got}
// the whole order is paid for and saved before the first dish comes out, so closing the page loses nothing
function buy(m){if(S.coins<m.c)return;S.coins-=m.c;const d=cook(m);save();order={m,d,i:0};$('wtr').className.baseVal='go in out';if(real3())C3.out();wait('<h1 class="num">Coming right up</h1><p>Your order is off to the kitchen.</p>');later(bring,calm?50:real3()?1200:950)}
const wait=(h,b='')=>{$('serve').innerHTML=`<div id="dish" aria-live="polite">${h}</div><div class="row">${b}</div>`};
function bring(){const w=$('wtr').className,{d,i}=order,{p}=d[i],n=d.length;w.baseVal='snap';$('wtr').getBoundingClientRect();$('food').innerHTML=food(p.f).replace(/^<svg[^>]*>|<\/svg>$/g,'');
 $('rays').innerHTML=[...Array(12)].map((_,k)=>`<path d="M450 195 435 20h30Z" transform="rotate(${k*30} 450 195)" fill="${p.tier>3?['#ff8fbb','#ffd92e','#7ff0cf','#c79bff'][k%4]:['#a9b5b3','#8ff0ea','#58b9ee','#ffd92e'][p.tier]}" fill-opacity=".55"/>`).join('');
 w.baseVal='go in';wait(`<h1 class="num">Here comes ${n>1?'dish '+(i+1)+' of '+n:'your snack'}</h1><p>The waiter is on the way.</p>`);
 const real=real3(),here=()=>{w.baseVal='in';tone(1568,.7,.12,'sine');wait(`<h1 class="num">Your ${order.m.n.toLowerCase()} is served</h1><p>Tap the silver lid to see who it is.</p>`,'<button class="go" id="cLift">Lift the lid</button>');order.ready=true;$('cLift').onclick=lift;$('cLift').focus()};
 if(real){const k=toneOf(p.id,0,0,0,0),c=S.dream.cap,t=++tick;C3.bring({icon:p.tier>2?1:p.tier?0:2,goat:p.tier>3,food:p.icon===1?'cake':p.f,logo:p.icon===1?food(p.f):null,tone:TONE[k],...looksOf(p.id,k,0),cap:CLUBS[c].c,ink:CLUBS[c].k,num:S.dream.sq.indexOf(p.id)+1||(p.gk?1:7)},{placed(){tone(1180,.12,.08,'sine');hiss(2600,2,.05,.08)},ready(){t===tick&&cafeOpen&&here()}})}else later(here,calm?50:1500)}
function lift(){if(!order||!order.ready)return;order.ready=false;const{d,i}=order,{p,isNew}=d[i],last=i===d.length-1;$('wtr').className.baseVal='in open';const yay=()=>p.tier>2?sfx.cheer():!p.tier?sfx.ooh():tone(880,.5,.15,'triangle');
 if(!real3())yay();else if(!order.up){order.up=true;order.ready=false;const t=++tick;wait('<h1 class="num">And here it is</h1><p>The waiter lifts the lid.</p>');return C3.lift({off(){tone(2093,1.4,.07,'sine');yay()},show(){if(t===tick&&cafeOpen){order.ready=true;lift()}}})}else order.up=false;
 // offer a swap with the weakest teammate who can play the same role
 const q=S.dream.sq,at=weakest(p),old=STAR[q[at]],up=!q.includes(p.id)&&p.ov>old.ov;
 wait(`<h1 class="num">${p.n}, ${p.ov}</h1><p>${TIER[p.tier]}, ${p.gk?'keeper':'outfield'}${p.w?', after '+p.w:''}. ${p.sty?'<b>'+STYLES[p.sty][0]+':</b> '+STYLES[p.sty][1].toLowerCase()+'. ':''}${isNew?'New player for your team.':'You already have them, so you get '+REFUND[p.tier]+' coins back.'}</p>`,
  (up?`<button id="cPut">Swap in for ${old.n.split(' ')[1]} (${old.ov})</button>`:'')+`<button class="go" id="cNext">${last?'Finish':'Next dish'}</button>`);
 if(up)$('cPut').onclick=()=>{q[at]=p.id;setDream();save();$('cPut').disabled=true;$('cPut').textContent='In your team';$('cNext').focus()};
 $('cNext').onclick=()=>{$('cNext').disabled=true;$('wtr').className.baseVal='go in out open';if(real3())C3.away();later(()=>{if(last)offer();else{order.i++;bring()}},calm?50:real3()?430:950)};$('cNext').focus()}
$('lid').addEventListener('click',lift);$('cafe').addEventListener('click',e=>{if(real3()&&!$('serve').contains(e.target)&&order&&!order.up)lift()});$('orderD').onclick=$('tfood').onclick=openCafe;
$('tback').onclick=()=>{closeTeam();menu()};$('tplay').onclick=()=>{closeTeam();$('play').click()};
$('play').onclick=()=>{cupMatch=lgMatch=false;let o;const e=[0,1,2,3,4,5,6,7].filter(i=>i!==S.club&&CLUBS[i].bt);do o=e.length&&R()<.5?e[0|R()*e.length]:0|R()*8;while(o===S.club);begin(o)};
$('cup').onclick=()=>{audio();S.cup?showCup():newCup()};
$('lg').onclick=()=>{audio();S.lg&&!S.lg.end?showLeague():newLeague()};$('chal').onclick=showChal;
$('pse').onclick=pause;
const sndUi=()=>{$('snd').textContent=S.sound?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',S.sound)};
$('snd').onclick=()=>{S.sound=!S.sound;save();sndUi();audio();$('snd').blur()};
/* ---------- loop ---------- */
addEventListener('resize',size);if(window.ResizeObserver)new ResizeObserver(()=>{if(cv.clientWidth!==W||cv.clientHeight!==Ht)size()}).observe(cv);size();sndUi();menu();if(usr)sync();else cloud();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let last=0,acc=0,noteT=0;
function frame(t){sizeCheck();const d=Math.min(.1,(t-last)/1000);last=t;
 if(rep){if(!paused)stepRep(d)}
 else if(show&&R3&&!S.look)G.time+=d;
 else if(!paused&&!(calm&&G.demo&&G.time>3)){G.slow=Math.max(0,(G.slow||0)-d);acc+=d*(G.slow>0?.38:1);while(acc>=1/60){step(1/60);acc-=1/60}if(sayT>0&&(sayT-=d)<=0)$('s1').textContent=$('s2').textContent='';
  if(!$('note').hidden&&G.phase==='play'&&(noteT+=d)>9){note('');noteT=0}
  if(G.rep&&G.phase==='goal'&&G.pt<1.15)startRep()}
 const big=!G.demo&&(rep||G.penZ>0&&!fpOn());zoom=calm?1:zoom+((big?1.45:1)-zoom)*(1-Math.exp(-4.5*d));if(Math.abs(zoom-1)<.002)zoom=1;s=s0*zoom;
 const vis=W/s/2,lim=Math.max(0,HX+2.2-vis),off=G.demo&&W>900?-250/s:0,ct=cl(big&&!rep&&G.shooter?dirOf(G.shooter.t)*(HX-3):G.ball.x,-lim,lim)+off;cam+=(ct-cam)*(1-Math.exp(-4*d));
 cy=Ht>W?Ht*(G.demo&&W<=640?.13:.45):Ht*.565;if(rep)cy-=G.ball.y*s*KY*.5;draw();hud();requestAnimationFrame(frame)}
requestAnimationFrame(frame);load3();
window.eggbeater={STARS,openLock,DRILLS,get L3(){return L3},get lockAt(){return lockAt},cook,look(id){const k=toneOf(id,0,0,0,0);return{...looksOf(id,k,0),tone:TONE[k]}},MEALS,get G(){return G},start,step,begin,startPen,P,S,down,up,shoot,give,inp,get rep(){return rep},get R3(){return R3},auto3(v){r3Auto=v},get C3(){return C3},bring(id){order={m:MEALS[0],d:[{p:STAR[id],isNew:true}],i:0};bring()},lift};
}
