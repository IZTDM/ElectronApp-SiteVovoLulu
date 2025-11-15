async function verificarDisponibilidade(id){
  const res = await window.backend.getDisponiveis();
  let ret = false;
  res.prod_disp.forEach(async (params) => {
    if(params.prod_id === id){
      ret = true;
    }
  });
  return ret;
}
document.addEventListener("DOMContentLoaded", async () => {
  const divProdutos = document.getElementById("Div-todos-produtos");
  const divCombos = document.getElementById("Div-todos-combos");
  const divBebidas = document.getElementById("Div-todos-bebidas");

  const resposta = await window.backend.getProdutos();
  const produtos = resposta?.produtos || [];

  const res_combos = await window.backend.getCombos();
  console.log("Combos -> ", res_combos);
  const combos = res_combos?.combos || [];

  const res_bebidas = await window.backend.getBebidas();
  console.log("Bebidas -> ", res_bebidas);
  const bebidas = res_bebidas || [];


  console.log(produtos);
  produtos.forEach(async (produto) => {
    const card = document.createElement("div");
    card.className = "product-card bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition";
    card.dataset.categoria = produto.tipo.toLowerCase();
    card.dataset.id = produto.id;
    const disponivel = await verificarDisponibilidade(produto.id);

    card.innerHTML = `
        <div class="h-100" id="${produto.id}">
        <img alt="${produto.nome}" class="w-full h-100 object-cover rounded-t-xl" src="${produto.img_url}" />
        </div>
        <div class="p-4">
        <h3 class="font-bold text-xl mb-2">${produto.nome}</h3>
        <p class="text-gray-600 mb-4">${produto.descricao}</p>
        <div class="flex justify-between items-center">
        <span class="font-bold text-lg">R$ ${produto.preco}</span>
        <div class="flex items-center">
        <button class="quantity-btn minus bg-[#5C4033] text-white w-8 h-8 rounded-l-full">-</button>
        <span class="quantity bg-[#FCEBD5] w-10 h-8 flex items-center justify-center">1</span>
        <button class="quantity-btn plus bg-[#5C4033] text-white w-8 h-8 rounded-r-full">+</button>
        </div>
        </div>
        <button class="disponiblidade mt-4 w-full bg-[#3C6E47] text-white py-2 rounded-full font-semibold hover:bg-[#2d5536] transition">
        Disponibilidade: ${disponivel}
        </button>
        <button class="editar-produto mt-2 w-full bg-blue-600 text-white py-2 rounded-full font-semibold hover:bg-blue-700 transition">
          Editar
</button>

      </div>
      `;
    divProdutos.appendChild(card);

  });
  combos.forEach(async (produto) => {
    const disponivel = await verificarDisponibilidade(produto.id);
    // supondo que produto.multiplicador.valor = 40 (ex: combo40)
    const comboId = `combo${produto.id}-modal`;
    const comboNome = produto.nome;
    const sabores = produto.sabores || []; // array com strings dos sabores disponíveis

    // cria o container principal do modal
    const modal = document.createElement("div");
    modal.className = "fixed inset-0 z-[60] hidden";
    modal.id = comboId;
    modal.dataset.prodId = produto.id;

    modal.innerHTML = `
<div class="absolute inset-0 bg-black bg-opacity-50" data-overlay="${comboId}"></div>
<div class="relative z-[61] flex items-start justify-center min-h-screen p-4">
  <div class="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 relative">
    <button aria-label="Fechar" class="absolute top-3 right-3 text-gray-500 hover:text-gray-700" id="close-${comboId}">
      <i class="fas fa-times text-2xl"></i>
    </button>
    <h2 class="title-font text-2xl font-bold mb-1">Monte seu Combo (${produto.qtd_max} unidades)</h2>
    <p class="text-sm text-gray-600 mb-4">
      Adicione de 5 em 5 por sabor. 
      <span class="font-semibold" id="${comboId}-counter">Selecionados: 0/${produto.qtd_max}</span>
    </p>
    <form class="space-y-3" id="${comboId}-form" data-step="${produto.multiplicador}">
      ${produto.recheios.map(flavor => `
        <div class="flex items-center justify-between p-3 rounded-lg border bg-white">
          <span>${flavor}</span>
          <div class="flex items-center">
            <button class="combo-minus bg-[#5C4033] text-white w-8 h-8 rounded-l-full" data-flavor="${flavor}" type="button">-</button>
            <span class="combo-qty bg-[#FCEBD5] w-12 h-8 flex items-center justify-center" data-flavor="${flavor}">0</span>
            <button class="combo-plus bg-[#5C4033] text-white w-8 h-8 rounded-r-full" data-flavor="${flavor}" type="button">+</button>
          </div>
        </div>
      `).join('')}
      <button class="add-to-cart mt-4 w-full bg-[#3C6E47] opacity-50 cursor-not-allowed text-white py-3 rounded-full font-semibold transition " disabled id="${comboId}-add">
        Disponibilidade: ${disponivel}
      </button>
    </form>
  </div>
</div>
`;


    document.body.appendChild(modal); // adiciona o modal no body

    // adiciona também o card do combo
    const card = document.createElement("div");
    card.className = "product-card bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition";
    card.dataset.categoria = "combos";
    modal.dataset.id = produto.id;

    card.innerHTML = `
        <div class="h-100" id="${produto.id}">
          <img alt="${comboNome}" class="w-full h-100 object-cover rounded-t-xl" src="${produto.img_url}" />
        </div>
        <div class="p-4">
          <h3 class="font-bold text-xl mb-2">${comboNome}</h3>
          <p class="text-gray-600 mb-4">${produto.descricao}</p>
          <span class="font-bold text-lg">R$ ${produto.preco}</span>
          <button class="disponivel mt-4 w-full bg-[#3C6E47] text-white py-2 rounded-full font-semibold hover:bg-[#2d5536] transition" data-target="${comboId}">
          Disponibilidade: ${disponivel}
          </button>
          <button class="open modal  mt-4 w-full bg-[#3C6E47] text-white py-2 rounded-full font-semibold hover:bg-[#2d5536] transition" data-target="${comboId}">
          Ver mais detalhes
          </button>
        </div>
      `;
    divCombos.appendChild(card);
  });
});
// ==========================
// ABRIR MODAL "VER MAIS DETALHES"
// ==========================
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".open.modal");
  if (!btn) return;

  const modalId = btn.dataset.target;
  const modal = document.getElementById(modalId);

  if (modal) modal.classList.remove("hidden");
});

// Fechar modal ao clicar no fundo ou botão X
document.addEventListener("click", (e) => {
  if (e.target.dataset.overlay) {
    document.getElementById(e.target.dataset.overlay).classList.add("hidden");
  }

  if (e.target.id.startsWith("close-")) {
    const id = e.target.id.replace("close-", "");
    document.getElementById(id).classList.add("hidden");
  }
});
document.addEventListener("click", async (e) => {
  const btn = e.target.closest(".disponiblidade, .disponivel");
  if (!btn) return;

  const card = btn.closest(".product-card");
  const id = card.dataset.id;

  const confirma = confirm("Deseja realmente alterar a disponibilidade?");
  if (!confirma) return;

  const atual = btn.innerText.includes("true");
  const novo = !atual;

  try {
    await window.backend.alterarDisponibilidade(id, novo);
    btn.innerText = "Disponibilidade: " + novo;
    alert("Disponibilidade alterada com sucesso!");
  } catch (err) {
    alert("Erro ao alterar disponibilidade!");
    console.error(err);
  }
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".editar-produto");
  if (!btn) return;

  const card = btn.closest(".product-card");
  const id = card.dataset.id;

  // pega infos do card
  const nome = card.querySelector("h3").innerText;
  const desc = card.querySelector("p").innerText;
  const preco = card.querySelector("span.font-bold").innerText.replace("R$ ","");
  const img = card.querySelector("img").src;

  // pega disponibilidade atual
  const dispBtn = card.querySelector(".disponiblidade, .disponivel");
  const disponibilidade = dispBtn.innerText.includes("true") ? "true" : "false";

  // preenche modal
  document.getElementById("edit-id").value = id;
  document.getElementById("edit-nome").value = nome;
  document.getElementById("edit-desc").value = desc;
  document.getElementById("edit-preco").value = preco;
  document.getElementById("edit-img").value = img;
  document.getElementById("edit-disponibilidade").value = disponibilidade;

  document.getElementById("modal-editar").classList.remove("hidden");
});
document.getElementById("salvar-edit").addEventListener("click", async (e) => {
  e.preventDefault();

  const id = document.getElementById("edit-id").value;
  const nome = document.getElementById("edit-nome").value;
  const desc = document.getElementById("edit-desc").value;
  const preco = document.getElementById("edit-preco").value;
  const img = document.getElementById("edit-img").value;
  const disponibilidade = document.getElementById("edit-disponibilidade").value === "true";

  try {
    await window.backend.updateProduto(id,{
      nome: nome,
      descricao: desc,
      img_url: img,
      preco: preco,
      tipo: "Salgados", // Ou seu tipo real
      disponibilidade: disponibilidade
    });

    alert("Item atualizado!");
    location.reload();
  } catch (error) {
    alert("Erro ao salvar!");
    console.error(error);
  }
});


document.getElementById("fechar-edit").addEventListener("click", () => {
  document.getElementById("modal-editar").classList.add("hidden");
});
