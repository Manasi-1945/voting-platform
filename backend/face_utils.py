from deepface import DeepFace
import numpy as np

def get_embedding(path):
    emb = DeepFace.represent(img_path=path, model_name="Facenet")
    return emb[0]["embedding"]

def match_face(e1, e2):
    e1 = np.array(e1)
    e2 = np.array(e2)

    dist = np.linalg.norm(e1 - e2)
    print("Distance:", dist)   # 🔥 DEBUG

    return dist < 1.0