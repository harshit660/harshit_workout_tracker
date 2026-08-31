let workouts = [];
let editingId = null;

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: {"Content-Type": "application/json"},
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function loadWorkouts() {
  try {
    workouts = await api("/api/workouts");
    refreshCategoryFilter();
    render();
  } catch (error) {
    document.getElementById("workouts").innerHTML =
      `<div class="empty">Could not load workouts. Check HarperDB and your credentials.<br><small>${escapeHtml(error.message)}</small></div>`;
  }
}

function refreshCategoryFilter() {
  const select = document.getElementById("categoryFilter");
  const current = select.value;
  const categories = [...new Set(workouts.map(w => w.category).filter(Boolean))].sort();
  select.innerHTML = `<option value="">All categories</option>` +
    categories.map(c => `<option value="${escapeAttr(c)}">${escapeHtml(c)}</option>`).join("");
  select.value = current;
}

function render() {
  const q = document.getElementById("search").value.toLowerCase().trim();
  const cat = document.getElementById("categoryFilter").value;
  const filtered = workouts.filter(w =>
    (!q || `${w.title} ${w.description} ${w.category}`.toLowerCase().includes(q)) &&
    (!cat || w.category === cat)
  );

  document.getElementById("totalCount").textContent = workouts.length;
  document.getElementById("favoriteCount").textContent = workouts.filter(w => w.favorite).length;

  const root = document.getElementById("workouts");
  if (!filtered.length) {
    root.innerHTML = `<div class="empty">No workouts found. Add your first favorite workout.</div>`;
    return;
  }

  root.innerHTML = filtered.map(cardHtml).join("");
}

function cardHtml(w) {
  const img = w.thumbnail_url
    ? `<img class="thumb" src="${escapeAttr(w.thumbnail_url)}" alt="${escapeAttr(w.title)}" onerror="this.style.display='none'">`
    : "";
  const video = w.video_url
    ? `<a href="${escapeAttr(w.video_url)}" target="_blank" rel="noreferrer">Watch demo ↗</a>`
    : "";

  return `<article class="card">
    ${img}
    <div class="card-body">
      <div class="row">
        <h3 class="title">${escapeHtml(w.title)}</h3>
        <span class="star">${w.favorite ? "★" : "☆"}</span>
      </div>
      <div class="meta">${escapeHtml(w.category || "General")} · ${escapeHtml(w.difficulty || "Beginner")} · ${w.duration_minutes || 0} min</div>
      <div class="desc">${escapeHtml(w.description || "No description added.")}</div>
      <div class="row" style="margin-top:12px">
        <span class="badge">${w.sets || 0} sets × ${w.reps || 0} reps</span>
        ${video}
      </div>
      <div class="card-actions">
        <button class="secondary" onclick='editWorkout(${JSON.stringify(w).replace(/</g, "\\u003c")})'>Edit</button>
        <button class="danger" onclick="removeWorkout('${escapeAttr(w.id)}')">Delete</button>
      </div>
    </div>
  </article>`;
}

function openForm(workout = null) {
  editingId = workout?.id || null;
  document.getElementById("formTitle").textContent = editingId ? "Edit workout" : "Add workout";
  document.getElementById("workoutId").value = editingId || "";
  document.getElementById("title").value = workout?.title || "";
  document.getElementById("description").value = workout?.description || "";
  document.getElementById("category").value = workout?.category || "";
  document.getElementById("difficulty").value = workout?.difficulty || "Beginner";
  document.getElementById("duration").value = workout?.duration_minutes || 0;
  document.getElementById("sets").value = workout?.sets || 0;
  document.getElementById("reps").value = workout?.reps || 0;
  document.getElementById("videoUrl").value = workout?.video_url || "";
  document.getElementById("favorite").checked = workout?.favorite ?? true;

  const preview = document.getElementById("preview");
  if (workout?.thumbnail_url) {
    preview.src = workout.thumbnail_url;
    preview.classList.remove("hidden");
  } else {
    preview.classList.add("hidden");
  }

  document.getElementById("workoutDialog").showModal();
}

function closeForm() {
  document.getElementById("workoutDialog").close();
}

function editWorkout(workout) {
  openForm(workout);
}

async function previewYoutube() {
  const url = document.getElementById("videoUrl").value.trim();
  if (!url) return;

  try {
    const info = await api("/api/youtube", {
      method: "POST",
      body: JSON.stringify({url})
    });
    document.getElementById("videoUrl").value = info.video_url;
    document.getElementById("preview").src = info.thumbnail_url;
    document.getElementById("preview").classList.remove("hidden");
  } catch (error) {
    alert(error.message);
  }
}

async function saveWorkout(event) {
  event.preventDefault();

  const payload = {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    category: document.getElementById("category").value.trim() || "General",
    difficulty: document.getElementById("difficulty").value,
    duration_minutes: Number(document.getElementById("duration").value || 0),
    sets: Number(document.getElementById("sets").value || 0),
    reps: Number(document.getElementById("reps").value || 0),
    video_url: document.getElementById("videoUrl").value.trim(),
    favorite: document.getElementById("favorite").checked
  };

  try {
    if (payload.video_url) {
      try {
        const info = await api("/api/youtube", {
          method: "POST",
          body: JSON.stringify({url: payload.video_url})
        });
        payload.video_url = info.video_url;
        payload.thumbnail_url = info.thumbnail_url;
      } catch (_) {}
    }

    if (editingId) {
      await api(`/api/workouts/${editingId}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    } else {
      await api("/api/workouts", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    }

    closeForm();
    await loadWorkouts();
  } catch (error) {
    alert(error.message);
  }
}

async function removeWorkout(id) {
  if (!confirm("Delete this workout?")) return;
  try {
    await api(`/api/workouts/${id}`, {method: "DELETE"});
    await loadWorkouts();
  } catch (error) {
    alert(error.message);
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
}
function escapeAttr(value) {
  return escapeHtml(value);
}

loadWorkouts();
