const $=s=>document.querySelector(s)
const types=[
  [
    "Fréquence libre",
    "Wi-Fi, RFID ou autre équipement de faible puissance et de faible portée sous autorisation générale.",
    "Bande de fréquences et canal",
    "Type, marque et modèle de l’appareil",
    "bande-libre",
    "M4 17Q24 0 44 17M10 24Q24 11 38 24M16 31Q24 23 32 31M23 38a1 1 0 1 0 2 0a1 1 0 1 0-2 0"
  ],
  [
    "GPS / GNSS",
    "GPS, Galileo ou GLONASS. Ce signalement concerne les victimes qui ne sont pas affectataires des fréquences GNSS.",
    "Système et symptômes de positionnement",
    "Modèle du récepteur et conditions de déplacement",
    "gnss",
    "M24 4v9m0 22v9M4 24h9m22 0h9M40 24a16 16 0 1 1-32 0 16 16 0 1 1 32 0M28 24a4 4 0 1 1-8 0 4 4 0 1 1 8 0"
  ],
  [
    "Station ou réseau professionnel",
    "Affectataire, réseau mobile professionnel (PMR), radioamateur ou professionnel de la TNT par satellite dans le cas décrit ci-dessous.",
    "Fréquence de réception et largeur de bande",
    "Indicatif, station ou réseau concerné",
    "station-pmr",
    "M14 44l10-27 10 27M18 35h12M15 43l13-13M33 43L20 30M27 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 8q-7 7 0 14M32 8q7 7 0 14M10 3q-11 12 0 24M38 3q11 12 0 24"
  ]
]
const offices=[
 ['Paris · Le Portel','brouillage-boulogne','03 21 99 71 54'],
 ['Paris · Villejuif','brouillage-villejuif','01 49 58 31 00'],
 ['Centre de contrôle international · Prunay-en-Yvelines','brouillage-cci','01 34 94 17 00'],
 ['Atlantique · Donges','brouillage-donges','02 40 45 36 36'],
 ['Est · Villers-lès-Nancy','brouillage-nancy','03 83 44 70 00'],
 ['Est · Saint-André-de-Corcy','brouillage-lyon','04 72 26 80 00'],
 ['Méditerranée · Aix-en-Provence','brouillage-aix','04 42 12 10 10'],
 ['Sud-Ouest · Tournefeuille','brouillage-toulouse','05 61 15 94 30'],
 ['Polynésie française · Papeete','polynesie','(+689) 40 46 89 43'],
 ['La Réunion et Mayotte · Saint-Paul','secretariat_reunion','(+262) 35 03 94'],
 ['Antilles-Guyane · Fort-de-France','secretariat_antilles','(+596) 60 86 86'],
 ['Nouvelle-Calédonie, Wallis-et-Futuna · Nouméa','nouvelle-caledonie','(+687) 25 62 60']
]
const zones=offices.map(o=>o[0])
const zone=$('#zone'),dept=$('#dept'),dialog=$('dialog'),form=$('form')
const key='annuaire-anfr-v3'
let emails=offices.map(o=>o[1]+'@anfr.fr')
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(saved)&&saved.length===emails.length&&saved.every(e=>typeof e==='string'))emails=saved
}catch{}
zone.add(new Option('Choisir un service',''))
zones.forEach((name,i)=>zone.add(new Option(name,i)))
for(const code of Object.keys(departments).sort()){
 dept.add(new Option(code+' · '+departments[code][0],code))
}
function refresh(){
 if(dept.value&&String(departments[dept.value][1])!==zone.value)dept.value=''
 document.querySelectorAll('[data-code]').forEach(p=>p.classList.toggle('selected',p.dataset.code===dept.value))
 const i=zone.value
 $('#contact').textContent=i===''?'':(emails[i]||'Adresse non renseignée')+' · '+offices[i][2]
}
dept.onchange=()=>{
 zone.value=dept.value?departments[dept.value][1]:''
 refresh()
}
zone.onchange=refresh
$('.map').onclick=e=>{
 const code=e.target.closest('[data-code]')?.dataset.code
 if(code){dept.value=code;dept.onchange()}
}
function show(html,submit){
 form.innerHTML=html
 form.onsubmit=e=>{e.preventDefault();submit(new FormData(form))}
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>form.replaceChildren()
$('#edit').onclick=()=>{
 show('<h2>Annuaire régional</h2><p>Renseignez uniquement des adresses vérifiées. Elles restent dans ce navigateur et sont accessibles à ses utilisateurs. Effacez un champ pour retirer son adresse.</p>'+zones.map((z,i)=>`<label>${z}<input name="${i}" type="email" placeholder="Adresse du service"></label>`).join('')+'<button class="btn">Enregistrer</button><p role="alert"></p>',data=>{
 const values=zones.map((z,i)=>data.get(String(i)).trim())
 try{localStorage.setItem(key,JSON.stringify(values))}catch{form.querySelector('[role=alert]').textContent='Stockage local indisponible.';return}
 emails=values;refresh();dialog.close()
 })
 form.querySelectorAll('input').forEach((el,i)=>el.value=emails[i]||'')
}
const reportIds = ['demande','equipements','services','enquete']
function route(){
 const id=location.hash.slice(1)
 const report=reportIds.includes(id)
 $('#guide').hidden=report
 $('#report').hidden=!report
 document.title=report?'Signaler un brouillage radioélectrique':'Comprendre les brouillages radioélectriques'
 const target=document.getElementById(id==='demande'?'accueil':id)
 if(target)target.scrollIntoView({behavior:'instant'})
 else window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
route()
const filenames={
  "gnss": "ANFR_Formulaire_de_signalement_d_une_perturbation_d_un_recepteur_GNSS_version_20240603.doc",
  "station-pmr": "ANFR_Formulaire_DIB__version_20240603.doc",
  "bande-libre": "ANFR_Formulaire_DIB_Materiel_radioelectrique_de_faible_portee_version_20240604.doc"
}
const guidance={
 'bande-libre':'Ces fréquences ne nécessitent généralement pas d’autorisation individuelle. Leur utilisation reste soumise à des conditions techniques. Consultez l’annexe 7 du <a href="https://www.anfr.fr/planifier/le-tnrbf/le-tnrbf">Tableau national de répartition des bandes de fréquences ↗</a>.',
 gnss:'La DGAC, le ministère des Armées et le CNES sont affectataires des fréquences GNSS. Pour ces organismes, consultez la procédure des affectataires. Pour signaler un brouilleur repéré sur un site précis, utilisez la rubrique Contact de l’ANFR.',
 'station-pmr':'Pour la TNT par satellite, ce formulaire concerne les professionnels lorsqu’un faisceau hertzien perturbe de façon avérée la réception dans la bande 10,7 à 11,7 GHz. Pour les stations et réseaux, vérifiez les déclarations requises auprès du BCN.'
}
types.forEach(([title,desc,signal,device,file,path])=>{
 const procedure=file==='gnss'?'Signalement de brouillage GNSS':'Demande d’instruction de brouillage'

 const card=document.createElement('article')
 card.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${path}"/></svg>
 <h3>${title}</h3><p>${desc}</p>
 <details><summary>À qui s’adresse ce formulaire ?</summary><p>${guidance[file]}</p></details>
 <a class="btn" href="${file}.doc" download="${filenames[file]}" aria-label="Télécharger le formulaire ${title} au format Word">Télécharger le formulaire ↓</a>
 <a class="link" href="#services">Trouver mon service régional →</a>`
 $('.cards').append(card)
 const download=card.querySelector('[download]')
 if(window.documentsWord)download.href=window.documentsWord[file]
 download.onclick=card.querySelector('.link').onclick=()=>{
  document.querySelectorAll('.cards article').forEach(el=>el.classList.toggle('chosen',el===card))
  $('#next').innerHTML='<strong>'+title+'</strong><p>'+procedure+'</p><button class="btn">Préparer le courriel →</button> <a class="link" href="#equipements">Changer</a>'
  $('#next button').onclick=()=>request()
 }
 function request(previous){
 const input=(name,type='text')=>`<label>${name}<input required maxlength="120" type="${type}" name="${name}"></label>`
 show(`<h2>${title}</h2><p>${procedure} · Aide à la rédaction du courriel. Complétez séparément le formulaire Word et joignez-le au message. Tous les champs sont requis. Indiquez « inconnu » si nécessaire.</p>
 <label>Service destinataire<select required name="zone">${zone.innerHTML}</select></label>
 ${input('Nom et prénom')}${input('E-mail','email')}${input('Adresse du brouillage, code postal et commune')}
 ${input(signal)}${input(device)}${input('Début et horaires des perturbations')}
 <label>Symptômes, essais et résultats des mesures sur site<textarea required maxlength="600" name="Observations"></textarea></label>
 <button class="btn">Relire ma demande →</button>`,data=>{
 zone.value=data.get('zone');refresh()
 const recipient=emails[zone.value]
 const subject=procedure+' – '+title
 const body=[subject,'Service : '+zones[zone.value],...(dept.value?['Territoire : '+dept.selectedOptions[0].text]:[]),...Array.from(data).slice(1).map(([k,v])=>k+' : '+v)].join('\n')
 show(`<h2>Vérifier ma demande</h2><p id="dest"></p><pre></pre><p>Joignez le formulaire officiel et les résultats de vos mesures à votre courriel. Aucun envoi automatique. <a href="https://www.anfr.fr/controler/traitement-des-brouillages/demande-dintervention" target="_blank">Procédure ANFR ↗</a>. Vérifiez le destinataire et la procédure officielle avant tout envoi.</p><button class="outline" type="button" id="back">Modifier</button> <a class="outline" download="demande.txt">Télécharger</a> <button id="print" class="outline" type="button">Imprimer / PDF</button> <a class="btn" id="mail">Ouvrir ma messagerie</a>`)
 $('pre').textContent=body
 $('#dest').textContent=recipient?'Destinataire : '+recipient:'Adresse absente. Ajoutez le destinataire dans votre messagerie.'
 $('#print').onclick=()=>window.print()
 $('#back').onclick=()=>request(data)
 $('form [download]').href='data:text/plain;charset=utf-8,'+encodeURIComponent(body)
 $('#mail').href='mailto:'+(recipient?encodeURIComponent(recipient).replace('%40','@'):'')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 })
 form.elements.zone.value=zone.value
 if(previous)for(const [k,v] of previous)form.elements.namedItem(k).value=v
 }
})
