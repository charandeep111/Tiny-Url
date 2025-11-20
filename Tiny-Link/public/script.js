
const API = window.location.origin;

// CREATE SHORT URL 
const form = document.getElementById("shortenForm");

if (form) {
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const url = document.getElementById("urlInput").value.trim();
    const code = document.getElementById("codeInput").value.trim();
    const err = document.getElementById("formError");
    const out = document.getElementById("shortResult");

    
    err.textContent = "";
    err.classList.add("hidden");
    out.classList.add("hidden");

    
    if (!url || !url.startsWith("http")) {
      err.textContent = "Enter a valid URL starting with http/https";
      err.classList.remove("hidden");
      return;
    }

    
    if (code && !/^[A-Za-z0-9]{6,8}$/.test(code)) {
      err.textContent = "Custom code must be 6–8 letters/numbers";
      err.classList.remove("hidden");
      return;
    }

    try {
      console.log("Creating new short link…");

      const res = await fetch(API + "/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, code: code || undefined })
      });

      const data = await res.json();

      if (!res.ok) {
        err.textContent = data.error || "Something went wrong";
        err.classList.remove("hidden");
        return;
      }

     
      out.innerHTML = `
        <p class="font-semibold">Short URL:</p>
        <a href="${data.shortUrl}" target="_blank" class="text-blue-600">
          ${data.shortUrl}
        </a>
      `;
      out.classList.remove("hidden");

      loadLinks(); // update table
    } catch (e) {
      console.error("Create link error:", e);
      err.textContent = "Network error";
      err.classList.remove("hidden");
    }
  });
}


// LOAD TABLE OF LINKS 
async function loadLinks() {
  const box = document.getElementById("linksList");
  if (!box) return;

  box.textContent = "Loading...";

  try {
    const res = await fetch(API + "/api/links", { cache: "no-store" });
    const links = await res.json();

    if (!links.length) {
      box.textContent = "No links yet.";
      return;
    }

    let rows = "";

    links.forEach((l) => {
      rows += `
        <tr class="border-b">
          <td class="py-2 text-blue-600">
            <a href="${l.shortUrl}" target="_blank">${l.code}</a>
          </td>
          <td class="py-2 break-all">${l.url}</td>
          <td class="py-2">${l.clicks}</td>
          <td class="py-2">
            <button class="text-red-600 mr-3" onclick="deleteLink('${l.code}')">
              Delete
            </button>
            <a href="/code/${l.code}" class="text-blue-600">Stats</a>
          </td>
        </tr>
      `;
    });

    box.innerHTML = `
      <table class="w-full text-left">
        <thead>
          <tr class="border-b text-slate-600 font-semibold">
            <th class="py-2">Code</th>
            <th class="py-2">URL</th>
            <th class="py-2">Clicks</th>
            <th class="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  } catch (e) {
    console.error("loadLinks error:", e);
    box.textContent = "Could not load links.";
  }
}


loadLinks();


// DELETE LINK
async function deleteLink(code) {
  if (!confirm("Delete this link?")) return;

  try {
    await fetch(API + "/api/links/" + code, { method: "DELETE" });
    loadLinks();
  } catch (e) {
    console.error("Delete error:", e);
    alert("Could not delete");
  }
}


//SEARCH BY CODE 
async function searchLink() {
  const code = document.getElementById("searchInput").value.trim();
  const out = document.getElementById("searchResult");

  out.textContent = "";

  if (!code) {
    out.textContent = "Enter a code first";
    return;
  }

  try {
    const res = await fetch(API + "/api/links/" + code);
    const data = await res.json();

    if (!res.ok) {
      out.textContent = "No link found";
      return;
    }

    out.innerHTML = `
      <p><strong>Short:</strong> 
        <a href="${data.shortUrl}" target="_blank" class="text-blue-600">
          ${data.shortUrl}
        </a>
      </p>
      <p><strong>Original:</strong> ${data.url}</p>
      <p><strong>Clicks:</strong> ${data.clicks}</p>
    `;
  } catch (e) {
    console.error("Search error:", e);
    out.textContent = "Search failed";
  }
}


//LOAD STATS PAGE 
async function loadStats() {
  const box = document.getElementById("statsBox");
  if (!box) return;

  // get code from URL path
  const code = window.location.pathname.split("/")[2];

  try {
    const res = await fetch(API + "/api/links/" + code);
    const data = await res.json();

    if (!res.ok) {
      box.textContent = "Link not found";
      return;
    }

    box.innerHTML = `
      <p><strong>Code:</strong> ${data.code}</p>
      <p class="break-all">
        <strong>Original URL:</strong>
        <a href="${data.url}" class="text-blue-600" target="_blank">${data.url}</a>
      </p>
      <p><strong>Clicks:</strong> ${data.clicks}</p>
      <p><strong>Created:</strong> ${new Date(data.createdAt).toLocaleString()}</p>
      <p><strong>Last Clicked:</strong> ${
        data.lastClicked
          ? new Date(data.lastClicked).toLocaleString()
          : "Never"
      }</p>
    `;
  } catch (e) {
    console.error("Stats error:", e);
    box.textContent = "Server error";
  }
}


loadStats();
