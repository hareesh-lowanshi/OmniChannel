// "Do not show again" of the Flow Designer welcome guide, saved in the browser (localStorage).
// To see the guide again while testing: DevTools > Application > Local Storage > delete this key.
const STORAGE_KEY = "flowDesignerWelcomeHidden";

// true when "Do not show again" was ticked before in this browser
export const isFlowWelcomeHidden = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    // storage blocked (private window ...): the guide is simply shown every time
    return false;
  }
};

export const hideFlowWelcome = () => {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // storage blocked: nothing to save, the guide shows again next time
  }
};