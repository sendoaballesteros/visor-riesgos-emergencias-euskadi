(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.VersionCheck=factory();})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const parts=v=>{if(typeof v!=='string'||!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v)||v.length>=32)return null;const p=v.split('.').map(Number);return p.every(Number.isSafeInteger)?p:null;};
 function newer(current,candidate){const a=parts(current),b=parts(candidate);if(!a||!b)return false;for(let i=0;i<3;i++){if(b[i]!==a[i])return b[i]>a[i];}return false;}
 function create({current,read,onChange=()=>{},onReload=()=>{}}){
  let available=null,dismissed=null,busy=false;
  const state=()=>({current,available,visible:!!available&&dismissed!==available,busy});
  async function check(){if(busy)return state();busy=true;try{const data=await read();if(newer(current,data?.version)&&(!available||newer(available,data.version)))available=data.version;}catch{}finally{busy=false;onChange(state());}return state();}
  function dismiss(){dismissed=available;onChange(state());}
  function reload(){if(available&&newer(current,available))onReload(available);}
  return {check,dismiss,reload,get state(){return state();}};
 }
 return {newer,create};
});
