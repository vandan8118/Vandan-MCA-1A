const input = document.getElementById("country");
const message = document.getElementById("message");
const table = document.getElementById("result");
const tbody = table.querySelector("tbody");
const searchButton = document.getElementById("searchBtn");
const universitiesUrl =
  "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";
let universitiesPromise;

function loadUniversities() {
  if (!universitiesPromise) {
    universitiesPromise = fetch(universitiesUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid university data");
        return data;
      })
      .catch((err) => {
        universitiesPromise = undefined;
        throw err;
      });
  }

  return universitiesPromise;
}

async function searchUniversities() {
  const country = input.value.trim();
  table.hidden = true;
  tbody.replaceChildren();

  if (!country) {
    message.textContent = "Please enter a country.";
    return;
  }

  searchButton.disabled = true;
  message.textContent = "Loading...";

  try {
    const universities = await loadUniversities();
    const list = universities.filter(
      (university) =>
        typeof university.country === "string" &&
        university.country.toLocaleLowerCase() === country.toLocaleLowerCase()
    );

    if (list.length === 0) {
      message.textContent = "No universities found. Check the country name and try again.";
      return;
    }

    list.forEach((university) => {
      const row = tbody.insertRow();
      row.insertCell().textContent = university.name || "N/A";

      const websiteCell = row.insertCell();
      const website = Array.isArray(university.web_pages)
        ? university.web_pages.find((page) => typeof page === "string")
        : null;
      if (website) {
        try {
          const websiteUrl = new URL(website);
          if (websiteUrl.protocol === "http:" || websiteUrl.protocol === "https:") {
            const link = document.createElement("a");
            link.href = websiteUrl.href;
            link.textContent = website;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            websiteCell.appendChild(link);
          } else {
            websiteCell.textContent = "N/A";
          }
        } catch {
          websiteCell.textContent = "N/A";
        }
      } else {
        websiteCell.textContent = "N/A";
      }

      row.insertCell().textContent = university["state-province"] || "N/A";
    });

    message.textContent = `${list.length} universities found.`;
    table.hidden = false;
  } catch (err) {
    console.error("Failed to load universities:", err);
    message.textContent = "Could not load university data. Check your connection and try again.";
  } finally {
    searchButton.disabled = false;
  }
}

searchButton.addEventListener("click", searchUniversities);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchUniversities();
});
