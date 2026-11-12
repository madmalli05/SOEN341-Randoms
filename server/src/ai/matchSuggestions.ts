import { z } from "zod";
export type MatchInput = { job: { title: string; companyName: string; location: string; category: string; description: string }; profile: { headline: string; skills: string[] } };
const outputSchema=z.object({matches:z.array(z.object({skill:z.string(),requirement:z.string()}).strict()).max(8),gaps:z.array(z.object({requirement:z.string()}).strict()).max(8)}).strict();
export type MatchResult=z.infer<typeof outputSchema>;
export class MatchProviderError extends Error { constructor(readonly kind:"unconfigured"|"timeout"|"rate_limit"|"credentials"|"unavailable"|"invalid_output"){super(kind);} }
type Fetcher=typeof fetch;
export async function generateMatchSuggestions(input:MatchInput,fetcher:Fetcher=fetch):Promise<MatchResult>{
 const apiKey=process.env.GEMINI_API_KEY;if(!apiKey)throw new MatchProviderError("unconfigured");
 const model=process.env.GEMINI_MODEL??"gemini-2.5-flash";
 const prompt=["Use only supplied profile skills and job posting.","Return JSON only: {matches:[{skill:string,requirement:string}],gaps:[{requirement:string}]}","Copy skills exactly from profile.skills and requirements as contiguous phrases from job.description.","A match pairs a listed profile skill with a related explicit requirement. A gap is an explicit requirement with no listed matching skill.","Do not infer experience, facts, scores, rankings, prose or identifiers.",JSON.stringify({profile:input.profile,job:input.job})].join("\n");
 let response:Response;
 try{response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",temperature:0}}),signal:AbortSignal.timeout(12000)});}
 catch(error){if(error instanceof Error&&(error.name==="TimeoutError"||error.name==="AbortError"))throw new MatchProviderError("timeout");throw new MatchProviderError("unavailable");}
 if(response.status===429)throw new MatchProviderError("rate_limit");if(response.status===401||response.status===403)throw new MatchProviderError("credentials");if(!response.ok)throw new MatchProviderError("unavailable");
 let raw:unknown;
 try{const envelope=await response.json() as {candidates?:Array<{content?:{parts?:Array<{text?:string}>}}>};const output=envelope.candidates?.[0]?.content?.parts?.[0]?.text;if(!output)throw new Error();raw=JSON.parse(output);}catch{throw new MatchProviderError("invalid_output");}
 const parsed=outputSchema.safeParse(raw);if(!parsed.success)throw new MatchProviderError("invalid_output");
 const skills=new Set(input.profile.skills),description=input.job.description;
 if(parsed.data.matches.some(item=>!skills.has(item.skill)||!item.requirement||!description.includes(item.requirement))||parsed.data.gaps.some(item=>!item.requirement||!description.includes(item.requirement)))throw new MatchProviderError("invalid_output");
 return parsed.data;
}