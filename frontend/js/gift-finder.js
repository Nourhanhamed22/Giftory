(() => {
  const RESULTS_PAGE = "results.html";
  const questions = [
    {
      key: "recipient", title: "Who is it for?", options: [
        { label: "Anyone", value: "" },
        { label: "Her", value: "her" },
        { label: "Him", value: "him" },
        { label: "Mother", value: "mother" },
        { label: "Father", value: "father" },
        { label: "Kids", value: "kids" },
        { label: "Friend", value: "friend" }
      ]
    },
    {
      key: "occasion", title: "What is the occasion?", options: [
        { label: "Any occasion", value: "" },
        { label: "Birthday", value: "birthday" },
        { label: "Anniversary", value: "anniversary" },
        { label: "Graduation", value: "graduation" },
        { label: "Wedding", value: "wedding" },
        { label: "Thank you", value: "thank-you" }
      ]
    },
    {
      key: "budget", title: "What is your budget?", options: [
        { label: "Any budget", value: "" },
        { label: "Up to 500 EGP", value: "0-500" },
        { label: "500 - 1,000 EGP", value: "500-1000" },
        { label: "1,000 - 2,000 EGP", value: "1000-2000" },
        { label: "Over 2,000 EGP", value: "2000-up" }
      ]
    }
  ];

  const answers = {};
  let current = 0;
  const card = document.getElementById("quiz-card");
  const stepLabel = document.getElementById("quiz-step");
  const bar = document.getElementById("quiz-bar");

  const render = () => {
    const question = questions[current];
    const isLast = current === questions.length - 1;
    stepLabel.textContent = `Question ${current + 1} of ${questions.length}`;
    bar.style.width = `${(current / questions.length) * 100}%`;

    card.innerHTML = `
      <h2>${question.title}</h2>
      <div class="quiz-options">
        ${question.options.map((option) => `
          <button type="button" class="quiz-option${answers[question.key] === option.value ? " is-selected" : ""}" data-value="${option.value}">${option.label}</button>
        `).join("")}
      </div>
      <div class="quiz-nav">
        <button type="button" class="btn btn-outline" data-action="back"${current === 0 ? " disabled" : ""}>Back</button>
        <button type="button" class="btn" data-action="next"${answers[question.key] === undefined ? " disabled" : ""}>${isLast ? "Show me gifts" : "Next"}</button>
      </div>`;
  };

   const goToResults = () => {
    const params = new URLSearchParams();
    Object.entries(answers).forEach(([key, value]) => {
      if (value !== "") params.set(key, value);
    });

    const token = localStorage.getItem("token");
    if (token && params.toString()) {
      fetch(`${window.GIFTORY_CONFIG.API_BASE_URL}/quiz-results`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(Object.fromEntries(params)),
        keepalive: true
      }).catch(() => {});
    }

    window.location.href = `${RESULTS_PAGE}?${params.toString()}`;
  };

  card.addEventListener("click", (event) => {
    const option = event.target.closest(".quiz-option");
    if (option) {
      answers[questions[current].key] = option.dataset.value;
      render();
      return;
    }

    const action = event.target.closest("[data-action]");
    if (!action) return;

    if (action.dataset.action === "back" && current > 0) {
      current -= 1;
      render();
      return;
    }

    if (action.dataset.action === "next") {
      if (current < questions.length - 1) {
        current += 1;
        render();
      } else {
        goToResults();
      }
    }
  });

  render();
})();