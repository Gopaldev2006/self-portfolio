# Design Document: Agent Debate Consensus System

## Overview

The Agent Debate Consensus System implements a structured multi-agent deliberation framework for evaluating startup ideas. The system orchestrates six specialized AI agents (CEO, CFO, CTO, CMO, COO, CRO) through a three-phase evaluation process: independent analysis, structured debate (when conflicts arise), and consensus calculation.

The design extends the existing consensus_engine.py and agent_service.py infrastructure while introducing new debate orchestration capabilities. The system produces structured JSON output containing initial analyses, debate transcripts, and final consensus decisions with confidence metrics.

### Key Design Goals

1. **Structured Deliberation**: Implement a formal debate protocol with three rounds (Objections, Defense, Final Vote)
2. **Conflict-Driven Debate**: Trigger debates only when meaningful disagreements exist (score <6, rejections, contradictions)
3. **Consensus Calculation**: Aggregate agent decisions using majority voting (4/6 threshold) with confidence metrics
4. **Integration**: Extend existing services without breaking current functionality
5. **Observability**: Produce complete JSON transcripts of the entire evaluation process

## Architecture

### System Components

```mermaid
graph TD
    A[API Endpoint] --> B[DebateOrchestrator]
    B --> C[ConflictDetector]
    B --> D[DebateManager]
    B --> E[ConsensusCalculator]
    
    C --> F[AgentService]
    D --> F
    E --> F
    
    F --> G[CEO Agent]
    F --> H[CFO Agent]
    F --> I[CTO Agent]
    F --> J[CMO Agent]
    F --> K[COO Agent]
    F --> L[CRO Agent]
    
    B --> M[OutputGenerator]
    M --> N[JSON Output]
```

### Component Responsibilities

**DebateOrchestrator**: Main coordinator that manages the entire evaluation workflow from submission through final output generation.

**ConflictDetector**: Analyzes initial agent responses to identify conflicts requiring debate (scores <6, rejections, contradictions).

**DebateManager**: Orchestrates the three-round debate structure, collecting objections, defenses, and final votes from agents.

**ConsensusCalculator**: Computes aggregate consensus status (approved/rejected) and confidence levels from final votes.

**OutputGenerator**: Produces structured JSON containing initial analysis, debate transcript, and final decision.

**AgentService**: Extended to support debate-specific prompts and response formats for each agent role.

### Data Flow

1. User submits startup idea → DebateOrchestrator
2. DebateOrchestrator requests independent analysis from all 6 agents via AgentService
3. ConflictDetector evaluates responses for conflicts
4. If conflicts exist:
   - DebateManager initiates Round 1 (Objections)
   - DebateManager initiates Round 2 (Defense with optional position revision)
   - DebateManager initiates Round 3 (Final Vote with confidence)
5. ConsensusCalculator aggregates final votes
6. OutputGenerator produces JSON output
7. Result returned to API endpoint

### Concurrency Model

The system uses async/await patterns for concurrent agent analysis:

- **Phase 1 (Initial Analysis)**: All 6 agents analyze concurrently using `asyncio.gather()`
- **Phase 2 (Debate Rounds)**: Agents respond concurrently within each round, but rounds execute sequentially
- **Phase 3 (Consensus)**: Synchronous calculation after all votes collected

This approach balances parallelism (faster execution) with debate structure (sequential rounds for logical flow).

## Components and Interfaces

### DebateOrchestrator

Primary service class that coordinates the entire evaluation workflow.

```python
class DebateOrchestrator:
    """Orchestrates multi-agent debate and consensus process"""
    
    def __init__(
        self,
        agent_service: AgentService,
        conflict_detector: ConflictDetector,
        debate_manager: DebateManager,
        consensus_calculator: ConsensusCalculator,
        output_generator: OutputGenerator
    ):
        pass
    
    async def evaluate_startup_idea(
        self,
        startup_idea: str,
        startup_id: str
    ) -> DebateOutput:
        """
        Main entry point for startup evaluation.
        
        Returns:
            DebateOutput containing initial_analysis, debate, and final_decision
        """
        pass
```

### ConflictDetector

Analyzes initial agent responses to determine if debate is necessary.

```python
class ConflictDetector:
    """Detects conflicts in agent initial analyses"""
    
    def detect_conflicts(
        self,
        analyses: List[InitialAnalysis]
    ) -> ConflictDetection:
        """
        Analyzes agent responses for conflicts.
        
        Conflict conditions:
        - Any score < 6
        - Any approval_status = "no"
        - Contradictory positions on same aspect
        
        Returns:
            ConflictDetection with has_conflict flag and conflict details
        """
        pass
    
    def _detect_contradictions(
        self,
        analyses: List[InitialAnalysis]
    ) -> List[Contradiction]:
        """
        Identifies contradictory positions between agents.
        
        Example: CEO says "strong market opportunity" while CMO says
        "weak market timing" - these contradict on market assessment.
        """
        pass
```

### DebateManager

Manages the three-round debate structure.

```python
class DebateManager:
    """Manages structured debate rounds"""
    
    async def conduct_debate(
        self,
        initial_analyses: List[InitialAnalysis],
        conflict_details: ConflictDetection,
        startup_idea: str
    ) -> DebateTranscript:
        """
        Conducts three-round debate process.
        
        Returns:
            DebateTranscript containing all messages from all rounds
        """
        pass
    
    async def _round_1_objections(
        self,
        initial_analyses: List[InitialAnalysis],
        startup_idea: str
    ) -> List[DebateMessage]:
        """
        Round 1: Agents raise objections to other agents' positions.
        All agents respond concurrently.
        """
        pass
    
    async def _round_2_defense(
        self,
        initial_analyses: List[InitialAnalysis],
        round_1_messages: List[DebateMessage],
        startup_idea: str
    ) -> List[DebateMessage]:
        """
        Round 2: Agents defend positions and optionally revise.
        All agents respond concurrently.
        """
        pass
    
    async def _round_3_final_vote(
        self,
        initial_analyses: List[InitialAnalysis],
        round_1_messages: List[DebateMessage],
        round_2_messages: List[DebateMessage],
        startup_idea: str
    ) -> List[FinalVote]:
        """
        Round 3: Agents provide final scores, approval, and confidence.
        All agents respond concurrently.
        """
        pass
```

### ConsensusCalculator

Computes aggregate consensus from final votes.

```python
class ConsensusCalculator:
    """Calculates consensus from agent final votes"""
    
    def calculate_consensus(
        self,
        final_votes: List[FinalVote]
    ) -> FinalDecision:
        """
        Calculates aggregate consensus.
        
        Rules:
        - Approved if >= 4 agents approve
        - Rejected if < 4 agents approve
        - Confidence = average of all agent confidence levels
        
        Returns:
            FinalDecision with status, confidence, and final scores
        """
        pass
```

### Extended AgentService

Extends existing agent_service.py with debate-specific capabilities.

```python
class AgentService:
    # ... existing methods ...
    
    async def generate_initial_analysis(
        self,
        agent_role: AgentRole,
        startup_idea: str
    ) -> InitialAnalysis:
        """
        Generates independent initial analysis for an agent.
        
        Returns:
            InitialAnalysis with score (1-10), concerns, and approval_status
        """
        pass
    
    async def generate_objection(
        self,
        agent_role: AgentRole,
        startup_idea: str,
        own_analysis: InitialAnalysis,
        other_analyses: List[InitialAnalysis]
    ) -> str:
        """
        Generates objection message for Round 1.
        Agent critiques other agents' positions.
        """
        pass
    
    async def generate_defense(
        self,
        agent_role: AgentRole,
        startup_idea: str,
        own_analysis: InitialAnalysis,
        objections: List[DebateMessage]
    ) -> DefenseResponse:
        """
        Generates defense for Round 2.
        May include position revision (updated score/approval).
        """
        pass
    
    async def generate_final_vote(
        self,
        agent_role: AgentRole,
        startup_idea: str,
        own_analysis: InitialAnalysis,
        debate_history: List[DebateMessage]
    ) -> FinalVote:
        """
        Generates final vote for Round 3.
        Includes final score, approval, and confidence level.
        """
        pass
```

### OutputGenerator

Produces structured JSON output.

```python
class OutputGenerator:
    """Generates structured JSON output"""
    
    def generate_output(
        self,
        initial_analyses: List[InitialAnalysis],
        debate_transcript: Optional[DebateTranscript],
        final_decision: FinalDecision
    ) -> DebateOutput:
        """
        Generates complete JSON output.
        
        Output structure:
        {
            "initial_analysis": [...],
            "debate": [...],  # Empty if no conflict
            "final_decision": {...}
        }
        """
        pass
    
    def format_json(self, output: DebateOutput) -> str:
        """Pretty-prints JSON with proper indentation"""
        pass
    
    def parse_json(self, json_str: str) -> DebateOutput:
        """Parses JSON string back to DebateOutput object"""
        pass
```

## Data Models

### InitialAnalysis

```python
class InitialAnalysis(BaseModel):
    agent_role: AgentRole  # CEO, CFO, CTO, CMO, COO, CRO
    score: int  # 1-10
    concerns: List[str]  # Role-specific concerns
    approval_status: str  # "yes" or "no"
    reasoning: str  # Explanation for score and approval
```

### ConflictDetection

```python
class ConflictDetection(BaseModel):
    has_conflict: bool
    low_scores: List[Dict[str, Any]]  # Agents with score < 6
    rejections: List[Dict[str, Any]]  # Agents with approval = "no"
    contradictions: List[Contradiction]  # Contradictory positions
```

### Contradiction

```python
class Contradiction(BaseModel):
    agent_1: AgentRole
    agent_2: AgentRole
    aspect: str  # What they disagree on (e.g., "market timing")
    position_1: str  # Agent 1's position
    position_2: str  # Agent 2's position
```

### DebateMessage

```python
class DebateMessage(BaseModel):
    round_number: int  # 1, 2, or 3
    agent_role: AgentRole
    message: str
    timestamp: datetime
```

### DefenseResponse

```python
class DefenseResponse(BaseModel):
    agent_role: AgentRole
    defense_message: str
    position_revised: bool
    revised_score: Optional[int]  # If position revised
    revised_approval: Optional[str]  # If position revised
    revision_reasoning: Optional[str]  # Why position changed
```

### FinalVote

```python
class FinalVote(BaseModel):
    agent_role: AgentRole
    final_score: int  # 1-10
    final_approval: str  # "yes" or "no"
    confidence_level: int  # 0-100 percentage
    final_reasoning: str
```

### FinalDecision

```python
class FinalDecision(BaseModel):
    consensus_status: str  # "approved" or "rejected"
    overall_confidence: int  # Average of all agent confidence levels
    final_scores: Dict[str, int]  # Map of agent_role -> final_score
    approval_count: int  # Number of agents who approved
    rejection_count: int  # Number of agents who rejected
```

### DebateOutput

```python
class DebateOutput(BaseModel):
    startup_id: str
    initial_analysis: List[InitialAnalysis]
    debate: List[DebateMessage]  # Empty if no conflict
    final_decision: FinalDecision
    created_at: datetime
```

### AgentRole Enum

```python
class AgentRole(str, Enum):
    CEO = "ceo"
    CFO = "cfo"
    CTO = "cto"
    CMO = "cmo"
    COO = "coo"
    CRO = "cro"
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Initial Analysis Completeness

For any valid startup idea submission, the system SHALL generate exactly 6 initial analysis responses, one from each agent role (CEO, CFO, CTO, CMO, COO, CRO).

**Validates: Requirements 3.1, 3.6**

### Property 2: Score Range Validation

For any agent initial analysis or final vote, the score SHALL be an integer in the range [1, 10] inclusive.

**Validates: Requirements 3.3**

### Property 3: Approval Status Validation

For any agent initial analysis or final vote, the approval_status SHALL be exactly "yes" or "no".

**Validates: Requirements 3.5**

### Property 4: Analysis Structure Completeness

For any agent initial analysis, the response SHALL contain all required fields: agent_role, score, concerns (as a list), approval_status, and reasoning.

**Validates: Requirements 3.3, 3.4, 3.5**

### Property 5: Low Score Conflict Detection

For any set of initial analyses where at least one agent provides a score less than 6, the conflict detector SHALL identify a conflict and set has_conflict to true.

**Validates: Requirements 4.2**

### Property 6: Rejection Conflict Detection

For any set of initial analyses where at least one agent provides approval_status of "no", the conflict detector SHALL identify a conflict and set has_conflict to true.

**Validates: Requirements 4.3**

### Property 7: Conflict Triggers Debate

For any evaluation where conflict is detected, the system SHALL initiate the debate phase and produce a non-empty debate transcript.

**Validates: Requirements 4.5**

### Property 8: No Conflict Skips Debate

For any evaluation where no conflict is detected, the system SHALL skip the debate phase and produce an empty debate array in the output.

**Validates: Requirements 4.6**

### Property 9: Three Round Debate Structure

For any evaluation with conflict, the debate SHALL contain exactly three rounds, with messages having round_number values of 1, 2, and 3.

**Validates: Requirements 5.1**

### Property 10: Round Sequential Ordering

For any debate transcript, all messages with round_number N SHALL appear before all messages with round_number N+1.

**Validates: Requirements 5.2, 5.6**

### Property 11: All Agents Participate Per Round

For any debate round, there SHALL be exactly 6 messages (or votes for round 3), one from each agent role.

**Validates: Requirements 5.3, 5.4, 5.5**

### Property 12: Debate Message Structure

For any debate message, it SHALL contain round_number, agent_role, and message fields.

**Validates: Requirements 6.3, 7.4, 11.6**

### Property 13: Final Vote Structure

For any final vote in round 3, it SHALL contain agent_role, final_score, final_approval, and confidence_level fields.

**Validates: Requirements 8.1, 8.2, 8.3**

### Property 14: Final Vote Collection Completeness

For any evaluation (with or without debate), before consensus calculation, the system SHALL have exactly 6 final votes, one from each agent.

**Validates: Requirements 8.4**

### Property 15: Consensus Approval Rule

For any set of final votes where at least 4 agents have approval_status "yes", the consensus_status SHALL be "approved".

**Validates: Requirements 9.2**

### Property 16: Consensus Rejection Rule

For any set of final votes where fewer than 4 agents have approval_status "yes", the consensus_status SHALL be "rejected".

**Validates: Requirements 9.3**

### Property 17: Confidence Level Calculation

For any set of final votes, the overall_confidence SHALL equal the arithmetic mean of all agent confidence_level values.

**Validates: Requirements 9.4**

### Property 18: Final Scores Completeness

For any final decision, the final_scores map SHALL contain entries for all 6 agent roles.

**Validates: Requirements 9.5**

### Property 19: JSON Output Structure

For any completed evaluation, the JSON output SHALL contain three top-level fields: "initial_analysis" (array), "debate" (array), and "final_decision" (object).

**Validates: Requirements 11.2, 11.3, 11.4**

### Property 20: JSON Validity

For any system-generated output, the JSON SHALL be syntactically valid and parseable by a standard JSON parser.

**Validates: Requirements 11.5**

### Property 21: JSON Round-Trip Integrity

For any valid JSON output, parsing then serializing then parsing SHALL produce equivalent structured data (parse(serialize(parse(json))) == parse(json)).

**Validates: Requirements 14.1, 14.2**

### Property 22: Debate Message Chronological Ordering

For any JSON output containing debate messages, the messages SHALL be ordered first by round_number (ascending), then by agent_role (lexicographically).

**Validates: Requirements 16.1, 16.2**

### Property 23: Empty Input Rejection

For any empty, null, or whitespace-only startup idea input, the system SHALL reject the submission and return an error.

**Validates: Requirements 2.3, 17.1**

### Property 24: Invalid JSON Error Handling

For any syntactically invalid JSON string, the parser SHALL return an error (not crash) with a descriptive error message.

**Validates: Requirements 12.5**

### Property 25: Submission Triggers Analysis

For any valid startup idea submission, the system SHALL initiate the initial analysis phase and produce initial analysis responses.

**Validates: Requirements 2.1, 2.2**


## Error Handling

### Input Validation Errors

**Empty or Null Startup Idea**
- Validation: Check for empty, null, or whitespace-only input before processing
- Response: Return 400 Bad Request with error message "Startup idea cannot be empty"
- Recovery: None - user must provide valid input

**Invalid Startup ID**
- Validation: Check that startup_id exists in database
- Response: Return 404 Not Found with error message "Startup not found"
- Recovery: None - user must provide valid startup_id

### Agent Service Errors

**Agent Response Timeout**
- Detection: Set timeout of 30 seconds per agent call
- Response: Log warning, retry once with exponential backoff
- Recovery: If retry fails, use fallback neutral response (score=5, approval="pending", concerns=["Analysis timeout"])
- Rationale: System should degrade gracefully rather than fail completely

**Agent Response Malformed**
- Detection: Validate response schema (score range, approval values, required fields)
- Response: Log error with agent role and response content
- Recovery: Request regeneration once; if fails again, use fallback response
- Rationale: LLM responses can occasionally be malformed; retry often succeeds

**Insufficient Agent Responses**
- Detection: After retries, if fewer than 6 agents responded
- Response: Return 503 Service Unavailable with error message "Unable to gather sufficient agent analyses"
- Recovery: None - evaluation cannot proceed without all agents
- Rationale: Consensus requires all perspectives; partial evaluation would be misleading

### Conflict Detection Errors

**Contradiction Detection Failure**
- Detection: Exception during semantic analysis of contradictions
- Response: Log error, continue with other conflict detection (low scores, rejections)
- Recovery: Set contradictions list to empty array
- Rationale: Contradiction detection is supplementary; low scores and rejections are sufficient for conflict detection

### Debate Orchestration Errors

**Debate Round Timeout**
- Detection: Set timeout of 45 seconds per round (6 agents * 7 seconds + buffer)
- Response: Log warning, proceed with responses received
- Recovery: For missing responses, use placeholder message "[Agent did not respond in time]"
- Rationale: Debate should continue even if one agent is slow

**Debate Message Malformed**
- Detection: Validate message structure (round_number, agent_role, message fields)
- Response: Log error, request regeneration once
- Recovery: If regeneration fails, use placeholder message
- Rationale: Debate transcript should be complete even if some messages are problematic

### Consensus Calculation Errors

**Missing Final Votes**
- Detection: Fewer than 6 final votes collected
- Response: Log error, calculate consensus with available votes
- Recovery: Adjust approval threshold proportionally (e.g., 3/5 instead of 4/6)
- Rationale: Partial consensus is better than no result

**Invalid Confidence Values**
- Detection: Confidence level outside [0, 100] range
- Response: Clamp to valid range (0 or 100)
- Recovery: Log warning, continue with clamped value
- Rationale: Invalid confidence shouldn't block consensus calculation

### JSON Generation Errors

**Serialization Failure**
- Detection: Exception during JSON serialization
- Response: Log full error with stack trace
- Recovery: Attempt to serialize partial data (initial_analysis only, then add debate, then add final_decision)
- Fallback: Return minimal JSON with error field
- Rationale: Provide as much data as possible even if complete serialization fails

**Schema Validation Failure**
- Detection: Generated JSON doesn't match expected schema
- Response: Log schema validation errors
- Recovery: Add missing required fields with null/default values
- Rationale: Ensure output is always valid JSON even if incomplete

### Database Errors

**Firebase Connection Failure**
- Detection: Exception during Firebase operations
- Response: Log error, retry with exponential backoff (3 attempts)
- Recovery: If all retries fail, continue without persistence (return result without saving)
- Rationale: Evaluation can complete without persistence; user still gets result

**Data Persistence Failure**
- Detection: Exception during save operation
- Response: Log error, continue processing
- Recovery: Return result to user even if save failed
- Rationale: User experience shouldn't be blocked by persistence issues

### Error Response Format

All error responses follow this structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "Additional context",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Logging Strategy

- **ERROR level**: All failures that prevent normal operation
- **WARN level**: Degraded operation (timeouts, retries, fallbacks)
- **INFO level**: Normal operation milestones (phase transitions, consensus calculated)
- **DEBUG level**: Detailed agent responses, conflict detection details

All logs include:
- Timestamp
- Startup ID
- Phase (initial_analysis, conflict_detection, debate, consensus)
- Agent role (if applicable)
- Error message and stack trace (for errors)

## Testing Strategy

### Dual Testing Approach

The system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests**: Verify specific examples, edge cases, error conditions, and integration points between components. Unit tests provide concrete examples of correct behavior and catch specific bugs.

**Property-Based Tests**: Verify universal properties across all inputs through randomized testing. Property tests ensure correctness holds for the entire input space, not just hand-picked examples.

Together, these approaches provide comprehensive coverage: unit tests catch concrete bugs and document expected behavior, while property tests verify general correctness across thousands of randomized inputs.

### Property-Based Testing Configuration

**Framework**: Use Hypothesis (Python property-based testing library)

**Test Configuration**:
- Minimum 100 iterations per property test (due to randomization)
- Each test references its design document property via comment tag
- Tag format: `# Feature: agent-debate-consensus-system, Property {number}: {property_text}`

**Example Property Test Structure**:

```python
from hypothesis import given, strategies as st
import hypothesis

@given(
    startup_idea=st.text(min_size=10, max_size=1000),
    scores=st.lists(st.integers(min_value=1, max_value=10), min_size=6, max_size=6)
)
@hypothesis.settings(max_examples=100)
def test_property_1_initial_analysis_completeness(startup_idea, scores):
    """
    Feature: agent-debate-consensus-system, Property 1: 
    For any valid startup idea submission, the system SHALL generate 
    exactly 6 initial analysis responses, one from each agent role.
    """
    result = orchestrator.evaluate_startup_idea(startup_idea, "test-id")
    assert len(result.initial_analysis) == 6
    agent_roles = {analysis.agent_role for analysis in result.initial_analysis}
    assert agent_roles == {"ceo", "cfo", "cto", "cmo", "coo", "cro"}
```

### Unit Testing Strategy

**Component-Level Tests**:

1. **ConflictDetector Tests**
   - Test low score detection (score < 6)
   - Test rejection detection (approval = "no")
   - Test no conflict scenario (all scores >= 6, all approvals = "yes")
   - Test edge case: exactly score = 6 (should not trigger conflict)

2. **DebateManager Tests**
   - Test three-round structure creation
   - Test round ordering
   - Test agent participation in each round
   - Test debate skipped when no conflict

3. **ConsensusCalculator Tests**
   - Test 4/6 approval threshold (approved)
   - Test 3/6 approval threshold (rejected)
   - Test confidence calculation (average)
   - Test edge case: exactly 4 approvals

4. **OutputGenerator Tests**
   - Test JSON structure with debate
   - Test JSON structure without debate
   - Test JSON validity
   - Test pretty printing preserves data

5. **AgentService Extension Tests**
   - Test initial analysis generation
   - Test objection generation
   - Test defense generation
   - Test final vote generation

**Integration Tests**:

1. **End-to-End Happy Path**
   - Submit startup idea → receive complete JSON output
   - Verify all phases execute in order
   - Verify output structure matches schema

2. **End-to-End with Conflict**
   - Submit idea that triggers conflict (low score)
   - Verify debate occurs
   - Verify three rounds complete
   - Verify consensus calculated from final votes

3. **End-to-End without Conflict**
   - Submit idea with no conflict (all high scores)
   - Verify debate skipped
   - Verify consensus calculated from initial analysis

4. **Backward Compatibility**
   - Verify existing consensus_engine.calculate_consensus() still works
   - Verify existing agent_service.evaluate_startup() still works
   - Verify no breaking changes to API contracts

**Error Handling Tests**:

1. **Input Validation**
   - Empty startup idea → 400 error
   - Null startup idea → 400 error
   - Whitespace-only startup idea → 400 error

2. **Agent Timeout Simulation**
   - Mock agent timeout → verify fallback response used
   - Mock multiple agent timeouts → verify 503 error

3. **Malformed Agent Response**
   - Mock invalid score (11) → verify retry or fallback
   - Mock missing field → verify retry or fallback

4. **JSON Parsing**
   - Invalid JSON string → verify error returned (not crash)
   - Malformed JSON → verify descriptive error message

### Test Data Strategies

**Hypothesis Strategies for Property Tests**:

```python
# Startup idea generator
startup_ideas = st.text(min_size=10, max_size=2000, alphabet=st.characters(blacklist_categories=('Cs',)))

# Score generator
scores = st.integers(min_value=1, max_value=10)

# Approval status generator
approval_statuses = st.sampled_from(["yes", "no"])

# Confidence level generator
confidence_levels = st.integers(min_value=0, max_value=100)

# Agent role generator
agent_roles = st.sampled_from(["ceo", "cfo", "cto", "cmo", "coo", "cro"])

# Initial analysis generator
initial_analysis = st.builds(
    InitialAnalysis,
    agent_role=agent_roles,
    score=scores,
    concerns=st.lists(st.text(min_size=5, max_size=100), min_size=1, max_size=5),
    approval_status=approval_statuses,
    reasoning=st.text(min_size=10, max_size=200)
)

# Set of 6 analyses (one per agent)
six_analyses = st.lists(initial_analysis, min_size=6, max_size=6).filter(
    lambda analyses: len({a.agent_role for a in analyses}) == 6
)
```

### Test Coverage Goals

- **Line Coverage**: Minimum 85% for all new code
- **Branch Coverage**: Minimum 80% for all conditional logic
- **Property Test Coverage**: All 25 correctness properties implemented as property tests
- **Integration Test Coverage**: All major workflows (with conflict, without conflict, error paths)

### Continuous Testing

- Run unit tests on every commit (fast feedback)
- Run property tests (100 iterations) on every PR (comprehensive validation)
- Run extended property tests (1000 iterations) nightly (deep validation)
- Run integration tests before deployment (system-level validation)

### Test Organization

```
tests/
├── unit/
│   ├── test_conflict_detector.py
│   ├── test_debate_manager.py
│   ├── test_consensus_calculator.py
│   ├── test_output_generator.py
│   └── test_agent_service_extensions.py
├── integration/
│   ├── test_end_to_end_with_conflict.py
│   ├── test_end_to_end_without_conflict.py
│   └── test_backward_compatibility.py
├── property/
│   ├── test_properties_1_10.py
│   ├── test_properties_11_20.py
│   └── test_properties_21_25.py
└── fixtures/
    ├── sample_startup_ideas.py
    ├── sample_agent_responses.py
    └── sample_debate_transcripts.py
```

### Mocking Strategy

- **Agent LLM Calls**: Mock all LLM API calls in unit tests; use real calls in integration tests with test API keys
- **Firebase**: Mock Firebase client in unit tests; use Firebase emulator in integration tests
- **Time**: Mock datetime for deterministic timestamps in tests
- **Randomness**: Seed random generators for reproducible tests

This comprehensive testing strategy ensures the agent debate consensus system is correct, reliable, and maintainable.
