/**
 * Signature meaning per module and activity. Each signature shows the module it
 * belongs to and offers only reasons that describe that specific step.
 */

import { PEOPLE } from './demo-data'

/** Signing personas first so the demo user can switch role and act as the chosen reviewer. */
export const REVIEWER_POOL = Array.from(new Set(['Rachel Chen', 'Sarah Miller', 'Priya Nair', ...PEOPLE]))
export const reviewersFor = (exclude: string) => REVIEWER_POOL.filter((p) => p !== exclude)

export type EsignModule =
  | 'Deviation'
  | 'CAPA'
  | 'Sample management'
  | 'Change control'
  | 'Document management'
  | 'Risk management'
  | 'Complaint management'
  | 'Incident management'

export interface EsignStep {
  module: EsignModule
  activity: string
  reasons: string[]
}

const step = (module: EsignModule, activity: string, reasons: string[]): EsignStep => ({ module, activity, reasons })

export const ESIGN = {
  deviation: {
    submit: step('Deviation', 'Initiate deviation and submit for review', [
      'Deviation initiated and submitted for review',
      'Deviation details verified as accurate and complete by initiator',
    ]),
    resubmit: step('Deviation', 'Resubmit corrected deviation for review', [
      'Deviation corrected and resubmitted for review',
      'Reviewer / QA comments addressed by initiator',
    ]),
    reviewComplete: step('Deviation', 'Complete review of deviation', [
      'Review of deviation completed – forwarded to QA Manager',
      'Deviation details reviewed and found acceptable',
    ]),
    reviewReturn: step('Deviation', 'Return deviation to initiator', [
      'Deviation returned to initiator – information incomplete',
      'Deviation returned to initiator – clarification required',
    ]),
    qaAssign: step('Deviation', 'Assign deviation investigation', [
      'Deviation accepted by QA – investigation assigned',
      'Investigation assigned to responsible investigator',
    ]),
    qaReturn: step('Deviation', 'QA Manager returns deviation to initiator', [
      'Deviation returned to initiator by QA – correction required',
      'Deviation returned to initiator by QA – additional information required',
      'Deviation returned to initiator by QA – not classified as a deviation',
    ]),
    acceptAssignment: step('Deviation', 'Accept investigation assignment', ['Investigation assignment accepted by investigator']),
    transfer: step('Deviation', 'Transfer investigation', ['Investigation transferred to another investigator']),
    submitInvestigation: step('Deviation', 'Submit investigation for QA review', [
      'Investigation completed and submitted for QA review',
      'Root cause analysis and impact assessment completed',
    ]),
    qaApprove: step('Deviation', 'Approve investigation and close deviation', [
      'QA review of investigation completed – deviation approved and closed',
    ]),
    qaReject: step('Deviation', 'Return investigation to investigator', [
      'Investigation returned – root cause not adequately established',
      'Investigation returned – further information required',
    ]),
  },
  capa: {
    submit: step('CAPA', 'Initiate CAPA and submit for review', ['CAPA initiated and submitted for review', 'CAPA plan verified as complete by initiator']),
    resubmit: step('CAPA', 'Resubmit CAPA for review', ['CAPA revised and resubmitted for review', 'Reviewer comments addressed by CAPA owner']),
    reviewApprove: step('CAPA', 'Complete review of CAPA plan', ['Review of CAPA plan completed – approved', 'CAPA plan reviewed and found acceptable']),
    reviewReturn: step('CAPA', 'Return CAPA plan to owner', ['CAPA plan returned – changes required', 'CAPA plan rejected – not adequate']),
    qaApprove: step('CAPA', 'QA approval of CAPA plan', ['QA approval of CAPA plan completed – released for implementation']),
    implementation: step('CAPA', 'Confirm CAPA implementation complete', ['Implementation of CAPA actions completed and verified']),
    effective: step('CAPA', 'Confirm CAPA effective and close', ['Effectiveness check completed – CAPA effective and closed']),
    notEffective: step('CAPA', 'Mark CAPA not effective', ['Effectiveness check completed – CAPA not effective, reopened']),
  },
  sample: {
    register: step('Sample management', 'Register sample', ['Sample registered and submitted for testing', 'Sample details verified as accurate by registrant']),
    receipt: step('Sample management', 'Confirm sample receipt', ['Sample receipt verified against checklist and confirmed']),
    allocate: step('Sample management', 'Allocate sample to analyst', ['Sample allocated to analyst for testing', 'Sample reassigned to another analyst']),
    results: step('Sample management', 'Save test results', ['Test results entered and verified by analyst']),
    reviewApprove: step('Sample management', 'Complete review of sample results', ['Review of sample results completed – approved', 'Test results reviewed and found compliant']),
    reviewChanges: step('Sample management', 'Return sample results for correction', ['Sample results returned to analyst – correction required', 'Sample results returned – additional data required']),
    reviewReject: step('Sample management', 'Reject sample results', ['Sample results rejected – not acceptable']),
    approve: step('Sample management', 'Approve sample results', ['Review of test results completed – sample approved']),
    transfer: step('Sample management', 'Record custody transfer', ['Custody transfer of sample verified and recorded']),
    disposal: step('Sample management', 'Authorise sample disposal', ['Sample disposal authorised and recorded']),
    complete: step('Sample management', 'Complete sample and move to retention', ['Sample testing completed – retained quantity moved to retention']),
    existingSystem: step('Sample management', 'Save existing system / current state', ['Existing system / current state recorded and verified', 'Existing system / current state updated']),
    applyChange: step('Sample management', 'Apply approved change to sample process', ['Approved change implemented – sample process baseline updated under change control']),
  },
  change: {
    submit: step('Change control', 'Submit change request', ['Change request initiated and submitted', 'Change request details verified as complete by initiator']),
    sendDeptReview: step('Change control', 'Send change request for department review', ['Change request sent to impacted departments for review']),
    deptAccept: step('Change control', 'Complete department review', ['Department review of change request completed – accepted', 'Department review completed – accepted with comments']),
    deptModify: step('Change control', 'Request modification of change request', ['Department review – modification of change request requested']),
    deptReject: step('Change control', 'Reject change request (department review)', ['Department review – change request rejected']),
    sendQa: step('Change control', 'Forward change request to QA reviewer', ['Department reviews completed – forwarded to QA reviewer', 'Department review comments formally resolved – forwarded to QA']),
    qaAccept: step('Change control', 'QA review of change request', ['QA review of change request completed – accepted']),
    qaReject: step('Change control', 'QA rejects change request', ['QA review – change request rejected']),
    qaModify: step('Change control', 'QA requests modification', ['QA review – modification of change request required']),
    qaClarify: step('Change control', 'QA sends back for clarification', ['QA review – returned to departments for clarification']),
    submitPlan: step('Change control', 'Send action plan for QA approval', ['Action plan prepared and sent for QA approval', 'Revised action plan resubmitted for QA approval']),
    planAccept: step('Change control', 'QA accepts action plan', ['QA approval of action plan completed – released for implementation']),
    planReject: step('Change control', 'QA rejects action plan', ['Action plan rejected by QA – returned to owner']),
    planModify: step('Change control', 'QA requests action plan modification', ['Action plan returned by QA – modification required']),
    submitImpl: step('Change control', 'Submit action for verification', ['Implementation of action completed – submitted for verification']),
    verifyAccept: step('Change control', 'Verify action implementation', ['Implementation verified and accepted by verifier']),
    verifyReject: step('Change control', 'Reject action verification', ['Verification rejected – implementation not acceptable']),
    verifyRework: step('Change control', 'Request rework of action', ['Verification – rework of implementation requested']),
    submitCra: step('Change control', 'Submit change request for final approval', ['Implementation and verification completed – submitted for change request approval']),
    craApprove: step('Change control', 'Approve change request', ['Change request approved by QA after implementation and verification']),
    craReject: step('Change control', 'Reject change request (final approval)', ['Change request rejected at final approval']),
    craMoreAction: step('Change control', 'Request additional action', ['Additional action required before change request approval']),
    effAssign: step('Change control', 'Assign effectiveness check', ['Effectiveness check planned and assigned to evaluator']),
    effNotRequired: step('Change control', 'Submit "effectiveness check not required"', ['Effectiveness check not required – justification submitted for QA review']),
    effSubmit: step('Change control', 'Submit effectiveness check result', ['Effectiveness check completed – change effective', 'Effectiveness check completed – change not effective']),
    effQaAccept: step('Change control', 'QA accepts effectiveness outcome', ['QA review of effectiveness decision completed – accepted']),
    effQaReassess: step('Change control', 'QA requests reassessment', ['Effectiveness outcome not accepted – reassessment required']),
    close: step('Change control', 'Close change request', ['Final QA review completed – change request closed']),
    accept: step('Change control', 'Accept work assignment', ['Work assignment accepted']),
    transfer: step('Change control', 'Transfer work assignment', ['Work assignment transferred to another user']),
    hold: step('Change control', 'Put change request on hold', ['Change request put on hold']),
    resume: step('Change control', 'Resume change request', ['Change request resumed from hold']),
    cancel: step('Change control', 'Cancel change request', ['Change request cancelled']),
  },
} as const
