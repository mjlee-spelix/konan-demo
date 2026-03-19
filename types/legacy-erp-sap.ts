export interface SapSyncRequest {
  email_address: string;
}

export interface SapSyncResponse {
  status: 'success' | 'failure';
  message: string;
  operations: {
    postgre_insert: boolean;
    salesforce_update: boolean;
    salesforce_create: boolean;
  };
  summary: string;
  email_notification: {
    subject: string;
    sent_to: string;
    body: string;
  };
  error?: string;
}

export interface EmployeeData {
  empid: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  hireDate: string | null;
}
