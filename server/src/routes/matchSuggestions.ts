import {Router} from "express";
import {z} from "zod";
import type {JobRepository} from "../repositories/jobs.js";
import {generateMatchSuggestions,MatchProviderError,type MatchInput,type MatchResult} from "../ai/matchSuggestions.js";
const requestSchema=z.object({resumeId:z.uuid(),consent:z.literal(true)}).strict();
const messages:Record<MatchProviderError["kind"],string>={unconfigured:"AI suggestions are not configured yet. You can still search and apply.",timeout:"The suggestion request timed out. Try again; search and applications are still available.",rate_limit:"AI suggestions are temporarily busy. Try again shortly.",credentials:"AI suggestions are temporarily unavailable. You can still search and apply.",unavailable:"Could not reach the suggestion service. Try again later.",invalid_output:"The suggestion service returned an unusable response. Try again."};
type Generator=(input:MatchInput)=>Promise<MatchResult>;
export const createMatchSuggestionsRouter=(jobs:JobRepository,generate:Generator=generateMatchSuggestions)=>{
 const router=Router();
 router.post("/:jobId/match-suggestions",async(request,response)=>{
  if(response.locals.account.role!=="job_seeker"){response.status(403).json({error:"Job seeker access is required."});return;}
  const parsed=requestSchema.safeParse(request.body);if(!parsed.success){response.status(400).json({error:"Choose a resume and opt in before requesting suggestions."});return;}
  const jobId=String(request.params.jobId);if(!z.uuid().safeParse(jobId).success){response.status(404).json({error:"Active job posting not found."});return;}
  const job=await jobs.findActive(jobId);if(!job){response.status(404).json({error:"Active job posting not found."});return;}
  const stores=response.locals.stores;const resume=(await stores.resumeStore.list()).find((item:{id:string})=>item.id===parsed.data.resumeId);if(!resume){response.status(404).json({error:"Resume not found."});return;}
  const profile=await stores.profileStore.get();
  try{const result=await generate({job:{title:job.title,companyName:job.companyName,location:job.location,category:job.category,description:job.description},profile:{headline:profile.headline,skills:profile.skills}});
   response.set("Cache-Control","no-store").json({...result,notice:"AI suggestions use only your saved profile skills and this job description. Your uploaded resume file is not sent."});
  }catch(error){if(error instanceof MatchProviderError){const status=error.kind==="unconfigured"?503:error.kind==="rate_limit"?429:502;response.status(status).json({error:messages[error.kind]});return;}throw error;}
 });
 return router;
};