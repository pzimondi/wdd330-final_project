# 🌍 ATLAS — Country & Culture Explorer

A dark, editorial-themed interactive web app to explore countries, cultures, and traditional cuisines.

## 📁 Project Structure

```
atlas-final/
├── index.html              ← Main page (semantic HTML5, meta tags, ARIA)
├── css/
│   └── styles.css          ← All styles: dark theme, animations, responsive
├── js/
│   ├── main.js             ← App entry point — wires all modules together
│   ├── state.js            ← Application state management
│   ├── countriesApi.js     ← REST Countries API + helper formatters
│   ├── mealsApi.js         ← TheMealDB API + country→area mapper + extractIngredients
│   ├── countryRenderer.js  ← Country card and modal rendering
│   ├── mealRenderer.js     ← Meal card and recipe modal rendering
│   └── uiHelpers.js        ← UI utilities: modals, loading, focus trap, animations
├── images/                 ← Reserved for local assets
├── .eslintrc.json
├── .gitignore
└── README.md
```

## 🔌 APIs

| API                                               | Purpose                     |
| ------------------------------------------------- | --------------------------- |
| [REST Countries v3.1](https://restcountries.com/) | Country data                |
| [TheMealDB](https://www.themealdb.com/api.php)    | Traditional meals & recipes |

No API keys required.

## 🚀 Running Locally

Open in VS Code → right-click `index.html` → **Open with Live Server**

## 🌐 Deploying to Render

1. Push to GitHub
2. Render → New → Static Site
3. Publish directory: `.`
4. Deploy
