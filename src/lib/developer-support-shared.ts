export type DeveloperSupportStatus = 'open' | 'investigating' | 'resolved';

export const PROTOCOL_ENVIRONMENTS: string[] = [
  'REST / GraphQL API Endpoints',
  'Webhooks & Event Stream Triggers',
  'OAuth 2.0 / JWT Identity Federation',
  'SDK / Component Library Frameworks',
];

export interface DeveloperSupportTicket {
  id: string;
  developer_or_app_name: string;
  dev_email: string;
  client_id_or_hash: string;
  protocol_environment: string;
  request_uri: string;
  payload_context: string;
  status: DeveloperSupportStatus;
  created_at: string;
}