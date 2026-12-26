(() => {
 const button=document.querySelector('[data-copy-article]');
 if(!button)return;
 button.addEventListener('click',async()=>{
  const status=document.querySelector('.article-copy-status');
  const url=location.origin+location.pathname;
  try{
   await navigator.clipboard.writeText(url);
   status.textContent='Đã sao chép liên kết bài viết.';
   button.textContent='Đã sao chép ✓';
   setTimeout(()=>{button.textContent='Sao chép liên kết';},2500);
  }catch{
   status.replaceChildren(document.createTextNode('Sao chép liên kết: '));
   const input=document.createElement('input');input.value=url;input.readOnly=true;input.setAttribute('aria-label','Liên kết bài viết');status.append(input);input.focus();input.select();
  }
 });
})();
