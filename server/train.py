import os
import argparse
import joblib
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score, top_k_accuracy_score
from imblearn.over_sampling import SMOTE


STREAM_DECODER = {
    1: "MPC",
    2: "BiPC",
    3: "CEC",
    4: "MEC",
    5: "HEC",
    6: "Vocational",
    7: "ITI"
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--csv', required=True, help='Path to dataset CSV')
    parser.add_argument('--out', default=os.path.join(os.path.dirname(__file__), 'model.pkl'), help='Output model path')
    args = parser.parse_args()

    df = pd.read_csv(args.csv)

    X = df.drop(columns=['Stream'])
    # Ensure marks columns exist; if not, create with 0
    for col in ['Marks_Math', 'Marks_Sci', 'Marks_Chem', 'Marks_Bio']:
        if col not in X.columns:
            X[col] = 0
    y = df['Stream']

    # One-hot encode any categoricals if present (should already be numeric based on your schema)
    X = pd.get_dummies(X)

    sm = SMOTE(random_state=42)
    X_res, y_res = sm.fit_resample(X, y)

    X_train, X_test, y_train, y_test = train_test_split(
        X_res, y_res, test_size=0.2, random_state=42, stratify=y_res
    )

    param_grid = {
        'n_estimators': [100, 200, 300],
        'max_depth': [None, 10, 20, 30],
        'min_samples_split': [2, 5, 10],
        'min_samples_leaf': [1, 2, 4],
        'max_features': ['sqrt', 'log2']
    }

    grid = GridSearchCV(
        RandomForestClassifier(random_state=42),
        param_grid,
        cv=5,
        scoring='accuracy',
        n_jobs=-1,
        verbose=1
    )

    grid.fit(X_train, y_train)
    rf = grid.best_estimator_
    print('Best Params:', grid.best_params_)

    y_train_pred = rf.predict(X_train)
    y_test_pred = rf.predict(X_test)
    print('\nTrain Accuracy:', accuracy_score(y_train, y_train_pred))
    print('Test Accuracy:', accuracy_score(y_test, y_test_pred))
    print('Top-3 Accuracy:', top_k_accuracy_score(y_test, rf.predict_proba(X_test), k=3))
    print('\nClassification Report:\n', classification_report(y_test, y_test_pred))

    # Save model and training feature columns for alignment at inference
    joblib.dump(rf, args.out)
    feat_path = os.path.join(os.path.dirname(args.out), 'features.json')
    with open(feat_path, 'w', encoding='utf-8') as f:
        json.dump(list(X_train.columns), f)
    print('Saved model to', args.out)
    print('Saved feature columns to', feat_path)


if __name__ == '__main__':
    main()


