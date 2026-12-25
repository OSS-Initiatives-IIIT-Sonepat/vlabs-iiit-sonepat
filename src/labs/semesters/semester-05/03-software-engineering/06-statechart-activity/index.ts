import { modelLab } from "@/labs/model/model-lab";
import {
  type DiagramEdge,
  type DiagramNode,
  type Tone,
} from "@/labs/model/types";

type State = "available" | "loan" | "held" | "lost";
const NAMES: Record<State, string> = {
  available: "Available",
  loan: "On loan",
  held: "Held for member",
  lost: "Lost",
};
const EVENTS = [
  ["issue", "issue"],
  ["return", "return"],
  ["reserve", "reserve"],
  ["cancel", "cancel"],
  ["lose", "report lost"],
] as const;
type Now = { state: State; reserved: boolean };
/** Null when the state has no transition for the event. */
function next({ state, reserved }: Now, event: string): Now | null {
  if (event === "issue" && state === "available")
    return { state: "loan", reserved: false };
  if (event === "issue" && state === "held")
    return { state: "loan", reserved: false };
  if (event === "reserve" && state === "loan" && !reserved)
    return { state, reserved: true };
  if (event === "cancel" && state === "loan" && reserved)
    return { state, reserved: false };
  if (event === "cancel" && state === "held")
    return { state: "available", reserved: false };
  if (event === "return" && state === "loan")
    return { state: reserved ? "held" : "available", reserved: false };
  if (event === "lose" && state === "loan")
    return { state: "lost", reserved: false };
  return null;
}
type Row = {
  event: string;
  from: State;
  to: State;
  fired: boolean;
  reserved: boolean;
};
export function runEvents(list: string): Row[] {
  let now: Now = { state: "available", reserved: false };
  return list
    .split(",")
    .filter(Boolean)
    .map((event) => {
      const to = next(now, event);
      const row = {
        event,
        from: now.state,
        to: to?.state ?? now.state,
        fired: to !== null,
        reserved: to?.reserved ?? now.reserved,
      };
      now = to ?? now;
      return row;
    });
}

export const statechartActivityLab = modelLab({
  id: "statechart-activity-modelling",
  title: "Statechart and Activity Modelling",
  description:
    "Send events to a library copy and follow its state, then run the activity of issuing a book through its decisions and its parallel part.",
  tags: [
    "uml",
    "statechart",
    "state machine",
    "activity diagram",
    "guard",
    "fork",
  ],
  aim: "To model the life of an object with a statechart diagram and the flow of a process with an activity diagram, and to run both.",
  theory: [
    "A **statechart** shows the life of one object. A state is a rounded box, and an arrow is a transition with the label *event [guard] / action*. The transition fires when its event arrives and its guard is true. An event for which the present state has no transition is ignored.",
    "The same event can lead to different states. A returned copy becomes available, or, if somebody has reserved it, it is held for that member. The guards of the two transitions must exclude each other.",
    "An **activity diagram** shows the flow of a process through several objects. Rounded boxes are actions, a diamond is a decision with a guard on each way out, and a black bar is a fork or a join.",
    "After a **fork** all branches run at the same time, in any order. The **join** waits until every branch has finished.",
    "Use a statechart when one object reacts to events in different ways at different times. Use an activity diagram to describe the steps of a job.",
  ],
  tools: [
    ["State machine", "One copy of a book: four states, five events"],
    ["Activity", "Issue book: two decisions, one fork and one join"],
    ["Trace", "Table of the events sent and their effect"],
  ],
  controls: [
    {
      kind: "events",
      id: "events",
      label: "Send an event to the copy",
      options: EVENTS,
      value: "",
    },
    {
      kind: "check",
      id: "valid",
      label: "Activity: the membership is valid",
      value: true,
    },
    {
      kind: "range",
      id: "loans",
      label: "Activity: books already on loan (limit 4)",
      min: 0,
      max: 5,
      step: 1,
      value: 1,
    },
  ],
  compute: (v) => {
    const rows = runEvents(String(v.events));
    const last = rows[rows.length - 1];
    const state: State = last?.to ?? "available";
    const reserved = last?.reserved ?? false;
    const box = (id: State, x: number, y: number): DiagramNode => ({
      id,
      x,
      y,
      w: 128,
      h: 48,
      shape: "round",
      label:
        id === "loan"
          ? `${NAMES[id]}\nreserved = ${reserved ? "yes" : "no"}`
          : NAMES[id],
      tone: state === id ? "active" : undefined,
    });
    const hot = (
      from: State,
      to: State,
      ...events: string[]
    ): Tone | undefined =>
      last?.fired &&
      last.from === from &&
      last.to === to &&
      events.includes(last.event)
        ? "active"
        : undefined;

    // the activity
    const loans = Number(v.loans);
    const valid = v.valid === true;
    const free = loans < 4;
    const on = (yes: boolean): Tone => (yes ? "done" : "faint");
    const ok = valid && free;
    const act = (
      id: string,
      label: string,
      x: number,
      y: number,
      yes: boolean,
    ): DiagramNode => ({
      id,
      label,
      x,
      y,
      w: 124,
      h: 40,
      shape: "round",
      tone: on(yes),
    });
    const go = (
      from: string,
      to: string,
      yes: boolean,
      label?: string,
      via?: DiagramEdge["via"],
    ): DiagramEdge => ({ from, to, label, via, tone: on(yes) });
    const actions = ok ? 4 : valid ? 3 : 2;
    return {
      views: [
        {
          kind: "diagram",
          title: "Statechart of one copy",
          width: 660,
          height: 290,
          nodes: [
            { id: "start", x: 30, y: 60, w: 16, h: 16, shape: "start" },
            box("available", 140, 60),
            box("loan", 500, 60),
            box("held", 320, 200),
            box("lost", 520, 235),
            { id: "end", x: 640, y: 235, w: 20, h: 20, shape: "end" },
          ],
          edges: [
            { from: "start", to: "available" },
            {
              from: "available",
              to: "loan",
              label: "issue",
              via: [
                [210, 45],
                [430, 45],
              ],
              tone: hot("available", "loan", "issue"),
            },
            {
              from: "loan",
              to: "available",
              label: "return [not reserved]",
              via: [
                [430, 78],
                [210, 78],
              ],
              tone: hot("loan", "available", "return"),
            },
            {
              from: "loan",
              to: "held",
              label: "return [reserved]",
              via: [
                [450, 130],
                [350, 165],
              ],
              tone: hot("loan", "held", "return"),
            },
            {
              from: "held",
              to: "loan",
              label: "issue",
              via: [
                [395, 205],
                [480, 150],
              ],
              tone: hot("held", "loan", "issue"),
            },
            {
              from: "held",
              to: "available",
              label: "cancel",
              tone: hot("held", "available", "cancel"),
            },
            {
              from: "loan",
              to: "lost",
              label: "report lost",
              tone: hot("loan", "lost", "lose"),
            },
            {
              from: "loan",
              to: "loan",
              label: "reserve,\ncancel",
              via: [
                [575, 45],
                [610, 45],
                [610, 75],
                [575, 75],
              ],
              tone: hot("loan", "loan", "reserve", "cancel"),
            },
            { from: "lost", to: "end" },
          ],
        },
        {
          kind: "table",
          title: "Trace",
          headers: ["No.", "Event", "From", "To", "Effect"],
          rows: rows.map((r, i) => [
            String(i + 1),
            EVENTS.find(([e]) => e === r.event)![1],
            NAMES[r.from],
            NAMES[r.to],
            !r.fired
              ? "ignored: no transition"
              : r.event === "reserve"
                ? "reserved = yes"
                : r.event === "cancel" && r.from === "loan"
                  ? "reserved = no"
                  : "state changed",
          ]),
        },
        {
          kind: "diagram",
          title: "Activity “Issue book” (green: the way taken)",
          width: 660,
          height: 370,
          nodes: [
            { id: "a0", x: 60, y: 40, w: 16, h: 16, shape: "start" },
            act("scan", "Scan member card", 170, 40, true),
            {
              id: "d1",
              x: 330,
              y: 40,
              w: 44,
              h: 34,
              shape: "diamond",
              tone: "done",
            },
            act("count", "Count books on loan", 330, 130, valid),
            {
              id: "d2",
              x: 330,
              y: 205,
              w: 44,
              h: 34,
              shape: "diamond",
              tone: on(valid),
            },
            act("refuse", "Tell member why not", 550, 130, !ok),
            {
              id: "fork",
              x: 330,
              y: 262,
              w: 300,
              h: 6,
              shape: "bar",
              tone: on(ok),
            },
            act("record", "Record loan", 230, 305, ok),
            act("slip", "Print due-date slip", 430, 305, ok),
            {
              id: "join",
              x: 330,
              y: 348,
              w: 300,
              h: 6,
              shape: "bar",
              tone: on(ok),
            },
            { id: "a1", x: 600, y: 348, w: 20, h: 20, shape: "end" },
          ],
          edges: [
            go("a0", "scan", true),
            go("scan", "d1", true),
            go("d1", "count", valid, "[valid]"),
            go("d1", "refuse", !valid, "[not valid]", [[550, 40]]),
            go("count", "d2", valid),
            go("d2", "refuse", valid && !free, "[limit reached]", [[550, 205]]),
            go("d2", "fork", ok, "[below limit]"),
            go("fork", "record", ok, undefined, [[230, 265]]),
            go("fork", "slip", ok, undefined, [[430, 265]]),
            go("record", "join", ok, undefined, [[230, 345]]),
            go("slip", "join", ok, undefined, [[430, 345]]),
            go("join", "a1", ok),
            go("refuse", "a1", !ok, undefined, [
              [640, 130],
              [640, 348],
            ]),
          ],
        },
      ],
      readings: [
        { id: "state", label: "State of the copy", value: NAMES[state] },
        { id: "reserved", label: "Reserved", value: reserved ? "yes" : "no" },
        {
          id: "ignored",
          label: "Events ignored",
          value: rows.filter((r) => !r.fired).length,
        },
        {
          id: "result",
          label: "Activity ends with",
          value: ok
            ? "book issued"
            : valid
              ? "refused: limit"
              : "refused: card",
        },
        { id: "actions", label: "Actions carried out", value: actions },
      ],
    };
  },
  steps: [
    {
      label: "Issue a copy",
      body: "The copy starts in the state Available. Send the event issue. The transition fires, its arrow is marked, and the copy is On loan.",
      set: { events: "issue" },
      expect: { state: "On loan", ignored: 0 },
    },
    {
      label: "Send an event that does not fit",
      body: "Send issue once more. A copy that is on loan has no transition for this event. It stays On loan and the trace says “ignored”. A program must do the same, or report an error.",
      set: { events: "issue,issue" },
      expect: { state: "On loan", ignored: 1 },
    },
    {
      label: "Use a guard",
      body: "Now another member reserves the copy, and then it is returned. The guard [reserved] is true, so the copy goes to Held for member and not to Available.",
      set: { events: "issue,reserve,return" },
      expect: { state: "Held for member", ignored: 0 },
    },
    {
      label: "Finish the loan",
      body: "The waiting member collects the copy and returns it. Nobody has reserved it now, so it is Available again. Send “report lost” from other states and see where it is ignored.",
      set: { events: "issue,reserve,return,issue,return" },
      expect: { state: "Available", reserved: "no", ignored: 0 },
    },
    {
      label: "Run the activity",
      body: "Go to the activity diagram. The card is valid and one book is on loan, so both decisions let the member pass. After the fork, recording the loan and printing the slip run side by side; the join waits for both.",
      set: { valid: true, loans: 1 },
      expect: { result: "book issued", actions: 4 },
    },
    {
      label: "Reach the limit",
      body: "Set 4 books on loan. The second decision now leads to the refusal, and the loan is never recorded. Then untick the valid membership: the books are not even counted.",
      set: { loans: 4 },
      expect: { result: "refused: limit", actions: 3 },
    },
  ],
  observations: {
    paragraphs: ["The same event, return, leads to two different states."],
    table: {
      headers: ["Events sent", "Final state", "Ignored"],
      rows: [
        ["issue", "On loan", "0"],
        ["issue, issue", "On loan", "1"],
        ["issue, reserve, return", "Held for member", "0"],
        ["issue, reserve, return, issue, return", "Available", "0"],
      ],
    },
  },
  conclusion: [
    "A statechart makes clear which events are allowed in each state, and guards choose between transitions for the same event.",
    "An activity diagram shows decisions and parallel work in a process. The two describe the same system from different sides.",
  ],
});
