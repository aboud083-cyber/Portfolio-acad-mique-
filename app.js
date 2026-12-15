const $=s=>document.querySelector(s)
const types=[
 ['Télévision (TNT)','Image figée, pixellisation ou perte de chaînes.','Chaînes ou multiplex concernés','Antenne individuelle, collective ou intérieure','#00569c','#ddf4fb','M5 10h38v25H5zM17 41h14M24 35v6M15 3l9 7 9-7M10 15h28v15H10z'],
 ['Radio FM / DAB+','Grésillements, coupures ou mauvaise réception.','Station et fréquence FM ou canal DAB+','Récepteur fixe, portable ou autoradio','#00569c','#ddf4fb','M4 16h40v25H4zM8 16L35 4M9 22h30M12 28h10m-10 5h10M39 32a5 5 0 1 1-10 0 5 5 0 1 1 10 0'],
 ['Autres équipements','Réseaux professionnels, GPS ou liaisons radio.','Bande de fréquences ou service utilisé','Marque, modèle et type de liaison','#00569c','#ddf4fb','M14 44l10-27 10 27M18 35h12M15 43l13-13M33 43L20 30M27 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 8q-7 7 0 14M32 8q7 7 0 14M10 3q-11 12 0 24M38 3q11 12 0 24']
]
const zones=['Île-de-France','Nord','Ouest','Est','Sud-Ouest','Centre-Est','Sud-Est','Corse','Outre-mer']
const points=[[47,29],[51,11],[23,33],[72,28],[34,68],[62,56],[66,78],[92,89]]
const zone=$('#zone'),dialog=$('dialog'),form=$('form')
const key='annuaire-v1'
let emails=[]
try{emails=JSON.parse(localStorage.getItem(key))||[]}catch{}
zone.innerHTML='<option value="">Choisir une zone</option>'+zones.map((z,i)=>`<option value="${i}">${z}</option>`).join('')
points.forEach(([x,y],i)=>{
 const b=document.createElement('button')
 b.textContent=zones[i]
 b.style.cssText=`left:${x}%;top:${y}%`
 b.onclick=()=>{zone.value=i;refresh()}
 $('.map').append(b)
})
function refresh(){
 document.querySelectorAll('.map button').forEach((b,i)=>b.classList.toggle('active',zone.value===String(i)))
 $('#contact').textContent=zone.value===''?'':emails[zone.value]||'Aucune adresse enregistrée pour cette zone.'
}
zone.onchange=refresh
function show(html,submit){
 form.innerHTML=html
 form.onsubmit=e=>{e.preventDefault();submit(new FormData(form))}
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
$('#edit').onclick=()=>{
 show('<h2>Annuaire régional</h2><p>Renseignez uniquement des adresses vérifiées. Elles restent dans ce navigateur et sont accessibles à ses utilisateurs. Effacez un champ pour retirer son adresse.</p>'+zones.map((z,i)=>`<label>${z}<input name="${i}" type="email" placeholder="Adresse du service"></label>`).join('')+'<button class="btn">Enregistrer</button><p role="alert"></p>',data=>{
 const values=zones.map((z,i)=>data.get(String(i)).trim())
 try{localStorage.setItem(key,JSON.stringify(values))}catch{form.querySelector('[role=alert]').textContent='Stockage local indisponible.';return}
 emails=values;refresh();dialog.close()
 })
 form.querySelectorAll('input').forEach((el,i)=>el.value=emails[i]||'')
}
types.forEach(([title,desc,signal,device,color,bg,path])=>{
 const b=document.createElement('button')
 b.style.cssText=`--c:${color};--bg:${bg}`
 b.innerHTML=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>→</span><strong>${title}</strong><p>${desc}</p>`
 b.onclick=()=>request()
 $('.cards').append(b)
 function request(previous){
 const input=(name,type='text')=>`<label>${name}<input required maxlength="120" type="${type}" name="${name}"></label>`
 show(`<h2>${title}</h2><p>Demande d’intervention · Tous les champs sont requis. Indiquez « inconnu » si nécessaire.</p>
 <label>Zone du service<select required name="zone">${zone.innerHTML}</select></label>
 ${input('Nom et prénom')}${input('E-mail','email')}${input('Adresse du brouillage, code postal et commune')}
 ${input(signal)}${input(device)}${input('Début et horaires des perturbations')}
 <label>Symptômes et vérifications effectuées<textarea required maxlength="600" name="Observations"></textarea></label>
 <button class="btn">Relire ma demande →</button>`,data=>{
 zone.value=data.get('zone');refresh()
 const recipient=emails[zone.value]
 const subject='Demande d’intervention – '+title
 const body=[subject,'Zone : '+zones[zone.value],...Array.from(data).slice(1).map(([k,v])=>k+' : '+v)].join('\n')
 show(`<h2>Vérifier ma demande</h2><p id="dest"></p><pre></pre><p>Aucun envoi automatique. Vérifiez le destinataire et la procédure officielle avant tout envoi.</p><button class="outline" type="button" id="back">Modifier</button> <a class="outline" download="demande.txt">Télécharger</a> <a class="btn" id="mail">Ouvrir ma messagerie</a>`)
 $('pre').textContent=body
 $('#dest').textContent=recipient?'Destinataire : '+recipient:'Adresse absente. Ajoutez le destinataire dans votre messagerie.'
 $('#back').onclick=()=>request(data)
 $('[download]').href='data:text/plain;charset=utf-8,'+encodeURIComponent(body)
 $('#mail').href='mailto:'+(recipient?encodeURIComponent(recipient).replace('%40','@'):'')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 })
 form.elements.zone.value=zone.value
 if(previous)for(const [k,v] of previous)form.elements.namedItem(k).value=v
 }
})
