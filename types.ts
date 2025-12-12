export interface AnalysisResult {
  prediction: string;
  confidence_score: string;
  observed_indicators: string[];
  medical_reasoning: string;
  next_steps: string;
  recommended_specialist: string;
  local_medical_centers: string[];
  dietary_plan: string[];
}

export interface AnalysisError {
  message: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}