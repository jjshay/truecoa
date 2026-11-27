(async()=>{
 const $=id=>document.getElementById(id);
 const code=new URLSearchParams(location.search).get('code');
 const api='https://coa.up.railway.app';
 const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 const link=(label,url)=>Object.assign(el('a',label),{href:url});
 try{
  let response=await fetch('../registry-data.json');
  let data;
  try{if(!response.ok)throw Error();data=await response.json();}catch{response=await fetch('./snapshot.json');if(!response.ok)throw Error();data=await response.json();}
  if(code){
   const record=data.certificates.find(r=>r.code===code);
   if(!record)throw Error('Certificate unavailable');
   const main=document.querySelector('main'),image=$('certificate'),btn=el('button','Print / Save PDF');
   btn.disabled=true;btn.onclick=()=>window.print();image.onload=()=>{btn.disabled=false};image.onerror=()=>main.append(el('p','Certificate artwork could not be loaded.'));
   main.replaceChildren(el('h2',record.title),el('p',record.artist+' · '+code),btn,link('Back to registry','./'));image.hidden=false;image.src=api+'/api/coa-image/'+encodeURIComponent(code)+'.svg';return;
  }
  function render(){
   const group=$('group').value,term=$('query').value.trim().toLowerCase(),rows=data[group].filter(r=>[r.title,r.artist,r.code,...(r.certificates||[])].join(' ').toLowerCase().includes(term));
   $('count').textContent=rows.length+' results · Updated '+new Date(data.updated).toLocaleDateString();
   $('records').replaceChildren(...rows.map(r=>{
    const li=document.createElement('li');
    if(group==='certificates')li.append(link(r.title,'?code='+encodeURIComponent(r.code)),' · '+r.artist+' · '+r.code);
    else{li.append(link(r.title,'https://gauntlet.gallery/products/'+encodeURIComponent(r.handle)));if(!r.certificates.length)li.append(' · No certificate linked');for(const code of r.certificates)li.append(' · ',link(code,'?code='+encodeURIComponent(code)));}
    return li;
   }));
  }
  $('group').onchange=render;$('query').oninput=render;render();
 }catch{$('count').textContent='Registry unavailable. Please try again later.'}
})();
