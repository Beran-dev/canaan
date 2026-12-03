/** Animated valley behind the title screens (home and campaign menus). Purely decorative. */
export function titleStage() {
  const stage = document.createElement("div");
  stage.className = "title-stage";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML =
    '<div class="title-art"></div><div class="title-mist title-mist--far"></div><div class="title-mist title-mist--near"></div><div class="title-rays"></div><div class="title-shade"></div>';
  return stage;
}

/** The Windows launcher (launcher/index.html) hosts the game in a frame and lends it a way to quit. */
export function launcherHost() {
  try {
    return window.parent !== window ? window.parent.canaanLauncher ?? null : null;
  } catch {
    return null;
  }
}
