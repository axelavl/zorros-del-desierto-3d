// Preserve old links to cameras, seats and graphics settings from the former homepage.
const viewerFields=['vista','tribuna','sector','fila','butaca','hora','calidad','partido','modo'];
export function legacyViewerPath(search='',hash=''){
 const params=new URLSearchParams(search);
 if(viewerFields.some(key=>params.has(key))||['#seat-panel','#advanced-mode','#advanced-views','#settings-panel'].includes(hash))
  return '/3d.html'+search+hash;
 return null;
}

