/** Must stay under 300 bytes. Rendered inline in <head> and CSP-hashed. */
export const EXIT_GUARD =
  "try{let x=()=>{if(sessionStorage.getItem('reperes.exited'))location.replace('/sortie/')};x();onpageshow=x;onpopstate=x}catch(e){}";
