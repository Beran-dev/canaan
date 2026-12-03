import { RewardDialog } from "./components/RewardDialog.js";
import { Header } from "./components/Header.js";
import { Board } from "./components/Board.js";
import { Hand } from "./components/Hand.js";
import { Resources } from "./components/Resources.js";
import { Menu } from "./components/Menu.js";
import { Dialog } from "./components/Dialog.js";
import { AudioSettings } from "./components/AudioSettings.js";
import { ResolutionBar } from "./components/ResolutionBar.js";
import { EndScreen } from "./components/EndScreen.js";
import { ResolutionDirector } from "../application/ResolutionDirector.js";
import { EffectsView } from "./effects/EffectsView.js";
import { html } from "./dom.js";
import { RulesDialog } from "./components/RulesDialog.js";
import { CardDetails } from "./components/CardDetails.js";
import { ZoneDialog } from "./components/ZoneDialog.js";
export class App {
  constructor(root, store, audio) {
    this.root = root;
    this.store = store;
    this.audio = audio;
    this.screen = "menu";
    this.hasRun = false;
    this.rewardBatchTotal = 0;
    this.selected = null;
    this.dragged = null;
    this.busy = false;
    this.playbackVersion = 0;
    this.displayState = store.getState();
    this.dialog = new Dialog({ onDismiss: () => this.focusDecisionOrGame() });
    this.announcer = document.createElement("div");
    this.announcer.className = "sr-only";
    this.announcer.setAttribute("role", "status");
    this.announcer.setAttribute("aria-live", "polite");
    document.body.append(this.announcer);
    this.effects = new EffectsView(root, (message) => {
      this.announcer.textContent = message;
    });
    this.director = new ResolutionDirector({
      render: (state, event) => {
        this.displayState = state;
        this.render(state);
        if (event && !this.director.skipping) this.audio.playEvents([event]);
      },
      present: (ctx) => this.effects.present(ctx),
    });
    try {
      this.director.setSpeed(
        Number(localStorage.getItem("canaan.animation-speed")),
      );
    } catch {}
    this.unsubscribe = store.subscribe((state, events, error) => {
      void this.receive(state, events, error);
    });
    this.onKey = this.handleKey.bind(this);
    document.addEventListener("keydown", this.onKey);
    this.onVisibility = () => {
      this.audio.setHidden(document.hidden);
      if (document.hidden) {
        this.audio.stopEffects();
        this.director.finish();
      }
    };
    document.addEventListener("visibilitychange", this.onVisibility);
    this.audio.setMenu(true);
    this.render(this.displayState);
  }
  async receive(state, events, error) {
    if (error) {
      this.showError(error);
      return;
    }
    const earned = events.filter((e) => e.type === "secondary").length;
    if (earned) this.rewardBatchTotal = earned > 1 ? earned : 0;
    const version = ++this.playbackVersion;
    this.selected = null;
    if (!events.length || this.screen !== "game") {
      this.director.cancel();
      this.busy = false;
      this.displayState = state;
      this.render(state);
      return;
    }
    this.busy = true;
    this.render(this.displayState);

    try {
      await this.director.play(this.displayState, state, events);
    } catch (error) {
      console.error("Resolution presentation failed", error);
    } finally {
      if (version === this.playbackVersion) {
        this.busy = false;
        this.displayState = state;
        this.render(state);
        this.focusDecisionOrGame();
        if (
          state.phase === "rewards" &&
          state.rewards.length === 1 &&
          !this.rewardBatchTotal
        )
          this.send({ type: "CHOOSE_REWARD", choice: "draw" });
      }
    }
  }
  showError(message) {
    this.audio.play("invalid");
    clearTimeout(this.errorTimer);
    this.root.querySelectorAll(".inline-error").forEach((n) => n.remove());
    const anchor = this.commandSource
      ? this.root.querySelector('[data-card-id="' + this.commandSource + '"]')
      : null;
    const target = anchor ?? this.root.querySelector(".resources");
    if (!target) return;
    const label = document.createElement("span");
    label.className = "inline-error";
    label.setAttribute("role", "alert");
    label.textContent = message;
    target.append(label);
    this.errorTimer = setTimeout(() => label.remove(), 3500);
  }
  send(command) {
    if (this.busy) return;
    this.commandSource = command.cardId ?? null;
    this.audio.unlock();
    if (command.type === "END_TURN") this.audio.play("turn");
    this.store.send(command);
  }
  cancelPresentation() {
    this.playbackVersion++;
    this.director.cancel();
    this.audio.stopEffects();
    this.busy = false;
  }
  start() {
    this.cancelPresentation();
    this.dialog.close();
    this.audio.unlock();
    this.screen = "game";
    this.hasRun = true;
    this.audio.setMenu(false);
    this.store.restart();
    const initial = this.store.getState();
    void this.receive(
      initial,
      [
        {
          type: "level",
          level: initial.level,
          message: "Le voyage commence.",
          snapshot: initial,
        },
      ],
      null,
    );
  }
  resume() {
    this.cancelPresentation();
    this.screen = "game";
    this.audio.setMenu(false);
    this.dialog.close();
    this.displayState = this.store.getState();
    this.render(this.displayState);
    this.focusDecisionOrGame();
  }
  menu() {
    this.cancelPresentation();
    this.dialog.close();
    this.screen = "menu";
    this.audio.setMenu(true);
    this.displayState = this.store.getState();
    this.render(this.displayState);
  }
  closeDialog() {
    this.dialog.close();
    this.focusDecisionOrGame();
  }
  openAudio() {
    if (this.busy) return;
    this.audio.unlock();
    this.dialog.open(
      "audio",
      AudioSettings(this.audio, () => this.closeDialog(), {
        speed: this.director.speed,
        onSpeed: (value) => {
          this.director.setSpeed(value);
          try {
            localStorage.setItem(
              "canaan.animation-speed",
              String(this.director.speed),
            );
          } catch {}
        },
      }),
    );
  }
  openHelp() {
    if (this.busy) return;
    this.dialog.open(
      "help",
      RulesDialog(() => this.closeDialog()),
    );
  }
  inspectCard(card) {
    if (this.busy) return;
    this.dialog.open(
      "card-" + card.id,
      CardDetails(card, () => this.closeDialog()),
    );
  }
  inspectZone(zone) {
    if (this.busy) return;
    this.dialog.open(
      "zone-" + zone,
      ZoneDialog(this.displayState, zone, () => this.closeDialog()),
    );
  }
  assign(cardId, objectiveId) {
    if (cardId) this.send({ type: "ASSIGN", cardId, objectiveId });
  }
  focusDecisionOrGame() {
    if (this.dialog.element.open) return;
    const decision = this.root.querySelector(
      "[data-choice],[data-continue],.end-screen .primary-button",
    );
    (decision ?? this.root.querySelector(".hand-card,.primary-button"))?.focus({
      preventScroll: true,
    });
  }
  render(state) {
    if (!this.busy && state.phase !== "rewards") this.rewardBatchTotal = 0;
    if (
      !this.busy &&
      this.screen === "game" &&
      state.phase === "rewards" &&
      this.rewardBatchTotal > 1
    ) {
      this.dialog.open(
        "rewards-" + state.rewards.length,
        RewardDialog(state, this.rewardBatchTotal, (choice) => {
          this.dialog.close();
          this.send({ type: "CHOOSE_REWARD", choice });
        }),
        { required: true },
      );
    }
    const oldFocus = document.activeElement?.id,
      boardScroll = this.root.querySelector(".board")?.scrollTop ?? 0,
      handScroll = this.root.querySelector(".hand-cards")?.scrollLeft ?? 0;
    if (this.screen === "menu") {
      this.root.className = "screen-menu";
      this.root.replaceChildren(
        Menu({
          hasRun: this.hasRun && !["won", "lost"].includes(state.phase),
          onStart: () => {
            if (this.hasRun && !["won", "lost"].includes(state.phase))
              this.confirmRestart();
            else this.start();
          },
          onResume: () => this.resume(),
          onAudio: () => this.openAudio(),
          onMusic: () => this.audio.unlock(),
        }),
      );
      return;
    }
    if (!this.busy && ["won", "lost"].includes(state.phase)) {
      this.audio.setFinished();
      this.root.className = "screen-menu";
      this.root.replaceChildren(
        EndScreen(state, {
          onRestart: () => this.start(),
          onMenu: () => this.menu(),
        }),
      );
      return;
    }
    this.root.className = "screen-game";
    const shell = html(
      '<div class="game-shell"><div class="header-slot"></div><div class="resolution-slot"></div><main class="game-layout"><div class="board-slot"></div><div class="hand-slot"></div><div class="resources-slot"></div></main><footer class="game-footer"><span>Sélectionnez → affectez → terminez le tour</span><span>1–5 : objectifs · Échap : annuler</span></footer></div>',
    );
    shell.dataset.resolving = String(this.busy);
    shell.querySelector(".header-slot").append(
      Header(state, {
        onHelp: () => this.openHelp(),
        onAudio: () => this.openAudio(),
        onMenu: () => this.menu(),
      }),
    );
    if (this.busy)
      shell
        .querySelectorAll(".game-header [data-help],.game-header [data-audio]")
        .forEach((b) => (b.disabled = true));
    shell.querySelector(".resolution-slot").append(
      ResolutionBar(state, {
        busy: this.busy,
        onChoose: (choice) => this.send({ type: "CHOOSE_REWARD", choice }),
        onContinue: () => this.send({ type: "CONTINUE" }),
      }),
    );
    shell.querySelector(".board-slot").append(
      Board(state, {
        selected: this.selected,
        onAssign: (id, target) => this.assign(id, target),
        onInspect: (c) => this.inspectCard(c),
        onPreview: () => this.dragged,
      }),
    );
    shell.querySelector(".hand-slot").append(
      Hand(state, {
        selected: this.selected,
        onSelect: (id) => {
          if (this.busy) return;
          this.audio.unlock();
          this.audio.play(this.selected === id ? "cancel" : "select");
          this.selected = this.selected === id ? null : id;
          this.render(state);
          document.getElementById("card-" + id)?.focus();
        },
        onPower: (id) => this.send({ type: "PLAY_POWER", cardId: id }),
        onDragStart: (id) => {
          this.dragged = id;
        },
        onDragEnd: () => {
          this.dragged = null;
          this.root
            .querySelectorAll(".is-over")
            .forEach((el) => el.classList.remove("is-over"));
        },
      }),
    );
    shell.querySelector(".resources-slot").append(
      Resources(state, {
        onEndTurn: () => this.send({ type: "END_TURN" }),
        onInspectZone: (z) => this.inspectZone(z),
      }),
    );
    const locked = this.busy || state.phase !== "playing";
    shell.querySelector(".board-slot").inert = locked;
    shell.querySelector(".hand-slot").inert = locked;
    shell
      .querySelectorAll(".resources button")
      .forEach((b) => (b.disabled = locked));
    shell
      .querySelector(".game-layout")
      .setAttribute("aria-busy", String(this.busy));
    this.root.replaceChildren(shell);
    this.root.querySelector(".board").scrollTop = boardScroll;
    this.root.querySelector(".hand-cards").scrollLeft = handScroll;
    if (oldFocus)
      document.getElementById(oldFocus)?.focus({ preventScroll: true });
  }
  confirmRestart() {
    const el = html(
      '<section><h2>Reprendre la route à zéro ?</h2><p>La partie en cours sera remplacée par une nouvelle caravane.</p><div class="dialog-actions"><button class="primary-button" data-new>Nouvelle partie</button><button class="secondary-button" data-cancel>Conserver la partie</button></div></section>',
    );
    el.querySelector("[data-new]").onclick = () => this.start();
    el.querySelector("[data-cancel]").onclick = () => this.closeDialog();
    this.dialog.open("restart", el);
  }
  handleKey(event) {
    if (
      this.screen !== "game" ||
      this.busy ||
      this.displayState.phase !== "playing" ||
      this.dialog.element.open ||
      event.target.closest("input,select,textarea")
    )
      return;
    if (event.key === "Escape") {
      this.selected = null;
      this.render(this.displayState);
      return;
    }
    if (/^[1-5]$/.test(event.key) && this.selected) {
      event.preventDefault();
      this.assign(
        this.selected,
        this.displayState.objectives[Number(event.key) - 1].id,
      );
    }
    if (
      ["ArrowLeft", "ArrowRight"].includes(event.key) &&
      event.target.classList.contains("hand-card")
    ) {
      event.preventDefault();
      const cards = [...this.root.querySelectorAll(".hand-card")],
        index = cards.indexOf(event.target);
      cards[
        Math.max(
          0,
          Math.min(
            cards.length - 1,
            index + (event.key === "ArrowRight" ? 1 : -1),
          ),
        )
      ]?.focus();
    }
  }
  destroy() {
    this.cancelPresentation();
    this.unsubscribe();
    document.removeEventListener("keydown", this.onKey);
    document.removeEventListener("visibilitychange", this.onVisibility);
    clearTimeout(this.errorTimer);
    this.dialog.destroy();
    this.announcer.remove();
    this.audio.destroy();
  }
}
