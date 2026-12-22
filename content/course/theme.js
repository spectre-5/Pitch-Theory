/* runs before the page is drawn, so a dark reader never sees a white flash */
{let d=false;try{d=localStorage.getItem("pt-dark")==="1"}catch{}const r=document.documentElement;r.style.colorScheme=d?"dark":"light";r.dataset.theme=d?"dark":"light"}
