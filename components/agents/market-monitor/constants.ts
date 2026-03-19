const N8N_BASE_URL = 'http://192.168.10.159:5678';

export const WEBHOOKS = {
  saveConfig: `${N8N_BASE_URL}/webhook/configuration_save_on_sheet`,
  research: `${N8N_BASE_URL}/webhook/research_agent`,
  report: `${N8N_BASE_URL}/webhook/report_agent`,
};

export const GOOGLE_SHEETS_URL =
  'https://docs.google.com/spreadsheets/d/1_W52qhI_55_0eYXTwQm39MInD132nprCfA1HxJZEhOA/edit#gid=2030936165';
