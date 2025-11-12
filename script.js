const charactersContainer = document.getElementById("characters");
const searchInput = document.getElementById("search");
const statusInputs = document.querySelectorAll("input[name='status']");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const pageInfo = document.getElementById("pageInfo");
const addForm = document.getElementById("addForm");

let currentPage = 1;
let totalPages = 1;
let currentStatus = "alive"; // domyślny filtr
let currentSearch = "";
const limit = 5;
let searchTimeout;

async function fetchCharacters() {
  const params = new URLSearchParams({
    _page: currentPage,
    _limit: limit,
  });

  // status filter
  if (currentStatus) {
    params.append("status_like", currentStatus);
  }

  // name filter
  if (currentSearch.trim() !== "") {
    params.append("name_like", currentSearch.trim());
  }

  const url = `http://localhost:3000/characters?${params.toString()}`;
  charactersContainer.innerHTML = "<p>Ładowanie...</p>";

  try {
    const res = await fetch(url);

    // all records count for pagination
    const totalCount = res.headers.get("X-Total-Count");
    if (totalCount) {
      totalPages = Math.ceil(totalCount / limit);
    } else {
      totalPages = 1; // fallback
    }

    const data = await res.json();

    if (data.length === 0) {
      charactersContainer.innerHTML =
        "<p>Nie znaleziono postaci spełniających kryteria.</p>";
      pageInfo.textContent = "";
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      return;
    }
    renderCharacters(data);
    updatePagination();
  } catch (err) {
    console.error("Błąd przy pobieraniu:", err);
    charactersContainer.innerHTML = "<p>Błąd podczas pobierania danych.</p>";
  }
}

// 🔹 Renderowanie kart postaci
function renderCharacters(list) {
  charactersContainer.innerHTML = list
    .map(
      (c) => `
      <div class="character-card" data-id="${c.id}">
        <img src="${c.image}" alt="${c.name}" />
        <h2>${c.name}</h2>
        <p>Status: ${c.status}</p>
        <p>Gatunek: ${c.species}</p>
        <button class="delete-btn">Usuń</button>
      </div>
    `
    )
    .join("");
}

// pagination buttons update
function updatePagination() {
  prevBtn.disabled = currentPage <= 1;
  nextBtn.disabled = currentPage >= totalPages;
}

prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    fetchCharacters();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentPage < totalPages) {
    currentPage++;
    fetchCharacters();
  }
});
// Status filter (radio)
statusInputs.forEach((radio) => {
  radio.addEventListener("change", (e) => {
    currentStatus = e.target.value;
    currentPage = 1;
    fetchCharacters();
  });
});

// search input with delay
searchInput.addEventListener("input", (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentSearch = e.target.value;
    currentPage = 1;
    fetchCharacters();
  }, 300);
});

// delete character handler
charactersContainer.addEventListener("click", async (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const card = e.target.closest(".character-card");
    const id = card.dataset.id;

    try {
      await fetch(`http://localhost:3000/characters/${id}`, {
        method: "DELETE",
      });
      fetchCharacters();
    } catch (err) {
      console.error("Błąd przy usuwaniu postaci:", err);
    }
  }
});

// Add new character handler
addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const newCharacter = {
    name: document.getElementById("name").value,
    status: document.getElementById("status").value,
    species: document.getElementById("species").value,
    image: "https://rickandmortyapi.com/api/character/avatar/3.jpeg",
  };

  try {
    await fetch("http://localhost:3000/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCharacter),
    });
    addForm.reset();
    fetchCharacters();
  } catch (err) {
    console.error("Błąd przy dodawaniu postaci:", err);
  }
});
// Start fetching characters
fetchCharacters();
