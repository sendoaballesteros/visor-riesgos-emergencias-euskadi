'use strict';
(()=>{
 const B=BoardViews,original=B.tides,after=B.afterRender;
 B.tides=()=>'<div class="tides-compact">'+original()+'</div>';
 function groupCharts(){for(const card of document.querySelectorAll('#dashboard-view article.board-card')){const children=[...card.children];for(let i=0;i<children.length;i++){if(!children[i].classList.contains('interactive-chart'))continue;const run=[children[i]];while(children[i+1]?.classList.contains('interactive-chart'))run.push(children[++i]);if(run.length<2)continue;const grid=document.createElement('div');grid.className='chart-collection';card.insertBefore(grid,run[0]);run.forEach(e=>grid.append(e));}}}
 B.afterRender=id=>{after(id);groupCharts();};
})();
