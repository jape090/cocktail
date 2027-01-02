const API = "https://www.thecocktaildb.com/api/json/v1/1/search.php";
const MAX_GROUP = 7;

const drinksBox = document.getElementById("drinks");
const message = document.getElementById("message");
const groupList = document.getElementById("group");
const count = document.getElementById("count");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");

// Creates an element with optional text
function make(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}

// Load drinks: one letter lists drinks starting with it, longer text searches by name
async function loadDrinks(name = "") {
  const text = name || "a"; // default list: drinks starting with "a"
  const query = (text.length === 1 ? "?f=" : "?s=") + encodeURIComponent(text);
  drinksBox.replaceChildren();
  message.textContent = "Loading drinks...";
  try {
    const res = await fetch(API + query);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (!Array.isArray(data.drinks)) {
      message.textContent = `Not found: no drink matches "${name}". Try another name.`;
      return;
    }
    message.textContent = "";
    drinksBox.replaceChildren(...data.drinks.map(createCard));
  } catch (error) {
    message.textContent = "Could not load drinks. Check your internet and search again.";
  }
}

function createCard(drink) {
  const card = make("article", "", "card");
  const img = make("img");
  img.src = drink.strDrinkThumb;
  img.alt = drink.strDrink;

  const instructions = drink.strInstructions || "";
  const short = instructions.length > 15 ? instructions.slice(0, 15) + "..." : instructions;

  const alreadySelected = isSelected(drink);
  const addBtn = make("button", alreadySelected ? "Already selected" : "Add to Cart", "add");
  addBtn.disabled = alreadySelected;
  if (!alreadySelected) {
    addBtn.addEventListener("click", () => {
      if (addToGroup(drink)) {
        addBtn.textContent = "Already selected";
        addBtn.disabled = true;
      }
    });
  }
  const detailsBtn = make("button", "Details", "details");
  detailsBtn.addEventListener("click", () => showDetails(drink));

  const actions = make("div", "", "actions");
  actions.append(addBtn, detailsBtn);

  const body = make("div", "", "card-body");
  body.append(
    make("h3", "Name: " + drink.strDrink),
    make("p", "Category: " + drink.strCategory),
    make("p", "Instructions: " + short),
    actions
  );
  card.append(img, body);
  return card;
}

function addToGroup(drink) {
  if (isSelected(drink)) return false;
  if (groupList.children.length >= MAX_GROUP) {
    alert("You can't add more than 7 drinks to the cart.");
    return false;
  }
  const img = make("img");
  img.src = drink.strDrinkThumb;
  img.alt = "";
  const imgCell = make("td");
  imgCell.append(img);

  const row = make("tr");
  row.dataset.drinkId = drink.idDrink;
  row.append(make("td", String(groupList.children.length + 1)), imgCell, make("td", drink.strDrink));
  groupList.append(row);
  count.textContent = groupList.children.length;
  return true;
}

function isSelected(drink) {
  return Array.from(groupList.children).some((row) => row.dataset.drinkId === drink.idDrink);
}

function showDetails(drink) {
  // The API lists ingredients as strIngredient1 ... strIngredient15
  const ingredients = [];
  for (let i = 1; i <= 15; i++) {
    const item = drink["strIngredient" + i];
    const measure = drink["strMeasure" + i] || "";
    if (item) ingredients.push(`${measure.trim()} ${item}`.trim());
  }

  const img = make("img");
  img.src = drink.strDrinkThumb;
  img.alt = drink.strDrink;

  const details = [
    ["Category", drink.strCategory],
    ["Type", drink.strAlcoholic],
    ["Glass", drink.strGlass],
    ["Ingredients", ingredients.join(", ")],
    ["Instructions", drink.strInstructions]
  ];

  modalBody.replaceChildren(
    make("h2", drink.strDrink),
    img,
    ...details.map(([label, value]) => make("p", `${label}: ${value || "Not available"}`))
  );
  modal.showModal();
}

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadDrinks(document.getElementById("search-input").value.trim());
});
document.getElementById("close").addEventListener("click", () => modal.close());

loadDrinks();
