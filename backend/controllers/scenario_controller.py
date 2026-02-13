from fastapi import APIRouter, Header

try:
    from .. import legacy_core as lc
except ImportError:
    import legacy_core as lc

router = APIRouter(tags=['scenarios'])

@router.get('/api/scenario1-r/demo-options')
def get_scenario1_demo_options(authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario1_demo_options(authorization)

@router.post('/api/scenario1-r/workflows')
def create_scenario1_workflow(payload: lc.Scenario1CreateWorkflowRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.create_scenario1_workflow(payload, authorization)

@router.get('/api/scenario1-r/workflows')
def list_scenario1_workflows(authorization: str | None = Header(default=None), mine_only: bool = True) -> dict[str, object]:
    return lc.list_scenario1_workflows(authorization, mine_only)

@router.get('/api/scenario1-r/workflows/{workflow_id}')
def get_scenario1_workflow(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario1_workflow(workflow_id, authorization)

@router.get('/api/scenario1-r/workflows/{workflow_id}/orchestra')
def get_scenario1_orchestra_state(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario1_orchestra_state(workflow_id, authorization)

@router.get('/api/scenario1-r/workflows/{workflow_id}/approval')
def get_scenario1_approval_state(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario1_approval_state(workflow_id, authorization)

@router.post('/api/scenario1-r/workflows/{workflow_id}/approval')
def decide_scenario1_approval(workflow_id: str, payload: lc.Scenario1ApproveRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.decide_scenario1_approval(workflow_id, payload, authorization)

@router.get('/api/scenario1-r/workflows/{workflow_id}/execution')
def get_scenario1_execution_state(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario1_execution_state(workflow_id, authorization)

@router.post('/api/scenario1-r/workflows/{workflow_id}/execution/advance')
def advance_scenario1_execution(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.advance_scenario1_execution(workflow_id, authorization)

@router.post('/api/scenario1-r/workflows/{workflow_id}/execution/complete')
def complete_scenario1_execution(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.complete_scenario1_execution(workflow_id, authorization)

@router.get('/api/scenario1-r/workflows/{workflow_id}/results')
def get_scenario1_results(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario1_results(workflow_id, authorization)

@router.post('/api/scenario1-r/workflows/{workflow_id}/copilot/message')
def post_scenario1_copilot_message(workflow_id: str, payload: lc.Scenario1CopilotMessageRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.post_scenario1_copilot_message(workflow_id, payload, authorization)

@router.post('/api/scenario1-r/workflows/{workflow_id}/autonomous-mode')
def set_scenario1_autonomous_mode(workflow_id: str, payload: lc.Scenario1AutonomousModeRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.set_scenario1_autonomous_mode(workflow_id, payload, authorization)

@router.post('/api/scenario1-r/workflows/{workflow_id}/self-healing/trigger')
def trigger_scenario1_self_healing(workflow_id: str, payload: lc.Scenario1SelfHealingTriggerRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.trigger_scenario1_self_healing(workflow_id, payload, authorization)

@router.get('/api/scenario2-r/demo-options')
def get_scenario2_demo_options(authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario2_demo_options(authorization)

@router.post('/api/scenario2-r/workflows')
def create_scenario2_workflow(payload: lc.Scenario2CreateWorkflowRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.create_scenario2_workflow(payload, authorization)

@router.get('/api/scenario2-r/workflows')
def list_scenario2_workflows(authorization: str | None = Header(default=None), mine_only: bool = True) -> dict[str, object]:
    return lc.list_scenario2_workflows(authorization, mine_only)

@router.get('/api/scenario2-r/workflows/{workflow_id}')
def get_scenario2_workflow(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario2_workflow(workflow_id, authorization)

@router.post('/api/scenario2-r/workflows/{workflow_id}/screen/advance')
def advance_scenario2_screen(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.advance_scenario2_screen(workflow_id, authorization)

@router.post('/api/scenario2-r/workflows/{workflow_id}/processing/start')
def start_scenario2_processing(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.start_scenario2_processing(workflow_id, authorization)

@router.post('/api/scenario2-r/workflows/{workflow_id}/processing/advance')
def advance_scenario2_processing(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.advance_scenario2_processing(workflow_id, authorization)

@router.post('/api/scenario2-r/workflows/{workflow_id}/approval/sign')
def sign_scenario2_approval(workflow_id: str, payload: lc.Scenario2SignApprovalRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.sign_scenario2_approval(workflow_id, payload, authorization)

@router.get('/api/scenario2-r/workflows/{workflow_id}/results')
def get_scenario2_results(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario2_results(workflow_id, authorization)

@router.get('/api/scenario3-r/demo-options')
def get_scenario3_demo_options(authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario3_demo_options(authorization)

@router.post('/api/scenario3-r/workflows')
def create_scenario3_workflow(payload: lc.Scenario3CreateWorkflowRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.create_scenario3_workflow(payload, authorization)

@router.get('/api/scenario3-r/workflows')
def list_scenario3_workflows(authorization: str | None = Header(default=None), mine_only: bool = True) -> dict[str, object]:
    return lc.list_scenario3_workflows(authorization, mine_only)

@router.get('/api/scenario3-r/workflows/{workflow_id}')
def get_scenario3_workflow(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario3_workflow(workflow_id, authorization)

@router.get('/api/scenario3-r/workflows/{workflow_id}/orchestration')
def get_scenario3_orchestration(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario3_orchestration(workflow_id, authorization)

@router.post('/api/scenario3-r/workflows/{workflow_id}/orchestration/step')
def step_scenario3_orchestration(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.step_scenario3_orchestration(workflow_id, authorization)

@router.post('/api/scenario3-r/workflows/{workflow_id}/complete')
def complete_scenario3_analysis(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.complete_scenario3_analysis(workflow_id, authorization)

@router.get('/api/scenario3-r/workflows/{workflow_id}/results')
def get_scenario3_results(workflow_id: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_scenario3_results(workflow_id, authorization)

@router.post('/api/scenarios/{scenario_type}/submissions', response_model=lc.ScenarioSubmissionResponse)
def create_submission(scenario_type: str, payload: lc.ScenarioSubmissionRequest, authorization: str | None = Header(default=None)) -> lc.ScenarioSubmissionResponse:
    return lc.create_submission(scenario_type, payload, authorization)

@router.get('/api/scenarios/{scenario_type}/submissions')
def get_submissions(scenario_type: str, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.get_submissions(scenario_type, authorization)


@router.post('/api/rag/documents', response_model=lc.RagIngestResponse)
def rag_ingest_document(payload: lc.RagIngestRequest, authorization: str | None = Header(default=None)) -> lc.RagIngestResponse:
    return lc.rag_ingest_document(payload, authorization)


@router.get('/api/rag/documents')
def rag_list_documents(
    authorization: str | None = Header(default=None),
    scenario_type: str | None = None,
    workflow_id: str | None = None,
) -> dict[str, object]:
    return lc.rag_list_documents(authorization, scenario_type, workflow_id)


@router.post('/api/rag/query')
def rag_query(payload: lc.RagQueryRequest, authorization: str | None = Header(default=None)) -> dict[str, object]:
    return lc.rag_query(payload, authorization)
