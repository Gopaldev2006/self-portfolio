# Implementation Plan: Agent Debate Consensus System

## Overview

This implementation plan breaks down the agent debate consensus system into incremental coding tasks. The system extends existing backend services (consensus_engine.py, agent_service.py) to add structured multi-agent debate capabilities with conflict detection, three-round debate orchestration, and consensus calculation.

Implementation follows this sequence: data models → core components → service extensions → orchestration → API integration → testing. Each task builds on previous work, with checkpoints to validate progress.

## Tasks

- [ ] 1. Set up data models and enums
  - [ ] 1.1 Create Pydantic models for debate system
    - Create `backend/app/models/debate_models.py`
    - Implement AgentRole enum (CEO, CFO, CTO, CMO, COO, CRO)
    - Implement InitialAnalysis model (agent_role, score, concerns, approval_status, reasoning)
    - Implement ConflictDetection model (has_conflict, low_scores, rejections, contradictions)
    - Implement Contradiction model (agent_1, agent_2, aspect, position_1, position_2)
    - Implement DebateMessage model (round_number, agent_role, message, timestamp)
    - Implement DefenseResponse model (agent_role, defense_message, position_revised, revised_score, revised_approval, revision_reasoning)
    - Implement FinalVote model (agent_role, final_score, final_approval, confidence_level, final_reasoning)
    - Implement FinalDecision model (consensus_status, overall_confidence, final_scores, approval_count, rejection_count)
    - Implement DebateOutput model (startup_id, initial_analysis, debate, final_decision, created_at)
    - Add field validators for score ranges (1-10), approval status ("yes"/"no"), confidence levels (0-100)
    - _Requirements: 1.1, 3.3, 3.4, 3.5, 8.2, 8.3, 9.4_

  - [ ]* 1.2 Write property tests for data model validation
    - **Property 2: Score Range Validation**
    - **Property 3: Approval Status Validation**
    - **Property 4: Analysis Structure Completeness**
    - **Validates: Requirements 3.3, 3.5**

- [ ] 2. Implement ConflictDetector component
  - [ ] 2.1 Create ConflictDetector class
    - Create `backend/app/services/conflict_detector.py`
    - Implement `detect_conflicts(analyses: List[InitialAnalysis]) -> ConflictDetection`
    - Detect low scores (any score < 6)
    - Detect rejections (any approval_status = "no")
    - Implement `_detect_contradictions(analyses: List[InitialAnalysis]) -> List[Contradiction]`
    - Use semantic analysis to identify contradictory positions between agents
    - Return ConflictDetection with has_conflict flag and details
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 2.2 Write property tests for ConflictDetector
    - **Property 5: Low Score Conflict Detection**
    - **Property 6: Rejection Conflict Detection**
    - **Validates: Requirements 4.2, 4.3**

  - [ ]* 2.3 Write unit tests for ConflictDetector
    - Test low score detection (score < 6 triggers conflict)
    - Test rejection detection (approval = "no" triggers conflict)
    - Test no conflict scenario (all scores >= 6, all approvals = "yes")
    - Test edge case: exactly score = 6 (should not trigger conflict)
    - Test contradiction detection between agents
    - _Requirements: 4.2, 4.3, 4.4_

- [ ] 3. Extend AgentService with debate methods
  - [ ] 3.1 Add debate-specific methods to AgentService
    - Open `backend/app/services/agent_service.py`
    - Implement `async generate_initial_analysis(agent_role: AgentRole, startup_idea: str) -> InitialAnalysis`
    - Implement `async generate_objection(agent_role: AgentRole, startup_idea: str, own_analysis: InitialAnalysis, other_analyses: List[InitialAnalysis]) -> str`
    - Implement `async generate_defense(agent_role: AgentRole, startup_idea: str, own_analysis: InitialAnalysis, objections: List[DebateMessage]) -> DefenseResponse`
    - Implement `async generate_final_vote(agent_role: AgentRole, startup_idea: str, own_analysis: InitialAnalysis, debate_history: List[DebateMessage]) -> FinalVote`
    - Each method constructs role-specific prompts and parses LLM responses into structured models
    - Add error handling for malformed responses with retry logic
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 6.2, 7.1, 8.1, 10.1, 10.3_

  - [ ]* 3.2 Write unit tests for AgentService extensions
    - Test initial analysis generation with mocked LLM responses
    - Test objection generation with context from other analyses
    - Test defense generation with position revision
    - Test final vote generation with confidence levels
    - Test error handling for malformed responses
    - Test retry logic for failed LLM calls
    - _Requirements: 3.3, 3.4, 3.5, 17.2_

- [ ] 4. Checkpoint - Validate data models and core components
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement DebateManager component
  - [ ] 5.1 Create DebateManager class
    - Create `backend/app/services/debate_manager.py`
    - Implement `async conduct_debate(initial_analyses: List[InitialAnalysis], conflict_details: ConflictDetection, startup_idea: str) -> DebateTranscript`
    - Implement `async _round_1_objections(initial_analyses: List[InitialAnalysis], startup_idea: str) -> List[DebateMessage]`
    - Use `asyncio.gather()` to collect objections from all 6 agents concurrently
    - Implement `async _round_2_defense(initial_analyses: List[InitialAnalysis], round_1_messages: List[DebateMessage], startup_idea: str) -> List[DebateMessage]`
    - Use `asyncio.gather()` to collect defenses from all 6 agents concurrently
    - Implement `async _round_3_final_vote(initial_analyses: List[InitialAnalysis], round_1_messages: List[DebateMessage], round_2_messages: List[DebateMessage], startup_idea: str) -> List[FinalVote]`
    - Use `asyncio.gather()` to collect final votes from all 6 agents concurrently
    - Ensure sequential round execution (round 1 completes before round 2 starts)
    - Add timeout handling (45 seconds per round) with placeholder messages for timeouts
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.3, 7.1, 7.4, 8.4_

  - [ ]* 5.2 Write property tests for DebateManager
    - **Property 9: Three Round Debate Structure**
    - **Property 10: Round Sequential Ordering**
    - **Property 11: All Agents Participate Per Round**
    - **Property 12: Debate Message Structure**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6**

  - [ ]* 5.3 Write unit tests for DebateManager
    - Test three-round structure creation
    - Test round ordering (round 1 before round 2 before round 3)
    - Test agent participation in each round (6 messages per round)
    - Test concurrent agent response collection within rounds
    - Test timeout handling with placeholder messages
    - Test malformed message handling with retry logic
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [ ] 6. Implement ConsensusCalculator component
  - [ ] 6.1 Create ConsensusCalculator class
    - Create `backend/app/services/consensus_calculator.py`
    - Implement `calculate_consensus(final_votes: List[FinalVote]) -> FinalDecision`
    - Count approvals (approval_status = "yes")
    - Set consensus_status = "approved" if >= 4 approvals, else "rejected"
    - Calculate overall_confidence as arithmetic mean of all agent confidence_levels
    - Build final_scores map (agent_role -> final_score)
    - Set approval_count and rejection_count
    - Handle edge case: missing final votes (adjust threshold proportionally)
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 6.2 Write property tests for ConsensusCalculator
    - **Property 15: Consensus Approval Rule**
    - **Property 16: Consensus Rejection Rule**
    - **Property 17: Confidence Level Calculation**
    - **Property 18: Final Scores Completeness**
    - **Validates: Requirements 9.2, 9.3, 9.4, 9.5**

  - [ ]* 6.3 Write unit tests for ConsensusCalculator
    - Test 4/6 approval threshold (approved)
    - Test 3/6 approval threshold (rejected)
    - Test confidence calculation (average of all confidence levels)
    - Test edge case: exactly 4 approvals
    - Test edge case: missing final votes (proportional threshold)
    - Test final_scores map completeness
    - _Requirements: 9.2, 9.3, 9.4, 9.5_

- [ ] 7. Implement OutputGenerator component
  - [ ] 7.1 Create OutputGenerator class
    - Create `backend/app/services/output_generator.py`
    - Implement `generate_output(initial_analyses: List[InitialAnalysis], debate_transcript: Optional[DebateTranscript], final_decision: FinalDecision) -> DebateOutput`
    - Build DebateOutput with initial_analysis, debate (empty if no conflict), and final_decision
    - Implement `format_json(output: DebateOutput) -> str` for pretty-printing
    - Implement `parse_json(json_str: str) -> DebateOutput` for parsing
    - Add error handling for serialization failures (partial data fallback)
    - Add error handling for invalid JSON parsing (descriptive error messages)
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 12.1, 12.2, 12.3, 12.4, 12.5, 13.1, 13.2, 13.3_

  - [ ]* 7.2 Write property tests for OutputGenerator
    - **Property 19: JSON Output Structure**
    - **Property 20: JSON Validity**
    - **Property 21: JSON Round-Trip Integrity**
    - **Property 22: Debate Message Chronological Ordering**
    - **Validates: Requirements 11.2, 11.3, 11.4, 11.5, 14.1, 14.2, 16.1, 16.2**

  - [ ]* 7.3 Write unit tests for OutputGenerator
    - Test JSON structure with debate
    - Test JSON structure without debate (empty debate array)
    - Test JSON validity (parseable by standard JSON parser)
    - Test pretty printing preserves data
    - Test round-trip integrity (parse → serialize → parse)
    - Test debate message ordering (by round, then by agent role)
    - Test error handling for serialization failures
    - Test error handling for invalid JSON parsing
    - _Requirements: 11.2, 11.3, 11.4, 11.5, 12.5, 13.1, 13.2, 13.3, 14.1, 14.2, 16.1, 16.2_

- [ ] 8. Checkpoint - Validate all components
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement DebateOrchestrator main coordinator
  - [ ] 9.1 Create DebateOrchestrator class
    - Create `backend/app/services/debate_orchestrator.py`
    - Implement `__init__` with dependency injection (agent_service, conflict_detector, debate_manager, consensus_calculator, output_generator)
    - Implement `async evaluate_startup_idea(startup_idea: str, startup_id: str) -> DebateOutput`
    - Phase 1: Request initial analysis from all 6 agents concurrently using `asyncio.gather()`
    - Phase 2: Detect conflicts using ConflictDetector
    - Phase 3: If conflict exists, conduct debate using DebateManager; else skip debate
    - Phase 4: Calculate consensus from final votes (or initial analyses if no debate)
    - Phase 5: Generate JSON output using OutputGenerator
    - Add input validation (empty/null startup_idea returns error)
    - Add error handling for agent timeouts (fallback responses)
    - Add error handling for insufficient agent responses (503 error)
    - Add logging for all phases (INFO level for milestones, ERROR for failures)
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.6, 4.1, 4.5, 4.6, 17.1, 17.2, 17.3, 18.1, 18.2_

  - [ ]* 9.2 Write property tests for DebateOrchestrator
    - **Property 1: Initial Analysis Completeness**
    - **Property 7: Conflict Triggers Debate**
    - **Property 8: No Conflict Skips Debate**
    - **Property 14: Final Vote Collection Completeness**
    - **Property 23: Empty Input Rejection**
    - **Property 25: Submission Triggers Analysis**
    - **Validates: Requirements 2.1, 2.2, 2.3, 3.1, 3.6, 4.5, 4.6, 17.1**

  - [ ]* 9.3 Write unit tests for DebateOrchestrator
    - Test end-to-end flow with conflict (all phases execute)
    - Test end-to-end flow without conflict (debate skipped)
    - Test input validation (empty startup_idea returns error)
    - Test agent timeout handling (fallback responses)
    - Test insufficient agent responses (503 error)
    - Test logging at each phase
    - _Requirements: 2.1, 2.2, 2.3, 4.5, 4.6, 17.1, 17.2_

- [ ] 10. Integrate with API endpoint
  - [ ] 10.1 Create or extend API endpoint for debate evaluation
    - Open or create `backend/app/api/routes/debate.py`
    - Create POST endpoint `/api/debate/evaluate`
    - Accept request body with `startup_idea` and `startup_id`
    - Instantiate DebateOrchestrator with all dependencies
    - Call `orchestrator.evaluate_startup_idea(startup_idea, startup_id)`
    - Return JSON response with DebateOutput
    - Add error handling for 400 (invalid input), 503 (service unavailable), 500 (internal error)
    - Register route in main FastAPI app
    - _Requirements: 2.1, 11.1, 17.1, 17.3, 18.3, 18.4_

  - [ ]* 10.2 Write integration tests for API endpoint
    - Test POST request with valid startup_idea (returns 200 with JSON output)
    - Test POST request with empty startup_idea (returns 400 error)
    - Test POST request triggering conflict (debate array populated)
    - Test POST request without conflict (debate array empty)
    - Test error responses (400, 503, 500)
    - _Requirements: 2.1, 11.1, 17.1, 17.3_

- [ ] 11. Checkpoint - Validate end-to-end integration
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Implement comprehensive property-based tests
  - [ ]* 12.1 Set up Hypothesis testing framework
    - Install Hypothesis library (`pip install hypothesis`)
    - Create `tests/property/conftest.py` with Hypothesis configuration
    - Set max_examples=100 for all property tests
    - Create Hypothesis strategies for data generation (startup_ideas, scores, approval_statuses, confidence_levels, agent_roles, initial_analyses)
    - _Requirements: All requirements (property tests validate universal correctness)_

  - [ ]* 12.2 Write property tests for properties 1-10
    - Create `tests/property/test_properties_1_10.py`
    - Implement property test for Property 1 (Initial Analysis Completeness)
    - Implement property test for Property 2 (Score Range Validation)
    - Implement property test for Property 3 (Approval Status Validation)
    - Implement property test for Property 4 (Analysis Structure Completeness)
    - Implement property test for Property 5 (Low Score Conflict Detection)
    - Implement property test for Property 6 (Rejection Conflict Detection)
    - Implement property test for Property 7 (Conflict Triggers Debate)
    - Implement property test for Property 8 (No Conflict Skips Debate)
    - Implement property test for Property 9 (Three Round Debate Structure)
    - Implement property test for Property 10 (Round Sequential Ordering)
    - Each test includes comment tag: `# Feature: agent-debate-consensus-system, Property {N}: {property_text}`
    - _Requirements: 3.1, 3.3, 3.4, 3.5, 3.6, 4.2, 4.3, 4.5, 4.6, 5.1, 5.2, 5.6_

  - [ ]* 12.3 Write property tests for properties 11-20
    - Create `tests/property/test_properties_11_20.py`
    - Implement property test for Property 11 (All Agents Participate Per Round)
    - Implement property test for Property 12 (Debate Message Structure)
    - Implement property test for Property 13 (Final Vote Structure)
    - Implement property test for Property 14 (Final Vote Collection Completeness)
    - Implement property test for Property 15 (Consensus Approval Rule)
    - Implement property test for Property 16 (Consensus Rejection Rule)
    - Implement property test for Property 17 (Confidence Level Calculation)
    - Implement property test for Property 18 (Final Scores Completeness)
    - Implement property test for Property 19 (JSON Output Structure)
    - Implement property test for Property 20 (JSON Validity)
    - Each test includes comment tag: `# Feature: agent-debate-consensus-system, Property {N}: {property_text}`
    - _Requirements: 5.3, 5.4, 5.5, 6.3, 7.4, 8.1, 8.2, 8.3, 8.4, 9.2, 9.3, 9.4, 9.5, 11.2, 11.3, 11.4, 11.5_

  - [ ]* 12.4 Write property tests for properties 21-25
    - Create `tests/property/test_properties_21_25.py`
    - Implement property test for Property 21 (JSON Round-Trip Integrity)
    - Implement property test for Property 22 (Debate Message Chronological Ordering)
    - Implement property test for Property 23 (Empty Input Rejection)
    - Implement property test for Property 24 (Invalid JSON Error Handling)
    - Implement property test for Property 25 (Submission Triggers Analysis)
    - Each test includes comment tag: `# Feature: agent-debate-consensus-system, Property {N}: {property_text}`
    - _Requirements: 2.1, 2.2, 2.3, 12.5, 14.1, 14.2, 16.1, 16.2, 17.1_

- [ ] 13. Write integration tests for end-to-end scenarios
  - [ ]* 13.1 Create integration test for happy path with conflict
    - Create `tests/integration/test_end_to_end_with_conflict.py`
    - Submit startup idea that triggers conflict (low score)
    - Verify initial analysis phase completes (6 analyses)
    - Verify conflict detected
    - Verify debate occurs (3 rounds, 6 agents per round)
    - Verify consensus calculated from final votes
    - Verify JSON output structure matches schema
    - Use mocked LLM responses for deterministic testing
    - _Requirements: 2.1, 3.1, 4.2, 5.1, 9.1, 11.1, 15.2_

  - [ ]* 13.2 Create integration test for happy path without conflict
    - Create `tests/integration/test_end_to_end_without_conflict.py`
    - Submit startup idea with no conflict (all high scores)
    - Verify initial analysis phase completes (6 analyses)
    - Verify no conflict detected
    - Verify debate skipped (empty debate array)
    - Verify consensus calculated from initial analyses
    - Verify JSON output structure matches schema
    - Use mocked LLM responses for deterministic testing
    - _Requirements: 2.1, 3.1, 4.6, 9.1, 11.1, 15.1_

  - [ ]* 13.3 Create integration test for backward compatibility
    - Create `tests/integration/test_backward_compatibility.py`
    - Verify existing `consensus_engine.calculate_consensus()` still works
    - Verify existing `agent_service.evaluate_startup()` still works
    - Verify no breaking changes to API contracts
    - Verify existing tests still pass
    - _Requirements: 18.1, 18.2, 18.3, 18.4_

- [ ] 14. Final checkpoint - Complete system validation
  - Ensure all tests pass (unit, property, integration)
  - Verify all 25 correctness properties implemented and passing
  - Verify backward compatibility with existing services
  - Ask the user if questions arise or if ready for deployment

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties across randomized inputs
- Unit tests validate specific examples and edge cases
- Integration tests validate end-to-end workflows
- Checkpoints ensure incremental validation at reasonable breaks
- All code uses Python with async/await patterns, Pydantic models, and Hypothesis for property testing
- Implementation extends existing backend services without breaking current functionality
