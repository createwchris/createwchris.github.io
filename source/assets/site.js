// mobile menu
const t=document.querySelector(".menu-toggle"),n=document.getElementById("navlinks");
if(t){t.addEventListener("click",()=>{const o=n.classList.toggle("open");t.setAttribute("aria-expanded",o)});n.addEventListener("click",e=>{if(e.target.closest("a"))n.classList.remove("open")})}
// images: drop a file named <name>.jpg/.png/.webp/.avif into /images and it appears automatically
const exts=["webp","jpg","jpeg","png","avif"];
function tryLoad(img,base,done){let i=0;const next=()=>{if(i>=exts.length){img.hidden=true;done&&done(false);return}img.src="/images/"+base+"."+exts[i++]};img.onerror=next;img.onload=()=>{img.hidden=false;done&&done(true)};next()}
document.querySelectorAll("img[data-img]").forEach(img=>tryLoad(img,img.dataset.img));
document.querySelectorAll("figure[data-img]").forEach(f=>{const img=f.querySelector("img");tryLoad(img,f.dataset.img,ok=>{if(ok)f.classList.add("has-img")})});

// shrink the header logo/bar once the visitor starts scrolling
const nav=document.querySelector(".nav");
if(nav){const f=()=>nav.classList.toggle("shrink",window.scrollY>40);f();window.addEventListener("scroll",f,{passive:true})}
