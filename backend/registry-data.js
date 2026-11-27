const shop = 'https://gauntlet.gallery';
const issued = new Set(['complete','already minted','scoredetect created']);
async function loadDirectory(sheets, spreadsheetId, sheetName) {
  const response = await sheets.spreadsheets.values.get({spreadsheetId,range:sheetName+'!A:AZ'});
  const [headers,...rows] = response.data.values;
  const col = name => headers.findIndex(h => h.trim().toLowerCase() === name);
  for (const key of ['coa_code','status','title','sku']) if(col(key)<0) throw Error('Missing registry column: '+key);
  const certs=[], bySku=new Map(), codes=new Set();
  for(const row of rows) {
    const val=name=>String(row[col(name)]||'').trim();
    const code=val('coa_code'), status=val('status').replace(/[\[\]]/g,'').toLowerCase();
    const legacyPdf=/^\d{4}-\d{2}-\d{2}/.test(status) && val('cert_url') && val('pdf_url');
    if ((!issued.has(status) && !legacyPdf) || !code || !val('title')) continue;
    if (/^(test|demo|sample)/i.test(code) || code==='0' || val('title').toLowerCase()==='title') continue;
    if(codes.has(code.toUpperCase())) throw Error('Duplicate issued certificate code: '+code);
    codes.add(code.toUpperCase());
    certs.push({code,title:val('title'),artist:val('signer')});
    const sku=val('sku');
    if(sku) bySku.set(sku,[...(bySku.get(sku)||[]),code]);
  }
  const products=[], seen=new Set();
  for(let page=1;;page++){
    const res=await fetch(shop+'/products.json?limit=250&page='+page,{signal:AbortSignal.timeout(30000)});
    if(!res.ok)throw Error('Gallery catalog '+res.status);
    const batch=(await res.json()).products;
    for(const p of batch){
      if(seen.has(p.id))throw Error('Catalog pagination repeated a product');
      seen.add(p.id);
      products.push({title:p.title,handle:p.handle,certificates:[],skus:[...new Set(p.variants.map(v=>v.sku?.trim()).filter(Boolean))]});
    }
    if(batch.length<250)break;
  }
  const counts=new Map();
  for(const p of products)for(const sku of p.skus)counts.set(sku,(counts.get(sku)||0)+1);
  for(const p of products){
    p.certificates=[...new Set(p.skus.filter(s=>counts.get(s)===1).flatMap(s=>bySku.get(s)||[]))];delete p.skus;
  }
  return {certificates:certs,products,updated:new Date().toISOString()};
}
module.exports={loadDirectory};
