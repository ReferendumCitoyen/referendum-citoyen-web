import { Contract, JsonRpcProvider } from 'ethers';
import ProposalsStateAbi from '../abi/ProposalsState.json';
import { IPFS_GATEWAY, PROPOSALS_STATE_ADDRESS, RPC_URL } from '../config';
import type {
  IpfsProposalMetadata,
  ProposalInfo,
  ProposalQuestion,
} from '../types/proposal';

let cachedProvider: JsonRpcProvider | null = null;
function getProvider(): JsonRpcProvider {
  if (!cachedProvider) cachedProvider = new JsonRpcProvider(RPC_URL);
  return cachedProvider;
}

function getContract(): Contract {
  return new Contract(PROPOSALS_STATE_ADDRESS, ProposalsStateAbi, getProvider());
}

async function fetchIpfsMetadata(cid: string): Promise<IpfsProposalMetadata> {
  const resp = await fetch(IPFS_GATEWAY + cid, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    throw new Error(`IPFS ${resp.status} for ${cid}`);
  }
  return (await resp.json()) as IpfsProposalMetadata;
}

export async function getProposalInfo(id: string): Promise<ProposalInfo> {
  const contract = getContract();
  // Returns a tuple shaped per src/abi/ProposalsState.json.
  // info[0]=proposalSMT, info[1]=status, info[2]=config{0=start,1=duration,2=multichoice,3=acceptedOptions,4=description(=ipfsCid),5=votingWhitelist,6=votingWhitelistData}, info[3]=votingResults
  const info = (await contract.getProposalInfo(id)) as unknown as [
    string,
    bigint,
    [bigint, bigint, bigint, bigint[], string, string[], string[]],
    bigint[][],
  ];

  const config = info[2];
  const ipfsCid = config[4];
  const votingResults = (info[3] ?? []).map((row) => Array.from(row));

  const metadata = await fetchIpfsMetadata(ipfsCid);

  const questions: ProposalQuestion[] = (metadata.acceptedOptions ?? []).map(
    (q) => ({
      title: q.title ?? '',
      description: q.description,
      variants: q.variants ?? [],
    }),
  );

  return {
    id,
    startTimestamp: config[0],
    duration: config[1],
    imageCID: metadata.imageCid ?? '',
    title: metadata.title ?? `Proposal #${id}`,
    description: metadata.description ?? '',
    questions,
    rankingBased: metadata.rankingBased ?? false,
    votingResults,
  };
}
