const tools=[["","Herramientas para pagos y datos","Payment and data tools","Soy Danilo Antunez, CTO de ROKI en Honduras. Acá podés conciliar depósitos en lempiras, detectar cobros duplicados y probar consultas SQL con datos ficticios.","I’m Danilo Antunez, CTO of ROKI in Honduras. Reconcile deposits in lempiras, spot duplicate charges and test SQL queries with fictional data."],["payment-calculator","Comisiones de tarjeta","Card processing fees","Calculá cuánto queda de una venta después de la comisión porcentual y el cargo fijo.","See how much remains after a percentage fee and a fixed charge."],["settlement","Liquidación de ventas","Sales settlement","Conciliá ventas, devoluciones y comisiones con el depósito que recibiste.","Reconcile sales, refunds and fees against the deposit you received."],["csv-check","Revisión de CSV","CSV check","Detectá columnas faltantes, encabezados repetidos y comillas sin cerrar en un CSV separado por comas.","Spot missing columns, duplicate headers and unclosed quotes in comma-separated data."],["sql-tools","Consultas SQL","SQL queries","Armá una consulta de ejemplo para MySQL con columnas elegidas por vos.","Build a sample MySQL query with the columns you select."],["json-validator","Validador de JSON","JSON validator","Comprobá la sintaxis de un documento JSON sin cambiar sus números ni sus claves.","Check JSON syntax without changing numbers or keys."],["chargeback-simulator","Escenarios de contracargos","Chargeback scenarios","Compará el saldo de un lote si recuperás el importe en disputa o si lo perdés.","Compare batch balances with and without recovery of a disputed payment."]];
const $=s=>document.querySelector(s),i=Number(document.body.dataset.tool),app=$('#app');
let en=location.search==='?en';
const t=(a,b)=>en?b:a;
function csv(s){
 let rows=[],row=[],field='',quoted=false,after=false;
 const bad=()=>{throw Error(t('Comillas incorrectas en registro ','Invalid quotes in record ')+(rows.length+1))};
 s=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 for(let k=0;k<s.length;k++){
  const c=s[k];
  if(quoted){
   if(c!=='"')field+=c;
   else if(s[k+1]==='"'){field+='"';k++}
   else{quoted=false;after=true}
  }else if(c===','||c==='\n'){
   row.push(field);field='';after=false;
   if(c==='\n'){rows.push(row);row=[]}
  }else if(after)bad();
  else if(c==='"'){if(field)bad();quoted=true}
  else field+=c;
 }
 if(quoted)bad();
 if(!s.endsWith('\n'))rows.push([...row,field]);
 const head=rows.shift()?.map(x=>x.trim())||[];
 if(!head.length||head.includes('')||new Set(head).size!==head.length)throw Error(t('Revisá los encabezados vacíos o repetidos.','Check for empty or duplicate headers.'));
 const errors=rows.flatMap((r,j)=>r.length===head.length?[]:[j+2]);
 return t('Filas de datos: ','Data rows: ')+rows.length+t(' · Columnas: ',' · Columns: ')+head.length+'\n'+(errors.length?t('Ancho incorrecto en registros: ','Wrong field count in records: ')+errors.slice(0,20).join(', '):t('Estructura uniforme.','Consistent structure.'));
}
function render(){
 document.documentElement.lang=en?'en':'es';
 const suffix=en?'?en':'';
 $('#lang').textContent=t('English','Español');
 $('header a').href=(i?'../':'./')+suffix;
 $('h1').textContent=tools[i][en?2:1];$('#intro').textContent=tools[i][en?4:3];
 if(!i){
 app.className='grid';
 app.innerHTML=tools.slice(1).map(([slug,a,b,c,d],j)=>'<a class="card" href="'+slug+'/'+suffix+'"><span>↗</span><small>0'+(j+1)+'</small><h2>'+t(a,b)+'</h2><p>'+t(c,d)+'</p></a>').join('');
 return;
 }
 const fields=[[],[['Venta','Sale',1000],['Comisión %','Fee %',3.5],['Cargo fijo','Fixed fee',2]], [['Ventas','Sales',2500],['Devoluciones','Refunds',100],['Comisiones','Fees',80],['Depósito recibido','Actual deposit',2310]],[],[],[],[['Saldo original','Original balance',2000],['Importe en disputa','Disputed amount',350],['Cargo no reembolsable','Non-refundable fee',20]]][i];
 const sample=i===3?'id,name\n1,"Antunez, Danilo"\n2,Ana':i===5?'{"id":"0012","amount":250}':'';
 const cols=['id','amount','status','created_at'];
 const info=['',t('Comisión redondeada al centavo. No incluye impuestos.','Fee rounded to cents. Excludes taxes.'),t('Diferencia = depósito recibido menos depósito esperado.','Difference = actual deposit minus expected deposit.'),t('El primer registro contiene los encabezados.','The first record contains the headers.'),t('Tabla de ejemplo con id único. Solo genera texto.','Sample table with a unique id. Generates text only.'),t('Solo comprueba sintaxis. No valida esquemas ni claves duplicadas.','Syntax only. Does not check schemas or duplicate keys.'),t('Se supone que el cargo se mantiene en ambos escenarios.','The fee is retained in both scenarios.')][i];
 app.innerHTML='<form><div class="fields">'+fields.map(([a,b,v],k)=>'<label>'+t(a,b)+'<input required type="number" step="0.01" min="'+(i===2&&k===3?'-999999999':'0')+'" max="'+(i===1&&k===1?100:999999999)+'" value="'+v+'"></label>').join('')+(i===4?cols.map(c=>'<label><input type="checkbox" checked value="'+c+'"> '+c+'</label>').join(''):'')+'</div>'+(sample?'<label>'+t('Datos de ejemplo','Sample data')+'<textarea required rows="7" spellcheck="false">'+sample+'</textarea></label>':'')+'<p>'+info+'</p><button>'+t(i===4?'Generar SQL':sample?'Validar':'Calcular',i===4?'Generate SQL':sample?'Validate':'Calculate')+'</button><pre aria-live="polite"></pre><p>'+t('Todo se procesa en tu navegador. Usá datos ficticios. Importes de ejemplo en lempiras.','Processed in your browser. Use fictional data. Sample amounts are in Honduran lempiras.')+'</p></form><a class="back" href="../'+suffix+'">← '+t('Todas las herramientas','All tools')+'</a>';
 const form=$('form'),out=$('pre');
 function calculate(e){
 e?.preventDefault();
 try{
 const [a,b,c,d]=Array.from(form.querySelectorAll('input[type=number]'),x=>Math.round(x.valueAsNumber*100));
 const money=x=>'L '+(x/100).toFixed(2);
 if(i===1){
 const fee=Number((BigInt(a)*BigInt(b)+5000n)/10000n)+c;
 out.textContent=t('Comisión total: ','Total fees: ')+money(fee)+t('\nNeto: ','\nNet: ')+money(a-fee);
 }else if(i===2)out.textContent=t('Esperado: ','Expected: ')+money(a-b-c)+t('\nDiferencia: ','\nDifference: ')+money(d-a+b+c);
 else if(i===3)out.textContent=csv($('textarea').value);
 else if(i===4){
 const names=Array.from(form.querySelectorAll(':checked'),x=>x.value);
 out.textContent=names.length?'SELECT '+names.join(', ')+'\nFROM payments\nORDER BY created_at DESC, id DESC\nLIMIT 20;':t('Elegí una columna.','Choose a column.');
 }else if(i===5){JSON.parse($('textarea').value);out.textContent=t('JSON válido.','Valid JSON.')}
 else out.textContent=t('Con recuperación: ','Recovered: ')+money(a-c)+t('\nSin recuperación: ','\nNot recovered: ')+money(a-b-c);
 }catch(err){out.textContent=i===5?t('JSON inválido. Revisá comillas, comas y llaves.','Invalid JSON. Check quotes, commas and braces.'):err.message}
 }
 form.oninput=()=>out.textContent=t('Volvé a ejecutar para actualizar.','Run again to update.');
 form.onsubmit=calculate;calculate();
}
$('#lang').onclick=()=>{
 const values=Array.from(app.querySelectorAll('input,textarea'),x=>[x.value,x.checked]);
 en=!en;history.replaceState(null,'',location.pathname+(en?'?en':''));render();
 if(i){app.querySelectorAll('input,textarea').forEach((x,k)=>{x.value=values[k][0];if(x.type==='checkbox')x.checked=values[k][1]});$('pre').textContent='';$('form').requestSubmit()}
};
render();
