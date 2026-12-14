import {SOURCES,PRESETS,MODELS,PROFILES,understand,recommend,summaryData,escapeHtml as esc} from './engine.js';
const $=selector=>document.querySelector(selector);
const state={started:false,profile:'pilates',posture:true,composition:false,brief:''};
const modal=$('#modal');let lastFocus;let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('#toast').hidden=true;},4000);}
function openModal(title,html,eyebrow='KİŞİSEL SHOWROOM'){
  lastFocus=document.activeElement;$('#modal-eyebrow').textContent=eyebrow;
  $('#modal-content').innerHTML=`<h2 class="modal-title" id="modal-title">${esc(title)}</h2>${html}`;
  modal.showModal();
}
function closeModal(){modal.close();}
$('#close-modal').addEventListener('click',closeModal);
modal.addEventListener('click',event=>{if(event.target!==modal)return;const box=modal.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)closeModal();});
modal.addEventListener('close',()=>{$('#modal-content video')?.pause();$('#modal-content').replaceChildren();lastFocus?.focus({preventScroll:true});});
function showAbout(){openModal('Gerçek içerik. Denenebilir bir fikir.',`<p class="modal-copy">Bu çalışma, Visbody için hazırlanmış bağımsız bir teklif prototipidir; resmî Visbody hizmeti değildir.</p><div class="summary-box"><h3>Bu demoda çalışanlar</h3><p>İhtiyaç senaryosu seçimi, sınırlı metin eşleştirme, ürün ve içerik güncelleme, karşılaştırma, gerçek kaynak bağlantıları ve indirilebilir karar özeti.</p></div><p class="modal-copy">Kişiselleştirme bu sürümde tarayıcıda çalışan senaryo kurallarıyla gösterilir. Canlı yapay zekâ, embedding veya RAG servisi bağlı değildir. Metniniz sunucuya gönderilmez; form bilgisi, satış talebi veya analitik kaydı tutulmaz.</p><p class="modal-copy">Üretim sürümünde onaylı içeriklerden kaynaklı AI yanıtları ve mevcut teklif akışına entegrasyon eklenebilir. Bu demoda fiyat teklifi veya tıbbi değerlendirme üretilmez.</p><ul class="source-links">${Object.values(SOURCES).map(s=>`<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title}</a></li>`).join('')}</ul><p class="disclosure">Kaynak incelemesi: 21 Kasım 2026. Görseller, raporlar ve videolar Visbody'ye aittir. Demo sınırlı kapsamlıdır; içerikler güncel kaynaklarla yeniden doğrulanmalıdır.</p>`,'DEMO HAKKINDA');}
$('#about-button').addEventListener('click',showAbout);$('#method-button').addEventListener('click',showAbout);
function render(){
  $('#posture-toggle').classList.toggle('selected',state.posture);$('#posture-toggle').setAttribute('aria-pressed',String(state.posture));
  $('#composition-toggle').classList.toggle('selected',state.composition);$('#composition-toggle').setAttribute('aria-pressed',String(state.composition));
  document.querySelectorAll('[data-preset]').forEach(button=>{button.classList.toggle('active',state.started&&button.dataset.preset===state.profile);button.setAttribute('aria-pressed',String(state.started&&button.dataset.preset===state.profile));});
  const result=recommend(state);if(!result)return;
  const {model,key}=result;
  $('#result-eyebrow').textContent=state.started?`${(PROFILES[state.profile]||PROFILES.general).toLocaleUpperCase('tr-TR')} İÇİN`:'KEŞFİNİZ BURADA ŞEKİLLENECEK';
  $('#model-type').textContent=model.type;$('#product-name').innerHTML=`VISBODY <span>${model.name}</span>`;
  $('#product-message').textContent=state.started?model.message:'İhtiyacınızla eşleşen bir deneyim.';
  $('#product-description').textContent=state.started?model.description:'Bir senaryo seçin. Size uygun ürünleri ve kararınızı kolaylaştıracak kaynakları birlikte keşfedin.';
  $('#product-specs').innerHTML=model.specs.map(([value,label])=>`<div><strong>${value}</strong><span>${label}</span></div>`).join('');
  $('#product-image').src=model.image;$('#product-image').alt=`VISBODY ${model.name} orijinal ürün görseli`;
  $('#reason-title').textContent=state.started?result.reason:'İhtiyacınızdan başlayan bir showroom.';
  $('#reason-text').textContent=state.started?result.secondary:'Ürün bilgisi, örnek rapor ve uzman deneyimi aynı keşifte.';
  $('#report-thumb').src=model.report;$('#report-thumb').alt=key==='m30'?'Temsili, kişisel veri içermeyen rapor şeması':`VISBODY ${model.name} yayımlanmış örnek rapor görünümü`;
  $('#report-title').textContent=state.composition?'Kompozisyonu da görün.':'Duruşu görünür kılın.';
  $('#report-description').textContent=key==='m30'?'Temsili bir raporda bölümleri keşfedin.':`${model.name} için yayımlanmış rapor örneğini inceleyin.`;
  const expertCopy=state.profile==='nutrition'?'Diyetisyenlerin gözünden.':state.profile==='fitness'?'Merkezlerin gözünden.':'Stüdyoların gözünden.';
  $('#expert-title').textContent=state.started?expertCopy:'Sahadan gerçek deneyimler.';
  $('#expert-description').textContent=state.started?'İlgili uzman deneyimlerine geçin; kaynakta alanınıza göre filtreleyin.':'Kendi alanınızdaki kullanım hikâyelerini keşfedin.';
  $('#video-title').textContent=`${model.name}'u yakından tanıyın.`;
  $('#evidence-caption').textContent=state.started?`${model.name} ve ${state.composition?'kompozisyon':'postür'} odağınıza göre seçildi.`:'İhtiyacınızı seçtiğinizde bu alan size göre güncellenir.';
  $('#compare-button').disabled=!state.started;$('#summary-button').disabled=!state.started;$('#quick-summary').disabled=!state.started;
  $('#step-1').className=state.started?'complete':'current';$('#step-2').className=state.started?'current':'';$('#step-3').className='';
  $('#live-status').textContent=state.started?`${model.name} öne çıktı. ${result.reason} Rapor ve video kartları güncellendi.`:'';
  $('#product-stage').classList.remove('updated');requestAnimationFrame(()=>$('#product-stage').classList.add('updated'));
}
function applyBrief(text){
  if(!text.trim()){toast('Bir senaryo seçin veya ihtiyacınızı kısaca yazın.');$('#brief').focus();return;}
  const parsed=understand(text);if(parsed.kind!=='match'){toast(parsed.message);return;}
  $('#toast').hidden=true;Object.assign(state,parsed,{started:true,brief:text.trim()});render();
  if(matchMedia('(max-width:760px)').matches) $('.showroom').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
}
$('#brief-form').addEventListener('submit',event=>{event.preventDefault();applyBrief($('#brief').value);});
document.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>{$('#brief').value=PRESETS[button.dataset.preset];applyBrief($('#brief').value);}));
function toggleGoal(key){
  if(!state.started){applyBrief($('#brief').value.trim()||PRESETS.pilates);if(!state.started)return;}
  if(state[key]&&!(key==='posture'?state.composition:state.posture)){toast('Showroom için en az bir öncelik seçin.');return;}
  state[key]=!state[key];render();
}
$('#posture-toggle').addEventListener('click',()=>toggleGoal('posture'));
$('#composition-toggle').addEventListener('click',()=>toggleGoal('composition'));
$('#reset-button').addEventListener('click',()=>{Object.assign(state,{started:false,profile:'pilates',posture:true,composition:false,brief:''});$('#brief').value='';render();$('#brief').focus({preventScroll:true});});
$('#compare-button').addEventListener('click',()=>{
  const rows=[['Vücut kompozisyonu','composition'],['Postür','posture'],['Çevre takibi','circumference'],['Form','form']];
  openModal('İhtiyacınıza göre farkı görün.',`<p class="modal-copy">Kompozisyon takibi önemliyse BIA kapsamına bakın. Postür ve çevre odağında iki modelin kullanımını değerlendirin.</p><table class="compare-table"><caption class="sr-only">M30 ve S30 ürün karşılaştırması</caption><thead><tr><th scope="col">Ölçüt</th><th scope="col">M30</th><th scope="col">S30</th></tr></thead><tbody>${rows.map(([name,key])=>`<tr><th scope="row">${name}</th><td>${MODELS.m30[key]}</td><td>${MODELS.s30[key]}</td></tr>`).join('')}</tbody></table><p class="disclosure">Kaynak: <a href="${SOURCES.products.url}#karsilastir" target="_blank" rel="noopener noreferrer">Visbody ürün merkezi</a>. Bu tablo sınırlı bir özettir; teknik uygunluk için orijinal kaynakları inceleyin.</p>`,'M30 / S30 KARŞILAŞTIRMASI');
});
$('#report-button').addEventListener('click',()=>{const {model,key}=recommend(state);const synthetic=key==='m30';openModal(`${model.name} · rapor görünümü`,`<img class="modal-media" src="${model.report}" alt="${synthetic?'Sentetik rapor şeması':'VISBODY S30 yayımlanmış rapor örneği'}"><p class="modal-copy">${synthetic?'Bu, bölüm keşfini anlatmak için hazırlanmış sentetik bir şemadır; gerçek M30 raporunu birebir temsil etmez.':'Bu görsel, Visbody ürün merkezinde yayımlanan S30 rapor örneğidir.'} Kişisel ölçümünüz veya tıbbi değerlendirme değildir.</p><div class="modal-actions"><a class="button secondary" href="rapor-demo.html">Etkileşimli rehberi dene</a><a class="button secondary" href="${SOURCES.products.url}" target="_blank" rel="noopener noreferrer">Ürün kaynağı</a></div>`,synthetic?'TEMSİLİ RAPOR ŞEMASI':'YAYIMLANMIŞ RAPOR ÖRNEĞİ');});
$('#expert-button').addEventListener('click',()=>{
  const group=state.profile==='nutrition'?'Diyetisyen':state.profile==='fitness'?'Stüdyo / Merkez':'Stüdyo / Merkez';
  openModal('Deneyimi sahadan dinleyin.',`<p class="modal-copy">Visbody'nin uzman deneyimleri sayfasında ürünleri kullanan profesyonellerin anlatımları bulunuyor. ${esc(PROFILES[state.profile]||PROFILES.general)} için incelemeye <strong>“${group}”</strong> filtresinden başlayabilirsiniz.</p><div class="summary-box"><h3>Bakabileceğiniz sorular</h3><p>Görsel değişim takibi nasıl kullanılıyor? Danışan iletişiminde hangi raporlar öne çıkıyor? Merkezler ölçüm sürecini nasıl anlatıyor?</p></div><div class="modal-actions"><a class="button primary" href="${SOURCES.experts.url}" target="_blank" rel="noopener noreferrer">Uzman deneyimlerini aç</a></div><p class="disclosure">Bu kart demo yönlendirmesidir. Bir kişiye ait alıntı veya sonuç iddiası üretilmemiştir; gerçek anlatımlar orijinal kaynakta yer alır.</p>`,'UZMAN DENEYİMLERİ');
});
$('#video-button').addEventListener('click',()=>{const model=recommend(state).model;openModal(`${model.name} ürün filmi`,`<video class="modal-media" src="${model.video}" controls playsinline preload="metadata" poster="${model.image}"></video><p class="modal-copy">Visbody'nin orijinal ürün videosu. Oynatmak için video üzerindeki oynatma düğmesini kullanın.</p><a href="${model.video}" target="_blank" rel="noopener noreferrer">Video açılmadıysa kaynağında izleyin</a>`,'ÜRÜN FİLMİ');});
function summaryMarkup(data){return `<div class="summary-box"><h3>${esc(data.profile)}</h3><p><strong>İlk ihtiyacınız:</strong> ${esc(data.brief)}</p><p><strong>Güncel öncelikleriniz:</strong> ${data.priorities.map(esc).join(', ')}</p></div><div class="summary-box"><h3>İncelemeye değer model: VISBODY ${data.model}</h3><p>${esc(data.reason)}</p><p>Karşılaştırma: M30 postür ve çevre odağında; S30 bunlara BIA ile kompozisyon analizini ekleyen seçenek olarak incelenebilir.</p></div><h3>İncelediğiniz kaynaklar</h3><ul class="source-links">${data.sources.map(source=>`<li><a href="${source.url}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a></li>`).join('')}</ul>`;}
function downloadSummary(data){
  const html=`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>VISBODY · Karar özetim</title><style>body{font:16px/1.7 system-ui,sans-serif;color:#173129;max-width:780px;margin:45px auto;padding:0 24px}h1{line-height:1.2}h3{margin-top:25px}a{color:#07624a;overflow-wrap:anywhere}.summary-box{padding:18px;background:#f0f6f2;border-radius:12px;margin:16px 0}.disclosure{font-size:13px;border-top:1px solid #ddd;padding-top:18px}@media print{body{margin:0}}</style><body><p>VISBODY · KİŞİSEL SHOWROOM</p><h1>Karar özetiniz</h1><p>21 Kasım 2026 kaynak incelemesi · Bağımsız demo</p>${summaryMarkup(data)}<p class="disclosure">${esc(data.note)} Bu dosyada kişisel iletişim bilgisi veya talep kaydı bulunmaz.</p></body></html>`;
  const blob=new Blob([html],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`visbody-karar-ozeti-${data.model.toLowerCase()}.html`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);toast('Kaynaklı karar özetiniz indirildi.');
}
$('#summary-button').addEventListener('click',()=>{
  const data=summaryData(state);if(!state.started||!data)return;
  $('#step-2').className='complete';$('#step-3').className='current';
  openModal('Karar özetiniz hazır.',`${summaryMarkup(data)}<div class="modal-actions"><button class="button primary" id="download-summary">Özetimi indir</button><button class="button secondary" id="copy-summary">İhtiyacımı kopyala</button></div><p class="disclosure">Bu demo talep göndermez. Özeti indirip paylaşabilir veya <a href="https://visbody.tr/randevu/" target="_blank" rel="noopener noreferrer">Visbody'nin gerçek randevu sayfasını</a> açabilirsiniz. ${esc(data.note)}</p>`,'SİZE ÖZEL KARAR DOSYASI');
  $('#download-summary').addEventListener('click',()=>downloadSummary(data));
  $('#copy-summary').addEventListener('click',async()=>{
    const text=`VISBODY · İhtiyaç özeti\n${data.profile}\nİlk ihtiyaç: ${data.brief}\nGüncel öncelikler: ${data.priorities.join(', ')}\nİncelenen model: ${data.model}\n${data.reason}\n\nKaynaklar:\n${data.sources.map(s=>`${s.title}: ${s.url}`).join('\n')}\n\n${data.note}`;
    try{await navigator.clipboard.writeText(text);toast('İhtiyaç özetiniz kopyalandı.');}catch{openModal('Özeti seçip kopyalayın.',`<label for="copy-fallback">İhtiyaç özeti</label><textarea id="copy-fallback" rows="12" readonly>${esc(text)}</textarea>`);$('#copy-fallback').select();}
  });
});
$('#quick-summary').addEventListener('click',()=>$('#summary-button').click());
render();
