// Single-page A4 report, built locally. Only the selected campaign's figures are exported.
window.downloadAdReport=async({title,range,rows,sample,id,welcome=false})=>{
 const logo=await new Promise(resolve=>{
  const img=new Image();img.crossOrigin='anonymous';
  const timeout=setTimeout(()=>resolve(null),3500);
  img.onerror=()=>resolve(null);
  img.onload=()=>{
   clearTimeout(timeout);
   try{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=240;
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,240,240);
    ctx.drawImage(img,0,0,240,240);
    resolve(atob(canvas.toDataURL('image/jpeg',0.94).split(',')[1]));
   }catch{resolve(null)}
  };
  img.src='https://i.imgur.com/mmWzHK4.png';
 });
 const ink='0.04 0.13 0.24',blue='0.06 0.32 0.58',light='0.93 0.96 1',white='1 1 1',gold='1 0.79 0.47';
 let stream='';
 function rect(x,y,w,h,c){stream+=c+' rg '+[x,842-y-h,w,h].join(' ')+' re f\n'}
 function text(x,y,size,value,color=ink,bold=false){
  const hex=Array.from(String(value).normalize('NFC'),c=>{
   const n=c.codePointAt(0);return (n>=32&&n<=255?n:63).toString(16).padStart(2,'0');
  }).join('');
  stream+='BT /'+(bold?'B':'R')+' '+size+' Tf '+color+' rg '+x+' '+(842-y)+' Td <'+hex+'> Tj ET\n';
 }
 const fmt=s=>s.split('-').reverse().join('/');
 const sums=[1,2,3,4].map(i=>rows.reduce((n,r)=>n+r[i],0));
 rect(0,0,595,104,ink);rect(0,104,595,4,gold);
 if(logo)stream+='q 64 0 0 64 38 758 cm /Logo Do Q\n';
 text(logo?118:38,43,13,welcome?'VISITA LOJA   /   ANUNCIO FLOTANTE':'VISITA LOJA   /   PUBLICIDAD EN PORTADA',gold,true);
 text(logo?118:38,76,23,sample?'EJEMPLO · DATOS FICTICIOS':'Informe de rendimiento',white,true);
 const heading=String(title).slice(0,90);
 const lines=heading.match(/.{1,30}(?:\s+|$)|.{1,30}/g)||[];
 lines.slice(0,3).forEach((line,i)=>text(38,140+i*20,16,line,ink,true));
 text(38,206,12,fmt(range.from)+'  -  '+fmt(range.to)+'    /    Hora de Loja',blue);
 ['Vistas','Clics totales','Sesiones con clic','Clics a WhatsApp'].forEach((label,i)=>{
  const x=38+(i%2)*264,y=225+Math.floor(i/2)*79;
  rect(x,y,254,70,light);text(x+14,y+21,11,label,blue,true);text(x+14,y+53,24,sums[i],ink,true);
 });
 text(38,414,16,'Vistas por periodo',ink,true);
 const days=(Date.parse(range.to)-Date.parse(range.from))/86400000+1;
 const step=Math.ceil(days/8),buckets=[];
 for(let d=0;d<days;d+=step){
  const iso=i=>new Date(Date.parse(range.from)+i*86400000).toISOString().slice(0,10);
  const start=iso(d),end=iso(Math.min(d+step-1,days-1));
  buckets.push([fmt(start).slice(0,5)+' - '+fmt(end).slice(0,5),rows.filter(r=>r[0]>=start&&r[0]<=end).reduce((n,r)=>n+r[1],0)]);
 }
 const max=Math.max(1,...buckets.map(r=>r[1]));
 buckets.forEach(([label,n],i)=>{
  const y=443+i*26;text(38,y,11,label);rect(134,y-10,340,10,light);rect(134,y-10,340*n/max,10,blue);text(486,y,11,n,ink,true);
 });
 rect(38,660,518,1,blue);text(38,687,13,'Cómo leer el informe',ink,true);
 ['Una vista requiere al menos la mitad del anuncio visible durante un segundo.',
 'Se cuenta una vista por campaña y carga. Las sesiones con clic se suman por día.',
 'Los clics de WhatsApp se incluyen en los clics totales. No confirman mensajes ni ventas.',
 'Las cifras son orientativas. Las visitas con seguimiento desactivado pueden quedar fuera.'].forEach((s,i)=>text(38,710+i*17,10,s));
 text(38,810,11,'www.visitaloja.com',blue,true);text(344,810,11,'contacto@visitaloja.com',blue);
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> '+(logo?'/XObject << /Logo 7 0 R >>':'')+' >> /Contents 6 0 R >>',
  ...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>'),
  '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
 if(logo)objects.push('<< /Type /XObject /Subtype /Image /Width 240 /Height 240 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+logo.length+' >>\nstream\n'+logo+'\nendstream');
 let pdf='%PDF-1.4\n',xref='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
 objects.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 pdf+=xref+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF';
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'}));
 a.download='VisitaLoja-'+id+'-'+range.from+'-'+range.to+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
};
