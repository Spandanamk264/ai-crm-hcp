# backend/ai_agent.py
import os
from typing import Annotated, Literal, TypedDict
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain_core.messages import HumanMessage, SystemMessage, AnyMessage
from langchain_core.tools import tool
from sqlalchemy.orm import Session
from database import SessionLocal, Interaction
from datetime import datetime

# --- SETUP GROQ API KEY ---
# Replace this with your actual key if not using environment variables
os.environ["GROQ_API_KEY"] = "INSERT_YOUR_API_KEY_HERE"

llm = ChatGroq(model="gemma2-9b-it", temperature=0)

# --- DEFINE THE 5 TOOLS (Requirement) ---

@tool
def log_interaction(hcp_name: str, type: str, notes: str, sentiment: str, next_steps: str):
    """Logs a new interaction with a Healthcare Professional (HCP) into the database."""
    db: Session = SessionLocal()
    new_interaction = Interaction(
        hcp_name=hcp_name,
        interaction_type=type,
        notes=notes,
        sentiment=sentiment,
        next_steps=next_steps,
        date=datetime.now(),
        attendees=hcp_name # Simplified for demo
    )
    db.add(new_interaction)
    db.commit()
    db.refresh(new_interaction)
    return f"Interaction with {hcp_name} logged successfully. ID: {new_interaction.id}"

@tool
def edit_interaction(interaction_id: int, new_notes: str):
    """Edits the notes of an existing interaction by ID."""
    db: Session = SessionLocal()
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if interaction:
        interaction.notes = new_notes
        db.commit()
        return f"Interaction {interaction_id} updated."
    return "Interaction not found."

@tool
def get_hcp_history(hcp_name: str):
    """Retrieves past interactions for a specific HCP."""
    db: Session = SessionLocal()
    interactions = db.query(Interaction).filter(Interaction.hcp_name.contains(hcp_name)).all()
    if not interactions:
        return "No history found."
    return "\n".join([f"{i.date}: {i.notes} (Sentiment: {i.sentiment})" for i in interactions])

@tool
def analyze_sentiment_tool(text: str):
    """Analyzes the text to determine if sentiment is Positive, Neutral, or Negative."""
    # In a real scenario, this might use a specific smaller model or logic. 
    # For now, we simulate a dedicated tool pass.
    return "Sentiment analysis complete. (Passed to context)"

@tool
def schedule_follow_up(hcp_name: str, date_str: str):
    """Schedules a follow-up meeting (Mock tool)."""
    return f"Meeting scheduled with {hcp_name} on {date_str}."

# --- LANGGRAPH SETUP ---

tools = [log_interaction, edit_interaction, get_hcp_history, analyze_sentiment_tool, schedule_follow_up]
llm_with_tools = llm.bind_tools(tools)

# Define the State
class AgentState(TypedDict):
    messages: list[AnyMessage]

# Define the Nodes
def chatbot(state: AgentState):
    return {"messages": [llm_with_tools.invoke(state["messages"])]}

# Build the Graph
graph_builder = StateGraph(AgentState)
graph_builder.add_node("chatbot", chatbot)
graph_builder.add_node("tools", ToolNode(tools))

graph_builder.add_edge("tools", "chatbot")
graph_builder.set_entry_point("chatbot")
graph_builder.add_conditional_edges(
    "chatbot",
    tools_condition,
)

app_graph = graph_builder.compile()