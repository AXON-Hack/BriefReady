const samples = {
  website: "I need an online store for my handmade products. It should look modern, work on mobile and include payment options. I want it completed soon. The website should have product pages, a shopping cart and a contact page.",
  app: "Build a mobile app for students to find campus events. It should be easy to use and work on Android and iOS. Students should be able to register, browse events and book a place. We need it ready before the next semester.",
  event: "Create a website for our college cultural event. It should show event details, schedules and registration forms. The design must be attractive and the site should be ready quickly."
};

const $ = (id) => document.getElementById(id);

function getAnalysis(text) {
  const lower = text.toLowerCase();
  const requirements = [];
  const add = (name, evidence, status) => requirements.push({name, evidence, status});

  const groups = [
    {name:"Project type", words:["website","web app","online store","e-commerce","mobile app","application"], label:"Project type is stated"},
    {name:"Features / functionality", words:["shopping cart","payment","registration","register","login","booking","book a place","contact page","product pages","browse events","dashboard","search"], label:"A feature or function is mentioned"},
    {name:"Platform / device", words:["mobile","android","ios","desktop","web browser"], label:"A platform or device is mentioned"},
    {name:"Design direction", words:["modern","attractive","minimal","professional","simple","user-friendly"], label:"A design preference is mentioned"},
    {name:"Timeline", words:["by","before","deadline","days","weeks","months","soon","asap","quickly","semester"], label:"A time-related phrase is mentioned"},
    {name:"Audience / users", words:["students","customers","users","clients","visitors","staff"], label:"A target user group is mentioned"}
  ];

  groups.forEach(group => {
    const found = group.words.find(word => lower.includes(word));
    if (found) {
      const index = lower.indexOf(found);
      const start = Math.max(0, index - 35);
      const end = Math.min(text.length, index + found.length + 65);
      add(group.name, "“" + text.slice(start, end).trim() + "”", group.name === "Design direction" || (group.name === "Timeline" && ["soon","asap","quickly"].includes(found)) ? "Unclear" : "Confirmed");
    } else {
      add(group.name, "No clear detail found in the original request.", "Missing");
    }
  });

  const vagueWords = [
    ["modern","Ask for design references, examples or specific style preferences."],
    ["quickly","Ask for an exact deadline or delivery milestone."],
    ["soon","Ask for a specific target date."],
    ["easy to use","Ask which user tasks should be simple and what usability expectations apply."],
    ["attractive","Ask for visual references, brand colours or design preferences."],
    ["simple","Ask what should be included and what can be left out."],
    ["user-friendly","Ask which users and tasks the interface should support."],
    ["asap","Ask for a confirmed deadline and priority."],
    ["professional","Ask for examples or brand guidelines that define the expected look."]
  ];
  const ambiguities = vagueWords.filter(item => lower.includes(item[0])).map(item => ({word:item[0], advice:item[1]}));

  const questionMap = [
    {test:!/(deadline|by |before |days|weeks|months|semester)/i.test(text), q:"What is the required delivery date or timeline?"},
    {test:!/(budget|cost|price|₹|\$)/i.test(text), q:"Is there an agreed budget or cost range for this project?"},
    {test:!/(colour|color|brand|logo|design reference|example)/i.test(text), q:"Are there any brand guidelines, design references or preferred colours?"},
    {test:!/(admin|administrator|owner|manage)/i.test(text), q:"Who will manage the content or project after delivery?"},
    {test:!/(acceptance|approved|done when|success criteria)/i.test(text), q:"What conditions must be met for the project to be considered complete?"}
  ];
  const questions = questionMap.filter(item => item.test).map(item => item.q);
  ambiguities.forEach(item => questions.unshift("What specifically do you mean by “" + item.word + "” in this project?"));
  if (questions.length === 0) questions.push("Can you confirm that the listed requirements accurately represent the intended project?");
  return {requirements, ambiguities, questions};
}

function setupWorkspace() {
  const input = $("requestText");
  if (!input) return;
  document.querySelectorAll("[data-sample]").forEach(button => {
    button.addEventListener("click", () => {
      input.value = samples[button.dataset.sample];
      $("charCount").textContent = input.value.length + " characters";
      $("inputError").textContent = "";
    });
  });
  input.addEventListener("input", () => {
    $("charCount").textContent = input.value.length + " characters";
    $("inputError").textContent = "";
  });
  $("analyseBtn").addEventListener("click", () => {
    const text = input.value.trim();
    if (text.length < 25) {
      $("inputError").textContent = "Please enter a request with at least 25 characters so it can be analysed.";
      input.focus();
      return;
    }
    sessionStorage.setItem("briefready_request", text);
    window.location.href = "results.html";
  });
}

function setupResults() {
  const source = sessionStorage.getItem("briefready_request");
  if (!source) {
    document.querySelector("main").innerHTML = '<section class="content-card"><h2>No request found</h2><p>Please enter a request before opening the analysis page.</p><a class="btn" href="workspace.html">Go to workspace</a></section>';
    return;
  }

  const analysis = getAnalysis(source);
  $("sourceRequest").textContent = source;

  function updateCounts() {
    const counts = {Confirmed:0, Unclear:0, Missing:0};
    document.querySelectorAll(".status-select").forEach(select => counts[select.value]++);
    $("confirmedCount").textContent = counts.Confirmed;
    $("unclearCount").textContent = counts.Unclear;
    $("missingCount").textContent = counts.Missing;
  }

  const body = $("requirementsBody");
  analysis.requirements.forEach((item, index) => {
    const row = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.name;
    const evidence = document.createElement("td");
    evidence.className = "evidence";
    evidence.textContent = item.evidence;
    const statusCell = document.createElement("td");
    const select = document.createElement("select");
    select.className = "status-select";
    select.setAttribute("aria-label", "Status for " + item.name);
    ["Confirmed","Unclear","Missing"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      if (status === item.status) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", updateCounts);
    statusCell.appendChild(select);
    row.append(name,evidence,statusCell);
    body.appendChild(row);
  });
  updateCounts();

  const ambiguityList = $("ambiguityList");
  if (analysis.ambiguities.length) {
    analysis.ambiguities.forEach(item => {
      const card = document.createElement("article");
      card.className = "ambiguity-item";
      const title = document.createElement("strong");
      title.textContent = "“" + item.word + "”";
      const detail = document.createElement("p");
      detail.textContent = item.advice;
      card.append(title,detail);
      ambiguityList.appendChild(card);
    });
  } else {
    ambiguityList.textContent = "No common vague expressions were detected. Review the request manually for context-specific ambiguity.";
  }

  const questionsList = $("questionsList");
  analysis.questions.forEach((question,index) => {
    const wrap = document.createElement("div");
    wrap.className = "question-item";
    const label = document.createElement("label");
    label.textContent = "Question " + (index + 1);
    const area = document.createElement("textarea");
    area.rows = 2;
    area.className = "question-text";
    area.value = question;
    wrap.append(label,area);
    questionsList.appendChild(wrap);
  });

  const confirmed = analysis.requirements.filter(item => item.status === "Confirmed").map(item => "• " + item.name + ": " + item.evidence);
  const pending = analysis.requirements.filter(item => item.status !== "Confirmed").map(item => "• " + item.name + " — " + item.status + " (to be confirmed)");
  $("briefOverview").value = "This project brief is based on the original request provided by the user. Details that are not explicitly stated remain open for client confirmation.";
  $("briefRequirements").value = confirmed.length ? confirmed.join("\n") : "No requirements were confidently identified. Review the original request and add confirmed details.";
  $("briefPending").value = pending.length ? pending.join("\n") : "No pending items were identified by the initial rules-based analysis. Review manually before approval.";

  const checklistItems = ["Project purpose and target users confirmed","Required features and deliverables reviewed","Design expectations clarified","Timeline and milestones confirmed","Budget and responsibilities discussed","Acceptance criteria agreed"];
  checklistItems.forEach((item,index) => {
    const label = document.createElement("label");
    label.className = "check-row";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = "check" + index;
    label.append(checkbox,document.createTextNode(item));
    $("checklist").appendChild(label);
  });

  $("copyQuestions").addEventListener("click", async () => {
    const text = [...document.querySelectorAll(".question-text")].map((area,i) => (i+1) + ". " + area.value).join("\n");
    await copyText(text, $("copyQuestions"));
  });
  $("copyBrief").addEventListener("click", async () => {
    const text = buildBriefText();
    await copyText(text, $("copyBrief"));
  });
  $("printBrief").addEventListener("click", () => window.print());
}

function buildBriefText() {
  const questions = [...document.querySelectorAll(".question-text")].map((area,i) => (i+1) + ". " + area.value).join("\n");
  const checks = [...document.querySelectorAll("#checklist input")].map(box => (box.checked ? "[x] " : "[ ] ") + box.parentElement.textContent.trim()).join("\n");
  return $("briefTitle").value + "\n\nPROJECT OVERVIEW\n" + $("briefOverview").value +
    "\n\nREQUIREMENTS AND DELIVERABLES\n" + $("briefRequirements").value +
    "\n\nPENDING DECISIONS\n" + $("briefPending").value +
    "\n\nCLIENT QUESTIONS\n" + questions + "\n\nREVIEW CHECKLIST\n" + checks +
    "\n\nOriginal request:\n" + $("sourceRequest").textContent;
}

async function copyText(text, button) {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied!";
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = text;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
    button.textContent = "Copied!";
  }
  setTimeout(() => button.textContent = original, 1600);
}

document.addEventListener("DOMContentLoaded", () => {
  setupWorkspace();
  if ($("sourceRequest")) setupResults();
});
