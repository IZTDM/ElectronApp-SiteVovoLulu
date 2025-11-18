let selectedImage;
async function verificarDisponibilidade(id) {
  const res = await window.backend.getDisponiveis();
  let ret = false;
  res.prod_disp.forEach(async (params) => {
    if (params.prod_id === id) {
      ret = true;
    }
  });
  return ret;
}
document.addEventListener("DOMContentLoaded", async () => {
  const divProdutos = document.getElementById("Div-todos-produtos");
  const divCombos = document.getElementById("Div-todos-combos");


  const resposta = await window.backend.getProdutos();
  const produtos = resposta?.produtos || [];

  const res_combos = await window.backend.getCombos();
  const combos = res_combos?.combos || [];

  const res_bebidas = await window.backend.getBebidas();
  console.log("Bebidas -> ", res_bebidas);
  const bebidas = res_bebidas || [];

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
        <button data-id=${produto.id} class="disponibilidade mt-4 w-full bg-[#3C6E47] text-white py-2 rounded-full font-semibold hover:bg-[#2d5536] transition">
        Disponibilidade: ${disponivel}
        </button>
        <button class="editar-produto mt-2 w-full bg-blue-600 text-white py-2 rounded-full font-semibold hover:bg-blue-700 transition">
          Editar
</button>
<button class="remover-produto mt-2 w-full bg-red-600 text-white py-2 rounded-full hover:bg-red-700 transition" data-id="${produto.id}">
  Remover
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
<div class="absolute inset-0 bg-black/50" data-overlay="${comboId}"></div>

<div class="relative z-[61] flex items-center justify-center min-h-screen p-4">
  <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">

    <!-- HEADER -->
    <div class="px-6 py-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
      <h2 class="text-2xl font-bold">${comboNome}</h2>
      <button aria-label="Fechar" 
              id="close-${comboId}"
              class="text-gray-500 hover:text-gray-700">
        fechar✖
      </button>
    </div>

    <!-- BODY (SCROLL) -->
    <div class="p-6 space-y-4 overflow-y-auto max-h-[70vh]">

      <!-- IMAGEM -->
      <img src="${produto.img_url}" 
           alt="${comboNome}"
           class="w-full h-56 object-cover rounded-lg" />

      <!-- DESCRIÇÃO -->
      <p class="text-gray-700 text-sm">${produto.descricao}</p>

      <!-- PREÇO -->
      <div class="bg-gray-100 p-3 rounded-lg">
        <p><span class="font-semibold">Preço:</span> R$ ${produto.preco}</p>
      </div>

      <!-- QTD MAX -->
      <div class="bg-gray-100 p-3 rounded-lg">
        <p><span class="font-semibold">Quantidade máxima:</span> ${produto.qtd_max}</p>
      </div>

      <!-- RECHEIOS / SABORES -->
      <div>
        <h3 class="font-semibold text-lg mb-2">Sabores Disponíveis:</h3>
        <ul class="list-disc list-inside space-y-1">
          ${produto.recheios.map(r => `
            <li class="text-gray-700">${r}</li>
          `).join("")}
        </ul>
      </div>

      <!-- DISPONIBILIDADE -->
      <div class="bg-gray-100 p-3 rounded-lg">
        <p>
          <span class="font-semibold">Disponível:</span>
          ${disponivel ?
        `<span data-prod-id=${produto.id} class='disp-status text-green-600 font-bold'>Sim</span>`:
        `<span data-prod-id=${produto.id} class='disp-status text-red-600 font-bold'>Não</span>`
      }
        </p>
      </div>

    </div>

    <!-- FOOTER FIXO -->
    <div class="px-6 py-4 border-t bg-white flex gap-3 sticky bottom-0">

      <button 
        class="editar-combo w-full bg-blue-600 text-white py-2 rounded-full hover:bg-blue-700 transition"
        data-id="${produto.id}">
        Editar
      </button>

      <button 
        class="alterar-disp w-full bg-yellow-600 text-white py-2 rounded-full hover:bg-yellow-700 transition"
        data-id="${produto.id}">
        Alterar Disponibilidade
      </button>
      <button class="remover-combo mt-2 w-full bg-red-600 text-white py-2 rounded-full hover:bg-red-700 transition" data-id="${produto.id}">
  Remover
</button>

    </div>

  </div>
</div>
`;


    // adiciona o modal no body
    document.body.appendChild(modal);

    //Adiciona o evento para alterar a disponibilidade
    modal.querySelector(".alterar-disp").addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      alterarDisponibilidade(id);
    });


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
          <button data-id="${produto.id}" class="alterar-disp disponivel mt-4 w-full bg-[#3C6E47] text-white py-2 rounded-full font-semibold hover:bg-[#2d5536] transition" data-target="${comboId}">
          Disponibilidade: ${disponivel}
          </button>
          <button class="open modal  mt-4 w-full bg-[#3C6E47] text-white py-2 rounded-full font-semibold hover:bg-[#2d5536] transition" data-target="${comboId}">
          Ver mais detalhes
          </button>
          <button class="remover-combo mt-2 w-full bg-red-600 text-white py-2 rounded-full hover:bg-red-700 transition" data-id="${produto.id}">
  Remover
</button>
        </div>
      `;
    divCombos.appendChild(card);
  });
});
// ==========================
// ABRIR MODAL "VER MAIS DETALHES"
// ==========================
document.addEventListener("click", async (e) => {
  const btn_openModal = e.target.closest(".open.modal");
  if (btn_openModal) {

  const modalId = btn_openModal.dataset.target;
  const modal = document.getElementById(modalId);

  if (modal) modal.classList.remove("hidden");
  }
// Fechar modal ao clicar no fundo ou botão X
  if (e.target.dataset.overlay) {
    document.getElementById(e.target.dataset.overlay).classList.add("hidden");
  }

  if (e.target.id.startsWith("close-")) {
    const id = e.target.id.replace("close-", "");
    document.getElementById(id).classList.add("hidden");
  }

  const btn = e.target.closest(".disponibilidade, .disponivel");
  if (btn) {

  const card = btn.closest(".product-card");
  const id = card.dataset.id || e.target.dataset.id;

  try {
    await alterarDisponibilidade(id);
    // não atualizar aqui — a função já faz
  } catch (err) {
    alert("Erro ao alterar disponibilidade!");
    console.error(err);
  }
}
  const editC_btn = e.target.closest(".editar-produto");
  if (editC_btn) {

  const card = editC_btn.closest(".product-card");
  const id = card.dataset.id;

  // pega infos do card
  const nome = card.querySelector("h3").innerText;
  const desc = card.querySelector("p").innerText;
  const preco = card.querySelector("span.font-bold").innerText.replace("R$ ", "");
  const img = card.querySelector("img").src;
  const tipo = card.dataset.categoria;

  // pega disponibilidade atual
  const dispBtn = card.querySelector(".disponibilidade, .disponivel");
  const disponibilidade = dispBtn.innerText.includes("true") ? "true" : "false";

  // preenche modal
  document.getElementById("edit-id").value = id;
  document.getElementById("edit-nome").value = nome;
  document.getElementById("edit-tipo").value = tipo;
  document.getElementById("edit-desc").value = desc;
  document.getElementById("edit-preco").value = preco;
  document.getElementById("edit-img").value = img;
  document.getElementById("edit-disponibilidade").value = disponibilidade;

  document.getElementById("modal-editar").classList.remove("hidden");
  }

document.getElementById("salvar-edit").addEventListener("click", async (e) => {

  const id = document.getElementById("edit-id").value;
  const nome = document.getElementById("edit-nome").value;
  const tipo = document.getElementById("edit-tipo").value;
  const desc = document.getElementById("edit-desc").value;
  const preco = document.getElementById("edit-preco").value;
  const img = document.getElementById("edit-img").value;
  const disponibilidade = document.getElementById("edit-disponibilidade").value === "true";

  try {
    await window.backend.updateProduto(id, {
      nome: nome,
      descricao: desc,
      img_url: img,
      preco: preco,
      tipo: tipo,
      disponibilidade: disponibilidade
    });

    alert("Item atualizado!");
    location.reload();
  } catch (error) {
    alert("Erro ao salvar!");
    console.error(error);
  }
});
  const btn_close = e.target.closest(".remover-combo");
  if (btn_close){

  const combo_id = btn_close.dataset.id;

  if (!confirm("Tem certeza que deseja remover este Combo?")) return;

  try {
    const resposta = await window.backend.deleteCombo(combo_id);

    if(!resposta || resposta.message !== "Combo deletado!"){
      alert("Erro ao remover Combo");
      return;
    }

    alert("Combo removido!");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Erro ao comunicar com o backend");
  }
  }

  const btn_produto = e.target.closest(".remover-produto");
  if (btn_produto){

  const produto_id = btn_produto.dataset.id;

  if (!confirm("Tem certeza que deseja remover este produto?")) return;

  try {
    const resposta = await window.backend.deleteProduto(produto_id);

    if (!resposta || resposta.message !== "Produto deletado!") {
      alert("Erro ao remover produto");
      return;
    }

    alert("Produto removido!");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Erro ao comunicar com o backend");
  }
}
 const choose_img = e.target.closest(".chooseImg");


 if(choose_img){
    const file = await window.backend.selectImage();
    if(!file) return;
    
    selectedImage = file;
    choose_img.innerText = file.fileName;
  }
  
  const upload_img = e.target.closest(".uploadImg");
  
  if (upload_img) {
  console.log(selectedImage);
    if (!selectedImage) {
        alert("Selecione uma imagem antes!");
        return;
    }

    try {
        const response = await window.backend.uploadImg({
            fileName: selectedImage.fileName,
            base64: selectedImage.base64
        });

        const result = await response;
        console.log("URL final:", result);
        document.querySelector(`#${upload_img.value}`).value = result.url;

    } catch(error){
      console.log("erro:", error.message);
  return "https://firebasestorage.googleapis.com/v0/b/sitevovolulu.firebasestorage.app/o/imagensProdutos%2FCombo.png?alt=media&token=70744690-f579-4da4-af6b-db6d5a47f442";
}
 }
});

document.getElementById("fechar-edit").addEventListener("click", () => {
  document.getElementById("modal-editar").classList.add("hidden");
});

//Função para abrir o modal e editar o combo
document.addEventListener("click", async (e) => {
  e.preventDefault()
  const btn = e.target.closest(".editar-combo");
  if (!btn) return;

  const id = btn.dataset.id;

  // buscar combo completo do backend
  const combo = await window.backend.getCombo(id);

  // preencher modal
  document.getElementById("editc-id").value = id;
  document.getElementById("editc-nome").value = combo.nome;
  document.getElementById("editc-desc").value = combo.descricao;
  document.getElementById("editc-preco").value = combo.preco;
  document.getElementById("editc-img").value = combo.img_url;
  document.getElementById("editc-qtd").value = combo.qtd_max;
  document.getElementById("editc-mult").value = combo.multiplicador;
  document.getElementById("editc-recheios").value = combo.recheios.join(", ");
  document.getElementById("editc-disponibilidade").value = combo.disponivel ? "true" : "false";

  document.getElementById("modal-editar-combo").classList.remove("hidden");
});

//Fechar o modo de edição 
document.getElementById("close-modal-editar-combo").addEventListener("click", () => {
  document.getElementById("modal-editar-combo").classList.add("hidden");
});

document.addEventListener("click", (e) => {
  if (e.target.dataset.overlay === "modal-editar-combo") {
    document.getElementById("modal-editar-combo").classList.add("hidden");
  }
});

//Enviar dados do combo
document.getElementById("salvar-edit-combo").addEventListener("click", async (e) => {
  e.preventDefault();

  const id = document.getElementById("editc-id").value;

  const dados = {
    nome: document.getElementById("editc-nome").value,
    descricao: document.getElementById("editc-desc").value,
    preco: document.getElementById("editc-preco").value,
    img_url: document.getElementById("editc-img").value,
    qtd_max: Number(document.getElementById("editc-qtd").value),
    multiplicador: Number(document.getElementById("editc-mult").value),
    recheios: document.getElementById("editc-recheios").value.split(",").map(s => s.trim()),
    disponibilidade: document.getElementById("editc-disponibilidade").value === "true"
  };

  // envia ao backend
  await window.backend.updateCombo(id, dados);

  alert("Combo atualizado!");
  location.reload();
});

//Alterar disponibilidades
async function alterarDisponibilidade(prodId) {
  const confirmar = confirm("Deseja realmente alterar a disponibilidade deste item?");
  if (!confirmar) return;

  try {
    const estavaDisponivel = await verificarDisponibilidade(prodId);

    let resposta;

    if (estavaDisponivel) {
      resposta = await window.backend.removerDisponibilidade(prodId);
    } else {
      const card = document.querySelector(`[data-id="${prodId}"]`);
      const tipo = card?.dataset?.categoria ?? "combos";
      resposta = await window.backend.deixarDisponivel({ prod_id: prodId, tipo });
    }

    if (!resposta || !resposta.sucesso) {
      alert("Erro ao alterar disponibilidade");
      return;
    }

    const novoValor = resposta.novoValor;
    // atualizar botão do card
    const cardBtn =
  document.querySelector(`button.disponibilidade[data-id="${prodId}"]`) ||
  document.querySelector(`button.disponivel[data-id="${prodId}"]`);

  if (cardBtn) cardBtn.innerText = "Disponibilidade: " + novoValor;
  
  // atualizar botão do modal
  const modalBtn = document.querySelector(`button.alterar-disp[data-id="${prodId}"]`);
  if (modalBtn) modalBtn.innerText = "Disponibilidade: " + novoValor;
  
  // atualizar texto via span no modal, se existir
  const modalStatus = document.querySelector(`.disp-status[data-prod-id="${prodId}"] `);
    if (modalStatus) {
      modalStatus.innerHTML = novoValor
        ? "<span class='text-green-600 font-bold'>Sim</span>"
        : "<span class='text-red-600 font-bold'>Não</span>";
    }

    alert("Disponibilidade alterada!");

  } catch (err) {
    console.error(err);
    alert("Erro ao comunicar com backend");
  }
}

