
document.addEventListener('DOMContentLoaded',()=>{
 const toggle=document.querySelector('.menu-btn');
 const links=document.querySelector('.navlinks');
 if(toggle&&links){toggle.addEventListener('click',()=>{links.classList.toggle('open');toggle.setAttribute('aria-expanded',links.classList.contains('open')?'true':'false')})}
 const form=document.querySelector('#contact-form');
 if(form){form.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(form);const msg=`Hello Kharleel Tech Hub,%0A%0AMy name is ${encodeURIComponent(d.get('name'))}.%0AService: ${encodeURIComponent(d.get('service'))}%0AMessage: ${encodeURIComponent(d.get('message'))}%0APhone: ${encodeURIComponent(d.get('phone'))}`;window.open(`https://wa.me/2349030086299?text=${msg}`,'_blank')})}
});
