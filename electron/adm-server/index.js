const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const routes = require("./routes");


const serviceAccount = require("./firebase-connection.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "sitevovolulu.firebasestorage.app"
});

const db = admin.firestore();
const storage = admin.storage().bucket(); 
const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb"}));
app.use(express.json({ limit: "50mb", extended: true }));


app.use("/api", routes(db,storage));

const PORT = process.env.PORT || 3000 ;
app.listen(PORT, () => console.log(`Escutando o servidor na porta ${PORT}`));