

export interface ClientSocials {
  tiktok?: string;
  linkedin?: string;
  instagram?: string;
  facebook?: string;
}

export interface Client {
  id: number;
  name: string;
  company_name: string;
  contact_name: string;
  position?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  segment?: string;
  notes?: string;
  general_info?: string;
  socials: ClientSocials;
  status: 'Active' | 'Inactive';
  
  business_hours?: string;
  internal_notes?: string;
  direct_links?: string[];

  email?: string; 
  password?: string; 

  meta_connected: boolean;
  meta_page_id?: string;
  meta_instagram_id?: string;
  meta_access_token?: string;
  meta_ad_account_id?: string;
  
  specific_fee_type?: 'percentage' | 'fixed';
  specific_fee_amount?: number;
}

export type UserRole = 'ADMIN' | 'MANAGER' | 'EDITOR' | 'CLIENT';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; 
  role: UserRole;
  clientId?: number; 
  avatar?: string;
  status: 'Active' | 'Inactive';
}

export interface Campaign {
  id: number;
  name: string;
  client_id: number;
  client_name: string;
  objective: 'Awareness' | 'Traffic' | 'Sales' | 'Leads' | 'App Promotion';
  budget: number; 
  status: 'Active' | 'Paused' | 'Draft' | 'Completed' | 'Processing';
  start_date: string;
  end_date?: string;
  
  // High Performance Metrics (Meta Sync)
  impressions?: number;
  clicks?: number;
  ctr?: number;
  spend?: number;
  conversions?: number;      
  conversion_value?: number; 
  
  // Advanced Analytics
  cpc?: number;       // Cost per Click
  cpm?: number;       // Cost per 1000 impressions
  cpa?: number;       // Cost per Action (Acquisition)
  roas?: number;      // Return on Ad Spend
  frequency?: number; // Avg times seen per person
  last_synced?: string;
}

export interface Publication {
  id: number;
  client_id: number;
  campaign_id?: number;
  platform: 'Facebook' | 'Instagram' | 'TikTok' | 'LinkedIn';
  content: string;
  media_path?: string;
  media_type: 'image' | 'video' | 'none';
  scheduled_date: string;
  status: 'Draft' | 'InReview' | 'Scheduled' | 'Published' | 'Failed' | 'Rejected';
  published_url?: string;
  rejection_reason?: string;
  copy_versions?: CopyVersion[];
  comments?: Comment[];
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  role: 'AGENCY' | 'CLIENT';
}

export interface CopyVersion {
  timestamp: string;
  content: string;
  author: string;
}

export interface FileAsset {
  id: string;
  client_id: number;
  name: string;
  type: 'image' | 'video';
  url: string;
  created_at: string;
  source: 'Uploaded' | 'AI Generated';
}

export interface AIPost {
  id: string;
  type: 'text' | 'image' | 'video';
  content: string; 
  prompt: string;
  created_at: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  module: 'CLIENTS' | 'CAMPAIGNS' | 'PUBLICATIONS' | 'SYSTEM' | 'MEDIA' | 'USERS' | 'INVOICES' | 'HASHTAGS';
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'PUBLISH' | 'ERROR' | 'SYNC';
  details: string;
  user: string;
}

export enum ViewMode {
  DASHBOARD = 'dashboard',
  CLIENTS = 'clients',
  CAMPAIGNS = 'campaigns',
  PUBLICATIONS = 'publications',
  CALENDAR = 'calendar',
  METAPANEL = 'metapanel',
  AISTUDIO = 'aistudio',
  MEDIA = 'media',
  REPORTS = 'reports',
  LOGS = 'logs',
  HASHTAGS = 'hashtags',
  LEGAL_PRIVACY = 'legal_privacy',
  LEGAL_TERMS = 'legal_terms',
  LEGAL_DELETION = 'legal_deletion',
  USERS = 'users',
  INVOICING = 'invoicing'
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface NotificationHistoryItem {
    id: string;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    type: 'success' | 'warning' | 'info';
}

export interface AgencyBranding {
    agency_name: string;
    primary_color: string;
    logo_url: string;
}

export interface SystemSettings {
  gemini_api_key?: string;
  meta_app_id?: string;
  meta_app_secret?: string;
  meta_access_token?: string;
  meta_ad_account_id?: string;
  agency_fee_type: 'percentage' | 'fixed';
  agency_fee_amount: number;
  branding: AgencyBranding;
}

export interface Template {
    id: string;
    name: string;
    type: 'prompt' | 'post';
    content: string;
    platform?: string; // Only for posts
}

export interface HashtagGroup {
    id: string;
    name: string;
    tags: string[];
}

export interface Invoice {
    id: string;
    client_id: number;
    client_name: string;
    date: string;
    due_date: string;
    amount_media: number;
    amount_fee: number;
    amount_total: number;
    status: 'Pending' | 'Paid' | 'Overdue';
}

export interface FileEntry {
  id: string;
  name: string;
  content: string;
  type: string;
}

export interface AdAuditResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggested_cta?: string;
  copy_adjustments?: string;
}

export interface MetaAdCreative {
  ad_name: string;
  identity: {
    page_id: string;
    instagram_id: string;
    partnership_ad: boolean;
  };
  format: 'SINGLE_IMAGE' | 'CAROUSEL' | 'VIDEO' | 'COLLECTION';
  primary_text: string;
  headline: string;
  description: string;
  call_to_action: string;
  destination_url: string;
  media_id?: string;
  carousel_cards?: any[];
  tracking?: any;
}

export interface MetaAdSet {
  id: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  conversion: {
    location: 'WEBSITE' | 'APP' | 'MESSAGING_APPS' | 'CALLS';
  };
  budget_type: 'daily' | 'lifetime';
  budget_amount: number;
  start_time: string;
  targeting: {
    custom_audiences: any[];
    age_min: number;
    age_max: number;
    genders: any[];
    geo_locations: {
      include: string[];
      exclude: string[];
    };
    languages: any[];
    detailed_targeting: {
      include: string[];
      exclude: string[];
    };
  };
  placements: {
    type: 'advantage_plus' | 'manual';
    platforms: {
      facebook: boolean;
      instagram: boolean;
      messenger: boolean;
      audience_network: boolean;
    };
    specific_locations: {
      feeds: boolean;
      stories_reels: boolean;
      in_stream: boolean;
      search: boolean;
      messages: boolean;
      apps_sites: boolean;
    };
  };
  ads: MetaAdCreative[];
}

export interface MetaCampaignStructure {
  campaign_name: string;
  objective: 'OUTCOME_AWARENESS' | 'OUTCOME_TRAFFIC' | 'OUTCOME_ENGAGEMENT' | 'OUTCOME_LEADS' | 'OUTCOME_APP_PROMOTION' | 'OUTCOME_SALES';
  special_ad_categories: string[];
  buying_type: 'AUCTION' | 'RESERVED';
  ab_test: boolean;
  advantage_campaign_budget: boolean;
  ad_sets: MetaAdSet[];
}
