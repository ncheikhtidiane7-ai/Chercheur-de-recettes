const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const results = document.getElementById("results");
const recipeDetails = document.getElementById("recipeDetails");

searchBtn.addEventListener("click", () => {
  const ingredient = searchInput.value.trim();
  if(ingredient === "") {
    alert("Veuillez entrer un ingrédient !");
    return;
  }
  fetchRecipes(ingredient);
});

async function fetchRecipes(ingredient) {
  results.innerHTML = "Chargement...";
  recipeDetails.classList.add("hidden");

  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`);
    const data = await response.json();

    if(data.meals) {
      displayRecipes(data.meals);
    } else {
      results.innerHTML = "<p>Aucune recette trouvée </p>";
    }
  } catch (error) {
    results.innerHTML = "<p>Erreur lors du chargement des recettes.</p>";
  }
}
// fonctiondpk,gisd,io

async function fetchRecipesbycategori(ingredient) {
  results.innerHTML = `
  <div>
      <img id="chargement" src="spinner.gif" alt="" srcset="">
    </div>
  `;
  recipeDetails.classList.add("hidden");

  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${ingredient}`);
    const data = await response.json();

    if(data.meals) {
      displayRecipes(data.meals);
    } else {
      results.innerHTML = "<p>Aucune recette trouvée </p>";
    }
  } catch (error) {
    results.innerHTML = "<p>Erreur lors du chargement des recettes.</p>";
  }
}


function displayRecipes(meals) {
  results.innerHTML = "";
  meals.forEach(meal => {
    const recipeDiv = document.createElement("div");
    recipeDiv.classList.add("recipe");
    recipeDiv.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h3>${meal.strMeal}</h3>
    `;
    recipeDiv.addEventListener("click", () => {
    window.location.href = `details.html?id=${meal.idMeal}`;
    });
    results.appendChild(recipeDiv);
  });
}

async function fetchRecipeDetails(id) {
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await response.json();
    const meal = data.meals[0];

    console.log(data)

    recipeDetails.classList.remove("hidden");
    recipeDetails.innerHTML = `
      <h2>${meal.strMeal}</h2>
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" style="max-width:300px;">
      <h3>Instructions</h3>
      <p>${meal.strInstructions}</p>
    `;
    window.scrollTo({ top: recipeDetails.offsetTop, behavior: "smooth" });
  } catch (error) {
    recipeDetails.innerHTML = "<p>Erreur lors du chargement des détails.</p>";
  }
}

async function fetchCategories() {
  try {
    const response = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    const data = await response.json();
    displayCategories(data.categories);
  } catch (error) {
    console.error("Erreur lors du chargement des catégories :", error);
  }
}

function displayCategories(categories) {
  const container = document.getElementById("categoriesContainer");
  container.innerHTML = "";

  categories.forEach(category => {
    const div = document.createElement("div");
    div.classList.add("category");
    div.innerHTML = `
      <img src="${category.strCategoryThumb}" alt="${category.strCategory}">
      <p>${category.strCategory}</p>
    `;

    div.addEventListener("click", () => {
      console.log(category.strCategory)
      fetchRecipesbycategori(category.strCategory);
    });

    container.appendChild(div);
  });
}

fetchCategories();