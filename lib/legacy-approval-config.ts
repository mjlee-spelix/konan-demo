export const config = {
  webhooks: {
    searchPerson: process.env.NEXT_PUBLIC_WEBHOOK_SEARCH_PERSON || 'http://192.168.10.159:5678/webhook/name_search',
    submitApproval: process.env.NEXT_PUBLIC_WEBHOOK_SUBMIT_APPROVAL || 'http://192.168.10.159:5678/webhook/approval_email',
    aiWriteApproval: process.env.NEXT_PUBLIC_WEBHOOK_AI_WRITE_APPROVAL || 'http://192.168.10.159:5678/webhook/approval_writing',
    getApprovals: process.env.NEXT_PUBLIC_WEBHOOK_GET_APPROVALS || 'http://192.168.10.159:5678/webhook/get-approvals',
    updateApproval: process.env.NEXT_PUBLIC_WEBHOOK_UPDATE_APPROVAL || 'http://192.168.10.159:5678/webhook/update-approval',
  },
};
