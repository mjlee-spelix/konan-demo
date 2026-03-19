export interface ConfigData {
  id: string;
  department: string;
  keyword: string;
  description: string;
  target_email: string;
}

export interface ResultState {
  type: 'success' | 'error' | 'info';
  message: string;
}
