export interface ChatMessage {
  who: string;
  text: string;
  type: 'user' | 'ai' | 'system';
}

export interface LogEntry {
  ts: string;
  icon: string;
  text: string;
  cls: string;
}

export type StepState = '' | 'active' | 'done' | 'fail';

export interface StepStatus {
  prepare: StepState;
  connect: StepState;
  wait: StepState;
  receive: StepState;
  parse: StepState;
}

export interface HttpMeta {
  status: string;
  latency: string;
  bytes: string;
}

export interface ProgressState {
  mode: 'reset' | 'set' | 'indeterminate';
  pct: number;
}

export interface Sample {
  title: string;
  question: string;
  purpose: string;
  expect: string;
}
