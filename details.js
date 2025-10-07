const params = new URLSearchParams(window.location.search);
const mealId = params.get("id");

// 🔹 Fonction pour découper le texte avant traduction
function splitText(text, maxLength = 500) {
  const parts = [];
  for (let i = 0; i < text.length; i += maxLength) {
    parts.push(text.slice(i, i + maxLength));
  }
  return parts;
}

// 🔹 Fonction de traduction (avec gestion d’erreur si quota atteint)
async function translateText(text) {
  if (!text || text.trim() === "") return text;

  const parts = splitText(text);
  let translated = "";

  for (const part of parts) {
    try {
        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(part)}&langpair=en|fr&de=ncheikhtidiane7@gmail.com&key=d2c70691aad95b6d552a`);
      const data = await response.json();

      // ⚠ Si la limite est atteinte, on garde le texte original
      if (
        data.responseData.translatedText.includes("MYMEMORY WARNING") ||
        data.responseStatus !== 200
      ) {
        console.warn("⚠ Limite de traduction atteinte, texte original conservé.");
        translated += part + " ";
      } else {
        translated += data.responseData.translatedText + " ";
      }
    } catch (error) {
      console.error("Erreur de traduction :", error);
      translated += part + " ";
    }
  }

  return translated.trim();
}

async function fetchMealDetails() {
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
    const data = await response.json();
    const meal = data.meals[0];

    // Traduction du nom et des instructions
    const translatedName = await translateText(meal.strMeal);
    const translatedInstructions = await translateText(meal.strInstructions);

    document.getElementById("mealName").textContent = translatedName;
    document.getElementById("mealImage").src = meal.strMealThumb;
    document.getElementById("mealInstructions").textContent = translatedInstructions;

    // 🔹 Ingrédients
    const ingredientsList = document.getElementById("mealIngredients");
    ingredientsList.innerHTML = "";
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim() !== "") {
        const ingredientFR = await translateText(ingredient);
        const li = document.createElement("li");
        li.textContent = `${ingredientFR} - ${measure}`;
        ingredientsList.appendChild(li);
      }
    }

    // 🔹 Vidéo YouTube
    const videoFrame = document.getElementById("mealVideo");
    if (meal.strYoutube) {
      const videoId = meal.strYoutube.split("v=")[1];
      videoFrame.src = `https://www.youtube.com/embed/${videoId}`;
    } else {
      document.querySelector(".video").style.display = "none";
    }

  } catch (error) {
    document.body.innerHTML = "<p>Erreur lors du chargement des détails 😢</p>";
  }
}

fetchMealDetails();

// 🔹 Bouton retour
document.getElementById("backButton").addEventListener("click", () => {
  window.history.back();
});