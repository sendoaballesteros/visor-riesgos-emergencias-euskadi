'use strict';
window.SharedViewSession=ShareViewData.session(ShareViewData.parse(location.href));
SharedViewSession.clearLink=()=>{const url=new URL(location.href);if(url.hash.startsWith('#vista=')){url.hash='';history.replaceState(null,'',url.href);}};
