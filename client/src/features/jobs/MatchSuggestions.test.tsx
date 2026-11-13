import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { JobsPage } from "./JobsPage";
const job={id:"job/one",title:"Frontend developer",companyName:"Example",location:"Montreal",category:"Engineering",description:"Build accessible interfaces and use TypeScript.",status:"active" as const,createdAt:"",updatedAt:""};
const resume={id:"resume-1",currentVersionId:"version-1",originalName:"resume.pdf",mimeType:"application/pdf",size:10,uploadedAt:"",versions:[]};
const reply=(body:unknown)=>Promise.resolve({ok:true,json:async()=>body} as Response);
let fetchMock:jest.Mock;
beforeEach(()=>{fetchMock=jest.fn((url:string)=>{if(url==="/api/jobs?page=1&limit=20")return reply({jobs:[job],pagination:{page:1,limit:20,total:1,totalPages:1}});if(url==="/api/jobs/job%2Fone")return reply(job);if(url==="/api/resumes")return reply([resume]);if(url.endsWith("/match-suggestions"))return reply({matches:[{skill:"TypeScript",requirement:"use TypeScript"}],gaps:[],notice:"Profile skills and job only; resume file not sent."});throw new Error("Unexpected URL "+url);});global.fetch=fetchMock;});
it("requires explicit consent, then shows, dismisses and regenerates suggestions",async()=>{
 render(<JobsPage/>);fireEvent.click(await screen.findByRole("button",{name:/View details/}));
 const generate=await screen.findByRole("button",{name:"Generate suggestions"});expect(generate).toBeDisabled();
 fireEvent.change(await screen.findByLabelText("Resume"),{target:{value:resume.id}});expect(generate).toBeDisabled();
 fireEvent.click(screen.getByLabelText(/Send my saved profile skills/));expect(generate).toBeEnabled();
 fireEvent.click(generate);expect(await screen.findByRole("heading",{name:"Possible matches"})).toBeInTheDocument();
 expect(fetchMock.mock.calls.filter(([url])=>String(url).endsWith("/match-suggestions"))).toHaveLength(1);
 fireEvent.click(screen.getByRole("button",{name:"Dismiss suggestions"}));expect(screen.queryByRole("heading",{name:"Possible matches"})).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole("button",{name:"Generate suggestions"}));
 await waitFor(()=>expect(fetchMock.mock.calls.filter(([url])=>String(url).endsWith("/match-suggestions"))).toHaveLength(2));
});
