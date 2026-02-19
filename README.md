# ATLAS — Country & Culture Explorer

An interactive web app to explore countries, cultures, and traditional foods worldwide.

## Folder Structure

```
atlas-human/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js           - entry point, wires everything together
│   ├── state.js          - holds app-wide state
│   ├── countriesApi.js   - REST Countries API calls
│   ├── mealsApi.js       - TheMealDB API calls + extractIngredients
│   ├── countryRenderer.js - builds country cards and detail popup
│   ├── mealRenderer.js   - builds meal cards and recipe popup
│   └── uiHelpers.js      - UI utilities (modals, spinners, etc.)
├── images/
├── .eslintrc.json
├── .gitignore
└── README.md
```

## APIs Used

- REST Countries v3.1 — https://restcountries.com (no key needed)
- TheMealDB — https://www.themealdb.com/api.php (no key needed)

## Running Locally

Open in VS Code → right-click index.html → Open with Live Server

## Deploying

Push to GitHub → Render → New Static Site → Publish directory: `.`