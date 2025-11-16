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
