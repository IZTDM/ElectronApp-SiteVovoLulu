const { Router } = require("express");

function routes(db, storage) {
    const router = Router();
    const produtosCollection = db.collection("produtos");
    const bebidasCollection = db.collection("bebidas");
    const disponiveisCollection = db.collection("disponiveis");
    const combosCollection = db.collection("combos");

    async function getDisp() {
        try {
            const snapshot = await disponiveisCollection.get();
            const prod_disp = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            return { prod_disp };
        } catch (error) {
            return { error: error.message };
        }
    }

    router.get("/bebidas", async (req, res) => {
        try {
            const data = await bebidasCollection.get();
            const bebidas = data.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            res.json(bebidas);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post("/bebidas", async (req, res) => {
        try {
            const { preco, nome } = req.body;
            const docRef = await bebidasCollection.add({ nome, preco });
            res.status(201).json({ id: docRef.id });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get("/bebidas/:id", async (req, res) => {
        try {
            const doc = await bebidasCollection.doc(req.params.id).get();
            if (!doc.exists)
                return res.status(404).json({ error: "Produto não encontrado" });

            res.json({ id: doc.id, ...doc.data() });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    router.put("/bebidas/:id", async (req, res) => {
        try {
            const { nome, preco } = req.body;
            await bebidasCollection.doc(req.params.id).update({ nome: nome, preco: preco });
            res.json({ status: "sucess" });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete("/bebidas/:id", async (req, res) => {
        try {
            await bebidasCollection.doc(req.params.id).delete();
            res.json({ status: "sucess" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post("/produto", async (req, res) => {
        try {
            const { nome, preco, descricao, tipo, img_url, disponibilidade } = req.body;
            const docRef = await produtosCollection.add({
                nome,
                preco,
                descricao,
                tipo,
                img_url
            });

            if (disponibilidade) {
                const { prod_disp } = await getDisp();
                const jaExiste = prod_disp.some((p) => p.prod_id === docRef.id);

                if (!jaExiste) {
                    await disponiveisCollection.add({ prod_id: docRef.id, tipo: "produto" });
                }
            }

            res.status(201).json({ id: docRef.id });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.put("/produto/:id", async (req, res) => {
        try {
            const { nome, preco, descricao, tipo, img_url, disponibilidade } = req.body;

            await produtosCollection
                .doc(req.params.id)
                .update({ nome, preco, descricao, tipo, img_url });

            if (disponibilidade) {
                const { prod_disp } = await getDisp();
                const jaExiste = prod_disp.some((p) => p.prod_id === req.params.id);

                if (!jaExiste) {
                    await disponiveisCollection.add({ prod_id: req.params.id, tipo: "produto" });
                }
            } else {
                const { prod_disp } = await getDisp();
                const jaExiste = prod_disp.find((p) => p.prod_id === req.params.id);
                if (jaExiste) {
                    await disponiveisCollection.doc(jaExiste.id).delete();
                }
            }
            res.json({ message: "Produto atualizado!" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get("/produto/:id", async (req, res) => {
        try {
            const doc = await produtosCollection.doc(req.params.id).get();
            if (!doc.exists)
                return res.status(404).json({ error: "Produto não encontrado" });

            res.json({ id: doc.id, ...doc.data() });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get("/produto", async (req, res) => {
        try {
            const snapshot = await produtosCollection.get();
            const produtos = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

            res.json({ produtos });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });


    router.delete("/produto/:id", async (req, res) => {
        try {
            await produtosCollection.doc(req.params.id).delete();
            const { prod_disp } = await getDisp();
            const item = prod_disp.find((p) => p.prod_id === req.params.id);
            if (item) {
                await disponiveisCollection.doc(item.id).delete();
            }

            res.json({ message: "Produto deletado!" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get("/disponiveis", async (req, res) => {
        try {
            const data = await getDisp();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post("/disponiveis", async (req, res) => {
        try {
            const { prod_id, tipo } = req.body;
            const { prod_disp } = await getDisp();
            const jaExiste = prod_disp.find((p) => p.prod_id === prod_id);
            if (jaExiste) {
                return res.json({ sucesso: true, novoValor: true });
            }
            await disponiveisCollection.add({ prod_id, tipo });
            res.json({ sucesso: true, novoValor: true });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete("/disponiveis/:id", async (req, res) => {
        try {
            const { prod_disp } = await getDisp();
            const jaExiste = prod_disp.find((p) => p.prod_id === req.params.id);
            if (jaExiste) {
                await disponiveisCollection.doc(jaExiste.id).delete();
                return res.json({ sucesso: true, novoValor: false });
            }
            res.json({ sucesso: true, novoValor: false });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get("/combos", async (req, res) => {
        try {
            const snapshot = await combosCollection.get();
            const combos = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            res.json({ combos });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get("/combos/:id", async (req, res) => {
        try {
            const combo = await combosCollection.doc(req.params.id).get();
            if (!combo.exists)
                return res.status(404).json({ error: "Produto não encontrado" });

            res.json({ id: combo.id, ...combo.data() });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post("/combos", async (req, res) => {
        try {
            const { nome, img_url, qtd_max, descricao, preco, multiplicador, recheios, disponibilidade } = req.body;
            const docRef = await combosCollection.add({
                nome,
                img_url,
                qtd_max,
                descricao,
                preco,
                multiplicador,
                recheios,
                disponibilidade,
                tipo: "combos"
            });
            if (disponibilidade) {
                const { prod_disp } = await getDisp();
                const jaExiste = prod_disp.some((p) => p.prod_id === docRef.id);

                if (!jaExiste) {
                    await disponiveisCollection.add({ prod_id: docRef.id, tipo: "combos" });
                }
            }
            res.json({ message: docRef.id });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.put("/combos/:id", async (req, res) => {
        try {
            const { nome, img_url, qtd_max, descricao, preco, multiplicador, disponibilidade, recheios } = req.body;
            await combosCollection.doc(req.params.id).update({
                nome, img_url, qtd_max, descricao, preco, multiplicador, recheios, disponibilidade, tipo: "combos"
            });

            if (disponibilidade) {
                const { prod_disp } = await getDisp();
                const jaExiste = prod_disp.some((p) => p.prod_id === req.params.id);

                if (!jaExiste) {
                    await disponiveisCollection.add({ prod_id: req.params.id, tipo: "combos" });
                }
            } else {
                const { prod_disp } = await getDisp();
                const jaExiste = prod_disp.find((p) => p.prod_id === req.params.id);
                if (jaExiste) {
                    await disponiveisCollection.doc(jaExiste.id).delete();
                }
            }
            res.json({ message: "Combo atualizado!" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete("/combos/:id", async (req, res) => {
        try {
            await combosCollection.doc(req.params.id).delete();
            const { prod_disp } = await getDisp();
            const item = prod_disp.find((p) => p.prod_id === req.params.id);
            if (item) {
                await disponiveisCollection.doc(item.id).delete();
            }

            res.json({ message: "Combo deletado!" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post("/upload", async (req, res) => {
    try {
    const { v4: uuidv4 } = await import("uuid");
      const { fileName, base64 } = req.body;

      const buffer = Buffer.from(base64, "base64");
      const file = storage.file("uploads/" + fileName);

      // Gerar token de download
      const token = uuidv4();

      await file.save(buffer, {
        metadata: {
          metadata: {
            firebaseStorageDownloadTokens: token
          },
          contentType: "image/jpeg",
          cacheControl: "public,max-age=31536000"
        }
      });

      // URL com token incluso
      const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${storage.name}/o/${encodeURIComponent("uploads/" + fileName)}?alt=media&token=${token}`;

      res.json({ url: publicUrl });

    } catch (error) {
      console.log(error);
      res.status(500).json({ error: error.message });
    }
  });
    return router;
}

module.exports = routes;
