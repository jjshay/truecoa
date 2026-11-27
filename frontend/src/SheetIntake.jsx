import React, { useState } from 'react'

const columns={signer:'signer',artist:'signer',title:'title',date:'date',year:'date',medium:'medium',dimensions:'dimensions',size:'dimensions',edition:'edition',condition:'condition',description:'description',provenance:'provenance',providence:'provenance',provience:'provenance',sku:'sku',image_url:'imageUrl'}

// Google Sheets copies a selection as TSV, quoting cells containing tabs or newlines.
function parseSelection(text){
  const rows=[];let row=[],cell='',quoted=false
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(c==='"' && (quoted || cell==='')){
      if(quoted && text[i+1]==='"'){cell+='"';i++}else quoted=!quoted
    }else if(!quoted && (c==='\t'||c==='\n')){
      row.push(cell.trim());cell=''
      if(c==='\n'){rows.push(row);row=[]}
    }else cell+=c
  }
  if(quoted)throw Error('A quoted cell is incomplete.')
  row.push(cell.trim());rows.push(row)
  const headers=(rows.shift()||[]).map(h=>columns[h.toLowerCase()])
  if(!headers.includes('title'))throw Error('Include the Title column and header row.')
  return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(headers.flatMap((key,i)=>key?[[key,r[i]||'']]:[])))
}

export default function SheetIntake({onLoad}){
  const [rows,setRows]=useState([]),[error,setError]=useState(''),[selected,setSelected]=useState(0)
  return <details><summary>Fill from Google Sheets</summary>
    <label>Paste the header row and the records you want to use
      <textarea onChange={e=>{setSelected(0);try{setRows(parseSelection(e.target.value));setError('')}catch(err){setRows([]);setError(err.message)}}}/></label>
    {error && <p role="status">{error}</p>}
    {rows.length>0 && <><label>Record<select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{rows.map((r,i)=><option key={i} value={i}>{r.title} {r.sku}</option>)}</select></label>
    <button type="button" onClick={()=>onLoad(rows[selected])}>Load into certificate form</button></>}
  </details>
}
