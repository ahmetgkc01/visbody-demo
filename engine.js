export const SOURCES = Object.freeze({
  products: { title: 'Visbody ürün merkezi ve karşılaştırma', url: 'https://visbody.tr/urunler/' },
  experts: { title: 'Visbody uzman deneyimleri', url: 'https://visbody.tr/uzman-deneyimleri/' },
  m30: { title: 'M30 ürün broşürü', url: 'https://visbody.tr/urunler/assets/pdf/m30-brosur-tr.pdf' },
  s30: { title: 'S30 ürün sayfası', url: 'https://visbody.tr/visbody-s30/' }
});
export const PRESETS = Object.freeze({
  pilates: 'Pilates stüdyom var. Danışanlarımın duruş ve çevre ölçümlerindeki değişimi göstermek istiyorum.',
  nutrition: 'Diyetisyen kliniğim var. Danışanlarımın vücut kompozisyonunu ve çevre ölçümlerindeki değişimi takip etmek istiyorum.',
  fitness: 'Fitness merkezim var. Üyelerimin vücut kompozisyonunu ve gelişimini görsel olarak takip etmek istiyorum.'
});
export const MODELS = Object.freeze({
  m30: { name:'M30', image:'assets/m30.webp', report:'assets/report-demo.svg', video:'assets/sources/m30-film.mp4', type:'POSTÜR · ÇEVRE · 3D GÖRSEL TAKİP', message:'Değişimi birlikte görün.', description:'Postür ve çevre ölçümlerindeki değişimi görsel olarak takip etmek isteyen stüdyolar için bir başlangıç.', specs:[['3D','görsel takip'],['13','çevre ölçümü'],['9','postür noktası']], composition:'BIA ölçümü yok', posture:'9 noktalı değerlendirme', circumference:'13 çevre ölçümü', form:'27 inç ayna formu' },
  s30: { name:'S30', image:'assets/s30.webp', report:'assets/report-s30.webp', video:'https://visbody.tr/S30-V01.mp4', type:'BIA · POSTÜR · 3D GÖRSEL TAKİP', message:'Görünür değişime, kompozisyonu ekleyin.', description:'Vücut kompozisyonunu, postür ve görsel değişim takibiyle birlikte değerlendirmek istediğinizde inceleyebileceğiniz model.', specs:[['BIA','kompozisyon'],['3D','görsel takip'],['14','temel metrik']], composition:'BIA ile kompozisyon analizi', posture:'9 temel gösterge', circumference:'3D çevre ölçümü', form:'18,5 inç ölçüm istasyonu' }
});
export function normalize(text) { return String(text).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i'); }
export function understand(text) {
  const value=normalize(text);
  if (/teshis|tedavi|ilac|hastali|kanser|skolyoz|hamile|kalp pili|tibbi tavsiye/.test(value)) return {kind:'medical',message:'Bu prototip tıbbi değerlendirme yapmaz. Cihaz ve ölçüm uygunluğunu yetkili uzmanla görüşebilirsiniz.'};
  let profile=/diyet|beslenme|nutrition/.test(value)?'nutrition':/pilates|yoga|studyo/.test(value)?'pilates':/fitness|spor salon|spor merkez/.test(value)?'fitness':null;
  const composition=/kompozisyon|bia\b|yag|kas|vucut suyu/.test(value);
  const posture=/postur|durus|cevre|3d|gorsel|degisim|gelisim/.test(value);
  if (!profile && !composition && !posture && !/\bm30\b|\bs30\b/.test(value)) return {kind:'unsupported',message:'Bu kısa demo Pilates, diyetisyen ve fitness senaryolarını kapsıyor. Aşağıdaki senaryolardan birini seçerek başlayabilirsiniz.'};
  profile=profile||'general';
  return {kind:'match',profile,composition,posture:posture||!composition};
}
export const PROFILES={pilates:'Pilates stüdyonuz',nutrition:'Diyetisyen kliniğiniz',fitness:'Fitness merkeziniz',general:'İşletmeniz'};
export function recommend(state) {
  if(!state.posture&&!state.composition) return null;
  const key=state.composition?'s30':'m30';
  return {key,model:MODELS[key],reason:state.composition?'Kompozisyon takibi istediğiniz için BIA özelliği olan S30 öne çıktı.':'Postür ve çevre takibi önceliğiniz için M30 öne çıktı.',secondary:state.composition?'M30 ile karşılaştırın: temel fark BIA kapsamı.':'S30 ile karşılaştırın: kompozisyon takibi de gerekirse inceleyin.'};
}
export function escapeHtml(value) { return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
export function summaryData(state) {
  const result=recommend(state);
  if(!result) return null;
  return {profile:PROFILES[state.profile]||PROFILES.general,brief:state.brief,model:result.model.name,reason:result.reason,priorities:[state.posture?'Postür ve çevre takibi':null,state.composition?'Vücut kompozisyonu':null].filter(Boolean),sources:[SOURCES.products,SOURCES.experts,SOURCES[result.key]],note:'Bağımsız teklif prototipi. Öneriler, sınırlı senaryo kuralları ve 21 Kasım 2026 tarihli kaynak incelemesine dayanır; canlı AI modeli çalışmaz. Teknik uygunluk ve ticari koşullar Visbody ekibiyle doğrulanmalıdır.'};
}
