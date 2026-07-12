const output = document.getElementById("terminalOutput");
const form = document.getElementById("terminalForm");
const input = document.getElementById("terminalInput");
const clock = document.getElementById("terminalClock");
const terminalCard = document.getElementById("terminalCard");
const terminalGlow = document.getElementById("terminalGlow");
const quickButtons = document.querySelectorAll("[data-command]");
const matrixCanvas = document.getElementById("matrixCanvas");
const spaceCanvas = document.getElementById("spaceCanvas");
const skillCloud = document.getElementById("skillCloud");
const balloonLinks = document.getElementById("balloonLinks");

const state = {
  history: [],
  historyIndex: 0,
  matrixOn: false,
  typing: Promise.resolve()
};

const bootLines = [
  "[  OK  ] Booting amirhossein portfolio node",
  "[  OK  ] Loading kernel modules: dotnet, docker, k8s, bgp, postgres",
  "[  OK  ] Establishing mesh links to skill balloons",
  "[  OK  ] Starting systemd services: api-gateway, ci-runner, telemetry",
  "[  OK  ] Docker daemon active",
  "[  OK  ] Kubernetes control plane healthy",
  "[  OK  ] BGP peers established on edge fabric",
  "[  OK  ] Terminal ready. Type 'help' to begin"
];

const commandMap = {
  help: () => [
    "Available commands:",
    "  about          whoami         stack          architecture",
    "  projects       experience     devops         education",
    "  contact        ls             date           clear",
    "  ping amir.dev  traceroute     docker ps      matrix",
    "  sudo hire-amir"
  ],
  about: () => [
    "Amirhossein is a backend-focused engineer building production systems",
    "with .NET, APIs, databases, containers, Kubernetes and clean architecture."
  ],
  whoami: () => [
    "amirhossein",
    "Backend Developer | DevOps-minded | Cloud Native enthusiast"
  ],
  ls: () => [
    "about.txt",
    "projects/",
    "experience/",
    "devops/",
    "contact.json"
  ],
  date: () => [new Date().toString()],
  stack: () => [
    ".NET / ASP.NET Core",
    "Docker / Kubernetes",
    "SQL Server / PostgreSQL / Redis",
    "REST APIs / Messaging / Observability",
    "CI/CD / Linux / Networking fundamentals"
  ],
  architecture: () => [
    "Principles:",
    "- Clean Architecture",
    "- Domain-driven boundaries",
    "- Containerized delivery",
    "- Horizontal scalability",
    "- Operational visibility by design"
  ],
  projects: () => [
    "1. Cloud-native backend platform with .NET and containerized deployment",
    "2. API-centric services with authentication, caching and observability",
    "3. DevOps automation pipelines for build, release and runtime stability"
  ],
  experience: () => [
    "Focused on backend engineering, deployment automation, system reliability",
    "and translating product ideas into maintainable technical systems."
  ],
  devops: () => [
    "Tooling:",
    "- Docker image design and runtime debugging",
    "- Kubernetes manifests and service orchestration",
    "- CI/CD automation",
    "- Linux-first operational workflows"
  ],
  education: () => [
    "Continuous self-driven engineering growth across backend, cloud,",
    "infrastructure and network-oriented problem solving."
  ],
  contact: () => [
    "Email   : amirhossein@example.com",
    "GitHub  : github.com/amirhossein",
    "LinkedIn: linkedin.com/in/amirhossein",
    "Status  : Open to impactful opportunities"
  ],
  matrix: () => {
    state.matrixOn = !state.matrixOn;
    document.body.classList.toggle("matrix-on", state.matrixOn);
    return [`Matrix mode ${state.matrixOn ? "enabled" : "disabled"}.`];
  },
  "sudo hire-amir": () => [
    "[sudo] password for recruiter: ********",
    "Access granted.",
    "Amirhossein added to shortlist successfully."
  ],
  "docker ps": () => [
    "CONTAINER ID   IMAGE                  STATUS          PORTS        NAMES",
    "b71f2a0d31f1   portfolio-api:latest   Up 3 hours      8080/tcp     api-gateway",
    "ee91c92da119   redis:7                Up 3 hours      6379/tcp     redis-cache",
    "af3bd07a228b   postgres:16            Up 3 hours      5432/tcp     core-db"
  ],
  "ping amir.dev": () => [
    "PING amir.dev (10.20.30.40): 56 data bytes",
    "64 bytes from 10.20.30.40: icmp_seq=0 ttl=57 time=12.2 ms",
    "64 bytes from 10.20.30.40: icmp_seq=1 ttl=57 time=10.9 ms",
    "64 bytes from 10.20.30.40: icmp_seq=2 ttl=57 time=11.8 ms",
    "64 bytes from 10.20.30.40: icmp_seq=3 ttl=57 time=12.0 ms",
    "--- amir.dev ping statistics ---",
    "4 packets transmitted, 4 received, 0% packet loss"
  ],
  traceroute: () => [
    "traceroute to amir.dev (10.20.30.40), 30 hops max",
    " 1  edge-gw.local        1.301 ms  1.190 ms  1.267 ms",
    " 2  core-router.mpls     3.882 ms  3.640 ms  3.719 ms",
    " 3  cloud-ingress.mesh   8.025 ms  7.811 ms  7.936 ms",
    " 4  amir.dev            11.944 ms 11.721 ms 11.892 ms"
  ]
};

const commandNames = Object.keys(commandMap);

function updateClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString("en-GB", { hour12: false });
}

function appendLine(text, className = "") {
  const line = document.createElement("div");
  line.className = `line ${className}`.trim();
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
  return line;
}

function typeLine(text, className = "", speed = 12) {
  state.typing = state.typing.then(
    () =>
      new Promise((resolve) => {
        const line = appendLine("", className);
        let i = 0;
        const tick = () => {
          line.textContent = text.slice(0, i);
          output.scrollTop = output.scrollHeight;
          i += 1;
          if (i <= text.length) {
            setTimeout(tick, speed);
          } else {
            resolve();
          }
        };
        tick();
      })
  );
  return state.typing;
}

async function printLines(lines, className = "") {
  for (const line of lines) {
    await typeLine(line, className);
  }
}

async function bootSequence() {
  for (const line of bootLines) {
    await typeLine(line, line.includes("ready") ? "success" : "dim", 10);
  }
  appendLine("");
}

function normalizeCommand(raw) {
  const trimmed = raw.trim();
  if (trimmed === "traceroute amir.dev") return "traceroute";
  return trimmed;
}

async function runCommand(raw) {
  const cmd = normalizeCommand(raw);

  if (!cmd) {
    appendLine("");
    return;
  }

  appendLine(`amir@portfolio:~$ ${raw}`, "success");

  if (cmd === "clear") {
    output.innerHTML = "";
    return;
  }

  const handler = commandMap[cmd];
  if (!handler) {
    appendLine(`Command not found: ${raw}. Type 'help' to list commands.`, "error");
    return;
  }

  const result = handler();
  if (Array.isArray(result)) {
    await printLines(result);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = input.value;
  if (!value.trim()) return;

  state.history.push(value);
  state.historyIndex = state.history.length;
  input.value = "";
  await runCommand(value);
});

input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp") {
    event.preventDefault();
    if (state.historyIndex > 0) {
      state.historyIndex -= 1;
      input.value = state.history[state.historyIndex] || "";
    }
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    if (state.historyIndex < state.history.length - 1) {
      state.historyIndex += 1;
      input.value = state.history[state.historyIndex] || "";
    } else {
      state.historyIndex = state.history.length;
      input.value = "";
    }
  }

  if (event.key === "Tab") {
    event.preventDefault();
    const current = input.value.trim();
    const matches = commandNames.filter((name) => name.startsWith(current));
    if (matches.length === 1) {
      input.value = matches[0];
    } else if (matches.length > 1) {
      appendLine(`Suggestions: ${matches.join("   ")}`, "info");
    }
  }
});

quickButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const command = button.getAttribute("data-command");
    input.value = "";
    input.focus();
    await runCommand(command);
  });
});

terminalCard.addEventListener("mousemove", (event) => {
  const rect = terminalCard.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;
  terminalGlow.style.setProperty("--mx", `${x}%`);
  terminalGlow.style.setProperty("--my", `${y}%`);
});

terminalCard.addEventListener("mouseleave", () => {
  terminalGlow.style.setProperty("--mx", "50%");
  terminalGlow.style.setProperty("--my", "50%");
});

function initSpaceCanvas() {
  const ctx = spaceCanvas.getContext("2d");
  const stars = [];
  let w = 0;
  let h = 0;

  function resize() {
    w = spaceCanvas.width = window.innerWidth;
    h = spaceCanvas.height = window.innerHeight;
    stars.length = 0;
    const count = Math.min(180, Math.floor((w * h) / 9000));
    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.2,
        a: Math.random() * 0.7 + 0.1,
        s: Math.random() * 0.25 + 0.05
      });
    }
  }

  function drawNebula() {
    const g1 = ctx.createRadialGradient(w * 0.18, h * 0.16, 0, w * 0.18, h * 0.16, w * 0.34);
    g1.addColorStop(0, "rgba(78, 144, 255, 0.15)");
    g1.addColorStop(1, "rgba(78, 144, 255, 0)");

    const g2 = ctx.createRadialGradient(w * 0.82, h * 0.26, 0, w * 0.82, h * 0.26, w * 0.28);
    g2.addColorStop(0, "rgba(144, 95, 255, 0.13)");
    g2.addColorStop(1, "rgba(144, 95, 255, 0)");

    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  }

  function render() {
    ctx.clearRect(0, 0, w, h);
    drawNebula();

    for (const star of stars) {
      star.y += star.s;
      if (star.y > h + 2) {
        star.y = -2;
        star.x = Math.random() * w;
      }
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220,240,255,${star.a})`;
      ctx.fill();
    }

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resize);
  resize();
  render();
}

function initMatrixCanvas() {
  const ctx = matrixCanvas.getContext("2d");
  const chars = "01<>[]{}:/\\|.-=+*";
  let cols = [];
  let fontSize = 16;
  let w = 0;
  let h = 0;

  function resize() {
    w = matrixCanvas.width = window.innerWidth;
    h = matrixCanvas.height = window.innerHeight;
    cols = Array(Math.floor(w / fontSize)).fill(1);
  }

  function render() {
    ctx.fillStyle = "rgba(5,8,22,0.08)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(98,255,210,0.75)";
    ctx.font = `${fontSize}px monospace`;

    cols.forEach((y, i) => {
      const text = chars[Math.floor(Math.random() * chars.length)];
      const x = i * fontSize;
      ctx.fillText(text, x, y * fontSize);
      cols[i] = y * fontSize > h && Math.random() > 0.98 ? 0 : y + 1;
    });

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resize);
  resize();
  render();
}

function initBalloons() {
  const balloons = Array.from(document.querySelectorAll(".skill-balloon")).map((el, index) => ({
    el,
    anchorX: Number(el.dataset.x || 0),
    anchorY: Number(el.dataset.y || 0),
    x: Number(el.dataset.x || 0),
    y: Number(el.dataset.y || 0),
    vx: 0,
    vy: 0,
    drag: false,
    pointerId: null,
    phase: index * 0.8
  }));

  function setPosition(balloon) {
    balloon.el.style.transform = `translate3d(${balloon.x}px, ${balloon.y}px, 0)`;
  }

  balloons.forEach((balloon) => {
    setPosition(balloon);

    balloon.el.addEventListener("pointerdown", (event) => {
      balloon.drag = true;
      balloon.pointerId = event.pointerId;
      balloon.el.setPointerCapture(event.pointerId);
      balloon.vx = 0;
      balloon.vy = 0;
    });

    balloon.el.addEventListener("pointermove", (event) => {
      if (!balloon.drag || balloon.pointerId !== event.pointerId) return;
      const cloudRect = skillCloud.getBoundingClientRect();
      balloon.x = event.clientX - cloudRect.left - cloudRect.width / 2;
      balloon.y = event.clientY - cloudRect.top - 94;
      setPosition(balloon);
      drawLinks();
    });

    const release = (event) => {
      if (balloon.pointerId !== event.pointerId) return;
      balloon.drag = false;
      balloon.pointerId = null;
    };

    balloon.el.addEventListener("pointerup", release);
    balloon.el.addEventListener("pointercancel", release);
  });

  function drawLinks() {
    const width = skillCloud.clientWidth;
    const height = skillCloud.clientHeight;
    balloonLinks.setAttribute("viewBox", `0 0 ${width} ${height}`);
    balloonLinks.innerHTML = "";

    balloons.forEach((balloon, i) => {
      const cx = width / 2 + balloon.x;
      const cy = 94 + balloon.y;
      const anchorY = height - 8;
      const midY = cy + (anchorY - cy) * 0.45;

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute(
        "d",
        `M ${cx} ${cy + 56} C ${cx - 8} ${midY}, ${cx + 8} ${midY + 14}, ${width / 2} ${anchorY}`
      );
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "rgba(151,255,228,0.16)");
      path.setAttribute("stroke-width", "1.4");
      balloonLinks.appendChild(path);

      for (let j = i + 1; j < balloons.length; j += 1) {
        const other = balloons[j];
        const ox = width / 2 + other.x;
        const oy = 94 + other.y;
        const dx = ox - cx;
        const dy = oy - cy;
        const distance = Math.hypot(dx, dy);
        if (distance < 190) {
          const link = document.createElementNS("http://www.w3.org/2000/svg", "line");
          link.setAttribute("x1", cx);
          link.setAttribute("y1", cy);
          link.setAttribute("x2", ox);
          link.setAttribute("y2", oy);
          link.setAttribute("stroke", "rgba(98,255,210,0.12)");
          link.setAttribute("stroke-width", "1");
          balloonLinks.appendChild(link);
        }
      }
    });
  }

  function animate(now = 0) {
    balloons.forEach((balloon) => {
      if (!balloon.drag) {
        const wobble = Math.sin(now * 0.0012 + balloon.phase) * 6;
        const targetX = balloon.anchorX;
        const targetY = balloon.anchorY + wobble;
        balloon.vx += (targetX - balloon.x) * 0.025;
        balloon.vy += (targetY - balloon.y) * 0.025;
        balloon.vx *= 0.88;
        balloon.vy *= 0.88;
        balloon.x += balloon.vx;
        balloon.y += balloon.vy;
        setPosition(balloon);
      }
    });

    drawLinks();
    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", drawLinks);
  drawLinks();
  animate();
}

async function init() {
  updateClock();
  setInterval(updateClock, 1000);

  initSpaceCanvas();
  initMatrixCanvas();
  initBalloons();

  await bootSequence();
  input.focus();
}

init();
