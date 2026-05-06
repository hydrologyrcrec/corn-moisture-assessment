from io import BytesIO
from pathlib import Path
import boto3
from PIL import Image as PILImage
import torch
import torch.nn as nn
from torchvision import transforms, models
from app.core.config import settings

IMG_SIZE = 224
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
MODEL_DIR = Path("app/ml_models")
MODEL_PATH = MODEL_DIR / "efficientnetb0.pth"
S3_BUCKET_NAME = settings.S3_BUCKET_NAME
MODEL_S3_KEY = settings.MODEL_S3_KEY
val_test_transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                         std=[0.229, 0.224, 0.225]),
])
_model = None

def download_model_if_missing() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    if MODEL_PATH.exists():
        return
    s3 = boto3.client("s3")
    s3.download_file(
        S3_BUCKET_NAME,
        MODEL_S3_KEY,
        str(MODEL_PATH),
    )

def build_model():
    model = models.efficientnet_b0(weights=None)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.3),
        nn.Linear(in_features, 1)
    )
    return model

def get_model():
    global _model
    if _model is not None:
        return _model
    download_model_if_missing()
    model = build_model().to(DEVICE)
    model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
    model.eval()
    _model = model
    return _model

def predict_moisture(image_bytes: bytes) -> float:
    model = get_model()
    img = PILImage.open(BytesIO(image_bytes)).convert("RGB")
    img = val_test_transform(img)
    img = img.unsqueeze(0).to(DEVICE)
    with torch.no_grad():
        pred = model(img).squeeze(1).cpu().numpy()[0]
    return float(pred)