export interface ScopeGuideWorkspaceContext {
  currentView: string;
  projectName?: string;
  confirmedCount?: number;
  unclearCount?: number;
  missingCount?: number;
  deliverablesCount?: number;
  blockedDeliverablesCount?: number;
  dodStatus?: 'DEFINED' | 'MISSING';
}

function projectSnapshot(ctx: ScopeGuideWorkspaceContext): string {
  if (!ctx.projectName) {
    return 'For example, if a client emails "build a modern website quickly with login", ScopeLens marks "website" and "login" as Confirmed, flags "modern" and "quickly" as Unclear, and flags omitted items like hosting or budget as Missing.';
  }
  const c = ctx.confirmedCount ?? 0;
  const u = ctx.unclearCount ?? 0;
  const m = ctx.missingCount ?? 0;
  const active = ctx.deliverablesCount ?? 0;
  const blocked = ctx.blockedDeliverablesCount ?? 0;
  return `In your open project **${ctx.projectName}** (while you're on **${ctx.currentView}**), ScopeLens found **${c} Confirmed**, **${u} Unclear**, and **${m} Missing** items, plus **${active} active** and **${blocked} blocked** deliverables.`;
}

export function getLocalScopeGuideReply(
  question: string,
  ctx: ScopeGuideWorkspaceContext
): string {
  const q = question.toLowerCase().trim();
  const hasProject = Boolean(ctx.projectName);
  const c = ctx.confirmedCount ?? 0;
  const u = ctx.unclearCount ?? 0;
  const m = ctx.missingCount ?? 0;
  const active = ctx.deliverablesCount ?? 0;
  const blocked = ctx.blockedDeliverablesCount ?? 0;

  // 1. Simple overview: What does this app do?
  if (
    /what (does|is) (this app|scopelens)|simple words|explain (this|the) app|what am i looking at/.test(
      q
    )
  ) {
    const example = hasProject
      ? `Right now in **${ctx.projectName}**, ScopeLens has separated the client's message into **${c} Confirmed** facts, **${u} Unclear** phrases that need alignment, and **${m} Missing** decisions so nothing gets guessed.`
      : projectSnapshot(ctx);
    const next = hasProject
      ? `Next step: open **Request Analysis** in the left sidebar to see the client's exact words highlighted by category.`
      : `Next step: click **New Project** in the top-right bar and load a sample request to try it in seconds.`;
    return `ScopeLens AI turns messy client emails or chat requests into clear, fact-checked project briefs so you never build work the client didn't actually confirm.\n\n${example}\n\n${next}`;
  }

  // 2. Step-by-step / How do I start?
  if (/step[- ]by[- ]step|how do i (start|use|begin)|getting started|tutorial|workflow/.test(q)) {
    const example = hasProject
      ? `Since **${ctx.projectName}** is already open on **${ctx.currentView}**, you already have **${c} Confirmed**, **${u} Unclear**, and **${m} Missing** items ready to review.`
      : `You can start without even typing a request by picking one of the built-in sample client emails.`;
    return `Using ScopeLens AI takes 4 simple steps: paste a client message, check the highlighted facts vs. gaps, copy client questions, and export your brief.\n\n- **1. Analyze:** Click **New Project** (top-right), paste a message or pick a sample, and run **Analyze Scope**.\n- **2. Review Gaps:** Check **Confirmed**, **Unclear** (Expectation Gaps), and **Missing** in the sidebar.\n- **3. Ask & Track:** Copy ready-to-send client questions in **Clarifications**, then paste their reply in **Scope Comparison**.\n- **4. Finalize:** Review **Deliverables** and export from **Project Brief**.\n\n${example} Next step: open **Unclear** or **Clarifications** in the sidebar to see what needs client sign-off first.`;
  }

  // 3. What is a project brief?
  if (/what is a (project )?brief|project brief|brief editor/.test(q)) {
    const dodNote =
      ctx.dodStatus === 'MISSING'
        ? `Notice that **Definition of Done** is currently marked **Missing** in **${ctx.projectName}**, meaning acceptance criteria still need client approval before kickoff.`
        : hasProject
          ? `In **${ctx.projectName}**, your brief already gathers the **${c} Confirmed** requirements separately from the **${u} Unclear** and **${m} Missing** gaps.`
          : projectSnapshot(ctx);
    return `A project brief is a clear, written agreement summarizing what you will build, what is still undecided, and how both sides will know the job is finished.\n\n${dodNote}\n\nNext step: open **Project Brief** in the left sidebar to edit sections, check **Definition of Done**, or export your brief.`;
  }

  // 4. Expectation Gap
  if (/expectation gap|client assumption|builder reality|assumption trap/.test(q)) {
    const example = hasProject
      ? `In **${ctx.projectName}**, each of your **${u} Unclear** items shows a side-by-side **Client Assumption** vs. **Builder Reality** card tagged with **Timeline**, **Budget**, **Design**, or **Functionality** impact.`
      : `For example, if a client says "modern design quickly", their assumption might be a 3-day template while builder reality involves custom responsive UX and multiple review rounds.`;
    return `An **Expectation Gap** highlights the hidden difference between what a client casually assumes a vague word means and what it actually takes to design or build.\n\n${example}\n\nNext step: click **Unclear** in the left sidebar to inspect every Expectation Gap card and filter by Timeline, Budget, Design, or Functionality.`;
  }

  // 5. Blocked / Locked Deliverables
  if (/blocked|locked|deliverable|can'?t.*check|checklist/.test(q)) {
    const example = hasProject
      ? `In **${ctx.projectName}**, only the **${active} active deliverables** tied directly to your **${c} Confirmed** requirements can be checked off, while **${blocked} blocked deliverables** stay locked until the client clarifies the related **Unclear** or **Missing** items.`
      : `Only tasks backed by explicit client quotes become checkable deliverables—unconfirmed ideas stay locked so you never waste hours building the wrong feature.`;
    return `Some deliverables are intentionally locked in **Pending Client Confirmation (Blocked)** so you don't start building work that still depends on vague or missing client decisions.\n\n${example}\n\nNext step: open **Deliverables** to see your checkable vs. locked items, then head to **Clarifications** to ask the client for sign-off.`;
  }

  // 6. Quote Verification & Character Offsets
  if (/quote|verif|offset|verbatim|substring|paraphras|evidence/.test(q)) {
    const example = hasProject
      ? `In **${ctx.projectName}**, ScopeLens checks every quote across your **${c} Confirmed** and **${u} Unclear** items directly against the raw message text—matched quotes earn a **Verified Quote** badge while any mismatch is flagged **Paraphrased / Unverified**.`
      : `Every Confirmed and Unclear item must cite an exact substring from the client's message with its character offset (such as \`[0–117]\`), while Missing items never fabricate quotes.`;
    return `Quote verification runs an automatic character-for-character substring check against the original client message to prove each requirement came from the client and not an AI guess.\n\n${example}\n\nNext step: open **Request Analysis** in the sidebar and click any highlighted phrase in the original message to inspect its exact character offsets.`;
  }

  // 7. Confirmed / Unclear / Missing definitions
  if (/what (does|is) (confirmed|unclear|missing)|difference between|tier|req-c|req-u|req-m/.test(q)) {
    const example = hasProject
      ? `Right now **${ctx.projectName}** has **${c} Confirmed (REQ-C*)**, **${u} Unclear (REQ-U*)**, and **${m} Missing (REQ-M*)** items.`
      : projectSnapshot(ctx);
    return `ScopeLens sorts every request into three clear buckets: **Confirmed** (exact facts the client explicitly wrote), **Unclear** (vague or open-ended words like "modern" or "real time"), and **Missing** (important decisions the client forgot to mention, like hosting or login).\n\n${example}\n\nNext step: click **Confirmed**, **Unclear**, or **Missing** in the left sidebar to drill into each list.`;
  }

  // 8. Definition of Done / Acceptance Criteria
  if (/definition of done|dod|acceptance criteria|kickoff/.test(q)) {
    const dodDetail = hasProject
      ? ctx.dodStatus === 'MISSING'
        ? `In **${ctx.projectName}**, Definition of Done is currently flagged **Missing — Must be defined before kickoff** because the client hasn't stated concrete sign-off criteria yet.`
        : `In **${ctx.projectName}**, your Definition of Done is currently **Defined** and editable right inside the brief.`
      : `If a client doesn't define how completion will be measured, ScopeLens automatically flags Definition of Done as *"Missing — Must be defined before kickoff"*.`;
    return `**Definition of Done** is the checklist of measurable conditions that must be met before both you and the client consider the project complete.\n\n${dodDetail}\n\nNext step: open **Project Brief** in the sidebar and scroll to the **Definition of Done / Acceptance Criteria** card to review or add measurable sign-off rules.`;
  }

  // 9. Clarifications / Tone Composer / Client Email
  if (/clarif|question|tone|email|client message|polite|concise|formal/.test(q)) {
    const example = hasProject
      ? `For **${ctx.projectName}**, ScopeLens turns your **${u} Unclear** and **${m} Missing** items into one ready-to-send client message you can switch between **Polite & Collaborative**, **Concise & Direct**, and **Formal Proposal** tones.`
      : `ScopeLens automatically drafts your client discovery message in three selectable tones so you can copy and send it in one click.`;
    return `The **Clarifications** composer turns all your Unclear and Missing gaps into a polite, ready-to-send message so you don't have to write client follow-up emails from scratch.\n\n${example}\n\nNext step: click **Clarifications** in the left sidebar, pick your preferred tone tab, and click **Copy Message**.`;
  }

  // 10. Scope Comparison / v1 -> v2 / Follow-up
  if (/compare|comparison|v1|v2|v1\.1|follow[- ]?up|diff|scope creep/.test(q)) {
    const example = hasProject
      ? `In **${ctx.projectName}**, pasting a client's reply email creates a new version snapshot and labels each change as **+ Added**, **~ Modified**, or **! New Ambiguity** with verified quotes from their follow-up.`
      : `Whenever a client replies with new ideas or answers, Scope Comparison automatically compares v1.0 against v1.1 so scope creep never slips in unnoticed.`;
    return `**Scope Comparison** tracks how a project evolves from v1 to v2 by analyzing the client's follow-up reply and flagging every added, modified, or newly ambiguous item.\n\n${example}\n\nNext step: open **Scope Comparison** in the left sidebar and click **+ Paste Client Follow-Up** (you can even click **Load Sample Client Reply** to test it).`;
  }

  // 11. Export PDF / Copy Markdown
  if (/export|pdf|markdown|print|download|share/.test(q)) {
    const example = hasProject
      ? `Your **${ctx.projectName}** brief is ready to copy or print directly from the editor—including all **${c} Confirmed** items and your Definition of Done status.`
      : `Every analyzed project can be copied as clean Markdown or exported to a print-ready PDF with one click.`;
    return `You can export any structured project brief as a clean PDF or copy it as Markdown in one click from the **Project Brief** page.\n\n${example}\n\nNext step: open **Project Brief** in the left sidebar and click **Copy as Markdown** or **Export PDF** in the top-right corner.`;
  }

  // 12. Dark Mode / Light Mode
  if (/dark mode|light mode|theme|sun|moon/.test(q)) {
    return `You can switch smoothly between **Light Mode** and **Dark Mode** anytime using the **Sun / Moon** icon in the top-right header bar.\n\nYour theme preference is saved automatically in your browser and keeps all quote highlights readable on **${ctx.currentView}**.\n\nNext step: click the Sun/Moon button right next to **New Project** in the top-right corner to toggle themes.`;
  }

  // 13. Vague Terms / Risks
  if (/vague|risk|red flag|warning/.test(q)) {
    const example = hasProject
      ? `In **${ctx.projectName}**, review your **${u} Unclear** items alongside **Vague Terms** and **Risk Analysis** to replace fuzzy words with measurable goals.`
      : projectSnapshot(ctx);
    return `ScopeLens flags subjective phrases in **Vague Terms** and surfaces timeline, integration, or budget hazards in **Risk Analysis** so you can address them before signing off.\n\n${example}\n\nNext step: open **Vague Terms** or **Risk Analysis** in the left sidebar to see suggested measurable alternatives and mitigations.`;
  }

  // Default warm helpful response
  return `I'm happy to help with anything in ScopeLens AI—from basic scoping concepts to quote verification, Expectation Gaps, Deliverables, Clarifications, and v1 → v2 Scope Comparison.\n\n${projectSnapshot(ctx)}\n\nNext step: try clicking **Request Analysis** to inspect highlighted client quotes, or ask me something specific like *"What is a project brief?"* or *"How do I export to PDF?"*.`;
}
