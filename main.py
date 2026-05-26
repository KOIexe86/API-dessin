import sqlite3
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import json


app = FastAPI()
DB_PATH = "data/DataBase.db" # Le fichier sera stocké dans le volume

# Evite le CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialise et créer la db si elle existe pas
def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS dessins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titre TEXT NOT NULL,
                description TEXT,
                url TEXT NOT NULL,
                categories TEXT
            )
        """)
        conn.commit()

init_db()


# On définie a quoi ressemble un DessinsForm
class DessinsForm(BaseModel):
    titre: str
    url: str
    description: str | None = None # Optionnel, peut être vide
    categories: list[str] | None = None # Optionnel, peut être vide


# Route du post, on envoi un dessin a l'api
@app.post("/dessins/post/")
def addDB(infos: DessinsForm):

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()

        # On trasformer la list en text json
        json_categories = json.dumps(infos.categories)

        # On insère les données reçues dans la table SQLite
        cursor.execute(
            "INSERT INTO dessins (titre, url, description, categories) VALUES (?, ?, ?, ?)",
            (infos.titre, infos.url, infos.description, json_categories)
        )
        conn.commit()
    return [{"status": "ok", "message": "Le dessin a bien été ajouter"}]


# Route du get, on récupère les dessins entre deux index
@app.get("/dessins/get/{start_item_id}-{end_item_id}")
def fetchDB(start_item_id: int, end_item_id: int):
    result = []

    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row 
        cursor = conn.cursor()


        for i in range(start_item_id, end_item_id+1):
            # Résupère toutes les lignes avec l'id == i
            cursor.execute(f"SELECT * FROM dessins WHERE id = {i}")
            lignes = cursor.fetchall()

            for ligne in lignes:
                dictionaire = dict(ligne)

                if dictionaire["categories"]:
                    dictionaire["categories"] = json.loads(dictionaire["categories"])
                else:
                    dictionaire["categories"] = []
                result.append(dictionaire)

        return result


# Route du put, on modifie un dessin de l'api
@app.put("/dessins/put/{dessin_id}")
def modDB(dessin_id: int, infos: DessinsForm):

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()

        cursor.execute(f"SELECT id FROM dessins WHERE id = {dessin_id}")
        existe = cursor.fetchone()

        if not existe:
            return [{"status": "error", "message": f"Le dessin avec l'id {dessin_id} n'existe pas"}]

        # On trasformer la list en text json
        json_categories = json.dumps(infos.categories)

        # On insère les données reçues dans la table SQLite
        cursor.execute("""
            UPDATE dessins 
            SET titre = ?, url = ?, description = ?, categories = ? 
            WHERE id = ?
        """, (infos.titre, infos.url, infos.description, json_categories, dessin_id))
        
        conn.commit()
    return [{"status": "success", "message": f"Le dessin ID {dessin_id} ('{infos.titre}') a bien été mis à jour"}]

@app.delete("/dessins/delete/{dessin_id}")
def delDB(dessin_id: int):

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.cursor()

        cursor.execute(f"SELECT id FROM dessins WHERE id = {dessin_id}")
        existe = cursor.fetchone()

        if not existe:
            return [{"status": "error", "message": f"Le dessin avec l'id {dessin_id} n'existe pas"}]

        # On suprime le dessin de la table SQLite
        cursor.execute("DELETE FROM dessins WHERE id = ?", (dessin_id,))
        
        conn.commit()
    return [{"status": "success", "message": f"Le dessin ID {dessin_id} a bien suprimé"}]