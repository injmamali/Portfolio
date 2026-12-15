/* =========================================
   INZMAAM ALI — ADMIN PANEL SCRIPT
   localStorage based (no backend)
   Storage key shared with projects-bridge.js
========================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "inzmaam_projects_v1";   // projects data
  var PASS_KEY = "inzmaam_admin_pass";       // password
  var SESSION_KEY = "inzmaam_admin_session"; // login session
  var DEFAULT_PASS = "inzmaam2026";

  /* ---- Default seed (matches current hardcoded homepage projects) ---- */
  var DEFAULT_PROJECTS = [
    { id: "seed-0", title: "Resume Builder", description: "Online resume builder with PDF download.", image: "project.jpg", badge: "WEB TOOL", link: "https://injmamali.github.io/Resume/", category: "web", featured: false },
    { id: "seed-1", title: "Image Compressor", description: "Resize and compress images instantly.", image: "project2.jpg", badge: "WEB TOOL", link: "https://injmamali.github.io/Image-resizer-and-compressor/", category: "web", featured: false },
    { id: "seed-2", title: "Speed Test", description: "Check download speed, upload speed and ping.", image: "project3.jpg", badge: "WEB TOOL", link: "https://injmamali.github.io/Speed-test-/", category: "web", featured: false },
    { id: "seed-3", title: "Golden Fairy Resort", description: "Premium resort website for weddings, celebrations and room bookings.", image: "project7.jpg", badge: "WEB DESIGN", link: "https://injmamali.github.io/goldenfairyresortgonda/#booking", category: "web", featured: false },
    { id: "seed-4", title: "Video Editing Showcase", description: "Professional video editing, cinematic effects and transitions.", image: "project4.jpg", badge: "CREATIVE", link: "", category: "creative", featured: false },
    { id: "seed-5", title: "Photo Editing Showcase", description: "Professional photo retouching, background editing and creative designs.", image: "project5.jpg", badge: "CREATIVE", link: "", category: "creative", featured: false },
    { id: "seed-6", title: "AI Creative Work", description: "AI-generated images, creative designs, AI art and digital content.", image: "project6.jpg", badge: "CREATIVE", link: "", category: "creative", featured: false }
  ];

  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  /* ================= Storage helpers ================= */
  function loadProjects() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    saveProjects(DEFAULT_PROJECTS);
    return DEFAULT_PROJECTS.slice();
  }
  function saveProjects(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      toast("Save fail hua — image bahut badi hai. Chhoti image use karein.", true);
      return false;
    }
  }
  function getPass() {
    return localStorage.getItem(PASS_KEY) || DEFAULT_PASS;
  }

  /* ================= UI helpers ================= */
  var toastTimer = null;
  function toast(msg, isErr) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.style.borderColor = isErr ? "var(--danger)" : "var(--green)";
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function uid() {
    return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ================= Login / Session ================= */
  function isLoggedIn() { return sessionStorage.getItem(SESSION_KEY) === "1"; }

  function showLogin() { $("#loginScreen").classList.remove("hidden"); $("#panel").classList.add("hidden"); }
  function showPanel() { $("#loginScreen").classList.add("hidden"); $("#panel").classList.remove("hidden"); renderAll(); }

  function initAuth() {
    var form = $("#loginForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = $("#adminPass").value;
      if (val === getPass()) {
        sessionStorage.setItem(SESSION_KEY, "1");
        $("#loginError").textContent = "";
        form.reset();
        showPanel();
        toast("Welcome back, Inzmaam!");
      } else {
        $("#loginError").textContent = "Galat password. Dobara try karein.";
      }
    });
    $("#togglePass").addEventListener("click", function () {
      var inp = $("#adminPass");
      var isPass = inp.type === "password";
      inp.type = isPass ? "text" : "password";
      this.querySelector("i").className = isPass ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
    });
    $("#btnLogout").addEventListener("click", function () {
      sessionStorage.removeItem(SESSION_KEY);
      showLogin();
      toast("Logged out.");
    });
  }

  /* ================= Stats ================= */
  function renderStats(list) {
    $("#statTotal").textContent = list.length;
    $("#statWeb").textContent = list.filter(function (p) { return p.category === "web"; }).length;
    $("#statCreative").textContent = list.filter(function (p) { return p.category === "creative"; }).length;
    $("#statFeatured").textContent = list.filter(function (p) { return p.featured; }).length;
    var ts = localStorage.getItem("inzmaam_last_update");
    $("#statUpdated").textContent = ts ? new Date(parseInt(ts, 10)).toLocaleDateString() : "—";
  }

  /* ================= Project list (search/filter/drag) ================= */
  var currentFilter = "all";
  var searchTerm = "";
  var dragId = null;

  function filtered(list) {
    return list.filter(function (p) {
      if (currentFilter === "featured") { if (!p.featured) return false; }
      else if (currentFilter !== "all" && p.category !== currentFilter) return false;
      if (searchTerm) {
        var hay = (p.title + " " + p.description + " " + (p.badge || "")).toLowerCase();
        if (hay.indexOf(searchTerm) === -1) return false;
      }
      return true;
    });
  }

  function renderList() {
    var list = loadProjects();
    var shown = filtered(list);
    var ul = $("#projectList");
    ul.innerHTML = shown.map(function (p) {
      var star = p.featured ? '<i class="fa-solid fa-star pi-star" title="Featured"></i>' : "";
      var badge = p.badge ? '<span class="pi-badge">' + escapeHTML(p.badge) + "</span>" : "";
      var linkBtn = p.link
        ? '<a class="icon-btn" href="' + escapeHTML(p.link) + '" target="_blank" rel="noopener" title="Open link"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>'
        : "";
      return (
        '<li class="project-item" draggable="true" data-id="' + p.id + '">' +
          '<span class="drag-handle" title="Drag to reorder"><i class="fa-solid fa-grip-vertical"></i></span>' +
          '<img class="thumb" src="' + escapeHTML(p.image) + '" alt="" onerror="this.style.opacity=.25">' +
          '<div class="pi-info"><h3>' + escapeHTML(p.title) + " " + star + " " + badge + "</h3><p>" + escapeHTML(p.description) + "</p></div>" +
          '<div class="pi-actions">' + linkBtn +
            '<button class="icon-btn act-edit" title="Edit"><i class="fa-solid fa-pen"></i></button>' +
            '<button class="icon-btn del act-del" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
          "</div>" +
        "</li>"
      );
    }).join("");
    $("#emptyMsg").classList.toggle("hidden", shown.length > 0);
    renderStats(list);
    bindListEvents(ul, list);
  }

  function bindListEvents(ul, fullList) {
    $$(".project-item").forEach(function (item) {
      var id = item.getAttribute("data-id");
      var p = fullList.find(function (x) { return x.id === id; }) || {};

      item.querySelector(".act-edit").addEventListener("click", function () { startEdit(p); });
      item.querySelector(".act-del").addEventListener("click", function () { deleteProject(p); });

      /* drag reorder */
      item.addEventListener("dragstart", function () {
        dragId = id;
        item.classList.add("dragging");
      });
      item.addEventListener("dragend", function () {
        item.classList.remove("dragging");
        /* read DOM order and persist */
        var order = $$("#projectList .project-item").map(function (el) { return el.getAttribute("data-id"); });
        var current = loadProjects();
        current.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
        if (saveProjects(current)) {
          localStorage.setItem("inzmaam_last_update", String(Date.now()));
          toast("Order saved!");
        }
        renderList();
      });
      item.addEventListener("dragover", function (e) {
        e.preventDefault();
        if (dragId && dragId !== id) {
          var draggingEl = ul.querySelector('[data-id="' + dragId + '"]');
          if (draggingEl) ul.insertBefore(draggingEl, item);
        }
      });
    });
  }

  /* ================= Add / Edit / Delete ================= */
  function resetForm() {
    $("#projectForm").reset();
    $("#editId").value = "";
    $("#fImage").value = "";
    $("#imgPreview").classList.add("hidden");
    $("#formTitle").innerHTML = '<i class="fa-solid fa-plus"></i> Add New Project';
    $("#saveBtn").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Project';
    $("#cancelEdit").classList.add("hidden");
  }

  function startEdit(p) {
    $("#editId").value = p.id;
    $("#fTitle").value = p.title || "";
    $("#fDesc").value = p.description || "";
    $("#fLink").value = p.link || "";
    $("#fImage").value = (p.image && p.image.indexOf("data:") === 0) ? "" : (p.image || "");
    $("#fBadge").value = p.badge || "";
    $("#fCategory").value = p.category || "web";
    $("#fFeatured").checked = !!p.featured;
    if (p.image) { $("#previewImg").src = p.image; $("#imgPreview").classList.remove("hidden"); }
    else $("#imgPreview").classList.add("hidden");
    $("#formTitle").innerHTML = '<i class="fa-solid fa-pen"></i> Edit Project';
    $("#saveBtn").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Update Project';
    $("#cancelEdit").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteProject(p) {
    if (!confirm('"' + p.title + '" delete karna hai?')) return;
    var list = loadProjects().filter(function (x) { return x.id !== p.id; });
    if (saveProjects(list)) {
      localStorage.setItem("inzmaam_last_update", String(Date.now()));
      toast("Project deleted.");
      if ($("#editId").value === p.id) resetForm();
      renderList();
    }
  }

  function initForm() {
    $("#projectForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var editId = $("#editId").value;
      var imageVal = $("#fImage").value.trim();
      var list = loadProjects();
      var data = {
        title: $("#fTitle").value.trim(),
        description: $("#fDesc").value.trim(),
        link: $("#fLink").value.trim(),
        image: imageVal,
        badge: $("#fBadge").value.trim(),
        category: $("#fCategory").value,
        featured: $("#fFeatured").checked
      };
      if (!data.title) { toast("Title zaroori hai.", true); return; }

      if (editId) {
        var idx = list.findIndex(function (x) { return x.id === editId; });
        if (idx === -1) { toast("Project nahi mila.", true); return; }
        if (!data.image) data.image = list[idx].image || "";
        data.id = editId;
        list[idx] = data;
        toast("Project updated!");
      } else {
        data.id = uid();
        list.push(data);
        toast("Project added!");
      }
      if (saveProjects(list)) {
        localStorage.setItem("inzmaam_last_update", String(Date.now()));
        resetForm();
        renderList();
      }
    });

    $("#cancelEdit").addEventListener("click", resetForm);

    /* image preview + remove */
    $("#fImage").addEventListener("input", function () {
      var v = this.value.trim();
      if (v) { $("#previewImg").src = v; $("#imgPreview").classList.remove("hidden"); }
      else $("#imgPreview").classList.add("hidden");
    });
    $("#imgRemove").addEventListener("click", function () {
      $("#fImage").value = "";
      $("#fImageFile").value = "";
      $("#imgPreview").classList.add("hidden");
    });

    /* upload image -> base64 (with size check) */
    $("#fImageFile").addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      if (file.size > 900 * 1024) {
        toast("Image 900KB se chhoti honi chahiye (browser storage limit).", true);
        this.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        $("#fImage").value = reader.result;
        $("#previewImg").src = reader.result;
        $("#imgPreview").classList.remove("hidden");
        toast("Image ready — ab Save dabayein.");
      };
      reader.readAsDataURL(file);
    });
  }

  /* ================= Search / filter tabs ================= */
  function initFilters() {
    $("#searchBox").addEventListener("input", function () {
      searchTerm = this.value.trim().toLowerCase();
      renderList();
    });
    $("#filterTabs").addEventListener("click", function (e) {
      var btn = e.target.closest(".ftab");
      if (!btn) return;
      $$(".ftab").forEach(function (b) { b.classList.toggle("active", b === btn); });
      currentFilter = btn.getAttribute("data-f");
      renderList();
    });
  }

  /* ================= Backup: export / import / reset ================= */
  function downloadJSON(obj, name) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }

  function initBackup() {
    $("#btnExport").addEventListener("click", function () {
      downloadJSON({ exported: new Date().toISOString(), projects: loadProjects() },
        "inzmaam-projects-backup.json");
      toast("Backup downloaded!");
    });
    $("#btnImport").addEventListener("click", function () { $("#importFile").click(); });
    $("#importFile").addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          var arr = Array.isArray(data) ? data : data.projects;
          if (!Array.isArray(arr)) throw new Error("bad format");
          if (saveProjects(arr)) {
            localStorage.setItem("inzmaam_last_update", String(Date.now()));
            toast("Import successful!");
            renderList();
          }
        } catch (err) {
          toast("File valid JSON backup nahi hai.", true);
        }
      };
      reader.readAsText(file);
      this.value = "";
    });
    $("#btnReset").addEventListener("click", function () {
      if (!confirm("Sab projects reset karke original 7 projects wapas lana hai?")) return;
      if (saveProjects(DEFAULT_PROJECTS.slice())) {
        localStorage.setItem("inzmaam_last_update", String(Date.now()));
        toast("Reset to original projects.");
        renderList();
      }
    });

    /* password change */
    $("#btnChangePass").addEventListener("click", function () {
      var v = $("#newPass").value;
      if (v.length < 4) { $("#passNote").textContent = "Password kam se kam 4 characters ka hona chahiye."; return; }
      localStorage.setItem(PASS_KEY, v);
      $("#newPass").value = "";
      $("#passNote").textContent = "Password update ho gaya!";
      toast("Password changed!");
    });
  }

  function renderAll() { renderList(); }

  /* ================= Boot ================= */
  document.addEventListener("DOMContentLoaded", function () {
    $("#adminYear").textContent = new Date().getFullYear();
    initAuth();
    initForm();
    initFilters();
    initBackup();
    if (isLoggedIn()) showPanel(); else showLogin();
  });
})();
