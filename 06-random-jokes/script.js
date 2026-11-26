const setupEl = document.getElementById("setup");
const punchEl = document.getElementById("punchline");

// Fetch a random two-part joke from a free public API (no key needed)
async function getJoke() {
  setupEl.textContent = "Loading...";
  punchEl.textContent = "";
  try {
    const res = await fetch(
      "https://v2.jokeapi.dev/joke/Any?type=twopart&blacklistFlags=nsfw,religious,political,racist,sexist,explicit"
    );
    if (!res.ok) throw new Error("Request failed");
    const data = await res.json();
    if (
      data.error ||
      data.type !== "twopart" ||
      typeof data.setup !== "string" ||
      typeof data.delivery !== "string"
    ) {
      throw new Error("The API returned an invalid joke");
    }

    setupEl.textContent = data.setup;
    punchEl.textContent = data.delivery;
  } catch (err) {
    console.error("Failed to load a joke:", err);
    setupEl.textContent = "Could not load a joke. Please try again.";
  }
}

document.getElementById("jokeBtn").addEventListener("click", getJoke);
getJoke();   // show one joke on page load
