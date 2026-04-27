# Rap Lyric Lab (Next.js + Python Audio Analysis)

Application web orientée rap moderne (drill/trap/new wave) qui suit un workflow réaliste:

1. Upload d'instru (MP3/WAV)
2. Analyse audio (BPM, tonalité, énergie RMS, sections intro/drop/loop)
3. Définition de direction artistique
4. Génération d'un refrain + couplet rappables
5. Post-traitements: améliorer punchlines, simplifier flow, variation auto

## Stack

- **Frontend/Backend web**: Next.js 14 (App Router), Tailwind CSS
- **Analyse audio**: Python 3 + librosa
- **IA texte**: OpenAI Responses API

## Installation

### 1) Pré-requis

- Node.js 20+
- Python 3.10+
- ffmpeg recommandé (pour certains MP3)

### 2) Installer dépendances JS

```bash
npm install
```

### 3) Installer dépendances Python

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 4) Variables d'environnement

```bash
cp .env.example .env.local
```

Renseigner `OPENAI_API_KEY`.

### 5) Lancer

```bash
npm run dev
```

Ouvrir `http://localhost:3000`.

## Pipeline intelligent

- Le backend sauvegarde l'audio dans `public/uploads`.
- Le script `scripts/analyze_audio.py` extrait:
  - tempo (BPM)
  - tonalité + mode major/minor
  - RMS moyenne
  - sections temporelles (intro / drop / loop)
- Les features sont converties en description textuelle de vibe.
- Cette vibe est fusionnée avec les préférences utilisateur pour construire le prompt LLM.
- Le modèle renvoie un JSON structuré: refrain, couplet, adlibs, tips.

## Endpoints

- `POST /api/analyze` (multipart form-data: `audio`)
- `POST /api/generate` (JSON: `analysis`, `direction`, `variant`)
- `POST /api/transform` (JSON: `type`, `lyrics`)

## Notes qualité rap

- Génération orientée **phrases courtes/moyennes**
- Contraintes explicites sur **rimes internes / assonances / punchlines**
- Refrain répétitif et couplet calibré pour respiration
- Boutons dédiés pour ajuster l'impact et la rappabilité

## Dépannage (bug V1: "Échec analyse audio")

Si l'UI affiche `Échec analyse audio`, c'est généralement que le process Next.js ne trouve pas l'environnement Python/Librosa.

1. Dans le dossier du projet:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
npm run dev
```

2. Vérification rapide:

```bash
.venv/bin/python scripts/analyze_audio.py <chemin_vers_un_fichier.wav>
```

3. L'API tente automatiquement ces binaires Python (dans cet ordre):
   - `$PYTHON_BIN` (si défini)
   - `.venv/bin/python`
   - `python3`
   - `python`

En cas d'échec, un message détaillé est maintenant renvoyé côté UI (stderr + binaire testé).
