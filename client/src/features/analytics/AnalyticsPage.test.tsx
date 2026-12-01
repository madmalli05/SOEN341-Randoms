import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { AnalyticsPage } from "./AnalyticsPage";
import { analyticsApi, type AnalyticsResponse } from "./api";
import { APPLICATION_STATUSES } from "../applications/api";
jest.mock("./api");
const get = jest.mocked(analyticsApi.get);
const response = (total = 5): AnalyticsResponse => ({
  range:"30d", status:null, timezone:"UTC", bucket:"day", from:"2026-10-14T00:00:00Z",asOf:"2026-11-12T12:00:00Z",total,
  counts: Object.fromEntries(APPLICATION_STATUSES.map(status=>[status,total?1:0])) as AnalyticsResponse["counts"],
  timeline:[{date:"2026-11-11",count:0},{date:"2026-11-12",count:total}],
  history:{page:1,pageSize:20,totalPages:total?1:0,applications:total?[{
    id:"application-a",jobId:"job-a",jobTitle:"Accessible Engineer",companyName:"Synthetic Labs",status:"Under Review",submittedAt:"2026-11-12T00:00:00Z",
    history:[{status:"Applied",changedAt:"2026-11-11T23:00:00Z"},{status:"Under Review",changedAt:"2026-11-12T12:00:00Z"}]
  }]:[]}
});
beforeEach(()=>{jest.resetAllMocks();get.mockResolvedValue(response());});

it("shows loading then renders endpoint totals, all statuses, zero buckets and expandable history",async()=>{
  render(<AnalyticsPage/>);
  expect(screen.getByRole("status")).toHaveTextContent("Loading application analytics");
  await screen.findByRole("heading",{name:"Total applications"});
  expect(within(screen.getByRole("region",{name:"Filtered application total"})).getByText("5")).toBeInTheDocument();
  for(const status of APPLICATION_STATUSES)expect(screen.getByText(status,{selector:"dt"})).toBeInTheDocument();
  expect(screen.getByRole("table")).toHaveAccessibleName("Submission counts per day (UTC)");
  expect(screen.getByRole("row",{name:"2026-11-11 0"})).toBeInTheDocument();
  fireEvent.click(screen.getByText("Status history for Accessible Engineer"));
  expect(screen.getByText(/Applied ·/)).toBeInTheDocument();
  expect(screen.getByText("Synthetic Labs")).toBeInTheDocument();
});

it("filters all results through the endpoint and clears to the full owned dataset",async()=>{
  render(<AnalyticsPage/>);await screen.findByText("Synthetic Labs");
  const filtered=response(1);filtered.counts={Applied:0,"Under Review":1,Interview:0,Offered:0,Rejected:0};
  get.mockResolvedValue(filtered);
  fireEvent.change(screen.getByLabelText("Date range"),{target:{value:"90d"}});
  await waitFor(()=>expect(get).toHaveBeenLastCalledWith("90d","",1,expect.any(AbortSignal)));
  fireEvent.change(screen.getByLabelText("Current status"),{target:{value:"Under Review"}});
  await waitFor(()=>expect(get).toHaveBeenLastCalledWith("90d","Under Review",1,expect.any(AbortSignal)));
  await waitFor(()=>expect(within(screen.getByRole("region",{name:"Filtered application total"})).getByText("1")).toBeInTheDocument());
  fireEvent.click(screen.getByRole("button",{name:"Clear filters — show all"}));
  await waitFor(()=>expect(get).toHaveBeenLastCalledWith("all","",1,expect.any(AbortSignal)));
  expect(screen.getByLabelText("Current status")).toHaveValue("");expect(screen.getByLabelText("Date range")).toHaveValue("all");
});

it("shows an accessible empty state and all zero metrics",async()=>{
  get.mockResolvedValue(response(0));render(<AnalyticsPage/>);
  expect(await screen.findByText(/No applications match/)).toBeInTheDocument();
  expect(screen.queryByRole("button",{name:"Next history page"})).not.toBeInTheDocument();
  expect(screen.getAllByText("0",{selector:"dd"})).toHaveLength(5);
});

it("reports failures and retries the current filters",async()=>{
  get.mockRejectedValueOnce(new Error("Synthetic API failure"));render(<AnalyticsPage/>);
  expect(await screen.findByRole("alert")).toHaveTextContent("Synthetic API failure");
  fireEvent.click(screen.getByRole("button",{name:"Retry analytics"}));
  expect(await screen.findByText("Synthetic Labs")).toBeInTheDocument();
});

it("paginates bounded history without deriving metrics from the current page; filters reset pagination",async()=>{
  const large=response(43);large.history.totalPages=3;get.mockResolvedValue(large);
  render(<AnalyticsPage/>);await screen.findByText("Page 1 of 3");
  fireEvent.click(screen.getByRole("button",{name:"Next history page"}));
  await waitFor(()=>expect(get).toHaveBeenLastCalledWith("30d","",2,expect.any(AbortSignal)));
  expect(await screen.findByText("Page 2 of 3")).toBeInTheDocument();
  expect(within(screen.getByRole("region",{name:"Filtered application total"})).getByText("43")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Date range"),{target:{value:"all"}});
  await waitFor(()=>expect(get).toHaveBeenLastCalledWith("all","",1,expect.any(AbortSignal)));
});

it("ignores an obsolete response when filters change and aborts on unmount",async()=>{
  let resolveOld!:(value:AnalyticsResponse)=>void;
  get.mockImplementationOnce(()=>new Promise(resolve=>{resolveOld=resolve;}));
  const view=render(<AnalyticsPage/>);
  const signal=get.mock.calls[0][3];
  fireEvent.change(screen.getByLabelText("Current status"),{target:{value:"Offered"}});
  expect(await screen.findByText("Synthetic Labs")).toBeInTheDocument();expect(signal.aborted).toBe(true);
  await act(async()=>resolveOld(response(0)));
  expect(screen.queryByText(/No applications match/)).not.toBeInTheDocument();
  const lastSignal=get.mock.calls.at(-1)![3];view.unmount();expect(lastSignal.aborted).toBe(true);
});


it("hides old metrics while loading and clearing an already clear query remains usable",async()=>{
  render(<AnalyticsPage/>);await screen.findByText("Synthetic Labs");
  let resolveNext!:(value:AnalyticsResponse)=>void;
  get.mockImplementationOnce(()=>new Promise(resolve=>{resolveNext=resolve;}));
  fireEvent.click(screen.getByRole("button",{name:"Clear filters — show all"}));
  expect(screen.getByRole("status")).toHaveTextContent("Loading application analytics");
  expect(screen.queryByText("Synthetic Labs")).not.toBeInTheDocument();
  await act(async()=>resolveNext(response()));
  const calls=get.mock.calls.length;
  fireEvent.click(screen.getByRole("button",{name:"Clear filters — show all"}));
  expect(screen.getByText("Synthetic Labs")).toBeInTheDocument();
  expect(get).toHaveBeenCalledTimes(calls);
});
