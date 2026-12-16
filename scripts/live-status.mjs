// Explicit fallback for deployments older than the version manifest.
export function observedViewerVersion(html=''){
 const match=String(html).match(/(?:Versi[oó]n|BETA)\s+(\d+\.\d+\.\d+)/i);
 return match?.[1]||null;
}
export function deploymentIssues(expected,manifest,viewer){
 const issues=[];
 if(!manifest)issues.push('version.json ausente o inválido');
 else{
  if(manifest.version!==expected)issues.push('versión del manifiesto distinta de la esperada');
  if(manifest.seats!==6685)issues.push('numeración de butacas incorrecta en manifiesto');
 }
 const observed=observedViewerVersion(viewer);
 if(!observed)issues.push('versión del visor no identificable');
 else if(observed!==expected)issues.push('versión HTML distinta de la esperada');
 if(manifest?.version&&observed&&manifest.version!==observed)issues.push('manifiesto y HTML no coinciden');
 return {observed,issues};
}
