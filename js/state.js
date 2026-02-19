// state.js
// keeping track of app data in one place so I don't have to
// pass things around through every function

let appState = {
  searchQuery: '',
  activeRegion: '',
  allCountries: [],     // full list loaded on startup
  visibleCountries: [], // what's actually shown (filtered/searched)
  currentCountry: null, // whichever country card was clicked
};

// update whatever fields you pass in
export function updateState(changes) {
  Object.assign(appState, changes);
}

// read the state - don't modify it directly from outside
export function readState() {
  return appState;
}