from langchain_openai import ChatOpenAI
from dotenv import load_dotenv
from langgraph.graph import StateGraph, START, END
from langchain.agents import create_agent
from states import *
from prompts import *
from tools import *

load_dotenv()

llm = ChatOpenAI(model="gpt-5.2", temperature=0.6)

user_prompt = "create a simple web application to manage tasks with user authentication"

def planner(state: dict) -> dict:
    planner_prompt = generate_planner_prompt(state["user_prompt"])
    response = llm.with_structured_output(Plan).invoke(planner_prompt)
    return {"plan": response}

def architect(state: dict) -> dict:
    architect_prompt = generate_architect_prompt(state["plan"])
    response = llm.with_structured_output(TaskPlan).invoke(architect_prompt)
    return {"task_plan": response}

def coder(state: dict) -> dict:
    coder_state = state.get("coder_state")
    if coder_state is None:
         coder_state = CoderState(task_plan=state["task_plan"], current_task_index=0)

    steps = coder_state.task_plan.implementation_steps
    if coder_state.current_task_index >= len(steps):
        return {"coder_state": coder_state, "status": "DONE"}
    
    curr_step = steps[coder_state.current_task_index]

    existing_content = read_file.run(curr_step.path)

    user_prompt = (
        f"Task: {curr_step.task_description}\n"
        f"File: {curr_step.path}\n"
        f"Existing content:\n{existing_content}\n"
        "Use write_file(path, content) to save your changes."
    )
    system_prompt = generate_coder_system_prompt()

    coder_tools = [write_file, read_file, get_current_directory, list_files]
    react_agent = create_agent(llm, coder_tools)
    react_agent.invoke({"messages": [{"role": "system", "content": system_prompt}, {"role": "user", "content": user_prompt}]})
    coder_state.current_task_index += 1
    return {"coder_state": coder_state, "status": "IN_PROGRESS"}

builder = StateGraph(dict)

builder.add_node("planner_node", planner)
builder.add_node("architect_node", architect)
builder.add_node("coder_node", coder)

builder.add_edge(START, "planner_node")
builder.add_edge("planner_node", "architect_node")
builder.add_edge("architect_node", "coder_node")
builder.add_conditional_edges(
    "coder_node", 
    lambda state: "END" if state.get("status") == "DONE" else "coder_node",
    {"END": END, "coder_node": "coder_node"}
)
builder.add_edge("coder_node", END)

agent = builder.compile()

response = agent.invoke(input={"user_prompt": user_prompt},
                        config={"recursion_limit": 100})

print(response)