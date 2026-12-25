// Local line icons also work in the offline Android package.
(() => {
  const paths = {
    menu:'M3 6h18M3 12h18M3 18h18', x:'M5 5l14 14M19 5L5 19',
    plus:'M5 12h14M12 5v14', search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
    'chevron-left':'M15 5l-7 7 7 7','chevron-right':'M9 5l7 7-7 7',
    'arrow-left':'M21 12H3l7-7M3 12l7 7',
    moon:'M21 14A10 10 0 0 1 10 3a10 10 0 1 0 11 11Z',
    sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
    'trash-2':'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
    'edit-3':'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M13 21h8',
    'file-text':'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',
    archive:'M2 4h20v5H2zM4 9v12h16V9M10 13h4',
    upload:'M12 16V3l-6 6M12 3l6 6M3 15v6h18v-6',
    download:'M12 3v13l-6-6M12 16l6-6M3 16v5h18v-5',
    image:'M3 3h18v18H3zM3 17l5-5 4 4 5-6 4 5M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    eye:'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    key:'M13 8a5 5 0 1 1 3 4L6 22H2v-5z',
    printer:'M6 8V2h12v6M6 17H2V8h20v9h-4M6 14h12v8H6z',
    papers:'M7 3h14v15H7zM3 7v15h14M11 8h6M11 12h4',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.1',
    award:'M3 12l6 6L21 5',
    'alert-triangle':'M12 3L2 21h20zM12 10v4M12 17v.1',
    cpu:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6h4V4zM13 14v6h4v-6z',
    'trending-up':'M2 18l7-7 4 4 9-10M15 5h7v7',
    'check-circle-2':'M5 12l5 5L21 5','grip-vertical':'M9 5v1m0 5v1m0 5v1M15 5v1m0 5v1m0 5v1',
    'loader-2':'M21 12a9 9 0 1 1-9-9'
  };
  const alias={'file-up':'upload','key-round':'key','plus-circle':'plus','image-plus':'image','file-edit':'edit-3','download-cloud':'download',database:'archive','help-circle':'file-text','alert-circle':'alert-triangle',paperclip:'file-text'};
  window.lucide={createIcons(){
    document.querySelectorAll('i[data-lucide]').forEach(el=>{
      const name=el.dataset.lucide;
      if(el.dataset.drawn===name)return;
      el.dataset.drawn=name;
      el.innerHTML='<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[alias[name]||name]||paths.info)+'"/></svg>';
    });
  }};
})();
