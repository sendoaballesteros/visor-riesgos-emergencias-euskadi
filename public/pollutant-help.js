'use strict';
window.PollutantHelp=(()=>{
 const definitions={
  PM25:{name:'PM2,5 · partículas finas',text:'Partículas de hasta 2,5 micrómetros. Se originan en combustiones o se forman en la atmósfera y pueden llegar a las zonas profundas del pulmón.'},
  PM10:{name:'PM10 · partículas en suspensión',text:'Partículas de hasta 10 micrómetros, incluidas las PM2,5. Pueden contener polvo de obras, tráfico, industria o fuentes naturales y afectar a las vías respiratorias.'},
  NO2:{name:'NO₂ · dióxido de nitrógeno',text:'Gas relacionado principalmente con la combustión, como la del tráfico. Irrita las vías respiratorias y favorece la formación de otros contaminantes.'},
  O3:{name:'O₃ · ozono a nivel del suelo',text:'Se forma por reacciones entre otros contaminantes con la luz solar. Puede irritar el aparato respiratorio; es distinto del ozono de la capa protectora de la atmósfera.'},
  SO2:{name:'SO₂ · dióxido de azufre',text:'Gas generado principalmente al quemar combustibles con azufre en industrias y otras instalaciones. Puede irritar las vías respiratorias.'},
  CO:{name:'CO · monóxido de carbono',text:'Gas incoloro e inodoro producido por combustión incompleta. Reduce la capacidad de la sangre para transportar oxígeno.'}
 };
 return InlineHelp.create({definitions,attribute:'data-pollutant-help',id:'pollutant-help-popover',credit:'Información general · MITECO'});
})();
