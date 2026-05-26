export interface ProposalQuestion {
  title: string;
  description?: string;
  variants: string[];
}

export interface IpfsProposalMetadata {
  title: string;
  description?: string;
  acceptedOptions: ProposalQuestion[];
  imageCid?: string;
  rankingBased?: boolean;
}

export interface ProposalInfo {
  id: string;
  startTimestamp: bigint;
  duration: bigint;
  imageCID: string;
  title: string;
  description: string;
  questions: ProposalQuestion[];
  rankingBased: boolean;
  votingResults: bigint[][];
  remainingVotes?: number;
}

export type ProposalStatus = 'upcoming' | 'current' | 'past';

export type ProposalState =
  | { status: 'loading' }
  | { status: 'ready'; data: ProposalInfo; refreshing: boolean; lastFetchedAt: number }
  | { status: 'error'; error: string; retrying: boolean };
