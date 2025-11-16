const modalCreate = document.getElementById("modalCreateProduto");
const btnOpenCreate = document.getElementById("btnOpenCreateModal");
const btnCancelCreate = document.getElementById("btnCancelCreate");
const btnSaveCreate = document.getElementById("btnSaveCreate");

// abrir modal
btnOpenCreate.onclick = () => {
  modalCreate.classList.remove("hidden");
};

// fechar modal
btnCancelCreate.onclick = () => {
  modalCreate.classList.add("hidden");
};

// Clicar fora fecha o modal
modalCreate.onclick = (e) => {
  if (e.target === modalCreate) modalCreate.classList.add("hidden");
};

// salvar novo produto
btnSaveCreate.onclick = async () => {
  const nome = document.getElementById("prodNome").value.trim();
  const preco = document.getElementById("prodPreco").value.trim();
  const tipo = document.getElementById("prodTipo").value.trim();
  const descricao = document.getElementById("prodDesc").value.trim();
  const img_url = document.getElementById("urlImgAddProd").value.trim();
  const disponibilidade = document.getElementById("add-disponibilidade").value.trim();

  if (!nome || !preco) {
    alert("Nome e preço são obrigatórios!");
    return;
  }

  try {
    const result = await window.backend.addProduto({
      nome: nome,
      preco: Number(preco),
      tipo:tipo,
      descricao:descricao,
      img_url: img_url,
      disponibilidade: disponibilidade
    });

    alert("Produto criado com sucesso!");

    modalCreate.classList.add("hidden");

    // se quiser atualizar a lista automaticamente:
    location.reload();

  } catch (err) {
    console.error(err);
    alert("Erro ao criar produto!");
  }
};
//***********************
//Combos
//***********************
const modalCreateCombo = document.getElementById("modalCreateCombo");
const btnOpenCreateCombo = document.getElementById("btnOpenCreateCombo");
const btnCancelCombo = document.getElementById("btnCancelCombo");
const btnSaveCombo = document.getElementById("btnSaveCombo");

const comboRecheios = document.getElementById("comboRecheios");
const addRecheioBtn = document.getElementById("addRecheio");

// abrir modal
btnOpenCreateCombo.onclick = () => modalCreateCombo.classList.remove("hidden");

// fechar modal
btnCancelCombo.onclick = () => modalCreateCombo.classList.add("hidden");

// clicar fora fecha
modalCreateCombo.onclick = (e) => {
  if (e.target === modalCreateCombo) modalCreateCombo.classList.add("hidden");
};

// criar campo de recheio
function addRecheioField() {
  const div = document.createElement("div");
  div.className = "flex gap-2";

  div.innerHTML = `
    <input class="flex-1 border rounded p-2" placeholder="Sabor / Recheio">
    <button class="bg-red-500 text-white px-2 rounded remove-rech">X</button>
  `;

  div.querySelector(".remove-rech").onclick = () => div.remove();

  comboRecheios.appendChild(div);
}

addRecheioBtn.onclick = addRecheioField;

// inicial com 1 sabor
addRecheioField();

// salvar combo
btnSaveCombo.onclick = async () => {
  const nome = document.getElementById("comboNome").value.trim();
  const img_url = document.getElementById("comboImg").value.trim();
  const qtd_max = Number(document.getElementById("comboQtdMax").value);
  const preco = Number(document.getElementById("comboPreco").value);
  const multiplicador = Number(document.getElementById("comboMultiplicador").value);
  const descricao = document.getElementById("comboDescricao").value.trim();
  const disponibilidade = document.getElementById("comboDisp").value === "true";

  const recheios = [...comboRecheios.querySelectorAll("input")]
    .map(i => i.value.trim())
    .filter(v => v !== "");

  if (!nome || !preco || !qtd_max || !multiplicador) {
    alert("Preencha todos os campos obrigatórios!");
    return;
  }

  try {
    const result = await window.backend.addCombo({
      nome,
      img_url,
      qtd_max,
      descricao,
      preco,
      multiplicador,
      recheios,
      disponibilidade
    });

    alert("Combo criado com sucesso!");
    modalCreateCombo.classList.add("hidden");
    location.reload();

  } catch (err) {
    console.error(err);
    alert("Erro ao criar combo.");
  }
};

//**************
//Bebidas
//**************

const listaBebidas = document.getElementById("listaBebidas");

const modalAdd = document.getElementById("modalAddBebida");
const modalEdit = document.getElementById("modalEditBebida");

const btnOpenAdd = document.getElementById("btnOpenAddBebida");
const btnCancelAdd = document.getElementById("cancelAddBebida");
const btnSaveAdd = document.getElementById("saveAddBebida");

const btnCancelEdit = document.getElementById("cancelEditBebida");
const btnSaveEdit = document.getElementById("saveEditBebida");

async function carregarBebidas() {
  const bebidas = await window.backend.getBebidas();

  listaBebidas.innerHTML = "";

  bebidas.forEach(bebida => {
    const card = document.createElement("div");
    card.className = "p-4 bg-white shadow rounded-lg border";
    card.innerHTML = `
      <h3 class="text-xl font-bold mb-1">${bebida.nome}</h3>
      <p class="text-gray-500">R$ ${bebida.preco}</p>

      <div class="flex gap-2 mt-4">
        <button class="editar px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700"
                data-id="${bebida.id}">
          Editar
        </button>

        <button class="remover px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                data-id="${bebida.id}">
          Remover
        </button>
      </div>
    `;
    listaBebidas.appendChild(card);
  });
}

carregarBebidas();

// abrir modal de adicionar
btnOpenAdd.onclick = () => modalAdd.classList.remove("hidden");

// fechar modal
btnCancelAdd.onclick = () => modalAdd.classList.add("hidden");

// salvar bebida
btnSaveAdd.onclick = async () => {
  const nome = document.getElementById("addBebidaNome").value.trim();
  const preco = document.getElementById("addBebidaPreco").value;

  if (!nome || !preco) return alert("Preencha tudo!");

  await window.backend.addBebida({ nome:nome, preco: preco });

  modalAdd.classList.add("hidden");
  carregarBebidas();
};

//Bebidas
document.addEventListener("click", async (e) => {

  // -------- EDITAR --------
  const btnEdit = e.target.closest(".editar");
  if (btnEdit) {

    const id = btnEdit.dataset.id;
    const bebida = await window.backend.getBebida(id);

    document.getElementById("editBebidaId").value = bebida.id;
    document.getElementById("editBebidaNome").value = bebida.nome;
    document.getElementById("editBebidaPreco").value = bebida.preco;

    modalEdit.classList.remove("hidden");

    // cancelar edição
    btnCancelEdit.onclick = () => modalEdit.classList.add("hidden");

    // salvar edição
    btnSaveEdit.onclick = async () => {
      const id = document.getElementById("editBebidaId").value;
      const nome = document.getElementById("editBebidaNome").value.trim();
      const preco = document.getElementById("editBebidaPreco").value;

      if (!nome || !preco) return alert("Preencha tudo!");

      await window.backend.updateBebida(id, { nome, preco });

      modalEdit.classList.add("hidden");
      carregarBebidas();
    };

    return; // <-- encerra apenas quando foi editar
  }


  // -------- REMOVER --------
  const btnRemove = e.target.closest(".remover");
  if (btnRemove) {
    if (!confirm("Deseja remover esta bebida?")) return;

    const id = btnRemove.dataset.id;
    await window.backend.deleteBebida(id);

    carregarBebidas();
    return;
  }

});
