from typing import Dict, Any, Optional, List
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import json

# Initialize FastAPI app early so any decorators above won't fail
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

try:
    import joblib  # type: ignore
except Exception:  # pragma: no cover
    joblib = None  # type: ignore


@app.get('/predict', response_class=HTMLResponse)
def predict_help():
    return (
        "<html><body>"
        "<h3>/predict expects POST with JSON</h3>"
        "<pre>{\n  \"marks\": { \"maths\": 90, \"physics\": 85, \"biology\": 80, \"social\": 75 },\n  \"answers\": { \"1\": 4, \"2\": 5, ... }\n}</pre>"
        "<p>Use curl:</p>"
        "<pre>curl -X POST http://127.0.0.1:8000/predict -H \"Content-Type: application/json\" -d \"{\\\"marks\\\":{\\\"maths\\\":90,\\\"physics\\\":85,\\\"biology\\\":80,\\\"social\\\":75},\\\"answers\\\":{\\\"1\\\":4,\\\"2\\\":5}}\"</pre>"
        "</body></html>"
    )

# --- Mappings matching your dataset schema ---
INTEREST_MAP = {
    'Solving puzzles or Sudoku': 1,
    'Doing science experiments or watching science shows': 2,
    'Drawing, painting, writing, or performing arts': 3,
    'Thinking about business ideas, trading, or money matters': 4,
    'Fixing gadgets or doing practical work': 5,
}

FREETIME_MAP = {
    'Play with numbers or coding games': 1,
    'Read about animals, medicine, or nature': 2,
    'Make creative art or social media content': 3,
    'Watch motivational business/startup stories': 4,
    'Learn a practical skill (cooking, carpentry, repair, design)': 5,
}

FAVSUB_MAP = {
    'Maths': 1,
    'Science (Physics/Chemistry)': 2,
    'Biology': 3,
    'Social Studies/Commerce': 4,
    'Arts/Creativity': 5,
}

CAREER_MAP = {
    'Engineer': 1,
    'Doctor': 2,
    'Entrepreneur': 3,
    'Artist': 4,
    'Business person': 3,
    'Skilled worker': 5,
}

HIGHER_STUDIES_MAP = {
    'Higher studies (long path)': 1,
    'Short skill-based training': 0,
}

EXAMS_MAP = {
    'Yes': 2,
    'Maybe': 1,
    'No': 0,
}

EARNING_MAP = {
    'Earn quickly': 0,
    'Grow slowly but steadily': 1,
}

IDENTITY_MAP = {
    'Problem-solver': 1,
    'Healer': 2,
    'Creator': 3,
    'Business leader': 4,
    'Skilled worker': 5,
}


class QuizPayload(BaseModel):
    marks: Dict[str, Any]
    answers: Dict[str, Any]


def choose_career_asp(answers: Dict[str, Any]) -> str:
    mapping = [
        (18, 'Engineer'),
        (19, 'Doctor'),
        (20, 'Entrepreneur'),
        (21, 'Artist'),
        (22, 'Skilled worker'),
    ]
    for qid, label in mapping:
        if answers.get(str(qid)) == 'Yes' or answers.get(qid) == 'Yes':
            return label
    for qid, label in mapping:
        if answers.get(str(qid)) == 'Maybe' or answers.get(qid) == 'Maybe':
            return label
    return ''


def encode_features(payload: QuizPayload) -> Dict[str, Any]:
    a = payload.answers
    # answers keys might be int or str; support both
    def g(k):
        return a.get(k, a.get(str(k)))

    features: Dict[str, Any] = {}
    # Marks
    features['Marks_Math'] = int(payload.marks.get('maths', 0) or 0)
    # Physics not asked in quiz answers; using marks
    features['Marks_Sci'] = int(payload.marks.get('physics', 0) or 0)
    # Chemistry separated to its own field
    features['Marks_Chem'] = int(payload.marks.get('chemistry', 0) or 0)
    features['Marks_Bio'] = int(payload.marks.get('biology', 0) or 0)

    # Scales
    features['Conf_Math'] = int(g(1) or 0)
    features['Conf_Sci'] = int(g(2) or 0)
    features['Conf_Bio'] = int(g(3) or 0)
    features['Conf_Comm'] = int(g(4) or 0)
    features['Conf_Arts'] = int(g(5) or 0)

    # MCQs/categoricals
    features['Interest'] = int(INTEREST_MAP.get(g(6), 0))
    features['FreeTime'] = int(FREETIME_MAP.get(g(7), 0))
    features['FavSub'] = int(FAVSUB_MAP.get(g(8), 0))

    # Aptitude scales
    features['Apt_Hands'] = int(g(9) or 0)
    features['Apt_Logic'] = int(g(10) or 0)
    features['Apt_Team'] = int(g(11) or 0)
    features['Apt_Creative'] = int(g(12) or 0)
    features['Apt_Struct'] = int(g(13) or 0)
    features['Apt_Speak'] = int(g(14) or 0)

    # CareerAsp based on yes/no/maybe block
    features['CareerAsp'] = int(CAREER_MAP.get(choose_career_asp(payload.answers), 0))
    features['Stability'] = int(g(23) or 0)
    features['HigherStudies'] = int(HIGHER_STUDIES_MAP.get(g(24), 0))
    features['Exams'] = int(EXAMS_MAP.get(g(25), 0))
    features['Earning'] = int(EARNING_MAP.get(g(26), 0))
    features['Identity'] = int(IDENTITY_MAP.get(g(27), 0))

    return features



MODEL: Optional[Any] = None
CLASSES: Optional[List[Any]] = None
TRAIN_FEATURES: Optional[List[str]] = None


def try_load_model():
    global MODEL, CLASSES, TRAIN_FEATURES
    model_path = os.environ.get('MODEL_PATH', os.path.join(os.path.dirname(__file__), 'model.pkl'))
    if joblib is None:
        return
    if os.path.exists(model_path):
        try:
            MODEL = joblib.load(model_path)
            try:
                # If the model exposes classes_
                CLASSES = getattr(MODEL, 'classes_', None)
            except Exception:
                CLASSES = None
        except Exception:
            MODEL = None
    # load training feature columns if present
    feat_path = os.path.join(os.path.dirname(model_path), 'features.json')
    if os.path.exists(feat_path):
        try:
            with open(feat_path, 'r', encoding='utf-8') as f:
                TRAIN_FEATURES = json.load(f)
        except Exception:
            TRAIN_FEATURES = None


try_load_model()


@app.get('/')
def root():
    return {"status": "ok", "model_loaded": MODEL is not None}


STREAM_DECODER = {
    1: "MPC",
    2: "BiPC",
    3: "CEC",
    4: "MEC",
    5: "HEC",
    6: "Vocational",
    7: "ITI",
}


@app.post('/predict')
def predict(payload: QuizPayload):
    features = encode_features(payload)

    if MODEL is None:
        return {
            'model_loaded': False,
            'message': 'Model not loaded. Place model.pkl in server/ or set MODEL_PATH.',
            'features': features,
        }

    # Build feature vector in the order expected by your training
    # Assuming model trained on pandas with matching column names; you may need to align ordering
    import numpy as np  # type: ignore
    import pandas as pd  # type: ignore

    df = pd.DataFrame([features])
    # Align columns to training columns (fill missing with 0, drop extras)
    if TRAIN_FEATURES:
        for col in TRAIN_FEATURES:
            if col not in df.columns:
                df[col] = 0
        df = df[TRAIN_FEATURES]
    try:
        probs = MODEL.predict_proba(df)[0]
        classes = CLASSES if CLASSES is not None else list(range(len(probs)))
        # Map to labels if classes are already string labels; else keep numeric
        top_idx = np.argsort(probs)[-3:][::-1]
        top3 = [
            {
                'label': STREAM_DECODER.get(int(classes[i])) if str(classes[i]).isdigit() else str(classes[i]),
                'prob': float(probs[i]),
            }
            for i in top_idx
        ]
        pred_cls = classes[int(np.argmax(probs))]
        pred = STREAM_DECODER.get(int(pred_cls)) if str(pred_cls).isdigit() else str(pred_cls)
        return {
            'model_loaded': True,
            'prediction': pred,
            'top3': top3,
            'features': features,
        }
    except Exception as e:
        # Fallback to plain predict
        try:
            pred = MODEL.predict(df)[0]
            return {
                'model_loaded': True,
                'prediction': str(pred),
                'features': features,
            }
        except Exception:
            return {
                'model_loaded': True,
                'error': f'Prediction failed: {e}',
                'features': features,
            }



