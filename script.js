// ⚠️ Troque pelo número de WhatsApp da empresa (com indicativo, sem + nem espaços)
const WHATSAPP = "244900000000";

const items = [
  {id:1,cat:"burger",name:"Hambúrguer Normal",desc:"Simples e saboroso, feito na hora com pão macio.",price:4500,img:"img/normal.jpg"},
  {id:2,cat:"burger",name:"Hambúrguer Agridoce",desc:"Blend suculento com molho agridoce e cebola crocante.",price:5000,img:"img/agridoce.jpg"},
  {id:3,cat:"menu",badge:"Carro-chefe",name:"Menu Madrinha",desc:"Sabor marcante, bacon e muito molho! Acompanha batatas fritas.",price:5500,img:"img/madrinha.jpg"},
  {id:4,cat:"menu",badge:"Premium",name:"Menu Premium",desc:"Blend suculento, queijo derretido, molho especial e muito mais. Acompanha batatas fritas.",price:6000,img:"img/premium.jpg"},
  {id:5,cat:"menu",badge:"Clássico",name:"Clássico da Casa",desc:"O clássico que nunca falha: simples, irresistível e feito para todos os momentos.",price:7000,img:"img/classico.jpg"}
];
const kz = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " Kz";
const $ = id => document.getElementById(id);
let cart = {};
try { cart = JSON.parse(localStorage.getItem("madrinha-cart")) || {}; } catch (e) {}

const waBase = `https://wa.me/${WHATSAPP}`;
$("waLink").href = $("waFloat").href = waBase + "?text=" + encodeURIComponent("Olá! Gostaria de fazer um pedido.");

function drawMenu(c) {
  $("menuGrid").innerHTML = items.filter(i => c === "all" || i.cat === c).map(i => `
    <article class="card rv">
      <div class="ph"><img src="${i.img}" alt="${i.name}" loading="lazy">${i.badge ? `<span class="badge">${i.badge}</span>` : ""}</div>
      <div class="body"><h3>${i.name}</h3><p>${i.desc}</p>
      <button class="add" data-id="${i.id}"><span>Adicionar ao pedido</span><b>${kz(i.price)}</b></button></div>
    </article>`).join("");
  reveal();
}
$("chips").onclick = e => {
  if (!e.target.dataset.c) return;
  [...$("chips").children].forEach(b => b.classList.toggle("on", b === e.target));
  drawMenu(e.target.dataset.c);
};

function render() {
  const ids = Object.keys(cart);
  let total = 0, count = 0;
  $("cartItems").innerHTML = ids.length ? ids.map(id => {
    const i = items.find(x => x.id == id), q = cart[id];
    total += i.price * q; count += q;
    return `<div class="line"><img src="${i.img}" alt=""><div class="info"><b>${i.name}</b>${kz(i.price * q)}</div>
      <div class="qty"><button data-m="${id}" aria-label="Menos">−</button><span>${q}</span><button data-p="${id}" aria-label="Mais">+</button></div></div>`;
  }).join("") : '<p class="empty">O carrinho está vazio 🍔<br>Escolha um hambúrguer no menu.</p>';
  $("cartTotal").textContent = kz(total);
  $("cartCount").textContent = count;
}
function save() { try { localStorage.setItem("madrinha-cart", JSON.stringify(cart)); } catch (e) {} render(); }
function toggle(on) { $("drawer").classList.toggle("on", on); $("overlay").classList.toggle("on", on); }
function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 1800); }

document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) return;
  if (t.dataset.id) {
    cart[t.dataset.id] = (cart[t.dataset.id] || 0) + 1; save();
    toast("✓ " + items.find(x => x.id == t.dataset.id).name + " adicionado");
    $("openCart").classList.remove("bump"); void $("openCart").offsetWidth; $("openCart").classList.add("bump");
  }
  if (t.dataset.p) { cart[t.dataset.p]++; save(); }
  if (t.dataset.m) { if (--cart[t.dataset.m] <= 0) delete cart[t.dataset.m]; save(); }
  if (t.closest("#nav")) $("nav").classList.remove("on");
});
$("openCart").onclick = () => toggle(true);
$("closeCart").onclick = $("overlay").onclick = () => toggle(false);
$("burger").onclick = () => $("nav").classList.toggle("on");
addEventListener("scroll", () => $("top").classList.toggle("s", scrollY > 20), { passive: true });

$("checkout").onclick = () => {
  const ids = Object.keys(cart);
  if (!ids.length) return toast("Adicione um hambúrguer ao carrinho");
  const name = $("cName").value.trim(), addr = $("cAddr").value.trim();
  if (!name || !addr) return toast("Preencha o nome e a morada");
  let total = 0;
  const lines = ids.map(id => {
    const i = items.find(x => x.id == id), q = cart[id];
    total += i.price * q;
    return `• ${q}x ${i.name} — ${kz(i.price * q)}`;
  });
  const msg = `*Novo pedido — Hambúrguer da Madrinha*\n\n${lines.join("\n")}\n\n*Total:* ${kz(total)}\n*Cliente:* ${name}\n*Entrega:* ${addr}`;
  window.open(`${waBase}?text=${encodeURIComponent(msg)}`, "_blank");
};

function reveal() {
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .12 });
  document.querySelectorAll(".rv:not(.in)").forEach(el => io.observe(el));
}
document.querySelectorAll(".features .f,.about>*,.steps>div,.head,.gallery img").forEach(el => el.classList.add("rv"));
drawMenu("all");
render();
