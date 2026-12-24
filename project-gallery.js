(() => {
  for (const gallery of document.querySelectorAll('.justified-gallery')) {
    const items = [...gallery.querySelectorAll('.gallery-item')];
    if (gallery.dataset.fixedRow === 'true') continue;
    let lastWidth = -1;
    function layout() {
      const width = gallery.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      const gap = parseFloat(getComputedStyle(gallery).gap) || 10;
      const target = width < 600 ? 190 : Math.min(340, width * .33);
      const ratios = items.map(item => Number(item.dataset.ratio));
      const n = items.length, cost = Array(n+1).fill(Infinity), next = Array(n);
      cost[n] = 0;
      // Balance consecutive rows around the target height; keep image order.
      for (let i=n-1;i>=0;i--) {
        let sum=0;
        for(let j=i;j<n;j++) {
          sum+=ratios[j];
          const h=(width-gap*(j-i))/sum;
          if(h<=0) break;
          const tooSmall=ratios.slice(i,j+1).some(r=>r*h<Math.min(100,width*.28));
          if(tooSmall && j>i) continue;
          const score=Math.pow(Math.log(h/target),2)+(j===i && n>1 ? .25 : 0)+cost[j+1];
          if(score<cost[i]){cost[i]=score;next[i]=j+1;}
        }
      }
      const rows=document.createDocumentFragment();
      for(let i=0;i<n;){
        const end=next[i]||i+1;
        const row=document.createElement('div');row.className='gallery-row';
        for(let j=i;j<end;j++)row.append(items[j]);
        rows.append(row);i=end;
      }
      gallery.replaceChildren(rows);
    }
    layout();
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(gallery);
    else window.addEventListener('resize',layout);
  }
})();
