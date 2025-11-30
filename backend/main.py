# backend/main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from database import SessionLocal, Interaction
from ai_agent import app_graph
from langchain_core.messages import HumanMessage
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow Frontend to talk to Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. API to get all logs (for the list view)
@app.get("/interactions")
def read_interactions():
    db = SessionLocal()
    interactions = db.query(Interaction).all()
    db.close()
    return interactions

# 2. API for the Form Submit (Manual Logging)
class InteractionModel(BaseModel):
    hcp_name: str
    type: str
    notes: str
    sentiment: str
    next_steps: str

@app.post("/log")
def create_interaction(data: InteractionModel):
    db = SessionLocal()
    new_int = Interaction(
        hcp_name=data.hcp_name,
        interaction_type=data.type,
        notes=data.notes,
        sentiment=data.sentiment,
        next_steps=data.next_steps
    )
    db.add(new_int)
    db.commit()
    db.close()
    return {"message": "Logged successfully"}

# 3. API for the AI Chat (The LangGraph Agent)
class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
def chat_endpoint(req: ChatRequest):
    # Pass user message to LangGraph
    initial_state = {"messages": [HumanMessage(content=req.message)]}
    result = app_graph.invoke(initial_state)
    
    # Get the last message from the AI
    last_message = result["messages"][-1].content
    return {"response": last_message}