import { linearSearch, binarySearchRecursive, searchStrategies } from './algorithms.js';

const demoBooks = [
  {Title:'A Tale of Two Cities',Authors:'Charles Dickens',Category:'Fiction'},
  {Title:'Animal Farm',Authors:'George Orwell',Category:'Political fiction'},
  {Title:'Brave New World',Authors:'Aldous Huxley',Category:'Dystopian'},
  {Title:'Crime and Punishment',Authors:'Fyodor Dostoevsky',Category:'Classic'},
  {Title:'Don Quixote',Authors:'Miguel de Cervantes',Category:'Classic'},
  {Title:'Frankenstein',Authors:'Mary Shelley',Category:'Gothic'},
  {Title:'Great Expectations',Authors:'Charles Dickens',Category:'Classic'},
  {Title:'Jane Eyre',Authors:'Charlotte Bronte',Category:'Romance'},
  {Title:'Little Women',Authors:'Louisa May Alcott',Category:'Classic'},
  {Title:'Moby Dick',Authors:'Herman Melville',Category:'Adventure'},
  {Title:'Pride and Prejudice',Authors:'Jane Austen',Category:'Romance'},
  {Title:'The Adventures of Sherlock Holmes',Authors:'Arthur Conan Doyle',Category:'Mystery'},
  {Title:'The Great Gatsby',Authors:'F. Scott Fitzgerald',Category:'Classic'},
  {Title:'The Hobbit',Authors:'J. R. R. Tolkien',Category:'Fantasy'},
  {Title:'The Iliad',Authors:'Homer',Category:'Epic'},
  {Title:'The Picture of Dorian Gray',Authors:'Oscar Wilde',Category:'Gothic'},
  {Title:'The Secret Garden',Authors:'Frances Hodgson Burnett',Category:'Children'},
  {Title:'The Time Machine',Authors:'H. G. Wells',Category:'Science fiction'},
  {Title:'The Trial',Authors:'Franz Kafka',Category:'Classic'},
  {Title:'Wuthering Heights',Authors:'Emily Bronte',Category:'Romance'}
];
let books = [...demoBooks];
const $ = id => document.getElementById(id);

function renderBooks(){
  $('recordCount').textContent = books.length.toLocaleString('id-ID');
  $('bookRows').innerHTML = books.slice(0,100).map(b => `<tr><td>${escapeHtml(b.Title)}</td><td>${escapeHtml(b.Authors||'-')}</td><td>${escapeHtml(b.Category||'-')}</td></tr>`).join('');
  if(books.length>100) $('bookRows').insertAdjacentHTML('beforeend',`<tr><td colspan="3">… ${books.length-100} data lainnya tidak ditampilkan.</td></tr>`);
}
function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('searchBtn').addEventListener('click',()=>{
  const target=$('searchInput').value.trim();
  if(!target){$('result').className='result empty';$('result').textContent='Masukkan judul buku terlebih dahulu.';return;}
  const mode=$('algorithm').value;
  const strategy=searchStrategies[mode];
  // Pengurutan Binary Search dilakukan sebelum timer pencarian, sesuai prasyarat algoritma.
  const data=mode==='binary'?[...books].sort((a,b)=>String(a.Title).toLocaleLowerCase().localeCompare(String(b.Title).toLocaleLowerCase())):books;
  const start=performance.now();
  const found=mode==='binary'?binarySearchRecursive(data,target):linearSearch(data,target);
  const elapsed=performance.now()-start;
  const book=found.index>=0?data[found.index]:null;
  $('result').className=`result ${book?'':'not-found'}`;
  $('result').innerHTML=book?`<strong>Judul ditemukan:</strong> ${escapeHtml(book.Title)}<br><strong>Penulis:</strong> ${escapeHtml(book.Authors||'-')} · <strong>Kategori:</strong> ${escapeHtml(book.Category||'-')}<br><strong>Algoritma:</strong> ${strategy.name} · <strong>Perbandingan:</strong> ${found.comparisons} · <strong>Waktu:</strong> ${elapsed.toFixed(5)} ms`:`Judul tidak ditemukan. Perbandingan: ${found.comparisons} · Waktu: ${elapsed.toFixed(5)} ms`;
});
$('searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('searchBtn').click();});

function parseCSV(text){
  const rows=[];let row=[],field='',quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'&&quoted&&n==='"'){field+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===','&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(field);if(row.some(v=>v.trim()))rows.push(row);row=[];field='';}else field+=c;}
  row.push(field);if(row.some(v=>v.trim()))rows.push(row);
  if(!rows.length)return[];const headers=rows.shift().map(h=>h.trim().replace(/^\uFEFF/,''));
  return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,(values[i]||'').trim()])));
}
$('csvInput').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const parsed=parseCSV(await file.text());const titleKey=Object.keys(parsed[0]||{}).find(k=>k.toLowerCase()==='title');if(!titleKey)throw new Error('Kolom Title tidak ditemukan.');
    books=parsed.filter(r=>r[titleKey]).map(r=>({Title:r[titleKey],Authors:r.Authors||r.Author||'',Category:r.Category||'',Publisher:r.Publisher||''}));
    $('datasetStatus').textContent=`Dataset berhasil dimuat: ${file.name} · ${books.length.toLocaleString('id-ID')} baris.`;renderBooks();$('benchmarkStatus').textContent='Dataset asli telah dimuat. Jalankan benchmark untuk mengukur data ini.';
  }catch(err){$('datasetStatus').textContent=`Gagal membaca CSV: ${err.message}`;}
});

function benchmarkOne(fn,data,target,repeats){let result;const start=performance.now();for(let i=0;i<repeats;i++)result=fn(data,target);return {ms:(performance.now()-start)/repeats,result};}
function drawChart(rows){
  const canvas=$('benchmarkChart'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  const pad={l:65,r:25,t:20,b:45},plotW=w-pad.l-pad.r,plotH=h-pad.t-pad.b;const max=Math.max(0.01,...rows.flatMap(r=>[r.linear,r.binary]))*1.15;
  ctx.strokeStyle='#e7ebe4';ctx.fillStyle='#7b857b';ctx.font='12px sans-serif';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const y=pad.t+plotH*i/4;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText((max*(1-i/4)).toFixed(3),8,y+4);}
  rows.forEach((r,i)=>{const x=pad.l+(rows.length===1?plotW/2:i*plotW/(rows.length-1));ctx.fillText(String(r.n),x-12,h-15);});
  const series=[['linear','#315c45'],['binary','#8069a5']];series.forEach(([key,color])=>{ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();rows.forEach((r,i)=>{const x=pad.l+(rows.length===1?plotW/2:i*plotW/(rows.length-1)),y=pad.t+plotH-(r[key]/max)*plotH;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();rows.forEach((r,i)=>{const x=pad.l+(rows.length===1?plotW/2:i*plotW/(rows.length-1)),y=pad.t+plotH-(r[key]/max)*plotH;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();});});
  ctx.fillStyle='#315c45';ctx.fillRect(w-260,12,10,10);ctx.fillStyle='#20251f';ctx.fillText('Linear Search',w-244,21);ctx.fillStyle='#8069a5';ctx.fillRect(w-140,12,10,10);ctx.fillStyle='#20251f';ctx.fillText('Binary Search',w-124,21);
}
$('benchmarkBtn').addEventListener('click',()=>{
  const sizes=[100,200,400,600,800,1000];const rows=[];
  for(const n of sizes){
    let sample;
    if(books.length >= n) sample=books.slice(0,n).map(b=>({Title:String(b.Title)}));
    else sample=Array.from({length:n},(_,i)=>({Title:`${books[i % books.length].Title} [salinan ${Math.floor(i/books.length)+1}]`}));
    const ordered=[...sample].sort((a,b)=>a.Title.toLocaleLowerCase().localeCompare(b.Title.toLocaleLowerCase()));
    const target=sample[Math.floor(n*.83)].Title;const repeats=Math.max(30,Math.floor(30000/n));
    // Sorting for Binary Search is prepared outside the timed search operation.
    const linear=benchmarkOne(linearSearch,sample,target,repeats);
    const binary=benchmarkOne((d,t)=>binarySearchRecursive(d,t),ordered,target,repeats);
    rows.push({n,linear:linear.ms,binary:binary.ms});
  }
  $('benchmarkRows').innerHTML=rows.map(r=>`<tr><td>${r.n}</td><td>${r.linear.toFixed(6)}</td><td>${r.binary.toFixed(6)}</td></tr>`).join('');drawChart(rows);
  $('benchmarkStatus').textContent=`Hasil benchmark memakai ${books.length.toLocaleString('id-ID')} baris aktif${books.length<1000?' (data diperbanyak secara bootstrap untuk mencapai n)':''}. Catat browser dan perangkat saat melaporkan hasil.`;
});
renderBooks();
