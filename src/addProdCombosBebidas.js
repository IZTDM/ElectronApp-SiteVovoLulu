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
