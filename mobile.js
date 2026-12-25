(() => {
  const byId=id=>document.getElementById(id);
  byId('new-question').onclick=()=>byId('btn-add-custom-q').click();
  byId('build-paper').onclick=()=>byId('btn-auto-generate').click();
  const toggle=byId('filters'), filters=document.querySelector('.filter-row');
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',filters.classList.toggle('expanded'));
  filters.onchange=()=>{
    const n=Array.from(filters.querySelectorAll('select')).filter(s=>s.value).length;
    toggle.textContent=n?'Filters · '+n:'Filters';
  };
  const nav=document.querySelector('.workspace-wrapper > .tools');
  const icons=['M3 3h7v8H3zM14 3h7v4h-7zM3 15h7v6H3zM14 11h7v10h-7z','M4 20v-7M12 20V4M20 20V9','M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14'];
  Array.from(nav.children).forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>'));
  window.dismissLayer=()=>{
    const layer=document.querySelector('dialog[open], .modal-overlay.active, .print-preview-overlay.active, .sidebar.active');
    if (!layer) return false;
    if(layer.tagName==='DIALOG')layer.close();
    else if(layer.id==='app-sidebar')byId('sidebar-overlay').click();
    else if(layer.id==='print-preview-overlay')byId('btn-close-preview').click();
    else closeModal(layer.id);
    return true;
  };
  if(!window.PaperDevice)return;
  window.print=()=>PaperDevice.printPaper();
  const nativeClick=HTMLAnchorElement.prototype.click;
  async function save(link) {
    try {
      const blob=await (await fetch(link.href)).blob();
      if(blob.size>25000000) throw Error('Export exceeds 25 MB.');
      for(let i=0;i<blob.size;i+=49152){
        const bytes=new Uint8Array(await blob.slice(i,i+49152).arrayBuffer());
        PaperDevice.chunk(btoa(String.fromCharCode(...bytes)),i===0);
      }
      PaperDevice.save(link.download);
    } catch(e){showToast('Could not save file. '+e.message,'error');}
  }
  HTMLAnchorElement.prototype.click=function(){
    if(this.download)return save(this);
    return nativeClick.call(this);
  };
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[download]');
    if(link){e.preventDefault();save(link);}
  });
})();
