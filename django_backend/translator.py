from fastapi import FastAPI
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import re

app = FastAPI()

model_name = "facebook/nllb-200-distilled-600M"

tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

class TextRequest(BaseModel):
    text: str

def is_nepali(text):
    return bool(re.search(r'[\u0900-\u097F]', text))

@app.post("/translate")
def translate(req: TextRequest):

    text = req.text
    inputs = tokenizer(text, return_tensors="pt")

    if is_nepali(text):
        target_lang = "eng_Latn"
    else:
        target_lang = "npi_Deva"

    translated_tokens = model.generate(
        **inputs,
        forced_bos_token_id=tokenizer.convert_tokens_to_ids(target_lang)
    )

    translated_text = tokenizer.batch_decode(
        translated_tokens,
        skip_special_tokens=True
    )[0]

    return {
        "original": text,
        "translated": translated_text
    }