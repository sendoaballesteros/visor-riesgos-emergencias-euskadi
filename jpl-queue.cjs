'use strict';
function createQueue(){let tail=Promise.resolve();return task=>{const job=tail.then(task);tail=job.then(()=>undefined,()=>undefined);return job;};}
module.exports={createQueue};
