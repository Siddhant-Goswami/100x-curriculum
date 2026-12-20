/* Capstone briefs: what you type stays in this browser, and one button copies all of it. */
(function(){
  var page=document.body.getAttribute('data-page')||'capstone';
  var boxes=[].slice.call(document.querySelectorAll('label.w textarea'));
  boxes.forEach(function(t){
    var k=page+':'+t.getAttribute('data-k');
    try{var v=localStorage.getItem(k);if(v)t.value=v}catch(e){}
    t.addEventListener('input',function(){try{localStorage.setItem(k,t.value)}catch(e){}});
  });
  var b=document.getElementById('copyall');
  if(!b)return;
  b.addEventListener('click',function(){
    var out=['Capstone problem: '+document.querySelector('h1').textContent.trim(),''];
    boxes.forEach(function(t){
      out.push(t.parentNode.querySelector('span').textContent.trim());
      out.push(t.value.trim()||'(not written yet)');
      out.push('');
    });
    var s=out.join('\n');
    function done(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy what I wrote'},1600)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(done,fallback)}else fallback();
    function fallback(){var a=document.createElement('textarea');a.value=s;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()}
  });
})();
