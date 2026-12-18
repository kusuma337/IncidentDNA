
import os
from pathlib import Path
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

BANK_ID = os.environ["HINDSIGHT_BANK_ID"]

client = Hindsight(
    base_url=os.environ["HINDSIGHT_API_URL"],
    api_key=os.environ["HINDSIGHT_API_KEY"],
    timeout=60.0
)


# Store verified incident experience
def retain_memory(content):
    return client.retain(
        bank_id=BANK_ID,
        content=content
    )


# Retrieve similar past incidents
def recall_memory(query):
    response = client.recall(
        bank_id=BANK_ID,
        query=query
    )

    return [memory.text for memory in response.results]


# Generate insights from past experiences
def reflect_memory(query):
    response = client.reflect(
        bank_id=BANK_ID,
        query=query
    )

    return response.text
