import express from "express";
import request from "supertest";
import {createMatchSuggestionsRouter} from "./matchSuggestions.js";
import type {MatchInput,MatchResult} from "../ai/matchSuggestions.js";
const jobId="58f8bdf4-6fb8-48d8-b5cd-c03950f44799",resumeId="aeccfdd5-5835-4b58-b560-c4123c313b93";
const job={id:jobId,title:"Developer",companyName:"Example",location:"Remote",category:"Engineering",description:"Build TypeScript services.",status:"active" as const,createdAt:"",updatedAt:""};
const result:MatchResult={matches:[{skill:"TypeScript",requirement:"Build TypeScript services"}],gaps:[]};
function appFor(role:"job_seeker"|"recruiter"="job_seeker",resumes=[{id:resumeId,originalName:"resume.pdf",mimeType:"application/pdf",size:1,uploadedAt:"",currentVersionId:resumeId,versions:[]}],generate=jest.fn<Promise<MatchResult>,[MatchInput]>().mockResolvedValue(result),activeJob:typeof job|null=job){
 const app=express();app.use(express.json());app.use((_,res,next)=>{res.locals.account={role};res.locals.stores={resumeStore:{list:async()=>resumes},profileStore:{get:async()=>({fullName:"Test User",headline:"Student",location:"",skills:["TypeScript"],updatedAt:""})}};next();});app.use("/api/jobs",createMatchSuggestionsRouter({findActive:async()=>activeJob} as never,generate));return{app,generate};
}
describe("match suggestion authorization",()=>{
 it("requires opt-in and owned resume before provider use",async()=>{const a=appFor();await request(a.app).post(`/api/jobs/${jobId}/match-suggestions`).send({resumeId}).expect(400);expect(a.generate).not.toHaveBeenCalled();const b=appFor("job_seeker",[]);await request(b.app).post(`/api/jobs/${jobId}/match-suggestions`).send({resumeId,consent:true}).expect(404);expect(b.generate).not.toHaveBeenCalled();});
 it("does not call the provider for an inactive job",async()=>{const x=appFor("job_seeker",[{id:resumeId}],undefined,null);await request(x.app).post(`/api/jobs/${jobId}/match-suggestions`).send({resumeId,consent:true}).expect(404);expect(x.generate).not.toHaveBeenCalled();});
 it("denies recruiters before provider use",async()=>{const x=appFor("recruiter");await request(x.app).post(`/api/jobs/${jobId}/match-suggestions`).send({resumeId,consent:true}).expect(403);expect(x.generate).not.toHaveBeenCalled();});
 it("returns uncached output containing only profile and job input",async()=>{const x=appFor();const r=await request(x.app).post(`/api/jobs/${jobId}/match-suggestions`).send({resumeId,consent:true}).expect(200);expect(r.headers["cache-control"]).toBe("no-store");expect(r.body.matches).toEqual(result.matches);expect(r.body.notice).toContain("uploaded resume file is not sent");expect(x.generate).toHaveBeenCalledWith({job:{title:job.title,category:job.category,description:job.description},profile:{skills:["TypeScript"]}});});
});