const d=document.getElementById('drawer'),s=document.getElementById('scrim');
function toggleMenu(){d.classList.toggle('open');s.classList.toggle('open')}
document.getElementById('burger').addEventListener('click',toggleMenu);
s.addEventListener('click',toggleMenu);
